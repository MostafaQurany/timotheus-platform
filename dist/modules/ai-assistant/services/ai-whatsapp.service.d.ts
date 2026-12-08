import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { AiConfigurationEntity } from '../entities/ai-configuration.entity';
import { AiConversationEntity } from '../entities/ai-conversation.entity';
import { AiMessageEntity } from '../entities/ai-message.entity';
import { AiWebhookEventEntity } from '../entities/ai-webhook-event.entity';
import { AiWhatsappContactEntity } from '../entities/ai-whatsapp-contact.entity';
import { WhatsappProvider } from '../interfaces/whatsapp-provider.interface';
import { AiAssistantService } from './ai-assistant.service';
export declare class AiWhatsappService {
    private readonly eventRepository;
    private readonly contactRepository;
    private readonly conversationRepository;
    private readonly messageRepository;
    private readonly configurationRepository;
    private readonly whatsappProvider;
    private readonly aiAssistantService;
    private readonly configService;
    private readonly logger;
    constructor(eventRepository: Repository<AiWebhookEventEntity>, contactRepository: Repository<AiWhatsappContactEntity>, conversationRepository: Repository<AiConversationEntity>, messageRepository: Repository<AiMessageEntity>, configurationRepository: Repository<AiConfigurationEntity>, whatsappProvider: WhatsappProvider, aiAssistantService: AiAssistantService, configService: ConfigService);
    verifyWebhook(mode: string, token: string, challenge: string): string;
    verifySignature(rawBody: Buffer | undefined, signature: string | undefined): boolean;
    receiveWebhook(payload: unknown): Promise<{
        received: number;
        duplicates: number;
    }>;
    getAdminStatus(): Promise<{
        enabled: boolean;
        configured: boolean;
        phoneNumberId: string;
        businessAccountId: string;
        webhookConfigured: boolean;
        lastEvent: AiWebhookEventEntity;
        receivedEvents: number;
        processedEvents: number;
        failedEvents: number;
    }>;
    retryEvent(id: string): Promise<AiWebhookEventEntity>;
    private processEvent;
    private processInboundMessage;
    private processDeliveryStatus;
    private extractWebhookItems;
    private errorCodeFor;
    private constantTimeEquals;
    private isRecord;
}
