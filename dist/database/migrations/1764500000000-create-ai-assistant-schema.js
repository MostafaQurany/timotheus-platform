"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateAiAssistantSchema1764500000000 = void 0;
class CreateAiAssistantSchema1764500000000 {
    constructor() {
        this.name = 'CreateAiAssistantSchema1764500000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "ai_conversations_channel_enum" AS ENUM ('IN_APP', 'WHATSAPP');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE "ai_conversations_status_enum" AS ENUM ('ACTIVE', 'ARCHIVED', 'CLOSED');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE "ai_messages_sender_type_enum" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE "ai_messages_status_enum" AS ENUM ('PROCESSING', 'COMPLETED', 'FAILED');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE "ai_knowledge_documents_processing_status_enum" AS ENUM (
          'DRAFT', 'UPLOADED', 'EXTRACTING', 'EXTRACTED', 'PENDING_EMBEDDING',
          'INDEXING', 'INDEXED', 'PENDING_REVIEW', 'PUBLISHED', 'FAILED', 'ARCHIVED'
        );
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE "ai_prompt_versions_status_enum" AS ENUM ('DRAFT', 'PUBLISHED', 'SUPERSEDED');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;
      DO $$ BEGIN
        CREATE TYPE "ai_webhook_events_status_enum" AS ENUM ('RECEIVED', 'PROCESSING', 'PROCESSED', 'FAILED');
      EXCEPTION WHEN duplicate_object THEN NULL; END $$;

      CREATE TABLE IF NOT EXISTS "ai_configurations" (
        "id" varchar(32) PRIMARY KEY DEFAULT 'default',
        "ai_enabled" boolean NOT NULL DEFAULT false,
        "generation_provider" varchar(80),
        "generation_model" varchar(120),
        "embedding_provider" varchar(80),
        "embedding_model" varchar(120),
        "default_language" varchar(2) NOT NULL DEFAULT 'en',
        "max_output_tokens" integer NOT NULL DEFAULT 1000,
        "rag_top_k" integer NOT NULL DEFAULT 5,
        "similarity_threshold" double precision NOT NULL DEFAULT 0.7,
        "max_message_length" integer NOT NULL DEFAULT 4000,
        "max_requests_per_user" integer NOT NULL DEFAULT 20,
        "whatsapp_enabled" boolean NOT NULL DEFAULT false,
        "academy_whatsapp_number" varchar(32),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS "ai_conversations" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" uuid,
        "channel" "ai_conversations_channel_enum" NOT NULL,
        "external_identifier" varchar(255),
        "title" varchar(200),
        "language" varchar(2) NOT NULL DEFAULT 'en',
        "status" "ai_conversations_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "last_message_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS "IDX_ai_conversations_user_channel_updated"
        ON "ai_conversations" ("user_id", "channel", "updated_at");
      CREATE INDEX IF NOT EXISTS "IDX_ai_conversations_channel_external"
        ON "ai_conversations" ("channel", "external_identifier");

      CREATE TABLE IF NOT EXISTS "ai_messages" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "conversation_id" uuid NOT NULL,
        "sender_type" "ai_messages_sender_type_enum" NOT NULL,
        "content" text NOT NULL,
        "status" "ai_messages_status_enum" NOT NULL,
        "provider" varchar(100),
        "model" varchar(150),
        "input_tokens" integer,
        "output_tokens" integer,
        "metadata" jsonb,
        "delivery_status" varchar(32),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "FK_ai_messages_conversation"
          FOREIGN KEY ("conversation_id") REFERENCES "ai_conversations"("id") ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS "IDX_ai_messages_conversation_created"
        ON "ai_messages" ("conversation_id", "created_at");

      CREATE TABLE IF NOT EXISTS "ai_usage_logs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" uuid,
        "conversation_id" uuid,
        "channel" "ai_conversations_channel_enum" NOT NULL,
        "provider" varchar(100),
        "model" varchar(150),
        "input_tokens" integer NOT NULL DEFAULT 0,
        "output_tokens" integer NOT NULL DEFAULT 0,
        "total_tokens" integer NOT NULL DEFAULT 0,
        "processing_duration_ms" integer,
        "request_status" varchar(32) NOT NULL,
        "error_code" varchar(80),
        "created_at" timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS "IDX_ai_usage_logs_created_channel"
        ON "ai_usage_logs" ("created_at", "channel");
      CREATE INDEX IF NOT EXISTS "IDX_ai_usage_logs_user_channel_created"
        ON "ai_usage_logs" ("user_id", "channel", "created_at");

      CREATE TABLE IF NOT EXISTS "ai_knowledge_documents" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" varchar(200) NOT NULL,
        "description" text,
        "category" varchar(100) NOT NULL DEFAULT 'general',
        "language" varchar(2) NOT NULL,
        "original_file_name" varchar(255) NOT NULL,
        "stored_file_name" varchar(80) NOT NULL,
        "file_type" varchar(100) NOT NULL,
        "file_size" integer NOT NULL,
        "extracted_text" text,
        "processing_status" "ai_knowledge_documents_processing_status_enum" NOT NULL DEFAULT 'UPLOADED',
        "uploaded_by" uuid NOT NULL,
        "reviewed_by" uuid,
        "failure_code" varchar(80),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS "IDX_ai_knowledge_documents_status_created"
        ON "ai_knowledge_documents" ("processing_status", "created_at");

      CREATE TABLE IF NOT EXISTS "ai_knowledge_chunks" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "document_id" uuid NOT NULL,
        "chunk_content" text NOT NULL,
        "chunk_index" integer NOT NULL,
        "language" varchar(2) NOT NULL,
        "metadata" jsonb,
        "embedding" jsonb,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "FK_ai_knowledge_chunks_document"
          FOREIGN KEY ("document_id") REFERENCES "ai_knowledge_documents"("id") ON DELETE CASCADE,
        CONSTRAINT "UQ_ai_knowledge_chunks_document_index"
          UNIQUE ("document_id", "chunk_index")
      );

