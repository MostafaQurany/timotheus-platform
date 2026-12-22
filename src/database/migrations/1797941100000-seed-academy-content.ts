import { MigrationInterface, QueryRunner } from 'typeorm';
import { academyDefaultContent } from '../seeds/academy-default-content';

export class SeedAcademyContent1797941100000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE academy_site_content ADD COLUMN IF NOT EXISTS site_seed boolean NOT NULL DEFAULT false');
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS academy_legacy_events (
      legacy_id text PRIMARY KEY, event_id uuid NOT NULL UNIQUE REFERENCES events(id) ON DELETE CASCADE
    )`);
    const content = JSON.stringify(academyDefaultContent);
    await queryRunner.query(`INSERT INTO academy_site_content(id,draft,published,published_at,site_seed)
      VALUES(1,$1::jsonb,$1::jsonb,now(),true) ON CONFLICT(id) DO NOTHING`, [content]);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS academy_legacy_events');
    await queryRunner.query('DELETE FROM academy_site_content WHERE site_seed = true');
    await queryRunner.query('ALTER TABLE academy_site_content DROP COLUMN IF EXISTS site_seed');
  }
}
