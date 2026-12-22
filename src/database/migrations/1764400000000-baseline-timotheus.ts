import { MigrationInterface, QueryRunner } from 'typeorm';

/** The initial tables were historically provisioned with schema synchronization. */
export class BaselineTimotheus1764400000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN CREATE TYPE users_role_enum AS ENUM ('student','servant','leader','admin','super_admin');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN CREATE TYPE users_status_enum AS ENUM ('active','pending_verification','suspended','disabled');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN CREATE TYPE programs_type_enum AS ENUM ('built_on_the_rock','open_heavens','language_school');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN CREATE TYPE lighthouse_links_status_enum AS ENUM ('draft','published','archived');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN CREATE TYPE events_status_enum AS ENUM ('draft','published','archived');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN CREATE TYPE event_coverages_status_enum AS ENUM ('draft','published','archived');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN CREATE TYPE event_coverage_media_media_type_enum AS ENUM ('image','video');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      CREATE TABLE IF NOT EXISTS users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), full_name varchar(150) NOT NULL, email varchar(255) NOT NULL UNIQUE,
        password_hash varchar NOT NULL, role users_role_enum NOT NULL DEFAULT 'student',
        status users_status_enum NOT NULL DEFAULT 'active', email_verified_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS sessions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        refresh_token_hash varchar NOT NULL, expires_at timestamptz NOT NULL, revoked_at timestamptz,
        user_agent text, ip_address varchar(45), created_at timestamptz NOT NULL DEFAULT now(),
        last_used_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash varchar NOT NULL, expires_at timestamptz NOT NULL, used_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS password_reset_tokens_user_id_idx ON password_reset_tokens(user_id);
      CREATE TABLE IF NOT EXISTS programs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), type programs_type_enum NOT NULL UNIQUE,
        title jsonb NOT NULL, description jsonb NOT NULL, "coverImageUrl" varchar, "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS lighthouse_links (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title jsonb NOT NULL DEFAULT '{"en":"","ar":"","de":""}',
        description jsonb, icon varchar(100), image_url text, destination_url text,
        sort_order integer NOT NULL DEFAULT 0, status lighthouse_links_status_enum NOT NULL DEFAULT 'draft',
        created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS "IDX_lighthouse_links_status_order" ON lighthouse_links(status,sort_order);
      CREATE TABLE IF NOT EXISTS events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title jsonb NOT NULL DEFAULT '{"en":"","ar":"","de":""}',
        description jsonb, short_description jsonb, cover_image text, category varchar(100),
        start_at timestamptz, end_at timestamptz, location jsonb, registration_url text, additional_info jsonb,
        status events_status_enum NOT NULL DEFAULT 'draft', created_by uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS "IDX_events_status" ON events(status);
      CREATE INDEX IF NOT EXISTS "IDX_events_start_at" ON events(start_at);
      CREATE TABLE IF NOT EXISTS event_coverages (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid REFERENCES events(id) ON DELETE SET NULL,
        title jsonb NOT NULL DEFAULT '{"en":"","ar":"","de":""}', description jsonb,
        status event_coverages_status_enum NOT NULL DEFAULT 'draft', created_by uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS "IDX_event_coverages_status" ON event_coverages(status);
      CREATE INDEX IF NOT EXISTS "IDX_event_coverages_event_id" ON event_coverages(event_id);
      CREATE TABLE IF NOT EXISTS event_coverage_media (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), coverage_id uuid NOT NULL REFERENCES event_coverages(id) ON DELETE CASCADE,
        media_type event_coverage_media_media_type_enum NOT NULL, media_url text NOT NULL, thumbnail_url text,
        sort_order integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS "IDX_event_coverage_media_order" ON event_coverage_media(coverage_id,sort_order);
    `);
  }

  async down(): Promise<void> {
    // These tables may predate migration tracking and contain production data.
    throw new Error('Baseline rollback requires restoration from a database backup.');
  }
}
