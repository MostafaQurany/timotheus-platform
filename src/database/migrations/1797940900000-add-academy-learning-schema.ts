import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAcademyLearningSchema1797940900000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE academy_admission_requests (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      applicant_note text, reviewer_id uuid REFERENCES users(id) ON DELETE SET NULL, review_note text,
      reviewed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query('CREATE SEQUENCE academy_student_number_seq');
    await queryRunner.query(`CREATE TABLE academy_students (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      student_number text NOT NULL UNIQUE DEFAULT ('TMA-' || nextval('academy_student_number_seq')::text),
      status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deactivated')),
      approved_at timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(`CREATE TABLE academy_tracks (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), program_id uuid NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
      slug text NOT NULL, title jsonb NOT NULL, UNIQUE(program_id, slug), UNIQUE(id, program_id)
    )`);
    await queryRunner.query(`CREATE TABLE academy_courses (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), program_id uuid NOT NULL REFERENCES programs(id) ON DELETE RESTRICT,
      track_id uuid, slug text NOT NULL, instructor_name text, display_order integer NOT NULL DEFAULT 0,
      status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
      translations jsonb NOT NULL, UNIQUE(program_id, slug), FOREIGN KEY(track_id, program_id) REFERENCES academy_tracks(id, program_id)
    )`);
    await queryRunner.query(`CREATE TABLE academy_lessons (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), course_id uuid NOT NULL REFERENCES academy_courses(id) ON DELETE CASCADE,
      slug text NOT NULL, display_order integer NOT NULL DEFAULT 0,
      status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
      translations jsonb NOT NULL, video_url text, attachments jsonb NOT NULL DEFAULT '[]'::jsonb, UNIQUE(course_id, slug)
    )`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE academy_lessons');
    await queryRunner.query('DROP TABLE academy_courses');
    await queryRunner.query('DROP TABLE academy_tracks');
    await queryRunner.query('DROP TABLE academy_students');
    await queryRunner.query('DROP SEQUENCE academy_student_number_seq');
    await queryRunner.query('DROP TABLE academy_admission_requests');
  }
}
