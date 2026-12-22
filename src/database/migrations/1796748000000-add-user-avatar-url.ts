import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserAvatarUrl1796748000000 implements MigrationInterface {
  name = 'AddUserAvatarUrl1796748000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "avatar_url" text',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "users" DROP COLUMN "avatar_url"');
  }
}
