export declare const AI_GENERATION_PROVIDER: unique symbol;
export declare const AI_EMBEDDING_PROVIDER: unique symbol;
export declare const WHATSAPP_PROVIDER: unique symbol;
export declare enum AiChannel {
    IN_APP = "IN_APP",
    WHATSAPP = "WHATSAPP"
}
export declare enum AiConversationStatus {
    ACTIVE = "ACTIVE",
    ARCHIVED = "ARCHIVED",
    CLOSED = "CLOSED"
}
export declare enum AiMessageSenderType {
    USER = "USER",
    ASSISTANT = "ASSISTANT",
    SYSTEM = "SYSTEM"
}
export declare enum AiMessageStatus {
    PROCESSING = "PROCESSING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED"
}
export type AiLanguage = 'en' | 'ar' | 'de';
export declare enum AiKnowledgeProcessingStatus {
    DRAFT = "DRAFT",
    UPLOADED = "UPLOADED",
    EXTRACTING = "EXTRACTING",
    EXTRACTED = "EXTRACTED",
    PENDING_EMBEDDING = "PENDING_EMBEDDING",
    INDEXING = "INDEXING",
    INDEXED = "INDEXED",
    PENDING_REVIEW = "PENDING_REVIEW",
    PUBLISHED = "PUBLISHED",
    FAILED = "FAILED",
    ARCHIVED = "ARCHIVED"
}
export declare enum AiPromptStatus {
    DRAFT = "DRAFT",
    PUBLISHED = "PUBLISHED",
    SUPERSEDED = "SUPERSEDED"
}
export declare enum AiWebhookEventStatus {
    RECEIVED = "RECEIVED",
    PROCESSING = "PROCESSING",
    PROCESSED = "PROCESSED",
    FAILED = "FAILED"
}