      CREATE TABLE IF NOT EXISTS "ai_prompt_versions" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "prompt_name" varchar(100) NOT NULL,
        "content" text NOT NULL,
        "version" integer NOT NULL,
        "language" varchar(2) NOT NULL DEFAULT 'en',
        "status" "ai_prompt_versions_status_enum" NOT NULL DEFAULT 'DRAFT',
        "created_by" uuid NOT NULL,
        "published_by" uuid,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "published_at" timestamptz,
        CONSTRAINT "UQ_ai_prompt_versions_name_language_version"
          UNIQUE ("prompt_name", "language", "version")
      );
      CREATE INDEX IF NOT EXISTS "IDX_ai_prompt_versions_name_language_status"
        ON "ai_prompt_versions" ("prompt_name", "language", "status");
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_ai_prompt_versions_active_scope"
        ON "ai_prompt_versions" ("prompt_name", "language")
        WHERE "status" = 'PUBLISHED';

      CREATE TABLE IF NOT EXISTS "ai_whatsapp_contacts" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "contact_identifier" varchar(255) NOT NULL UNIQUE,
        "phone_number" varchar(32) NOT NULL,
        "linked_user_id" uuid,
        "verified_at" timestamptz,
        "first_contact_at" timestamptz NOT NULL,
        "last_contact_at" timestamptz NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS "ai_webhook_events" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "external_event_id" varchar(255) NOT NULL UNIQUE,
        "event_type" varchar(80) NOT NULL,
        "payload" jsonb NOT NULL,
        "status" "ai_webhook_events_status_enum" NOT NULL DEFAULT 'RECEIVED',
        "retry_count" integer NOT NULL DEFAULT 0,
        "error_code" varchar(80),
        "received_at" timestamptz NOT NULL,
        "processed_at" timestamptz,
        "created_at" timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS "IDX_ai_webhook_events_status_received"
        ON "ai_webhook_events" ("status", "received_at");
    `);
    }
    async down() {
        throw new Error('AI assistant schema rollback is disabled to prevent deleting conversations and knowledge records.');
    }
}
exports.CreateAiAssistantSchema1764500000000 = CreateAiAssistantSchema1764500000000;
//# sourceMappingURL=1764500000000-create-ai-assistant-schema.js.map