import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBibleSchema1765300000000 implements MigrationInterface {
  name = 'CreateBibleSchema1765300000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "bible_translations" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "provider" varchar(40) NOT NULL,
        "external_id" varchar(80) NOT NULL,
        "name" varchar(180) NOT NULL,
        "abbreviation" varchar(30) NOT NULL,
        "language_code" varchar(5) NOT NULL,
        "direction" varchar(3) NOT NULL,
        "copyright_text" text NOT NULL,
        "copyright_url" text NOT NULL,
        "license_type" varchar(40) NOT NULL DEFAULT 'PUBLIC_DOMAIN',
        "offline_allowed" boolean NOT NULL DEFAULT true,
        "distribution_allowed" boolean NOT NULL DEFAULT true,
        "commercial_usage_allowed" boolean NOT NULL DEFAULT true,
        "is_enabled" boolean NOT NULL DEFAULT true,
        "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_bible_translations_provider_external" UNIQUE ("provider", "external_id")
      );

      CREATE TABLE "bible_sync_logs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "status" varchar(20) NOT NULL,
        "translation_count" integer NOT NULL DEFAULT 0,
        "error_details" jsonb,
        "started_at" timestamptz NOT NULL DEFAULT now(),
        "completed_at" timestamptz
      );

      CREATE INDEX "IDX_bible_translations_language" ON "bible_translations" ("language_code");
      CREATE INDEX "IDX_bible_translations_enabled" ON "bible_translations" ("is_enabled");
      CREATE INDEX "IDX_bible_sync_logs_started_at" ON "bible_sync_logs" ("started_at" DESC);
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_bible_sync_logs_started_at";
      DROP INDEX IF EXISTS "IDX_bible_translations_enabled";
      DROP INDEX IF EXISTS "IDX_bible_translations_language";
      DROP TABLE IF EXISTS "bible_sync_logs";
      DROP TABLE IF EXISTS "bible_translations";
    `);
  }
}
