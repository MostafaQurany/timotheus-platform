import { createHash } from 'node:crypto';
import { MigrationInterface, QueryRunner } from 'typeorm';

const locales = ['en', 'ar', 'de'];
const parse = (value: unknown) => (typeof value === 'string' ? JSON.parse(value) : value);

/** Gives the website its own events. The mobile app keeps the `events` table. */
export class WebsiteEvents1798400000000 implements MigrationInterface {
  transaction = false;

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS academy_website_events (
        id varchar(36) PRIMARY KEY, legacy_id varchar(255) COLLATE utf8mb4_bin UNIQUE,
        status varchar(16) NOT NULL DEFAULT 'draft', title JSON NOT NULL, description JSON NOT NULL, location JSON NOT NULL, date_text JSON NOT NULL,
        start_at datetime(6), end_at datetime(6), image longtext, video_url text, link text, created_by varchar(36),
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY academy_website_events_status_idx (status, start_at),
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    // Visitors must see the same events before and after this migration. INSERT IGNORE lets an interrupted run repeat.
    const [site] = await queryRunner.query('SELECT draft, published FROM academy_site_content WHERE id = 1');
    const content = parse(site?.published) ?? parse(site?.draft) ?? {};
    const old: any[] = Array.isArray(content.events) ? content.events.filter((event: any) => event?.id) : [];
    const mappings: { legacy_id: string; event_id: string }[] = await queryRunner.query('SELECT legacy_id, event_id FROM academy_legacy_events');
    const copyOf = (event: any, key: string) =>
      Object.fromEntries(locales.map((locale) => [locale, String(event?.translations?.[locale]?.[key] ?? event?.[key] ?? '')]));

    for (const event of await queryRunner.query('SELECT * FROM events WHERE visible_on_website = true')) {
      // The app serves its own uploads only while its event is published, so the website needs its own address for the file.
      const file = /\/api\/v1\/events-media\/([\w-]+\.\w+)$/.exec(event.cover_image ?? '')?.[1];
      if (file) await queryRunner.query('INSERT IGNORE INTO academy_website_files(filename) VALUES(?)', [file]);
      const legacyId = mappings.find((item) => item.event_id === event.id)?.legacy_id ?? null;
      const legacy = old.find((item) => item.id === legacyId);
      await this.add(queryRunner, {
        id: event.id, legacyId, status: event.status === 'published' ? 'published' : 'draft',
        title: this.localized(event.title), description: this.localized(event.description), location: this.localized(event.location),
        dateText: event.start_at ? copyOf(null, 'date') : copyOf(legacy, 'date'),
        startAt: event.start_at, endAt: event.end_at, image: event.cover_image?.replace('/api/v1/events-media/', '/api/v1/academy/website/files/'), videoUrl: legacy?.videoUrl, link: event.registration_url, createdBy: event.created_by,
      });
    }
    for (const event of old.filter((item) => !mappings.some((mapping) => mapping.legacy_id === item.id))) {
      const digest = createHash('sha256').update(`website-event:${event.id}`).digest('hex');
      await this.add(queryRunner, {
        id: digest.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5'), legacyId: event.id, status: 'published',
        title: copyOf(event, 'title'), description: copyOf(event, 'description'), location: copyOf(event, 'location'), dateText: copyOf(event, 'date'),
        image: event.image, videoUrl: event.videoUrl, link: event.link,
      });
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS academy_website_events');
  }

  private localized(value: unknown) {
    const text = (parse(value) ?? {}) as Record<string, string>;
    return Object.fromEntries(locales.map((locale) => [locale, text[locale] ?? text.en ?? '']));
  }

  private add(queryRunner: QueryRunner, event: Record<string, any>) {
    return queryRunner.query(
      `INSERT IGNORE INTO academy_website_events(id,legacy_id,status,title,description,location,date_text,start_at,end_at,image,video_url,link,created_by)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [event.id, event.legacyId, event.status, ...['title', 'description', 'location', 'dateText'].map((key) => JSON.stringify(event[key])),
        event.startAt ?? null, event.endAt ?? null, event.image || null, event.videoUrl || null, event.link || null, event.createdBy ?? null],
    );
  }
}
