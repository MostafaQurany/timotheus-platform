import {
  Body, ConflictException, Controller, DefaultValuePipe, Delete, Get, NotFoundException, Param, ParseIntPipe,
  ParseUUIDPipe, Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDefined, IsIn, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

class NotificationTitleDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(120) en: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(120) ar: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(120) de: string;
}
class NotificationBodyDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(1000) en: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(1000) ar: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(1000) de: string;
}
class NotificationDto {
  @IsDefined() @ValidateNested() @Type(() => NotificationTitleDto) title: NotificationTitleDto;
  @IsDefined() @ValidateNested() @Type(() => NotificationBodyDto) body: NotificationBodyDto;
  @IsIn(['general', 'academy', 'events']) category: string;
}

type SignedIn = { user: { id: string } };

// MySQL returns JSON columns parsed; MariaDB returns them as text.
const localized = (value: unknown): Record<string, string> =>
  typeof value === 'string' ? JSON.parse(value) : (value as Record<string, string>);

/** Notifications list inside the mobile app. */
@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('api/v1/notifications')
export class NotificationsController {
  constructor(private readonly db: DataSource) {}

  @Get()
  async list(
    @Req() request: SignedIn,
    @Query('lang') lang = 'en',
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    // People see what was sent since they joined, not the whole history.
    const rows = await this.db.query(
      `SELECT n.id, n.title, n.body, n.category, n.sent_at AS createdAt, r.user_id IS NOT NULL AS isRead
       FROM app_notifications n JOIN users u ON u.id = ? AND n.sent_at >= u.created_at
       LEFT JOIN app_notification_reads r ON r.notification_id = n.id AND r.user_id = u.id
       ORDER BY n.sent_at DESC LIMIT ${Math.min(100, Math.max(1, limit))}`,
      [request.user.id],
    );
    const text = (value: unknown) => localized(value)[lang] || localized(value).en;
    return {
      success: true,
      data: rows.map((row) => ({ ...row, title: text(row.title), body: text(row.body), isRead: Boolean(Number(row.isRead)) })),
    };
  }

  @Patch('read-all')
  async readAll(@Req() request: SignedIn) {
    await this.db.query(
      `INSERT IGNORE INTO app_notification_reads(notification_id, user_id)
       SELECT n.id, u.id FROM app_notifications n JOIN users u ON u.id = ? AND n.sent_at >= u.created_at`,
      [request.user.id],
    );
    return { success: true, data: null };
  }

  @Patch(':id/read')
  async read(@Param('id', ParseUUIDPipe) id: string, @Req() request: SignedIn) {
    const [row] = await this.db.query('SELECT id FROM app_notifications WHERE id = ? AND sent_at IS NOT NULL', [id]);
    if (!row) throw new NotFoundException('Notification not found');
    await this.db.query('INSERT IGNORE INTO app_notification_reads(notification_id, user_id) VALUES (?,?)', [id, request.user.id]);
    return { success: true, data: null };
  }
}

@ApiTags('Admin Notifications')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
@Controller('api/v1/admin/notifications')
export class AdminNotificationsController {
  constructor(private readonly db: DataSource) {}

  @Get()
  async list() {
    const rows = await this.db.query(
      `SELECT n.id, n.title, n.body, n.category, n.created_at AS createdAt, n.sent_at AS sentAt,
         (SELECT COUNT(*) FROM app_notification_reads r WHERE r.notification_id = n.id) AS readCount
       FROM app_notifications n ORDER BY COALESCE(n.sent_at, n.created_at) DESC`,
    );
    return {
      success: true,
      data: rows.map((row) => ({ ...row, title: localized(row.title), body: localized(row.body), readCount: Number(row.readCount) })),
    };
  }

  @Post()
  async create(@Body() dto: NotificationDto, @Req() request: SignedIn) {
    const id = randomUUID();
    await this.db.query('INSERT INTO app_notifications(id, title, body, category, created_by) VALUES (?,?,?,?,?)', [
      id, JSON.stringify(dto.title), JSON.stringify(dto.body), dto.category, request.user.id,
    ]);
    return { success: true, data: { id } };
  }

  @Patch(':id')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: NotificationDto) {
    await this.requireDraft(id);
    // The condition repeats the check, so a notification sent meanwhile stays as people received it.
    await this.db.query('UPDATE app_notifications SET title=?, body=?, category=? WHERE id=? AND sent_at IS NULL', [
      JSON.stringify(dto.title), JSON.stringify(dto.body), dto.category, id,
    ]);
    return { success: true, data: null };
  }

  @Post(':id/send')
  async send(@Param('id', ParseUUIDPipe) id: string) {
    await this.requireDraft(id);
    await this.db.query('UPDATE app_notifications SET sent_at=NOW(6) WHERE id=? AND sent_at IS NULL', [id]);
    return { success: true, data: null };
  }

  /** Deleting a sent notification also removes it from the app. */
  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.find(id);
    await this.db.query('DELETE FROM app_notifications WHERE id = ?', [id]);
    return { success: true, data: null };
  }

  private async find(id: string) {
    const [row] = await this.db.query('SELECT sent_at AS sentAt FROM app_notifications WHERE id = ?', [id]);
    if (!row) throw new NotFoundException('Notification not found');
    return row;
  }

  private async requireDraft(id: string) {
    if ((await this.find(id)).sentAt) throw new ConflictException('This notification was already sent');
  }
}
