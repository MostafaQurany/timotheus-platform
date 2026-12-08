"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiAssistantModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const authentication_module_1 = require("../authentication/authentication.module");
const admin_roles_guard_1 = require("../../common/guards/admin-roles.guard");
const ai_assistant_constants_1 = require("./constants/ai-assistant.constants");
const ai_admin_controller_1 = require("./controllers/ai-admin.controller");
const ai_chat_controller_1 = require("./controllers/ai-chat.controller");
const ai_knowledge_controller_1 = require("./controllers/ai-knowledge.controller");
const ai_prompt_controller_1 = require("./controllers/ai-prompt.controller");
const whatsapp_webhook_controller_1 = require("./controllers/whatsapp-webhook.controller");
const ai_configuration_entity_1 = require("./entities/ai-configuration.entity");
const ai_conversation_entity_1 = require("./entities/ai-conversation.entity");
const ai_knowledge_chunk_entity_1 = require("./entities/ai-knowledge-chunk.entity");
const ai_knowledge_document_entity_1 = require("./entities/ai-knowledge-document.entity");
const ai_message_entity_1 = require("./entities/ai-message.entity");
const ai_prompt_version_entity_1 = require("./entities/ai-prompt-version.entity");
const ai_webhook_event_entity_1 = require("./entities/ai-webhook-event.entity");
const ai_whatsapp_contact_entity_1 = require("./entities/ai-whatsapp-contact.entity");
const ai_usage_log_entity_1 = require("./entities/ai-usage-log.entity");
const unconfigured_ai_generation_provider_1 = require("./providers/unconfigured-ai-generation.provider");
const unconfigured_ai_embedding_provider_1 = require("./providers/unconfigured-ai-embedding.provider");
const ai_knowledge_service_1 = require("./services/ai-knowledge.service");
const ai_prompt_service_1 = require("./services/ai-prompt.service");
const ai_assistant_service_1 = require("./services/ai-assistant.service");
const ai_whatsapp_service_1 = require("./services/ai-whatsapp.service");
const ai_retrieval_service_1 = require("./services/ai-retrieval.service");
const ai_assistant_constants_2 = require("./constants/ai-assistant.constants");
const whatsapp_cloud_api_provider_1 = require("./providers/whatsapp-cloud-api.provider");
let AiAssistantModule = class AiAssistantModule {
};
exports.AiAssistantModule = AiAssistantModule;
exports.AiAssistantModule = AiAssistantModule = __decorate([
    (0, common_1.Module)({
        imports: [
            authentication_module_1.AuthenticationModule,
            typeorm_1.TypeOrmModule.forFeature([
                ai_configuration_entity_1.AiConfigurationEntity,
                ai_conversation_entity_1.AiConversationEntity,
                ai_message_entity_1.AiMessageEntity,
                ai_usage_log_entity_1.AiUsageLogEntity,
                ai_knowledge_document_entity_1.AiKnowledgeDocumentEntity,
                ai_knowledge_chunk_entity_1.AiKnowledgeChunkEntity,
                ai_prompt_version_entity_1.AiPromptVersionEntity,
                ai_webhook_event_entity_1.AiWebhookEventEntity,
                ai_whatsapp_contact_entity_1.AiWhatsappContactEntity,
            ]),
        ],
        controllers: [
            ai_chat_controller_1.AiChatController,
            ai_admin_controller_1.AiAdminController,
            ai_knowledge_controller_1.AiKnowledgeController,
            ai_prompt_controller_1.AiPromptController,
            whatsapp_webhook_controller_1.WhatsappWebhookController,
            whatsapp_webhook_controller_1.AdminWhatsappController,
        ],
        providers: [
            ai_assistant_service_1.AiAssistantService,
            ai_retrieval_service_1.AiRetrievalService,
            ai_knowledge_service_1.AiKnowledgeService,
            ai_prompt_service_1.AiPromptService,
            ai_whatsapp_service_1.AiWhatsappService,
            admin_roles_guard_1.AdminRolesGuard,
            {
                provide: ai_assistant_constants_1.AI_GENERATION_PROVIDER,
                useClass: unconfigured_ai_generation_provider_1.UnconfiguredAiGenerationProvider,
            },
            {
                provide: ai_assistant_constants_1.AI_EMBEDDING_PROVIDER,
                useClass: unconfigured_ai_embedding_provider_1.UnconfiguredAiEmbeddingProvider,
            },
            {
                provide: ai_assistant_constants_2.WHATSAPP_PROVIDER,
                useClass: whatsapp_cloud_api_provider_1.WhatsappCloudApiProvider,
            },
        ],
    })
], AiAssistantModule);
//# sourceMappingURL=ai-assistant.module.js.map