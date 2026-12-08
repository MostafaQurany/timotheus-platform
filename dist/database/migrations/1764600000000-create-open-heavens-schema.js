"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateOpenHeavensSchema1764600000000 = void 0;
class CreateOpenHeavensSchema1764600000000 {
    constructor() {
        this.name = 'CreateOpenHeavensSchema1764600000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TYPE "prayer_content_status_enum" AS ENUM ('DRAFT','PUBLISHED','HIDDEN');
      CREATE TYPE "prayer_meeting_status_enum" AS ENUM ('DRAFT','PUBLISHED','HIDDEN','COMPLETED','CANCELLED');

      CREATE TABLE "prayer_schedules" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" jsonb NOT NULL,
        "description" jsonb,
        "prayer_day" varchar(100) NOT NULL,
        "prayer_time" time NOT NULL,
        "timezone" varchar(100) NOT NULL,
        "location" jsonb,
        "meeting_link" text,
        "instructions" jsonb,
        "display_order" integer NOT NULL DEFAULT 0,
        "status" "prayer_content_status_enum" NOT NULL DEFAULT 'DRAFT',
        "created_by" uuid NOT NULL,
        "updated_by" uuid,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX "IDX_prayer_schedules_status_order" ON "prayer_schedules" ("status","display_order");

      CREATE TABLE "prayer_groups" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" jsonb NOT NULL,
        "description" jsonb,
        "image_url" text,
        "joining_link" text,
        "joining_instructions" jsonb,
        "additional_information" jsonb,
        "display_order" integer NOT NULL DEFAULT 0,
        "status" "prayer_content_status_enum" NOT NULL DEFAULT 'DRAFT',
        "created_by" uuid NOT NULL,
        "updated_by" uuid,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX "IDX_prayer_groups_status_order" ON "prayer_groups" ("status","display_order");

      CREATE TABLE "prayer_meetings" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" jsonb NOT NULL,
        "description" jsonb,
        "meeting_date" date NOT NULL,
        "start_time" time NOT NULL,
        "end_time" time,
        "timezone" varchar(100) NOT NULL,
        "location" jsonb,
        "meeting_link" text,
        "instructions" jsonb,
        "display_order" integer NOT NULL DEFAULT 0,
        "status" "prayer_meeting_status_enum" NOT NULL DEFAULT 'DRAFT',
        "created_by" uuid NOT NULL,
        "updated_by" uuid,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX "IDX_prayer_meetings_status_date" ON "prayer_meetings" ("status","meeting_date","start_time");
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      DROP TABLE IF EXISTS "prayer_meetings";
      DROP TABLE IF EXISTS "prayer_groups";
      DROP TABLE IF EXISTS "prayer_schedules";
      DROP TYPE IF EXISTS "prayer_meeting_status_enum";
      DROP TYPE IF EXISTS "prayer_content_status_enum";
    `);
    }
}
exports.CreateOpenHeavensSchema1764600000000 = CreateOpenHeavensSchema1764600000000;
//# sourceMappingURL=1764600000000-create-open-heavens-schema.js.map