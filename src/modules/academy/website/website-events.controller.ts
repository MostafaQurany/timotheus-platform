import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseUUIDPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Type } from 'class-transformer';
import { IsDefined, IsISO8601, IsOptional, IsString, Matches, MaxLength, ValidateNested } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';

const LINK = /^(https?:\/\/|\/(?!\/))\S+$/i;
const locales = ['en', 'ar', 'de'] as const;

class WebsiteEventTextDto {
  @IsString() @MaxLength(6000) en: string;
  @IsString() @MaxLength(6000) ar: string;
  @IsString() @MaxLength(6000) de: string;
}

export class WebsiteEventDto {
  @IsDefined() @ValidateNested() @Type(() => WebsiteEventTextDto) title: WebsiteEventTextDto;
  @IsDefined() @ValidateNested() @Type(() => WebsiteEventTextDto) description: WebsiteEventTextDto;
  @IsDefined() @ValidateNested() @Type(() => WebsiteEventTextDto) location: WebsiteEventTextDto;
  /** Shown in place of the start date, for example "Spring 2027". */
  @IsDefined() @ValidateNested() @Type(() => WebsiteEventTextDto) dateText: WebsiteEventTextDto;
  @IsOptional() @IsISO8601() startAt?: string | null;
  @IsOptional() @IsISO8601() endAt?: string | null;
  @IsOptional() @IsString() @MaxLength(2048) @Matches(LINK) image?: string | null;
  @IsOptional() @IsString() @MaxLength(2048) @Matches(LINK) videoUrl?: string | null;
  @IsOptional() @IsString() @MaxLength(2048) @Matches(LINK) link?: string | null;
}

const columns = `id, status, title, description, location, date_text AS "dateText", start_at AS "startAt", end_at AS "endAt",
  image, video_url AS "videoUrl", link, created_at AS "createdAt", updated_at AS "updatedAt"`;

// MariaDB returns JSON columns as strings, while MySQL decodes them.
function decode(row: Record<string, any>) {
  for (const key of ['title', 'description', 'location', 'dateText']) {
    if (typeof row[key] === 'string') row[key] = JSON.parse(row[key]);
  }
  return row;
}

/** The published events in the shape the website draws. */
export async function publishedWebsiteEvents(db: Pick<DataSource, 'query'>) {
  const rows = await db.query(`SELECT ${columns} FROM academy_website_events WHERE status = 'published' ORDER BY start_at IS NULL, start_at, created_at, id`);
  return rows.map(decode).map((event: Record<string, any>) => {
    const day = event.startAt ? new Date(event.startAt).toISOString().slice(0, 10) : '';
    const translations = Object.fromEntries(locales.map((locale) => {
      const text = (key: string) => event[key]?.[locale] || event[key]?.en || '';
      return [locale, { title: text('title'), description: text('description'), location: text('location'), date: text('dateText') || day }];
    }));
    return { id: event.id, ...translations.en, link: event.link ?? '', image: event.image || '/images/events-hall.jpg', videoUrl: event.videoUrl ?? '', translations };
  });
}

@Controller('api/v1/admin/academy/website/events')
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
export class AdminWebsiteEventsController {
  constructor(private readonly db: DataSource) {}

  @Get()
  async list() {
    const rows = await this.db.query(`SELECT ${columns} FROM academy_website_events ORDER BY start_at IS NULL DESC, start_at DESC, created_at DESC, id`);
    return { success: true, data: rows.map(decode) };
  }

  @Post()
  async create(@Body() dto: WebsiteEventDto, @Req() request: { user: { id: string } }) {
    const id = randomUUID();
    await this.db.query(
      `INSERT INTO academy_website_events(title,description,location,date_text,start_at,end_at,image,video_url,link,id,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
      [...this.values(dto), id, request.user.id],
    );
    return this.one(id);
  }

  @Put(':id')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: WebsiteEventDto) {
    const { data } = await this.one(id);
    if (data.status === 'published') this.assertPublishable(dto.title);
    await this.db.query(
      `UPDATE academy_website_events SET title=?,description=?,location=?,date_text=?,start_at=?,end_at=?,image=?,video_url=?,link=?,updated_at=NOW(6) WHERE id=?`,
      [...this.values(dto), id],
    );
    return this.one(id);
  }

  @Post(':id/publish')
  async publish(@Param('id', ParseUUIDPipe) id: string) {
    this.assertPublishable((await this.one(id)).data.title);
    return this.setStatus(id, 'published');
  }

  @Post(':id/unpublish')
  async unpublish(@Param('id', ParseUUIDPipe) id: string) {
    await this.one(id);
    return this.setStatus(id, 'draft');
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.one(id);
    await this.db.query('DELETE FROM academy_website_events WHERE id = ?', [id]);
    return { success: true };
  }

  private async one(id: string) {
    const [row] = await this.db.query(`SELECT ${columns} FROM academy_website_events WHERE id = ?`, [id]);
    if (!row) throw new NotFoundException('Event not found');
    return { success: true, data: decode(row) };
  }

  private async setStatus(id: string, status: string) {
    await this.db.query('UPDATE academy_website_events SET status = ?, updated_at = NOW(6) WHERE id = ?', [status, id]);
    return this.one(id);
  }

  private assertPublishable(title: WebsiteEventTextDto) {
    if (locales.some((locale) => !title[locale]?.trim())) throw new BadRequestException('Write the title in all three languages before publishing');
  }

  private values(dto: WebsiteEventDto) {
    if (locales.every((locale) => !dto.title[locale].trim())) throw new BadRequestException('Write the event title');
    const start = dto.startAt ? new Date(dto.startAt) : null;
    const end = dto.endAt ? new Date(dto.endAt) : null;
    if (start && end && end < start) throw new BadRequestException('The event cannot end before it starts');
    return [
      ...[dto.title, dto.description, dto.location, dto.dateText].map((text) => JSON.stringify({ en: text.en.trim(), ar: text.ar.trim(), de: text.de.trim() })),
      start, end, dto.image || null, dto.videoUrl || null, dto.link || null,
    ];
  }
}
