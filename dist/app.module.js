"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const authentication_module_1 = require("./modules/authentication/authentication.module");
const admin_module_1 = require("./modules/admin/admin.module");
const programs_module_1 = require("./modules/programs/programs.module");
const home_module_1 = require("./modules/home/home.module");
const user_entity_1 = require("./modules/users/entities/user.entity");
const session_entity_1 = require("./modules/users/entities/session.entity");
const password_reset_token_entity_1 = require("./modules/users/entities/password-reset-token.entity");
const program_entity_1 = require("./modules/programs/entities/program.entity");
const lighthouse_module_1 = require("./modules/lighthouse/lighthouse.module");
const lighthouse_link_entity_1 = require("./modules/lighthouse/entities/lighthouse-link.entity");
const events_module_1 = require("./modules/events/events.module");
const event_entity_1 = require("./modules/events/entities/event.entity");
const event_coverage_entity_1 = require("./modules/events/entities/event-coverage.entity");
const event_coverage_media_entity_1 = require("./modules/events/entities/event-coverage-media.entity");
const ai_assistant_module_1 = require("./modules/ai-assistant/ai-assistant.module");
const ai_configuration_entity_1 = require("./modules/ai-assistant/entities/ai-configuration.entity");
const ai_conversation_entity_1 = require("./modules/ai-assistant/entities/ai-conversation.entity");
const ai_message_entity_1 = require("./modules/ai-assistant/entities/ai-message.entity");
const ai_usage_log_entity_1 = require("./modules/ai-assistant/entities/ai-usage-log.entity");
const ai_knowledge_document_entity_1 = require("./modules/ai-assistant/entities/ai-knowledge-document.entity");
const ai_knowledge_chunk_entity_1 = require("./modules/ai-assistant/entities/ai-knowledge-chunk.entity");
const ai_prompt_version_entity_1 = require("./modules/ai-assistant/entities/ai-prompt-version.entity");
const ai_whatsapp_contact_entity_1 = require("./modules/ai-assistant/entities/ai-whatsapp-contact.entity");
const ai_webhook_event_entity_1 = require("./modules/ai-assistant/entities/ai-webhook-event.entity");
const open_heavens_module_1 = require("./modules/open-heavens/open-heavens.module");
const open_heavens_entity_1 = require("./modules/open-heavens/entities/open-heavens.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    type: 'postgres',
                    host: config.get('DB_HOST', 'localhost'),
                    port: config.get('DB_PORT', 5432),
                    username: config.get('DB_USERNAME', 'postgres'),
                    password: config.get('DB_PASSWORD', 'postgres'),
                    database: config.get('DB_NAME', 'timotheus_db'),
                    entities: [
                        user_entity_1.UserEntity,
                        session_entity_1.SessionEntity,
                        password_reset_token_entity_1.PasswordResetTokenEntity,
                        program_entity_1.ProgramEntity,
                        lighthouse_link_entity_1.LighthouseLinkEntity,
                        event_entity_1.EventEntity,
                        event_coverage_entity_1.EventCoverageEntity,
                        event_coverage_media_entity_1.EventCoverageMediaEntity,
                        ai_configuration_entity_1.AiConfigurationEntity,
                        ai_conversation_entity_1.AiConversationEntity,
                        ai_message_entity_1.AiMessageEntity,
                        ai_usage_log_entity_1.AiUsageLogEntity,
                        ai_knowledge_document_entity_1.AiKnowledgeDocumentEntity,
                        ai_knowledge_chunk_entity_1.AiKnowledgeChunkEntity,
                        ai_prompt_version_entity_1.AiPromptVersionEntity,
                        ai_whatsapp_contact_entity_1.AiWhatsappContactEntity,
                        ai_webhook_event_entity_1.AiWebhookEventEntity,
                        open_heavens_entity_1.PrayerScheduleEntity,
                        open_heavens_entity_1.PrayerGroupEntity,
                        open_heavens_entity_1.PrayerMeetingEntity,
                    ],
                    synchronize: false,
                    ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
                }),
            }),
            authentication_module_1.AuthenticationModule,
            admin_module_1.AdminModule,
            programs_module_1.ProgramsModule,
            home_module_1.HomeModule,
            lighthouse_module_1.LighthouseModule,
            events_module_1.EventsModule,
            ai_assistant_module_1.AiAssistantModule,
            open_heavens_module_1.OpenHeavensModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map