import { createHash, randomUUID } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { AppDataSource } from './data-source';
import { extractEmbeddedMedia } from './legacy-embedded-media';
import { EventsMediaStorageService } from '../modules/events/services/events-media-storage.service';
import { withMysqlLock } from './mysql-lock';
import { UserEntity } from '../modules/users/entities/user.entity';
import { UserPreferencesEntity } from '../modules/users/entities/user-preferences.entity';
import { AccountStatus, UserRole } from '../common/enums/roles.enum';
import { UserLanguage } from '../common/enums/user-language.enum';

interface LegacyUser {
  id: string;
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface LegacyMessage extends Record<string, unknown> {
  id: string;
  type?: 'contact' | 'prayer' | 'donation';
  createdAt: string;
}

async function optionalJson(directory: string, filename: string): Promise<unknown> {
  const path = resolve(directory, filename);
  try {
    const info = await lstat(path);
    if (!info.isFile()) throw new Error(`${filename} must be a regular file`);
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw new Error(`Cannot read or parse ${filename}`);
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function date(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function email(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 255 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function legacyUsers(value: unknown): LegacyUser[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error('users.json must contain an array');
  const ids = new Set<string>();
  return value.map((user, index) => {
    if (!object(user) || typeof user.id !== 'string' || !user.id || ids.has(user.id) ||
        typeof user.name !== 'string' || !user.name.trim() || user.name.trim().length > 150 ||
        !email(user.email) || !date(user.createdAt) || typeof user.salt !== 'string' ||
        !/^[A-Za-z0-9+/]{22}==$/.test(user.salt) || typeof user.passwordHash !== 'string' ||
        !/^[A-Za-z0-9+/]{43}=$/.test(user.passwordHash)) {
      throw new Error(`Invalid or duplicate user in users.json at index ${index}`);
    }
    ids.add(user.id);
    return user as unknown as LegacyUser;
  });
}

function legacyMessages(value: unknown): LegacyMessage[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error('messages.json must contain an array');
  const ids = new Set<string>();
  return value.map((message, index) => {
    if (!object(message) || typeof message.id !== 'string' || !message.id || ids.has(message.id) ||
        !date(message.createdAt) || (message.type !== undefined && !['contact', 'prayer', 'donation'].includes(String(message.type)))) {
      throw new Error(`Invalid or duplicate message at index ${index}`);
    }
    ids.add(message.id);
    return message as LegacyMessage;
  });
}

async function inspectExport(directory: string) {
  const [content, userData, messageData, admin] = await Promise.all([
    optionalJson(directory, 'content.json'), optionalJson(directory, 'users.json'),
    optionalJson(directory, 'messages.json'), optionalJson(directory, 'admin.json'),
  ]);
  if (content !== undefined && content !== null && !object(content)) throw new Error('content.json must contain an object');
  if (admin !== undefined && (!object(admin) || !email(admin.email))) throw new Error('Invalid admin.json');
  const users = legacyUsers(userData);
  const messages = legacyMessages(messageData);
  const uploads = resolve(directory, 'uploads');
  let filenames: string[] = [];
  try {
    if (!(await lstat(uploads)).isDirectory()) throw new Error('uploads must be a directory');
    filenames = (await readdir(uploads)).sort();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const media = [];
  for (const filename of filenames) {
    if (basename(filename) !== filename || !/^[\w.-]+$/.test(filename)) throw new Error('Invalid media filename');
    const path = resolve(uploads, filename);
    const info = await lstat(path);
    if (!info.isFile()) throw new Error('Uploads must contain regular files only');
    if (info.size > 250 * 1024 * 1024) throw new Error('A media file exceeds the legacy upload limit');
    media.push({ filename, path, bytes: info.size });
  }
  if ([content, userData, messageData, admin].every(value => value === undefined) && !media.length) {
    throw new Error('No Academy export files found. Provide the original .data directory.');
  }
  return { content, users, messages, admin, media };
}

async function main() {
  const args = process.argv.slice(2);
  const directoryArg = args.find(arg => !arg.startsWith('--'));
  if (!directoryArg || args.some(arg => arg.startsWith('--') && arg !== '--apply')) {
    throw new Error('Usage: npm run academy:import -- /path/to/.data [--apply]');
  }
  const data = await inspectExport(resolve(directoryArg));
  const extension: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };
  const apiUrl = (process.env.PUBLIC_API_URL ?? '').replace(/\/+$/, '');
  const embedded = extractEmbeddedMedia(data.content, media => {
    if (!extension[media.mimetype]) throw new Error(`Unsupported embedded media type: ${media.mimetype}`);
    return `${apiUrl}/api/v1/academy/website/files/${media.id}.${extension[media.mimetype]}`;
  });
  data.content = embedded.content;
  console.log(JSON.stringify({
    mode: args.includes('--apply') ? 'import' : 'validation only',
    content: Boolean(data.content), users: data.users.length, messages: data.messages.length,
    legacyAdmin: Boolean(data.admin), media: data.media.length,
    mediaBytes: data.media.reduce((sum, entry) => sum + entry.bytes, 0),
    embeddedMedia: embedded.media.length,
    embeddedMediaBytes: embedded.media.reduce((sum, entry) => sum + entry.buffer.length, 0),
  }, null, 2));
  if (!args.includes('--apply')) return;
  if (embedded.media.length && (!apiUrl || !process.env.EVENTS_UPLOADS_DIR)) {
    throw new Error('Set PUBLIC_API_URL and EVENTS_UPLOADS_DIR to the API values before importing embedded media.');
  }
  await AppDataSource.initialize();
  try {
    await withMysqlLock(AppDataSource, 'academy-import', async manager => {
      const storage = new EventsMediaStorageService(new ConfigService());
      for (const media of embedded.media) {
        const { filename } = await storage.save(media, EventsMediaStorageService.coverageTypeForMime(media.mimetype), media.id);
        await manager.query('INSERT INTO academy_website_files(filename) VALUES (?) ON DUPLICATE KEY UPDATE filename=VALUES(filename)', [filename]);
      }
      if (data.content) {
        // The imported events replace the sample event of a new installation.
        const [site] = await manager.query('SELECT site_seed FROM academy_site_content WHERE id=1');
        if (Number(site?.site_seed)) await manager.query(`DELETE FROM academy_website_events WHERE legacy_id='opening-conference' AND updated_at=created_at`);
        await manager.query(`INSERT INTO academy_site_content (id, draft, published, published_at)
          VALUES (1, ?, ?, NOW()) ON DUPLICATE KEY UPDATE draft=IF(site_seed,VALUES(draft),draft), published=IF(site_seed,VALUES(published),published), published_at=IF(site_seed,VALUES(published_at),published_at), site_seed=false`, [JSON.stringify(data.content), JSON.stringify(data.content)]);
      }
      if (object(data.content) && Array.isArray(data.content.events)) {
        const [administrator] = await manager.query(`SELECT id FROM users WHERE role IN ('super_admin','admin') AND status='active' ORDER BY (role='super_admin') DESC,created_at LIMIT 1`);
        if (!administrator && data.content.events.length) throw new Error('Create a Timotheus administrator before importing legacy events.');
        for (const event of data.content.events) {
          if (!object(event) || typeof event.id !== 'string' || !event.id) throw new Error('Legacy events need a stable id');
          if ((await manager.query('SELECT event_id FROM academy_legacy_events WHERE legacy_id=?',[event.id])).length) continue;
          const copyFor = (key: string) => Object.fromEntries(['en','ar','de'].map(locale => {
            const value = object(event.translations) && object(event.translations[locale]) ? event.translations[locale][key] : undefined;
            return [locale, typeof value === 'string' ? value : typeof event[key] === 'string' ? event[key] : ''];
          }));
          const title = copyFor('title');
          const dateCandidate = typeof event.date === 'string' && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(event.date) && Number.isFinite(Date.parse(event.date)) ? new Date(event.date) : null;
          const matches = await manager.query('SELECT id FROM events WHERE JSON_CONTAINS(title,?) AND JSON_CONTAINS(?,title) AND start_at <=> ?',[JSON.stringify(title),JSON.stringify(title),dateCandidate]);
          if (matches.length > 1) throw new Error('Ambiguous matching legacy event; review duplicate events before importing.');
          const eventId = matches[0]?.id ?? randomUUID();
          if (!matches.length) {
            await manager.query(`INSERT INTO events(id,title,description,location,start_at,registration_url,cover_image,status,created_by,visible_on_website,visible_on_mobile)
              VALUES(?,?,?,?,?,?,?,'published',?,true,true)`,[eventId,JSON.stringify(title),JSON.stringify(copyFor('description')),JSON.stringify(copyFor('location')),dateCandidate,typeof event.link==='string'?event.link:null,typeof event.image==='string' && event.image ? new URL(event.image,process.env.ACADEMY_PUBLIC_URL??'http://localhost:3001').toString() : null,administrator.id]);
          }
          await manager.query('INSERT INTO academy_legacy_events(legacy_id,event_id) VALUES(?,?)',[event.id,eventId]);
          await manager.query(`INSERT IGNORE INTO academy_website_files(filename) SELECT SUBSTRING_INDEX(cover_image,'/',-1) FROM events WHERE id=? AND cover_image LIKE '%/api/v1/events-media/%'`,[eventId]);
          await manager.query(`INSERT IGNORE INTO academy_website_events(id,legacy_id,status,title,description,location,date_text,start_at,image,video_url,link,created_by)
            SELECT id,?,'published',title,description,COALESCE(location,?),?,start_at,REPLACE(cover_image,'/api/v1/events-media/','/api/v1/academy/website/files/'),?,registration_url,created_by FROM events WHERE id=?`,
            [event.id,JSON.stringify(copyFor('location')),JSON.stringify(dateCandidate ? { en: '', ar: '', de: '' } : copyFor('date')),typeof event.videoUrl==='string'&&event.videoUrl?event.videoUrl:null,eventId]);
        }
      }
      for (const legacy of data.users) {
        const existing = await manager.query('SELECT legacy_id FROM academy_legacy_accounts WHERE legacy_id = ?', [legacy.id]);
        if (existing.length) continue;
        const normalizedEmail = legacy.email.trim().toLowerCase();
        const matching = await manager.findOne(UserEntity, { where: { email: normalizedEmail } });
        if (matching) {
          // The old website did not verify email ownership. Preserve collision data for review.
          await manager.query(`INSERT INTO academy_legacy_accounts (legacy_id, email, status, payload)
            VALUES (?, ?, 'needs_review', ?)`, [legacy.id, normalizedEmail, JSON.stringify(legacy)]);
          continue;
        }
        const user = await manager.save(UserEntity, manager.create(UserEntity, {
          fullName: legacy.name.trim(), email: normalizedEmail,
          passwordHash: `academy-pbkdf2$120000$${legacy.salt}$${legacy.passwordHash}`,
          role: UserRole.STUDENT, status: AccountStatus.ACTIVE, createdAt: new Date(legacy.createdAt),
        }));
        await manager.save(UserPreferencesEntity, { userId: user.id, language: UserLanguage.ENGLISH });
        await manager.query(`INSERT INTO academy_legacy_accounts (legacy_id, email, user_id, status, payload)
          VALUES (?, ?, ?, 'imported', ?)`, [legacy.id, normalizedEmail, user.id,
          JSON.stringify({ id: legacy.id, name: legacy.name, email: legacy.email, createdAt: legacy.createdAt })]);
      }
      if (object(data.admin)) {
        // Academy administrator access is reviewed against existing Timotheus admin roles.
        await manager.query(`INSERT INTO academy_legacy_accounts (legacy_id, email, status, payload)
          VALUES ('legacy-admin', ?, 'legacy_admin', ?) ON DUPLICATE KEY UPDATE legacy_id=VALUES(legacy_id)`,
          [String(data.admin.email).trim().toLowerCase(), JSON.stringify({ email: data.admin.email, createdAt: data.admin.createdAt })]);
      }
      for (const message of data.messages) {
        await manager.query(`INSERT INTO academy_inbox (id, legacy_id, type, payload, created_at)
          VALUES (UUID(), ?, ?, ?, ?) ON DUPLICATE KEY UPDATE legacy_id=VALUES(legacy_id)`,
          [message.id, message.type ?? 'contact', JSON.stringify(message), new Date(message.createdAt)]);
      }
      for (const entry of data.media) {
        const bytes = await readFile(entry.path);
        const digest = createHash('sha256').update(bytes).digest('hex');
        const existing = await manager.query('SELECT sha256 FROM academy_legacy_media WHERE filename = ?', [entry.filename]);
        if (existing.length) {
          if (existing[0].sha256 !== digest) throw new Error(`Media conflict: ${entry.filename}`);
          continue;
        }
        await manager.query('INSERT INTO academy_legacy_media (filename, sha256, bytes) VALUES (?, ?, ?)', [entry.filename, digest, bytes]);
      }
    });
    const review = await AppDataSource.query(`SELECT status, COUNT(*) AS count FROM academy_legacy_accounts GROUP BY status ORDER BY status`);
    console.log('Import finished. Account review summary:', review);
  } finally {
    await AppDataSource.destroy();
  }
}

main().catch(error => {
  // Avoid printing database query parameters or user records.
  console.error(error instanceof Error ? error.message : 'Academy import failed');
  process.exitCode = 1;
});
