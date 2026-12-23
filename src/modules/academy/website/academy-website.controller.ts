import { BadRequestException, Body, Controller, ForbiddenException, Get, Headers, HttpCode, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Put, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsIn, IsObject, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import type { Response } from 'express';
import { DataSource } from 'typeorm';
import { createHash, randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { EventsMediaStorageService, UploadedEventFile } from '../../events/services/events-media-storage.service';
import { academyDefaultContent } from '../../../database/seeds/academy-default-content';
import { AdminRolesGuard } from '../../../common/guards/admin-roles.guard';

class SubmissionDto {
  @IsIn(['contact', 'prayer', 'donation']) type: string;
  @IsString() @MaxLength(120) name: string;
  @IsOptional() @IsString() @MaxLength(160) email?: string;
  @IsOptional() @IsString() @MaxLength(180) churchCity?: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(2000) prayerRequest?: string;
  @IsOptional() @IsString() @MaxLength(4000000) donationProof?: string;
  @IsIn(['en', 'ar', 'de']) language: string;
}
class ContentDto {
  @IsObject() content: Record<string, unknown>;
}
class ReviewDto {
  @IsIn(['new', 'in_progress', 'resolved']) status: string;
  @IsOptional() @IsUUID() assignedTo?: string | null;
  @IsOptional() @IsString() @MaxLength(4000) internalNotes?: string;
}

function validateContent(content: Record<string, unknown>) {
  function visit(value:unknown, sample:unknown, path:string) {
    if(value===null || value===undefined)return;
    if(Array.isArray(sample)) {
      if(!Array.isArray(value))throw new BadRequestException(`${path} must be an array`);
      if(sample.length)value.forEach((item,index)=>visit(item,sample[0],`${path}.${index}`));
    } else if(sample && typeof sample==='object') {
      if(!value||typeof value!=='object'||Array.isArray(value))throw new BadRequestException(`${path} must be an object`);
      for(const [key,entry] of Object.entries(value))visit(entry,(sample as Record<string,unknown>)[key],`${path}.${key}`);
    } else if(sample!==undefined && typeof value!==typeof sample) {
      throw new BadRequestException(`${path} has an invalid value`);
    }
    if(typeof value==='string' && /(?:url|href|image|link)$/i.test(path.split('.').at(-1)??'') && /^(?:javascript|vbscript|file|data(?!:image\/(?:png|jpeg|webp|gif);base64,)):/i.test(value.trim()))throw new BadRequestException(`${path} has an unsupported URL`);
  }
  visit(content,academyDefaultContent,'content');
}

// Content saved before these sections existed still shows them, filled in, in the editor.
export function withSiteDefaults(content: Record<string, any> | null | undefined) {
  if (!content) return content;
  const { siteImages, siteText, donationSettings } = academyDefaultContent;
  const donations = content.donationSettings;
  return {
    ...content,
    ...(content.heroVideo ? { heroVideo: { posterFit: 'cover', ...content.heroVideo } } : {}),
    ...(donations && !donations.translations ? { donationSettings: { ...donations, translations: { ...donationSettings.translations, ar: { title: donations.title, intro: donations.intro } } } } : {}),
    siteImages: { ...siteImages, ...content.siteImages },
    siteText: Object.fromEntries(Object.entries(siteText).map(([language, text]) => [language, { ...text, ...content.siteText?.[language] }])),
  };
}

// MariaDB exposes JSON columns as strings through raw SQL, while MySQL may decode them.
function hydrateJson(row: Record<string, any> | undefined) {
  if (!row) return row;
  for (const key of ['published','draft','content','title','description','location','payload']) {
    if (typeof row[key] === 'string') row[key] = JSON.parse(row[key]);
  }
  if (row.hasDonationProof !== undefined) row.hasDonationProof = Boolean(Number(row.hasDonationProof));
  return row;
}

@Controller('api/v1/academy/website')
export class AcademyWebsiteController {
  constructor(private readonly db: DataSource, private readonly mediaStorage: EventsMediaStorageService) {}

  @Get('shared-content')
  async sharedContent(@Query('channel') channel = 'website') {
    if (channel !== 'website' && channel !== 'mobile') throw new BadRequestException('Invalid channel');
    const column = channel === 'website' ? 'visible_on_website' : 'visible_on_mobile';
    const events = await this.db.query(`SELECT id,title,description,start_at AS "startAt",end_at AS "endAt",location,cover_image AS "coverImage",registration_url AS "registrationUrl" FROM events WHERE status='published' AND ${column}=true ORDER BY start_at IS NULL,start_at,id`);
    const programs = await this.db.query(`SELECT id,type,title,description,coverImageUrl, CASE WHEN type='built_on_the_rock' THEN 'built-on-rock' ELSE replace(type,'_','-') END AS slug FROM programs WHERE isActive=true AND ${column}=true ORDER BY createdAt,id`);
    const [row] = await this.db.query('SELECT published FROM academy_site_content WHERE id=1');
    const snapshot = hydrateJson(row)?.published ?? {};
    const sections: Record<string, unknown> = {};
    for (const key of ['articleContent','articleTopics','dailyDevotional','openHeavens']) {
      if (snapshot.visibility?.[key]?.[channel] !== false && snapshot[key] !== undefined) sections[key] = snapshot[key];
    }
    return { success: true, data: { events: events.map(hydrateJson), programs: programs.map(hydrateJson), ...sections } };
  }

  @Get('content')
  async content() {
    const [row] = await this.db.query('SELECT published FROM academy_site_content WHERE id = 1');
    hydrateJson(row);
    if (!row?.published) return { success: true, data: null, unpublished: Boolean(row) };
    const shared = (await this.sharedContent('website')).data;
    const mappings = await this.db.query('SELECT legacy_id,event_id FROM academy_legacy_events');
    const mapped = new Set(mappings.map(item => item.legacy_id));
    const legacyEvents = Array.isArray(row.published.events) ? row.published.events.filter(event => !mapped.has(event.id)) : [];
    const canonical = shared.events.map(event => {
      const legacyId = mappings.find(item => item.event_id === event.id)?.legacy_id;
      const legacy = Array.isArray(row.published.events) ? row.published.events.find(item => item.id === legacyId) : undefined;
      const localized = Object.fromEntries(['en','ar','de'].map(locale => [locale, {
        title: event.title?.[locale] ?? event.title?.en ?? '',
        description: event.description?.[locale] ?? event.description?.en ?? '',
        location: event.location?.[locale] ?? event.location?.en ?? '',
        date: event.startAt ? new Date(event.startAt).toISOString().slice(0, 10) : legacy?.translations?.[locale]?.date ?? legacy?.date ?? '',
      }]));
      return { id: event.id, ...localized.en, link: event.registrationUrl ?? '', image: event.coverImage ?? '/images/events-hall.jpg', videoUrl: legacy?.videoUrl ?? '', translations: localized };
    });
    const websiteContent = { ...row.published };
    for (const key of ['articleContent','articleTopics','dailyDevotional','openHeavens']) {
      if (websiteContent.visibility?.[key]?.website === false) delete websiteContent[key];
    }
    return { success: true, data: { ...websiteContent, events: [...canonical, ...legacyEvents], sharedPrograms: shared.programs } };
  }

  @Get('preview/:token')
  async preview(@Param('token') token:string) {
    if (!/^[a-f0-9]{64}$/.test(token)) throw new NotFoundException('Preview expired or unavailable');
    const digest=createHash('sha256').update(token).digest('hex');
    const [row] = await this.db.query('SELECT content FROM academy_site_previews WHERE token_hash=? AND expires_at>now()',[digest]);
    if (!row) throw new NotFoundException('Preview expired or unavailable');
    return { success:true, data:hydrateJson(row).content };
  }

  @Post('submissions')
  @HttpCode(201)
  async submission(@Body() dto: SubmissionDto) {
    const email = dto.email?.trim() ?? '';
    const name = dto.name.trim();
    if (name.length < 2 || (dto.type !== 'prayer' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
        (dto.type === 'prayer' && !dto.prayerRequest?.trim()) ||
        (dto.type === 'donation' && (dto.phone?.trim().length ?? 0) < 5)) {
      throw new BadRequestException('Invalid submission');
    }
    if (dto.donationProof && (dto.type !== 'donation' || !/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(dto.donationProof))) {
      throw new BadRequestException('Invalid donation proof');
    }
    const payload = { ...dto, name, email };
    await this.db.query('INSERT INTO academy_inbox(id,type, payload) VALUES (UUID(), ?, ?)', [dto.type, JSON.stringify(payload)]);
    return { success: true };
  }

  @Get('files/:filename')
  async file(@Param('filename') filename:string,@Res() response:Response) {
    const [row]=await this.db.query('SELECT filename FROM academy_website_files WHERE filename=?',[filename]);
    if(!row)throw new NotFoundException('Media not found');
    response.set('X-Content-Type-Options','nosniff');
    response.sendFile(this.mediaStorage.getStoredFilePath(filename));
  }

  @Get('media/:filename')
  async media(@Param('filename') filename: string, @Headers('range') range: string | undefined, @Res() response: Response) {
    if (!/^[\w-]+\.(mp4|m4v|mov|webm|ogv|mpeg|mpg)$/i.test(filename)) throw new NotFoundException();
    const [row] = await this.db.query('SELECT octet_length(bytes) AS size FROM academy_legacy_media WHERE filename = ?', [filename]);
    if (!row) throw new NotFoundException();
    const size = Number(row.size);
    const extension = filename.split('.').pop()?.toLowerCase();
    const mime = { mp4: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', mov: 'video/quicktime', m4v: 'video/x-m4v', mpeg: 'video/mpeg', mpg: 'video/mpeg' };
    response.set('Content-Type', mime[extension] ?? 'application/octet-stream');
    response.set('X-Content-Type-Options', 'nosniff');
    response.set('Accept-Ranges', 'bytes');
    let start = 0;
    let end = size - 1;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match && (match[1] || match[2])) {
        if (match[1]) {
          start = Number(match[1]);
          end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
        } else {
          start = Math.max(size - Number(match[2]), 0);
        }
      }
      if (!match || (!match[1] && !match[2]) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size) {
        response.set('Content-Range', `bytes */${size}`).status(416).end();
        return;
      }
      response.set('Content-Range', `bytes ${start}-${end}/${size}`).status(206);
    }
    const [media] = await this.db.query('SELECT SUBSTRING(bytes,?,?) AS bytes FROM academy_legacy_media WHERE filename = ?', [start + 1, Math.max(end - start + 1, 0), filename]);
    response.send(media.bytes);
  }

}

@Controller('api/v1/admin/academy/website')
@UseGuards(AuthGuard('jwt'), AdminRolesGuard)
export class AdminAcademyWebsiteController {
  constructor(private readonly db: DataSource, private readonly config: ConfigService, private readonly mediaStorage: EventsMediaStorageService) {}

  @Post('media')
  @UseInterceptors(FileInterceptor('file',{limits:{fileSize:100*1024*1024},fileFilter:(_req,file,callback)=>{
    if(!EventsMediaStorageService.supportsCoverageType(file.mimetype))return callback(new BadRequestException('Unsupported image or video format'),false);
    callback(null,true);
  }}))
  async upload(@UploadedFile() file:UploadedEventFile|undefined,@Req() request:{user:{id:string}}) {
    if(!file)throw new BadRequestException('A media file is required');
    const saved=await this.mediaStorage.save(file,EventsMediaStorageService.coverageTypeForMime(file.mimetype));
    try{await this.db.query('INSERT INTO academy_website_files(filename,uploaded_by) VALUES(?,?)',[saved.filename,request.user.id]);}catch(error){await this.mediaStorage.removeByUrl(saved.mediaUrl).catch(()=>undefined);throw error;}
    const base=this.config.get<string>('PUBLIC_API_URL','http://localhost:3000').replace(/\/+$/,'');
    return {success:true,data:{mediaUrl:`${base}/api/v1/academy/website/files/${saved.filename}`}};
  }

  @Get('content')
  async content() {
    const [row] = await this.db.query('SELECT draft, published, updated_at AS "updatedAt", published_at AS "publishedAt" FROM academy_site_content WHERE id = 1');
    hydrateJson(row);
    return { success: true, data: row ? { ...row, draft: withSiteDefaults(row.draft), published: withSiteDefaults(row.published) } : null };
  }

  @Put('content')
  async save(@Body() dto: ContentDto) {
    validateContent(dto.content);
    await this.db.query(`INSERT INTO academy_site_content(id, draft) VALUES (1, ?)
      ON DUPLICATE KEY UPDATE draft = VALUES(draft), updated_at = NOW(), site_seed=false`, [JSON.stringify(dto.content)]);
    return this.content();
  }

  @Post('content/preview')
  async createPreview(@Body() dto:ContentDto) {
    validateContent(dto.content);
    const token=randomBytes(32).toString('hex');
    const digest=createHash('sha256').update(token).digest('hex');
    await this.db.transaction(async manager=>{
      await manager.query('DELETE FROM academy_site_previews WHERE expires_at<=now()');
      await manager.query(`INSERT INTO academy_site_previews(token_hash,content,expires_at) VALUES(?,?,DATE_ADD(NOW(),INTERVAL 15 MINUTE))`,[digest,JSON.stringify(dto.content)]);
    });
    const url=new URL(this.config.get<string>('ACADEMY_PUBLIC_URL','http://localhost:3001'));
    url.searchParams.set('preview',token);
    return {success:true,data:{url:url.toString()}};
  }

  @Post('content/publish')
  async publish() {
    const rows = await this.db.query('UPDATE academy_site_content SET published = draft, published_at = now(), site_seed=false WHERE id = 1');
    if (!rows.affectedRows) throw new NotFoundException('No saved draft');
    return this.content();
  }

  @Post('content/unpublish')
  async unpublish() {
    await this.db.query('UPDATE academy_site_content SET published = NULL, published_at = NULL, site_seed=false WHERE id = 1');
    return this.content();
  }

  @Get('inbox')
  async inbox(@Query('type') type?: string, @Query('status') status?: string, @Query('page') page = '1', @Query('limit') limit = '20') {
    if (type && !['contact', 'prayer', 'donation'].includes(type)) throw new BadRequestException('Invalid type');
    if (status && !['new', 'in_progress', 'resolved'].includes(status)) throw new BadRequestException('Invalid status');
    const current=Number(page), size=Number(limit);
    if(!Number.isSafeInteger(current)||current<1||!Number.isSafeInteger(size)||size<1||size>100)throw new BadRequestException('Invalid pagination');
    const filters=[type||null,type||null,status||null,status||null];
    const [count]=await this.db.query('SELECT count(*) AS total FROM academy_inbox WHERE (? IS NULL OR type=?) AND (? IS NULL OR status=?)',filters);
    const data=await this.db.query(`SELECT id,type,JSON_REMOVE(payload,'$.donationProof') AS payload,(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(payload,'$.donationProof')),'')<>'') AS "hasDonationProof",status,assigned_to AS "assignedTo",internal_notes AS "internalNotes",created_at AS "createdAt" FROM academy_inbox WHERE (? IS NULL OR type=?) AND (? IS NULL OR status=?) ORDER BY created_at DESC,id LIMIT ? OFFSET ?`,[...filters,size,(current-1)*size]);
    return { success:true,data:data.map(hydrateJson),pagination:{page:current,limit:size,total:Number(count.total),totalPages:Math.ceil(Number(count.total)/size)} };
  }

  @Get('legacy-accounts')
  async legacyAccounts() {
    return {success:true,data:await this.db.query(`SELECT l.legacy_id AS "legacyId",l.email,l.status,u.id AS "matchingUserId",u.email_verified_at AS "verifiedAt" FROM academy_legacy_accounts l LEFT JOIN users u ON u.email=l.email WHERE l.status IN ('needs_review','legacy_admin') ORDER BY l.imported_at`)};
  }

  @Post('legacy-accounts/:legacyId/link')
  async linkAccount(@Param('legacyId') legacyId:string,@Req() request:{user:{id:string;role:string}}) {
    if(request.user.role!=='super_admin')throw new ForbiddenException('Super administrator required');
    return this.db.transaction(async manager=>{
      const [legacy]=await manager.query('SELECT email,status FROM academy_legacy_accounts WHERE legacy_id=? FOR UPDATE',[legacyId]);
      if(!legacy)throw new NotFoundException();
      const [user]=await manager.query(`SELECT id,role,email_verified_at FROM users WHERE email=? AND status='active'`,[legacy.email]);
      if(!user?.email_verified_at || (legacy.status==='legacy_admin' && !['admin','super_admin'].includes(user.role)))throw new BadRequestException('A verified matching account with the appropriate role is required');
      await manager.query(`UPDATE academy_legacy_accounts SET user_id=?,status='imported',payload=JSON_REMOVE(payload,'$.salt','$.passwordHash') WHERE legacy_id=?`,[user.id,legacyId]);
      return {success:true};
    });
  }

  @Get('inbox/assignees')
  async assignees() {
    return { success: true, data: await this.db.query(`SELECT id, full_name AS "fullName" FROM users WHERE role IN ('admin', 'super_admin') AND status = 'active' ORDER BY full_name`) };
  }

  @Get('inbox/:id/proof')
  async proof(@Param('id', ParseUUIDPipe) id: string) {
    const [row] = await this.db.query(`SELECT JSON_UNQUOTE(JSON_EXTRACT(payload,'$.donationProof')) AS proof FROM academy_inbox WHERE id = ? AND type = 'donation'`, [id]);
    if (!row) throw new NotFoundException();
    return { success: true, data: row.proof };
  }

  @Patch('inbox/:id')
  async review(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReviewDto) {
    if (dto.assignedTo) {
      const [admin] = await this.db.query(`SELECT id FROM users WHERE id = ? AND role IN ('admin', 'super_admin') AND status = 'active'`, [dto.assignedTo]);
      if (!admin) throw new BadRequestException('Assignee must be an active administrator');
    }
    const [row] = await this.db.query('SELECT id FROM academy_inbox WHERE id = ?', [id]);
    if (!row) throw new NotFoundException();
    await this.db.query(`UPDATE academy_inbox SET status = ?, assigned_to = CASE WHEN ? THEN ? ELSE assigned_to END,
      internal_notes = COALESCE(?, internal_notes), updated_at = now() WHERE id = ?`, [dto.status, dto.assignedTo !== undefined, dto.assignedTo ?? null, dto.internalNotes ?? null,id]);
    return { success: true };
  }
}
