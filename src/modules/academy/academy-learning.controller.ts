import { BadRequestException, Body, ConflictException, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsBoolean, IsDefined, IsIn, IsInt, IsOptional, IsString, IsUUID, IsUrl, Matches, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { DataSource } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import { parsedJson, programSlugType, whatsappOf } from './course-marketing';
import { ProgramEntity, ProgramType } from '../programs/entities/program.entity';
import { ProgramsService } from '../programs/services/programs.service';

class AdmissionDto {
  @IsOptional() @IsString() @MaxLength(2000) applicantNote?: string;
}
class ReviewDto {
  @IsOptional() @IsString() @MaxLength(2000) reviewNote?: string;
}
export class TranslationDto {
  @IsIn(['en', 'ar', 'de']) locale: string;
  @IsString() @MinLength(1) @MaxLength(200) title: string;
  @IsOptional() @IsString() @MaxLength(500) shortDescription?: string;
  @IsOptional() @IsString() @MaxLength(8000) description?: string;
  @IsOptional() @IsString() @MaxLength(20000) supportingText?: string;
  // Course marketing: shown on the course screen of the app.
  @IsOptional() @IsString() @MaxLength(200) duration?: string;
  @IsOptional() @IsString() @MaxLength(200) schedule?: string;
  @IsOptional() @IsString() @MaxLength(200) format?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(20) @IsString({ each: true }) @MaxLength(300, { each: true }) outcomes?: string[];
  @IsOptional() @IsArray() @ArrayMaxSize(20) @IsString({ each: true }) @MaxLength(300, { each: true }) steps?: string[];
}
class CourseDto {
  @IsUUID() programId: string;
  @IsOptional() @IsUUID() trackId?: string;
  @IsString() @MaxLength(120) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug: string;
  @IsOptional() @IsString() @MaxLength(150) instructorName?: string;
  @IsOptional() @IsUrl({ protocols: ['https', 'http'], require_protocol: true, require_tld: false }) @MaxLength(2048) coverImage?: string | null;
  @IsOptional() @IsUrl({ protocols: ['https', 'http'], require_protocol: true, require_tld: false }) @MaxLength(2048) promoVideoUrl?: string | null;
  @IsOptional() @IsUrl({ protocols: ['https', 'http'], require_protocol: true, require_tld: false }) @MaxLength(2048) registrationUrl?: string | null;
  @IsInt() @Min(0) displayOrder: number;
  @IsIn(['draft', 'published', 'archived']) status: string;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(3) @ValidateNested({ each: true }) @Type(() => TranslationDto) translations: TranslationDto[];
}
class LessonDto {
  @IsString() @MaxLength(120) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug: string;
  @IsInt() @Min(0) displayOrder: number;
  @IsIn(['draft', 'published', 'archived']) status: string;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(3) @ValidateNested({ each: true }) @Type(() => TranslationDto) translations: TranslationDto[];
  @IsOptional() @IsUrl({ protocols: ['https', 'http'], require_protocol: true, require_tld: false }) videoUrl?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(20) @IsUrl({ protocols: ['https', 'http'], require_protocol: true, require_tld: false }, { each: true }) attachments?: string[];
}
class VisibilityDto {
  @IsBoolean() visibleOnWebsite: boolean;
  @IsBoolean() visibleOnMobile: boolean;
}
class ContentStatusDto {
  @IsIn(['draft', 'published', 'archived']) status: string;
}
class ReorderDto {
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(500) @ArrayUnique() @IsUUID(undefined, { each: true }) lessonIds: string[];
}
class ProgramTitleDto {
  @IsString() @MinLength(1) @MaxLength(200) en: string;
  @IsString() @MinLength(1) @MaxLength(200) ar: string;
  @IsString() @MinLength(1) @MaxLength(200) de: string;
}
class ProgramDescriptionDto {
  @IsString() @MaxLength(4000) en: string;
  @IsString() @MaxLength(4000) ar: string;
  @IsString() @MaxLength(4000) de: string;
}
export class ProgramDto {
  @IsDefined() @ValidateNested() @Type(() => ProgramTitleDto) title: ProgramTitleDto;
  @IsDefined() @ValidateNested() @Type(() => ProgramDescriptionDto) description: ProgramDescriptionDto;
  /** The background picture of the program's page; null removes it, leaving it out keeps it. */
  @IsOptional() @IsUrl({ protocols: ['https', 'http'], require_protocol: true, require_tld: false }) @MaxLength(2048) coverImageUrl?: string | null;
}
class StatusDto {
  @IsIn(['active', 'deactivated']) status: string;
}

const admissionFields = 'a.id, a.user_id AS "userId", a.status, a.applicant_note AS "applicantNote", a.reviewer_id AS "reviewerId", a.review_note AS "reviewNote", a.reviewed_at AS "reviewedAt", a.created_at AS "createdAt"';
const studentFields = 's.id, s.user_id AS "userId", s.student_number AS "studentNumber", s.status, s.approved_at AS "approvedAt"';
const courseFields = 'c.id, c.program_id AS "programId", c.track_id AS "trackId", c.slug, c.instructor_name AS "instructorName", c.display_order AS "displayOrder", c.status, c.translations, c.cover_image AS "coverImage", c.promo_video_url AS "promoVideoUrl", c.registration_url AS "registrationUrl"';
const lessonFields = 'l.id, l.course_id AS "courseId", l.slug, l.display_order AS "displayOrder", l.status, l.translations, l.video_url AS "videoUrl", l.attachments';
function hydrateRows(data: unknown): unknown {
  if (Array.isArray(data)) return data.map(hydrateRows);
  if (!data || typeof data !== 'object') return data;
  const row = { ...data } as Record<string, unknown>;
  for (const key of ['translations','attachments','title','user','applicant']) {
    if (typeof row[key] === 'string') row[key] = JSON.parse(row[key] as string);
  }
  for (const key of ['lessonCount','publishedLessonCount']) if (row[key] != null) row[key] = Number(row[key]);
  if (Array.isArray(row.items)) row.items = row.items.map(hydrateRows);
  if (row.activeEnrollmentCount != null) row.activeEnrollmentCount = Number(row.activeEnrollmentCount);
  return row;
}
const success = (data: unknown) => ({ success: true, data: hydrateRows(data) });

function channelColumn(channel: string = 'mobile') {
  if (channel === 'website') return 'visible_on_website';
  if (channel === 'mobile') return 'visible_on_mobile';
  throw new BadRequestException('Invalid channel');
}

function validateTranslations(translations: TranslationDto[]) {
  if (new Set(translations.map(item => item.locale)).size !== translations.length || translations.some(item => !item.title.trim())) {
    throw new BadRequestException('Translations need unique languages and non-empty titles');
  }
}

/** The short address is unique inside its program (courses) or course (lessons). */
async function uniqueSlug<T>(save: Promise<T>): Promise<T> {
  try {
    return await save;
  } catch (error) {
    if ((error as { code?: string }).code === 'ER_DUP_ENTRY') throw new ConflictException('This short address is already used');
    throw error;
  }
}

@Controller('api/v1')
export class AcademyLearningController {
  constructor(private readonly db: DataSource) {}

  @UseGuards(AuthGuard('jwt'))
  @Get('academy/admission-requests/me')
  async admission(@Req() request: { user: { id: string } }) {
    const [row] = await this.db.query(`SELECT ${admissionFields} FROM academy_admission_requests a WHERE a.user_id = ?`, [request.user.id]);
    return success(row ?? null);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('academy/admission-requests')
  async apply(@Req() request: { user: { id: string } }, @Body() dto: AdmissionDto) {
    await this.db.query(`INSERT INTO academy_admission_requests(id,user_id,applicant_note) VALUES (UUID(), ?, ?)
      ON DUPLICATE KEY UPDATE applicant_note=IF(status='rejected', VALUES(applicant_note),applicant_note),
      reviewer_id=IF(status='rejected',NULL,reviewer_id), review_note=IF(status='rejected',NULL,review_note),
      reviewed_at=IF(status='rejected',NULL,reviewed_at), created_at=IF(status='rejected',NOW(),created_at),
      status=IF(status='rejected','pending',status)`, [request.user.id, dto.applicantNote ?? null]);
    return this.admission(request);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('academy/students/me')
  async student(@Req() request: { user: { id: string } }) {
    const [row] = await this.db.query(`SELECT ${studentFields} FROM academy_students s WHERE s.user_id = ?`, [request.user.id]);
    return success(row ?? null);
  }

  /** The program's title and introduction for its screen in the app. */
  @Get('programs/:slug')
  async program(@Param('slug') slug: string, @Query('channel') channel = 'mobile') {
    const type = programSlugType(slug);
    const [row] = type ? await this.db.query(`SELECT title, description, coverImageUrl FROM programs WHERE type = ? AND isActive = true AND ${channelColumn(channel)} = true`, [type]) : [];
    if (!row) throw new NotFoundException('Program not found');
    return { success: true, data: { slug, title: parsedJson(row.title), description: parsedJson(row.description), coverImage: row.coverImageUrl || null } };
  }

  /** The register button of the app opens WhatsApp with this number when a course has no registration link. */
  private async withWhatsapp(rows: Record<string, unknown>[]) {
    const [site] = await this.db.query('SELECT published FROM academy_site_content WHERE id = 1');
    const whatsappNumber = whatsappOf(site?.published);
    return rows.map((row) => ({ ...row, whatsappNumber }));
  }

  @Get('programs/:slug/courses')
  async courses(@Param('slug') slug: string, @Query('channel') channel = 'mobile') {
    const type = programSlugType(slug);
    if (!type) throw new NotFoundException('Program not found');
    return success(await this.withWhatsapp(await this.db.query(`SELECT ${courseFields} FROM academy_courses c JOIN programs p ON p.id = c.program_id
      WHERE p.type = ? AND p.isActive = true AND p.${channelColumn(channel)} = true AND c.status = 'published' ORDER BY c.display_order, c.slug`, [type])));
  }

  @Get('courses/:id')
  async course(@Param('id', ParseUUIDPipe) id: string, @Query('channel') channel = 'mobile') {
    const [row] = await this.db.query(`SELECT ${courseFields} FROM academy_courses c JOIN programs p ON p.id = c.program_id
      WHERE c.id = ? AND c.status = 'published' AND p.isActive = true AND p.${channelColumn(channel)} = true`, [id]);
    if (!row) throw new NotFoundException('Course not found');
    return success((await this.withWhatsapp([row]))[0]);
  }

  private async requireStudent(userId: string) {
    const [student] = await this.db.query(`SELECT id FROM academy_students WHERE user_id = ? AND status = 'active'`, [userId]);
    if (!student) throw new ForbiddenException('Academy admission required');
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('courses/:id/lessons')
  async lessons(@Param('id', ParseUUIDPipe) id: string, @Req() request: { user: { id: string } }, @Query('channel') channel = 'mobile') {
    await this.requireStudent(request.user.id);
    await this.course(id, channel);
    return success(await this.db.query(`SELECT ${lessonFields} FROM academy_lessons l WHERE l.course_id = ? AND l.status = 'published' ORDER BY l.display_order, l.slug`, [id]));
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('lessons/:id')
  async lesson(@Param('id', ParseUUIDPipe) id: string, @Req() request: { user: { id: string } }, @Query('channel') channel = 'mobile') {
    await this.requireStudent(request.user.id);
    const [row] = await this.db.query(`SELECT ${lessonFields} FROM academy_lessons l JOIN academy_courses c ON c.id = l.course_id JOIN programs p ON p.id = c.program_id
      WHERE l.id = ? AND l.status = 'published' AND c.status = 'published' AND p.isActive = true AND p.${channelColumn(channel)} = true`, [id]);
    if (!row) throw new NotFoundException('Lesson not found');
    return success(row);
  }
}

@Controller('api/v1/admin/academy')
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
export class AdminAcademyLearningController {
  constructor(private readonly db: DataSource, private readonly programsService: ProgramsService) {}

  @Get('admission-requests')
  async requests(@Query('status') status?: string) {
    if (status && !['pending', 'approved', 'rejected'].includes(status)) throw new BadRequestException('Invalid status');
    const items = await this.db.query(`SELECT ${admissionFields}, JSON_OBJECT('id', u.id, 'fullName', u.full_name, 'email', u.email) AS applicant
      FROM academy_admission_requests a JOIN users u ON u.id = a.user_id WHERE (? IS NULL OR a.status = ?) ORDER BY a.created_at DESC`, [status || null, status || null]);
    return success({ items });
  }

  @Post('admission-requests/:id/:action')
  async review(@Param('id', ParseUUIDPipe) id: string, @Param('action') action: string, @Req() request: { user: { id: string } }, @Body() dto: ReviewDto) {
    if (!['approve', 'reject', 'reopen'].includes(action)) throw new BadRequestException('Invalid action');
    return this.db.transaction(async manager => {
      const [row] = await manager.query('SELECT * FROM academy_admission_requests WHERE id = ? FOR UPDATE', [id]);
      if (!row) throw new NotFoundException('Admission request not found');
      const next = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'pending';
      if (row.status === next) return success(null);
      if (action !== 'reopen' && row.status !== 'pending') throw new ConflictException('Reopen the request before reviewing it again');
      await manager.query('UPDATE academy_admission_requests SET status = ?, reviewer_id = ?, review_note = ?, reviewed_at = now() WHERE id = ?', [next, request.user.id, dto.reviewNote ?? null, id]);
      if (next === 'approved') {
        await manager.query(`INSERT INTO academy_students(id,user_id,student_number) VALUES (UUID(),?,?) ON DUPLICATE KEY UPDATE status='active'`, [row.user_id, `TMA-${randomUUID()}`]);
      } else {
        await manager.query(`UPDATE academy_students SET status = 'deactivated' WHERE user_id = ?`, [row.user_id]);
      }
      return success(null);
    });
  }

  @Get('students')
  async students(@Query('search') search?: string) {
    const items = await this.db.query(`SELECT ${studentFields}, JSON_OBJECT('id', u.id, 'fullName', u.full_name, 'email', u.email) AS "user",
      CASE WHEN s.status = 'active' THEN (SELECT count(*) FROM academy_courses c JOIN programs p ON p.id = c.program_id WHERE c.status = 'published' AND p.isActive = true) ELSE 0 END AS "activeEnrollmentCount"
      FROM academy_students s JOIN users u ON u.id = s.user_id WHERE (? IS NULL OR LOWER(u.full_name) LIKE CONCAT('%',LOWER(?),'%') OR LOWER(u.email) LIKE CONCAT('%',LOWER(?),'%') OR LOWER(s.student_number) LIKE CONCAT('%',LOWER(?),'%')) ORDER BY s.approved_at DESC`, [search || null,search || null,search || null,search || null]);
    return success({ items });
  }

  @Patch('students/:id/status')
  async studentStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: StatusDto) {
    const [row] = await this.db.query(`SELECT a.status FROM academy_students s JOIN academy_admission_requests a ON a.user_id = s.user_id WHERE s.id = ?`, [id]);
    if (!row) throw new NotFoundException();
    if (dto.status === 'active' && row.status !== 'approved') throw new ConflictException('Admission must be approved first');
    await this.db.query('UPDATE academy_students SET status = ? WHERE id = ?', [dto.status, id]);
    return success(null);
  }

  @Get('courses/programs')
  async programs() {
    return success(await this.db.getRepository(ProgramEntity).find({ where: { isActive: true } }));
  }

  @Patch('courses/programs/:id/visibility')
  async programVisibility(@Param('id', ParseUUIDPipe) id: string, @Body() dto: VisibilityDto) {
    const result = await this.db.getRepository(ProgramEntity).update(id, dto);
    if (!result.affected) throw new NotFoundException('Program not found');
    return success(null);
  }

  @Patch('courses/programs/:id')
  async updateProgram(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ProgramDto) {
    const result = await this.db.getRepository(ProgramEntity).update(id, {
      title: { ...dto.title },
      description: { ...dto.description },
      ...(dto.coverImageUrl !== undefined && { coverImageUrl: (dto.coverImageUrl || null) as string }),
    });
    if (!result.affected) throw new NotFoundException('Program not found');
    return success(null);
  }

  @Get('courses/tracks')
  async tracks() {
    return success(await this.db.query('SELECT id, program_id AS "programId", slug, title FROM academy_tracks ORDER BY slug'));
  }

  @Get('courses')
  async courses() {
    return success(await this.db.query(`SELECT ${courseFields}, c.created_at AS "createdAt", c.updated_at AS "updatedAt",
      (SELECT COUNT(*) FROM academy_lessons l WHERE l.course_id = c.id) AS "lessonCount",
      (SELECT COUNT(*) FROM academy_lessons l WHERE l.course_id = c.id AND l.status = 'published') AS "publishedLessonCount"
      FROM academy_courses c ORDER BY c.display_order, c.slug`));
  }

  @Post('courses')
  async createCourse(@Body() dto: CourseDto) {
    await this.validateCourse(dto);
    const id = randomUUID();
    await uniqueSlug(this.db.query(`INSERT INTO academy_courses(id,program_id, track_id, slug, instructor_name, cover_image, promo_video_url, registration_url, display_order, status, translations, created_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,NOW(6),NOW(6))`, [id,dto.programId, dto.trackId ?? null, dto.slug, dto.instructorName ?? null, dto.coverImage || null, dto.promoVideoUrl || null, dto.registrationUrl || null, dto.displayOrder, dto.status, JSON.stringify(dto.translations)]));
    return success([{id}]);
  }

  @Patch('courses/:id')
  async updateCourse(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CourseDto) {
    if (!(await this.db.query('SELECT id FROM academy_courses WHERE id = ?', [id])).length) throw new NotFoundException();
    await this.validateCourse(dto);
    await uniqueSlug(this.db.query(`UPDATE academy_courses SET program_id=?, track_id=?, slug=?, instructor_name=?, cover_image=?, promo_video_url=?, registration_url=?, display_order=?, status=?, translations=?, updated_at=NOW(6) WHERE id=?`,
      [dto.programId, dto.trackId ?? null, dto.slug, dto.instructorName ?? null, dto.coverImage || null, dto.promoVideoUrl || null, dto.registrationUrl || null, dto.displayOrder, dto.status, JSON.stringify(dto.translations), id]));
    return success(null);
  }

  @Patch('courses/:id/status')
  async courseStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ContentStatusDto) {
    await this.requireRow('academy_courses', id);
    await this.db.query('UPDATE academy_courses SET status=?, updated_at=NOW(6) WHERE id=?', [dto.status, id]);
    return success(null);
  }

  /** Permanent, with all lessons; a published course has to be unpublished first. */
  @Delete('courses/:id')
  async deleteCourse(@Param('id', ParseUUIDPipe) id: string) {
    await this.requireRow('academy_courses', id);
    const result = await this.db.query(`DELETE FROM academy_courses WHERE id = ? AND status <> 'published'`, [id]);
    if (!result.affectedRows) throw new ConflictException('Unpublish the course before deleting it');
    return success(null);
  }

  private async requireRow(table: 'academy_courses' | 'academy_lessons', id: string) {
    if (!(await this.db.query(`SELECT id FROM ${table} WHERE id = ?`, [id])).length) throw new NotFoundException();
  }

  private async validateCourse(dto: CourseDto) {
    validateTranslations(dto.translations);
    if (!(await this.db.getRepository(ProgramEntity).findOneBy({ id: dto.programId, isActive: true }))) throw new BadRequestException('Invalid program');
    if (dto.trackId && !(await this.db.query('SELECT id FROM academy_tracks WHERE id = ? AND program_id = ?', [dto.trackId, dto.programId])).length) throw new BadRequestException('Invalid track');
  }

  @Get('courses/:id/lessons')
  async lessons(@Param('id', ParseUUIDPipe) id: string) {
    return success(await this.db.query(`SELECT ${lessonFields} FROM academy_lessons l WHERE l.course_id = ? ORDER BY l.display_order, l.slug`, [id]));
  }

  @Post('courses/:id/lessons')
  async createLesson(@Param('id', ParseUUIDPipe) id: string, @Body() dto: LessonDto) {
    validateTranslations(dto.translations);
    if (!(await this.db.query('SELECT id FROM academy_courses WHERE id = ?', [id])).length) throw new NotFoundException();
    const lessonId = randomUUID();
    await uniqueSlug(this.db.query(`INSERT INTO academy_lessons(id,course_id, slug, display_order, status, translations, video_url, attachments)
      VALUES (?,?,?,?,?,?,?,?)`, [lessonId,id, dto.slug, dto.displayOrder, dto.status, JSON.stringify(dto.translations), dto.videoUrl ?? null, JSON.stringify(dto.attachments ?? [])]));
    return success([{id:lessonId}]);
  }

  @Patch('courses/:id/lessons/reorder')
  async reorderLessons(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReorderDto) {
    return this.db.transaction(async manager => {
      const rows: { id: string }[] = await manager.query('SELECT id FROM academy_lessons WHERE course_id = ? FOR UPDATE', [id]);
      const sent = new Set(dto.lessonIds);
      if (rows.length !== sent.size || rows.some(row => !sent.has(row.id))) throw new ConflictException('The lessons of this course changed; reload and try again');
      for (const [position, lessonId] of dto.lessonIds.entries()) {
        await manager.query('UPDATE academy_lessons SET display_order = ? WHERE id = ?', [position, lessonId]);
      }
      return success(null);
    });
  }

  @Patch('lessons/:id')
  async updateLesson(@Param('id', ParseUUIDPipe) id: string, @Body() dto: LessonDto) {
    validateTranslations(dto.translations);
    if (!(await this.db.query('SELECT id FROM academy_lessons WHERE id = ?', [id])).length) throw new NotFoundException();
    await uniqueSlug(this.db.query(`UPDATE academy_lessons SET slug=?, display_order=?, status=?, translations=?, video_url=?, attachments=? WHERE id=?`,
      [dto.slug, dto.displayOrder, dto.status, JSON.stringify(dto.translations), dto.videoUrl ?? null, JSON.stringify(dto.attachments ?? []), id]));
    return success(null);
  }

  @Patch('lessons/:id/status')
  async lessonStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ContentStatusDto) {
    await this.requireRow('academy_lessons', id);
    await this.db.query('UPDATE academy_lessons SET status=? WHERE id=?', [dto.status, id]);
    return success(null);
  }

  @Delete('lessons/:id')
  async deleteLesson(@Param('id', ParseUUIDPipe) id: string) {
    await this.requireRow('academy_lessons', id);
    await this.db.query('DELETE FROM academy_lessons WHERE id = ?', [id]);
    return success(null);
  }
}
