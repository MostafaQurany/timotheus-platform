import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAcademyWebsiteImportSchema1797940800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE academy_site_content (
      id smallint PRIMARY KEY CHECK (id = 1),
      draft jsonb NOT NULL,
      published jsonb,
      updated_at timestamptz NOT NULL DEFAULT now(),
      published_at timestamptz
    )`);
    await queryRunner.query(`CREATE TABLE academy_inbox (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      legacy_id text UNIQUE,
      type text NOT NULL CHECK (type IN ('contact', 'prayer', 'donation')),
      payload jsonb NOT NULL,
      status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
      assigned_to uuid REFERENCES users(id) ON DELETE SET NULL,
      internal_notes text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(`CREATE INDEX academy_inbox_type_status_idx ON academy_inbox(type, status, created_at DESC)`);
    await queryRunner.query(`CREATE TABLE academy_legacy_media (
      filename text PRIMARY KEY,
      sha256 text NOT NULL,
      bytes bytea NOT NULL,
      imported_at timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(`CREATE TABLE academy_legacy_accounts (
      legacy_id text PRIMARY KEY,
      email text NOT NULL,
      user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      status text NOT NULL CHECK (status IN ('imported', 'needs_review', 'legacy_admin')),
      payload jsonb NOT NULL,
      imported_at timestamptz NOT NULL DEFAULT now()
    )`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE academy_legacy_accounts');
    await queryRunner.query('DROP TABLE academy_legacy_media');
    await queryRunner.query('DROP TABLE academy_inbox');
    await queryRunner.query('DROP TABLE academy_site_content');
  }
}
