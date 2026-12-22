import { MigrationInterface, QueryRunner } from 'typeorm';

export class AcademyPreview1797941200000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE academy_site_previews(token_hash text PRIMARY KEY, content jsonb NOT NULL, expires_at timestamptz NOT NULL); CREATE INDEX academy_site_previews_expires_idx ON academy_site_previews(expires_at);`);
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE academy_site_previews');
  }
}
