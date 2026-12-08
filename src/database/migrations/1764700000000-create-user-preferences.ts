import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUserPreferences1764700000000 implements MigrationInterface {
  name = 'CreateUserPreferences1764700000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "user_preferences" (
        "user_id" uuid PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
        "language" varchar(2) NOT NULL DEFAULT 'en',
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "CHK_user_preferences_language"
          CHECK ("language" IN ('ar', 'en', 'de'))
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS "user_preferences"');
  }
}
