import { MigrationInterface, QueryRunner } from 'typeorm';

/** A course's promo video and registration link, shown on its screen in the mobile app. */
export class CourseMarketing1798500000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE academy_courses ADD COLUMN IF NOT EXISTS promo_video_url text NULL, ADD COLUMN IF NOT EXISTS registration_url text NULL');
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE academy_courses DROP COLUMN IF EXISTS promo_video_url, DROP COLUMN IF EXISTS registration_url');
  }
}
