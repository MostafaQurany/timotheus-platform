"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiWebhookEventStatus = exports.AiPromptStatus = exports.AiKnowledgeProcessingStatus = exports.AiMessageStatus = exports.AiMessageSenderType = exports.AiConversationStatus = exports.AiChannel = exports.WHATSAPP_PROVIDER = exports.AI_EMBEDDING_PROVIDER = exports.AI_GENERATION_PROVIDER = void 0;
exports.AI_GENERATION_PROVIDER = Symbol('AI_GENERATION_PROVIDER');
exports.AI_EMBEDDING_PROVIDER = Symbol('AI_EMBEDDING_PROVIDER');
exports.WHATSAPP_PROVIDER = Symbol('WHATSAPP_PROVIDER');
var AiChannel;
(function (AiChannel) {
    AiChannel["IN_APP"] = "IN_APP";
    AiChannel["WHATSAPP"] = "WHATSAPP";
})(AiChannel || (exports.AiChannel = AiChannel = {}));
var AiConversationStatus;
(function (AiConversationStatus) {
    AiConversationStatus["ACTIVE"] = "ACTIVE";
    AiConversationStatus["ARCHIVED"] = "ARCHIVED";
    AiConversationStatus["CLOSED"] = "CLOSED";
})(AiConversationStatus || (exports.AiConversationStatus = AiConversationStatus = {}));
var AiMessageSenderType;
(function (AiMessageSenderType) {
    AiMessageSenderType["USER"] = "USER";
    AiMessageSenderType["ASSISTANT"] = "ASSISTANT";
    AiMessageSenderType["SYSTEM"] = "SYSTEM";
})(AiMessageSenderType || (exports.AiMessageSenderType = AiMessageSenderType = {}));
var AiMessageStatus;
(function (AiMessageStatus) {
    AiMessageStatus["PROCESSING"] = "PROCESSING";
    AiMessageStatus["COMPLETED"] = "COMPLETED";
    AiMessageStatus["FAILED"] = "FAILED";
})(AiMessageStatus || (exports.AiMessageStatus = AiMessageStatus = {}));
var AiKnowledgeProcessingStatus;
(function (AiKnowledgeProcessingStatus) {
    AiKnowledgeProcessingStatus["DRAFT"] = "DRAFT";
    AiKnowledgeProcessingStatus["UPLOADED"] = "UPLOADED";
    AiKnowledgeProcessingStatus["EXTRACTING"] = "EXTRACTING";
    AiKnowledgeProcessingStatus["EXTRACTED"] = "EXTRACTED";
    AiKnowledgeProcessingStatus["PENDING_EMBEDDING"] = "PENDING_EMBEDDING";
    AiKnowledgeProcessingStatus["INDEXING"] = "INDEXING";
    AiKnowledgeProcessingStatus["INDEXED"] = "INDEXED";
    AiKnowledgeProcessingStatus["PENDING_REVIEW"] = "PENDING_REVIEW";
    AiKnowledgeProcessingStatus["PUBLISHED"] = "PUBLISHED";
    AiKnowledgeProcessingStatus["FAILED"] = "FAILED";
    AiKnowledgeProcessingStatus["ARCHIVED"] = "ARCHIVED";
})(AiKnowledgeProcessingStatus || (exports.AiKnowledgeProcessingStatus = AiKnowledgeProcessingStatus = {}));
var AiPromptStatus;
(function (AiPromptStatus) {
    AiPromptStatus["DRAFT"] = "DRAFT";
    AiPromptStatus["PUBLISHED"] = "PUBLISHED";
    AiPromptStatus["SUPERSEDED"] = "SUPERSEDED";
})(AiPromptStatus || (exports.AiPromptStatus = AiPromptStatus = {}));
var AiWebhookEventStatus;
(function (AiWebhookEventStatus) {
    AiWebhookEventStatus["RECEIVED"] = "RECEIVED";
    AiWebhookEventStatus["PROCESSING"] = "PROCESSING";
    AiWebhookEventStatus["PROCESSED"] = "PROCESSED";
    AiWebhookEventStatus["FAILED"] = "FAILED";
})(AiWebhookEventStatus || (exports.AiWebhookEventStatus = AiWebhookEventStatus = {}));
//# sourceMappingURL=ai-assistant.constants.js.map