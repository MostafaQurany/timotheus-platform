import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationModule } from '../authentication/authentication.module';
import { AdminRolesGuard } from '../../common/guards/admin-roles.guard';
import {
  AI_EMBEDDING_PROVIDER,
  AI_GENERATION_PROVIDER,
} from './constants/ai-assistant.constants';
import { AiAdminController } from './controllers/ai-admin.controller';
import { AiChatController } from './controllers/ai-chat.controller';
import { AiKnowledgeController } from './controllers/ai-knowledge.controller';
import { AiPromptController } from './controllers/ai-prompt.controller';
import {
  AdminWhatsappController,
  WhatsappWebhookController,
} from './controllers/whatsapp-webhook.controller';
import { AiConfigurationEntity } from './entities/ai-configuration.entity';
import { AiConversationEntity } from './entities/ai-conversation.entity';
import { AiKnowledgeChunkEntity } from './entities/ai-knowledge-chunk.entity';
import { AiKnowledgeDocumentEntity } from './entities/ai-knowledge-document.entity';
import { AiMessageEntity } from './entities/ai-message.entity';
import { AiPromptVersionEntity } from './entities/ai-prompt-version.entity';
import { AiWebhookEventEntity } from './entities/ai-webhook-event.entity';
import { AiWhatsappContactEntity } from './entities/ai-whatsapp-contact.entity';
import { AiUsageLogEntity } from './entities/ai-usage-log.entity';
import { UnconfiguredAiGenerationProvider } from './providers/unconfigured-ai-generation.provider';
import { UnconfiguredAiEmbeddingProvider } from './providers/unconfigured-ai-embedding.provider';
import { AiKnowledgeService } from './services/ai-knowledge.service';
import { AiPromptService } from './services/ai-prompt.service';
import { AiAssistantService } from './services/ai-assistant.service';
import { AiWhatsappService } from './services/ai-whatsapp.service';
import { AiRetrievalService } from './services/ai-retrieval.service';
import { WHATSAPP_PROVIDER } from './constants/ai-assistant.constants';
import { WhatsappCloudApiProvider } from './providers/whatsapp-cloud-api.provider';

@Module({
  imports: [
    AuthenticationModule,
    TypeOrmModule.forFeature([
      AiConfigurationEntity,
      AiConversationEntity,
      AiMessageEntity,
      AiUsageLogEntity,
      AiKnowledgeDocumentEntity,
      AiKnowledgeChunkEntity,
      AiPromptVersionEntity,
      AiWebhookEventEntity,
      AiWhatsappContactEntity,
    ]),
  ],
  controllers: [
    AiChatController,
    AiAdminController,
    AiKnowledgeController,
    AiPromptController,
    WhatsappWebhookController,
    AdminWhatsappController,
  ],
  providers: [
    AiAssistantService,
    AiRetrievalService,
    AiKnowledgeService,
    AiPromptService,
    AiWhatsappService,
    AdminRolesGuard,
    {
      provide: AI_GENERATION_PROVIDER,
      useClass: UnconfiguredAiGenerationProvider,
    },
    {
      provide: AI_EMBEDDING_PROVIDER,
      useClass: UnconfiguredAiEmbeddingProvider,
    },
    {
      provide: WHATSAPP_PROVIDER,
      useClass: WhatsappCloudApiProvider,
    },
  ],
})
export class AiAssistantModule {}
