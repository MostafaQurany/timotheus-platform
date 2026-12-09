import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateBibleLicenseSafety1765310000000 implements MigrationInterface {
  name = 'UpdateBibleLicenseSafety1765310000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "bible_translations"
        ADD COLUMN "application_key" varchar(40) NOT NULL DEFAULT '',
        ADD COLUMN "copyright_holder" text NOT NULL DEFAULT '',
        ADD COLUMN "license_name" varchar(80) NOT NULL DEFAULT 'Unverified',
        ADD COLUMN "license_url" text NOT NULL DEFAULT '',
        ADD COLUMN "license_status" varchar(20) NOT NULL DEFAULT 'unverified',
        ADD COLUMN "attribution_requirements" text NOT NULL DEFAULT '',
        ADD COLUMN "license_verified" boolean NOT NULL DEFAULT false,
        ADD COLUMN "local_storage_allowed" boolean NOT NULL DEFAULT false;

      ALTER TABLE "bible_translations"
        ALTER COLUMN "license_type" SET DEFAULT 'UNVERIFIED',
        ALTER COLUMN "offline_allowed" SET DEFAULT false,
        ALTER COLUMN "distribution_allowed" SET DEFAULT false,
        ALTER COLUMN "commercial_usage_allowed" SET DEFAULT false;

      UPDATE "bible_translations"
      SET "offline_allowed" = false,
          "distribution_allowed" = false,
          "commercial_usage_allowed" = false
      WHERE COALESCE("metadata"->>'licenseVerified', 'false') <> 'true';
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "bible_translations"
        DROP COLUMN "local_storage_allowed",
        DROP COLUMN "license_verified",
        DROP COLUMN "attribution_requirements",
        DROP COLUMN "license_status",
        DROP COLUMN "license_url",
        DROP COLUMN "license_name",
        DROP COLUMN "copyright_holder",
        DROP COLUMN "application_key";
    `);
  }
}
