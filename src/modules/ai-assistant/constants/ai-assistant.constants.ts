export const AI_GENERATION_PROVIDER = Symbol('AI_GENERATION_PROVIDER');
export const AI_EMBEDDING_PROVIDER = Symbol('AI_EMBEDDING_PROVIDER');
export const WHATSAPP_PROVIDER = Symbol('WHATSAPP_PROVIDER');

export enum AiChannel {
  IN_APP = 'IN_APP',
  WHATSAPP = 'WHATSAPP',
}

export enum AiConversationStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  CLOSED = 'CLOSED',
}

export enum AiMessageSenderType {
  USER = 'USER',
  ASSISTANT = 'ASSISTANT',
  SYSTEM = 'SYSTEM',
}

export enum AiMessageStatus {
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export type AiLanguage = 'en' | 'ar' | 'de';

export enum AiKnowledgeProcessingStatus {
  DRAFT = 'DRAFT',
  UPLOADED = 'UPLOADED',
  EXTRACTING = 'EXTRACTING',
  EXTRACTED = 'EXTRACTED',
  PENDING_EMBEDDING = 'PENDING_EMBEDDING',
  INDEXING = 'INDEXING',
  INDEXED = 'INDEXED',
  PENDING_REVIEW = 'PENDING_REVIEW',
  PUBLISHED = 'PUBLISHED',
  FAILED = 'FAILED',
  ARCHIVED = 'ARCHIVED',
}

export enum AiPromptStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  SUPERSEDED = 'SUPERSEDED',
}

export enum AiWebhookEventStatus {
  RECEIVED = 'RECEIVED',
  PROCESSING = 'PROCESSING',
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED',
}
