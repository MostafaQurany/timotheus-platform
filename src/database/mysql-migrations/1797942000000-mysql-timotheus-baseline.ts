import { MigrationInterface, QueryRunner } from 'typeorm';
import { academyDefaultContent } from '../seeds/academy-default-content';

/** Initial native MySQL / MariaDB schema. PostgreSQL migrations remain available as historical source. */
export class MysqlTimotheusBaseline1797942000000 implements MigrationInterface {
  transaction = false;

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`users\` (
        id varchar(36) PRIMARY KEY, full_name varchar(150) NOT NULL, email varchar(255) NOT NULL UNIQUE,
        password_hash varchar(255) NOT NULL, role ENUM('student','servant','leader','admin','super_admin') NOT NULL DEFAULT 'student',
        status ENUM('active','pending_verification','suspended','disabled') NOT NULL DEFAULT 'active', email_verified_at datetime(6),
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        avatar_url longtext
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`sessions\` (
        id varchar(36) PRIMARY KEY, user_id varchar(36) NOT NULL,
        refresh_token_hash varchar(255) NOT NULL, expires_at datetime(6) NOT NULL, revoked_at datetime(6),
        user_agent longtext, ip_address varchar(45), created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        last_used_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        KEY \`sessions_user_id_idx\` (user_id)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`password_reset_tokens\` (
        id varchar(36) PRIMARY KEY, user_id varchar(36) NOT NULL,
        token_hash varchar(255) COLLATE utf8mb4_bin NOT NULL, expires_at datetime(6) NOT NULL, used_at datetime(6),
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        KEY \`password_reset_tokens_user_id_idx\` (user_id)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`programs\` (
        id varchar(36) PRIMARY KEY, type ENUM('built_on_the_rock','open_heavens','language_school') NOT NULL UNIQUE,
        title JSON NOT NULL, description JSON NOT NULL, \`coverImageUrl\` varchar(255), \`isActive\` boolean NOT NULL DEFAULT true,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        visible_on_website boolean NOT NULL DEFAULT true,
        visible_on_mobile boolean NOT NULL DEFAULT true
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`lighthouse_links\` (
        id varchar(36) PRIMARY KEY, title JSON NOT NULL DEFAULT ('{"en":"","ar":"","de":""}'),
        description JSON, icon varchar(100), image_url longtext, destination_url longtext,
        sort_order integer NOT NULL DEFAULT 0, status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
        created_by varchar(36) NOT NULL, created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY \`IDX_lighthouse_links_status_order\` (status,sort_order)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`events\` (
        id varchar(36) PRIMARY KEY, title JSON NOT NULL DEFAULT ('{"en":"","ar":"","de":""}'),
        description JSON, short_description JSON, cover_image longtext, category varchar(100),
        start_at datetime(6), end_at datetime(6), location JSON, registration_url longtext, additional_info JSON,
        status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft', created_by varchar(36) NOT NULL,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        visible_on_website boolean NOT NULL DEFAULT true,
        visible_on_mobile boolean NOT NULL DEFAULT true,
        KEY \`IDX_events_status\` (status),
        KEY \`IDX_events_start_at\` (start_at)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`event_coverages\` (
        id varchar(36) PRIMARY KEY, event_id varchar(36),
        title JSON NOT NULL DEFAULT ('{"en":"","ar":"","de":""}'), description JSON,
        status ENUM('draft','published','archived') NOT NULL DEFAULT 'draft', created_by varchar(36) NOT NULL,
        created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL,
        KEY \`IDX_event_coverages_status\` (status),
        KEY \`IDX_event_coverages_event_id\` (event_id)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`event_coverage_media\` (
        id varchar(36) PRIMARY KEY, coverage_id varchar(36) NOT NULL,
        media_type ENUM('image','video') NOT NULL, media_url longtext NOT NULL, thumbnail_url longtext,
        sort_order integer NOT NULL DEFAULT 0, created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        FOREIGN KEY (coverage_id) REFERENCES event_coverages(id) ON DELETE CASCADE,
        KEY \`IDX_event_coverage_media_order\` (coverage_id,sort_order)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_configurations\` (
        \`id\` varchar(32) PRIMARY KEY DEFAULT 'default',
        \`ai_enabled\` boolean NOT NULL DEFAULT false,
        \`generation_provider\` varchar(80),
        \`generation_model\` varchar(120),
        \`embedding_provider\` varchar(80),
        \`embedding_model\` varchar(120),
        \`default_language\` varchar(2) NOT NULL DEFAULT 'en',
        \`max_output_tokens\` integer NOT NULL DEFAULT 1000,
        \`rag_top_k\` integer NOT NULL DEFAULT 5,
        \`similarity_threshold\` DOUBLE NOT NULL DEFAULT 0.7,
        \`max_message_length\` integer NOT NULL DEFAULT 4000,
        \`max_requests_per_user\` integer NOT NULL DEFAULT 20,
        \`whatsapp_enabled\` boolean NOT NULL DEFAULT false,
        \`academy_whatsapp_number\` varchar(32),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_conversations\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`user_id\` varchar(36),
        \`channel\` ENUM('IN_APP', 'WHATSAPP') NOT NULL,
        \`external_identifier\` varchar(255),
        \`title\` varchar(200),
        \`language\` varchar(2) NOT NULL DEFAULT 'en',
        \`status\` ENUM('ACTIVE', 'ARCHIVED', 'CLOSED') NOT NULL DEFAULT 'ACTIVE',
        \`last_message_at\` datetime(6),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY \`IDX_ai_conversations_user_channel_updated\` (\`user_id\`, \`channel\`, \`updated_at\`),
        KEY \`IDX_ai_conversations_channel_external\` (\`channel\`, \`external_identifier\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_messages\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`conversation_id\` varchar(36) NOT NULL,
        \`sender_type\` ENUM('USER', 'ASSISTANT', 'SYSTEM') NOT NULL,
        \`content\` longtext NOT NULL,
        \`status\` ENUM('PROCESSING', 'COMPLETED', 'FAILED') NOT NULL,
        \`provider\` varchar(100),
        \`model\` varchar(150),
        \`input_tokens\` integer,
        \`output_tokens\` integer,
        \`metadata\` JSON,
        \`delivery_status\` varchar(32),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        CONSTRAINT \`FK_ai_messages_conversation\`
          FOREIGN KEY (\`conversation_id\`) REFERENCES \`ai_conversations\`(\`id\`) ON DELETE CASCADE,
        KEY \`IDX_ai_messages_conversation_created\` (\`conversation_id\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_usage_logs\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`user_id\` varchar(36),
        \`conversation_id\` varchar(36),
        \`channel\` ENUM('IN_APP', 'WHATSAPP') NOT NULL,
        \`provider\` varchar(100),
        \`model\` varchar(150),
        \`input_tokens\` integer NOT NULL DEFAULT 0,
        \`output_tokens\` integer NOT NULL DEFAULT 0,
        \`total_tokens\` integer NOT NULL DEFAULT 0,
        \`processing_duration_ms\` integer,
        \`request_status\` varchar(32) NOT NULL,
        \`error_code\` varchar(80),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY \`IDX_ai_usage_logs_created_channel\` (\`created_at\`, \`channel\`),
        KEY \`IDX_ai_usage_logs_user_channel_created\` (\`user_id\`, \`channel\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_knowledge_documents\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`title\` varchar(200) NOT NULL,
        \`description\` longtext,
        \`category\` varchar(100) NOT NULL DEFAULT 'general',
        \`language\` varchar(2) NOT NULL,
        \`original_file_name\` varchar(255) NOT NULL,
        \`stored_file_name\` varchar(80) NOT NULL,
        \`file_type\` varchar(100) NOT NULL,
        \`file_size\` integer NOT NULL,
        \`extracted_text\` longtext,
        \`processing_status\` ENUM( 'DRAFT', 'UPLOADED', 'EXTRACTING', 'EXTRACTED', 'PENDING_EMBEDDING', 'INDEXING', 'INDEXED', 'PENDING_REVIEW', 'PUBLISHED', 'FAILED', 'ARCHIVED' ) NOT NULL DEFAULT 'UPLOADED',
        \`uploaded_by\` varchar(36) NOT NULL,
        \`reviewed_by\` varchar(36),
        \`failure_code\` varchar(80),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY \`IDX_ai_knowledge_documents_status_created\` (\`processing_status\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_knowledge_chunks\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`document_id\` varchar(36) NOT NULL,
        \`chunk_content\` longtext NOT NULL,
        \`chunk_index\` integer NOT NULL,
        \`language\` varchar(2) NOT NULL,
        \`metadata\` JSON,
        \`embedding\` JSON,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        CONSTRAINT \`FK_ai_knowledge_chunks_document\`
          FOREIGN KEY (\`document_id\`) REFERENCES \`ai_knowledge_documents\`(\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`UQ_ai_knowledge_chunks_document_index\`
          UNIQUE (\`document_id\`, \`chunk_index\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_prompt_versions\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`prompt_name\` varchar(100) NOT NULL,
        \`content\` longtext NOT NULL,
        \`version\` integer NOT NULL,
        \`language\` varchar(2) NOT NULL DEFAULT 'en',
        \`status\` ENUM('DRAFT', 'PUBLISHED', 'SUPERSEDED') NOT NULL DEFAULT 'DRAFT',
        \`created_by\` varchar(36) NOT NULL,
        \`published_by\` varchar(36),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`published_at\` datetime(6),
        CONSTRAINT \`UQ_ai_prompt_versions_name_language_version\`
          UNIQUE (\`prompt_name\`, \`language\`, \`version\`),
        \`published_scope\` varchar(103) GENERATED ALWAYS AS (CASE WHEN \`status\` = 'PUBLISHED' THEN CONCAT(\`prompt_name\`, ':', \`language\`) ELSE NULL END) STORED,
        UNIQUE KEY \`UQ_ai_prompt_versions_active_scope\` (\`published_scope\`),
        KEY \`IDX_ai_prompt_versions_name_language_status\` (\`prompt_name\`, \`language\`, \`status\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_whatsapp_contacts\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`contact_identifier\` varchar(255) NOT NULL UNIQUE,
        \`phone_number\` varchar(32) NOT NULL,
        \`linked_user_id\` varchar(36),
        \`verified_at\` datetime(6),
        \`first_contact_at\` datetime(6) NOT NULL,
        \`last_contact_at\` datetime(6) NOT NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`ai_webhook_events\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`external_event_id\` varchar(255) NOT NULL UNIQUE,
        \`event_type\` varchar(80) NOT NULL,
        \`payload\` JSON NOT NULL,
        \`status\` ENUM('RECEIVED', 'PROCESSING', 'PROCESSED', 'FAILED') NOT NULL DEFAULT 'RECEIVED',
        \`retry_count\` integer NOT NULL DEFAULT 0,
        \`error_code\` varchar(80),
        \`received_at\` datetime(6) NOT NULL,
        \`processed_at\` datetime(6),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY \`IDX_ai_webhook_events_status_received\` (\`status\`, \`received_at\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`prayer_schedules\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`title\` JSON NOT NULL,
        \`description\` JSON,
        \`prayer_day\` varchar(100) NOT NULL,
        \`prayer_time\` time NOT NULL,
        \`timezone\` varchar(100) NOT NULL,
        \`location\` JSON,
        \`meeting_link\` longtext,
        \`instructions\` JSON,
        \`display_order\` integer NOT NULL DEFAULT 0,
        \`status\` ENUM('DRAFT','PUBLISHED','HIDDEN') NOT NULL DEFAULT 'DRAFT',
        \`created_by\` varchar(36) NOT NULL,
        \`updated_by\` varchar(36),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY \`IDX_prayer_schedules_status_order\` (\`status\`,\`display_order\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`prayer_groups\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`name\` JSON NOT NULL,
        \`description\` JSON,
        \`image_url\` longtext,
        \`joining_link\` longtext,
        \`joining_instructions\` JSON,
        \`additional_information\` JSON,
        \`display_order\` integer NOT NULL DEFAULT 0,
        \`status\` ENUM('DRAFT','PUBLISHED','HIDDEN') NOT NULL DEFAULT 'DRAFT',
        \`created_by\` varchar(36) NOT NULL,
        \`updated_by\` varchar(36),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY \`IDX_prayer_groups_status_order\` (\`status\`,\`display_order\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`prayer_meetings\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`title\` JSON NOT NULL,
        \`description\` JSON,
        \`meeting_date\` date NOT NULL,
        \`start_time\` time NOT NULL,
        \`end_time\` time,
        \`timezone\` varchar(100) NOT NULL,
        \`location\` JSON,
        \`meeting_link\` longtext,
        \`instructions\` JSON,
        \`display_order\` integer NOT NULL DEFAULT 0,
        \`status\` ENUM('DRAFT','PUBLISHED','HIDDEN','COMPLETED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
        \`created_by\` varchar(36) NOT NULL,
        \`updated_by\` varchar(36),
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        KEY \`IDX_prayer_meetings_status_date\` (\`status\`,\`meeting_date\`,\`start_time\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`user_preferences\` (
        \`user_id\` varchar(36) PRIMARY KEY,
        \`language\` varchar(2) NOT NULL DEFAULT 'en',
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        CONSTRAINT \`CHK_user_preferences_language\`
          CHECK (\`language\` IN ('ar', 'en', 'de')),
        FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`bible_translations\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`provider\` varchar(40) NOT NULL,
        \`external_id\` varchar(80) NOT NULL,
        \`name\` varchar(180) NOT NULL,
        \`abbreviation\` varchar(30) NOT NULL,
        \`language_code\` varchar(5) NOT NULL,
        \`direction\` varchar(3) NOT NULL,
        \`copyright_text\` longtext NOT NULL,
        \`copyright_url\` longtext NOT NULL,
        \`license_type\` varchar(40) NOT NULL DEFAULT 'UNVERIFIED',
        \`offline_allowed\` boolean NOT NULL DEFAULT false,
        \`distribution_allowed\` boolean NOT NULL DEFAULT false,
        \`commercial_usage_allowed\` boolean NOT NULL DEFAULT false,
        \`is_enabled\` boolean NOT NULL DEFAULT true,
        \`metadata\` JSON NOT NULL DEFAULT ('{}'),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        CONSTRAINT \`UQ_bible_translations_provider_external\` UNIQUE (\`provider\`, \`external_id\`),
        application_key varchar(40) NOT NULL DEFAULT '',
        copyright_holder longtext NOT NULL DEFAULT (''),
        license_name varchar(80) NOT NULL DEFAULT 'Unverified',
        license_url longtext NOT NULL DEFAULT (''),
        license_status varchar(20) NOT NULL DEFAULT 'unverified',
        attribution_requirements longtext NOT NULL DEFAULT (''),
        license_verified boolean NOT NULL DEFAULT false,
        local_storage_allowed boolean NOT NULL DEFAULT false,
        KEY \`IDX_bible_translations_language\` (\`language_code\`),
        KEY \`IDX_bible_translations_enabled\` (\`is_enabled\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`bible_books\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`translation_id\` varchar(36) NOT NULL,
        \`external_id\` varchar(12) NOT NULL,
        \`name\` varchar(180) NOT NULL,
        \`common_name\` varchar(180) NOT NULL,
        \`sort_order\` integer NOT NULL,
        \`chapters_count\` integer NOT NULL,
        \`verses_count\` integer NOT NULL DEFAULT 0,
        CONSTRAINT \`UQ_bible_books_translation_external\` UNIQUE (\`translation_id\`, \`external_id\`),
        FOREIGN KEY (\`translation_id\`) REFERENCES \`bible_translations\`(\`id\`) ON DELETE CASCADE,
        KEY \`IDX_bible_books_order\` (\`translation_id\`, \`sort_order\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`bible_chapters\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`translation_id\` varchar(36) NOT NULL,
        \`book_external_id\` varchar(12) NOT NULL,
        \`chapter_number\` integer NOT NULL,
        \`verses_count\` integer NOT NULL DEFAULT 0,
        CONSTRAINT \`UQ_bible_chapters_book_number\` UNIQUE (\`translation_id\`, \`book_external_id\`, \`chapter_number\`),
        FOREIGN KEY (\`translation_id\`) REFERENCES \`bible_translations\`(\`id\`) ON DELETE CASCADE,
        KEY \`IDX_bible_chapters_book\` (\`translation_id\`, \`book_external_id\`, \`chapter_number\`)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`bible_sync_logs\` (
        \`id\` varchar(36) PRIMARY KEY,
        \`status\` varchar(20) NOT NULL,
        \`translation_count\` integer NOT NULL DEFAULT 0,
        \`error_details\` JSON,
        \`started_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`completed_at\` datetime(6),
        KEY \`IDX_bible_sync_logs_started_at\` (\`started_at\` DESC)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_site_content\` (
        id smallint PRIMARY KEY CHECK (id = 1),
      draft JSON NOT NULL,
      published JSON,
      updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      published_at datetime(6),
        site_seed boolean NOT NULL DEFAULT false
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_inbox\` (
        id varchar(36) PRIMARY KEY,
      legacy_id varchar(255) COLLATE utf8mb4_bin UNIQUE,
      type varchar(32) NOT NULL CHECK (type IN ('contact', 'prayer', 'donation')),
      payload JSON NOT NULL,
      status varchar(32) NOT NULL DEFAULT ('new') CHECK (status IN ('new', 'in_progress', 'resolved')),
      assigned_to varchar(36),
      internal_notes longtext NOT NULL DEFAULT (''),
      created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
      updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
        KEY \`academy_inbox_type_status_idx\` (type, status, created_at DESC)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_legacy_media\` (
        filename varchar(255) COLLATE utf8mb4_bin PRIMARY KEY,
      sha256 varchar(64) NOT NULL,
      bytes longblob NOT NULL,
      imported_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_legacy_accounts\` (
        legacy_id varchar(255) COLLATE utf8mb4_bin PRIMARY KEY,
      email varchar(255) NOT NULL,
      user_id varchar(36),
      status varchar(32) NOT NULL CHECK (status IN ('imported', 'needs_review', 'legacy_admin')),
      payload JSON NOT NULL,
      imported_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_admission_requests\` (
        id varchar(36) PRIMARY KEY, user_id varchar(36) NOT NULL UNIQUE,
      status varchar(32) NOT NULL DEFAULT ('pending') CHECK (status IN ('pending', 'approved', 'rejected')),
      applicant_note longtext, reviewer_id varchar(36), review_note longtext,
      reviewed_at datetime(6), created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_students\` (
        id varchar(36) PRIMARY KEY, user_id varchar(36) NOT NULL UNIQUE,
      student_number varchar(64) NOT NULL UNIQUE,
      status varchar(32) NOT NULL DEFAULT ('active') CHECK (status IN ('active', 'deactivated')),
      approved_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_tracks\` (
        id varchar(36) PRIMARY KEY, program_id varchar(36) NOT NULL,
      slug varchar(150) COLLATE utf8mb4_bin NOT NULL, title JSON NOT NULL, UNIQUE(program_id, slug), UNIQUE(id, program_id),
        FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_courses\` (
        id varchar(36) PRIMARY KEY, program_id varchar(36) NOT NULL,
      track_id varchar(36), slug varchar(150) COLLATE utf8mb4_bin NOT NULL, instructor_name longtext, display_order integer NOT NULL DEFAULT 0,
      status varchar(32) NOT NULL DEFAULT ('draft') CHECK (status IN ('draft', 'published', 'archived')),
      translations JSON NOT NULL, UNIQUE(program_id, slug), FOREIGN KEY(track_id, program_id) REFERENCES academy_tracks(id, program_id),
        FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_lessons\` (
        id varchar(36) PRIMARY KEY, course_id varchar(36) NOT NULL,
      slug varchar(150) COLLATE utf8mb4_bin NOT NULL, display_order integer NOT NULL DEFAULT 0,
      status varchar(32) NOT NULL DEFAULT ('draft') CHECK (status IN ('draft', 'published', 'archived')),
      translations JSON NOT NULL, video_url longtext, attachments JSON NOT NULL DEFAULT ('[]'), UNIQUE(course_id, slug),
        FOREIGN KEY (course_id) REFERENCES academy_courses(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_legacy_events\` (
        legacy_id varchar(255) COLLATE utf8mb4_bin PRIMARY KEY, event_id varchar(36) NOT NULL UNIQUE,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_site_previews\` (
        token_hash varchar(255) COLLATE utf8mb4_bin PRIMARY KEY, content JSON NOT NULL, expires_at datetime(6) NOT NULL,
        KEY \`academy_site_previews_expires_idx\` (expires_at)
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS \`academy_website_files\` (
        filename varchar(255) COLLATE utf8mb4_bin PRIMARY KEY, created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), uploaded_by varchar(36),
        FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await queryRunner.query(`INSERT INTO programs(id,type,title,description,\`coverImageUrl\`) VALUES
      (UUID(),'open_heavens','{"en":"Open Heavens","ar":"السماوات المفتوحة","de":"Offener Himmel"}','{"en":"Daily prayer, scripture study and spiritual rhythm.","ar":"صلاة يومية، دراسة كلمة الله، وإيقاع روحي متجدد.","de":"Tägliches Gebet, Schriftstudium und geistlicher Rhythmus."}','assets/images/open_heavens.jpg'),
      (UUID(),'language_school','{"en":"Language School","ar":"مدرسة اللغات","de":"Sprachschule"}','{"en":"Biblical Languages • Greek & Hebrew","ar":"اللغات الكتابية الأصلية • اليونانية والعبرية","de":"Biblische Sprachen • Griechisch & Hebräisch"}','assets/images/language_school.jpg'),
      (UUID(),'built_on_the_rock','{"en":"Built on the Rock","ar":"بيت مبني على الصخر","de":"Auf dem Felsen gebaut"}','{"en":"Foundations of Christian faith and sound discipleship.","ar":"أساسيات الإيمان المسيحي والتلمذة الراسخة.","de":"Grundlagen des christlichen Glaubens und Jüngerschaft."}','assets/images/built_on_rock.jpg')
      ON DUPLICATE KEY UPDATE id=id`);
    const content = JSON.stringify(academyDefaultContent);
    await queryRunner.query(`INSERT INTO academy_site_content(id,draft,published,published_at,site_seed)
      VALUES(1,?,?,CURRENT_TIMESTAMP(6),TRUE) ON DUPLICATE KEY UPDATE id=id`, [content, content]);
  }

  async down(): Promise<void> {
    throw new Error('Restoring a database backup is required to roll back the initial MySQL schema.');
  }
}
