import { MigrationInterface, QueryRunner } from 'typeorm';

export class AcademyMediaRegistry1797941300000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE academy_website_files(filename text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), uploaded_by uuid REFERENCES users(id) ON DELETE SET NULL)`);
  }
  async down(queryRunner: QueryRunner): Promise<void> { await queryRunner.query('DROP TABLE academy_website_files'); }
}
