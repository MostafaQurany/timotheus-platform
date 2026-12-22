import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { QueryFailedError, Repository } from 'typeorm';
import {
  AiChannel,
  AiConversationStatus,
  AiMessageStatus,
  AiWebhookEventStatus,
  WHATSAPP_PROVIDER,
} from '../constants/ai-assistant.constants';
import { AiConfigurationEntity } from '../entities/ai-configuration.entity';
import { AiConversationEntity } from '../entities/ai-conversation.entity';
import { AiMessageEntity } from '../entities/ai-message.entity';
import { AiWebhookEventEntity } from '../entities/ai-webhook-event.entity';
import { AiWhatsappContactEntity } from '../entities/ai-whatsapp-contact.entity';
import { WhatsappProvider, WhatsappProviderNotConfiguredError } from '../interfaces/whatsapp-provider.interface';
import { AiAssistantService } from './ai-assistant.service';

type InboundWhatsappMessage = {
  from: string;
  messageId: string;
  timestamp: string;
  text: string;
};

type WhatsappDeliveryStatus = {
  messageId: string;
  status: string;
};

@Injectable()
export class AiWhatsappService {
  private readonly logger = new Logger(AiWhatsappService.name);

  constructor(
    @InjectRepository(AiWebhookEventEntity)
    private readonly eventRepository: Repository<AiWebhookEventEntity>,
    @InjectRepository(AiWhatsappContactEntity)
    private readonly contactRepository: Repository<AiWhatsappContactEntity>,
    @InjectRepository(AiConversationEntity)
    private readonly conversationRepository: Repository<AiConversationEntity>,
    @InjectRepository(AiMessageEntity)
    private readonly messageRepository: Repository<AiMessageEntity>,
    @InjectRepository(AiConfigurationEntity)
    private readonly configurationRepository: Repository<AiConfigurationEntity>,
    @Inject(WHATSAPP_PROVIDER)
    private readonly whatsappProvider: WhatsappProvider,
    private readonly aiAssistantService: AiAssistantService,
    private readonly configService: ConfigService,
  ) {}

  verifyWebhook(mode: string, token: string, challenge: string) {
    const expectedToken = this.configService
      .get<string>('WHATSAPP_VERIFY_TOKEN')
      ?.trim();
    if (!expectedToken) {
      throw new ServiceUnavailableException({
        success: false,
        code: 'WHATSAPP_WEBHOOK_NOT_CONFIGURED',
      });
    }
    if (
      mode !== 'subscribe' ||
      !this.constantTimeEquals(expectedToken, token ?? '')
    ) {
      throw new ServiceUnavailableException({
        success: false,
        code: 'WHATSAPP_WEBHOOK_VERIFICATION_FAILED',
      });
    }
    return challenge;
  }

  verifySignature(rawBody: Buffer | undefined, signature: string | undefined) {
    const appSecret = this.configService
      .get<string>('WHATSAPP_APP_SECRET')
      ?.trim();
    if (!rawBody || !appSecret || !signature || !/^sha256=[a-f0-9]{64}$/i.test(signature)) {
      return false;
    }
    const expected = createHmac('sha256', appSecret)
      .update(rawBody)
      .digest();
    const provided = Buffer.from(signature.slice('sha256='.length), 'hex');
    return provided.length === expected.length && timingSafeEqual(provided, expected);
  }

  async receiveWebhook(payload: unknown) {
    const items = this.extractWebhookItems(payload);
    let received = 0;
    let duplicates = 0;
    for (const item of items) {
      const eventId =
        'text' in item ? item.messageId : `${item.messageId}:${item.status}`;
      const eventType = 'text' in item ? 'messages.text' : 'messages.status';
      const eventPayload = item as unknown as Record<string, unknown>;
      const insertedId = randomUUID();
      try {
        await this.eventRepository.insert({
          id: insertedId,
          externalEventId: eventId,
          eventType,
          payload: eventPayload,
          status: AiWebhookEventStatus.RECEIVED,
          retryCount: 0,
          errorCode: null,
          receivedAt: new Date(),
          processedAt: null,
        });
      } catch (error) {
        if (!(error instanceof QueryFailedError) ||
            (error.driverError as { code?: string }).code !== 'ER_DUP_ENTRY') {
          throw error;
        }
        duplicates += 1;
        continue;
      }
      received += 1;
      const event = await this.eventRepository.findOne({
        where: { id: insertedId },
      });
      if (event) await this.processEvent(event);
    }
    return { received, duplicates };
  }

  async getAdminStatus() {
    const configuration = await this.configurationRepository.findOne({
      where: { id: 'default' },
    });
    // findOne() rejects calls without a where clause, so take the first ordered row.
    const [lastEvent] = await this.eventRepository.find({
      order: { receivedAt: 'DESC' },
      select: { id:true,eventType:true,status:true,errorCode:true,receivedAt:true },
      take: 1,
    });
    const [received, processed, failed] = await Promise.all([
      this.eventRepository.count(),
      this.eventRepository.count({
        where: { status: AiWebhookEventStatus.PROCESSED },
      }),
      this.eventRepository.count({
        where: { status: AiWebhookEventStatus.FAILED },
      }),
    ]);
    return {
      enabled:
        (configuration?.whatsappEnabled ??
          this.configService.get<string>('WHATSAPP_ENABLED') === 'true') &&
        this.configService.get<string>('WHATSAPP_ENABLED') === 'true',
      configured: Boolean(
        this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID')?.trim() &&
          this.configService.get<string>('WHATSAPP_BUSINESS_ACCOUNT_ID')?.trim() &&
          this.configService.get<string>('WHATSAPP_ACCESS_TOKEN')?.trim() &&
          this.configService.get<string>('WHATSAPP_APP_SECRET')?.trim() &&
          this.configService.get<string>('WHATSAPP_VERIFY_TOKEN')?.trim(),
      ),
      phoneNumberId:
        this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID') ?? null,
      businessAccountId:
        this.configService.get<string>('WHATSAPP_BUSINESS_ACCOUNT_ID') ?? null,
      webhookConfigured: Boolean(
        this.configService.get<string>('WHATSAPP_VERIFY_TOKEN')?.trim() &&
          this.configService.get<string>('WHATSAPP_APP_SECRET')?.trim(),
      ),
      lastEvent: lastEvent ?? null,
      receivedEvents: received,
      processedEvents: processed,
      failedEvents: failed,
    };
  }

  async retryEvent(id: string) {
    const event = await this.eventRepository.findOne({ where: { id } });
    if (!event) throw new ConflictException('Webhook event was not found');
    if (event.status === AiWebhookEventStatus.PROCESSED) {
      throw new ConflictException('Processed webhook events cannot be retried');
    }
    await this.processEvent(event);
    return this.eventRepository.findOne({ where: { id } });
  }

  private async processEvent(event: AiWebhookEventEntity) {
    event.status = AiWebhookEventStatus.PROCESSING;
    event.retryCount += 1;
    event.errorCode = null;
    await this.eventRepository.save(event);
    try {
      if (event.eventType === 'messages.text') {
        await this.processInboundMessage(event, event.payload as InboundWhatsappMessage);
      } else {
        await this.processDeliveryStatus(event.payload as WhatsappDeliveryStatus);
      }
      event.status = AiWebhookEventStatus.PROCESSED;
      event.processedAt = new Date();
    } catch (error) {
      event.status = AiWebhookEventStatus.FAILED;
      event.errorCode = this.errorCodeFor(error);
      this.logger.warn(
        `WhatsApp event ${event.id} failed with ${event.errorCode}`,
      );
    }
    await this.eventRepository.save(event);
  }

  private async processInboundMessage(
    event: AiWebhookEventEntity,
    payload: InboundWhatsappMessage,
  ) {
    if (
      !payload ||
      typeof payload.from !== 'string' ||
      !/^\d{7,20}$/.test(payload.from) ||
      typeof payload.messageId !== 'string' ||
      typeof payload.text !== 'string' ||
      !payload.text.trim()
    ) {
      throw new Error('WHATSAPP_INVALID_INBOUND_MESSAGE');
    }

    let contact = await this.contactRepository.findOne({
      where: { contactIdentifier: payload.from },
    });
    if (!contact) {
      contact = await this.contactRepository.save(
        this.contactRepository.create({
          contactIdentifier: payload.from,
          phoneNumber: payload.from,
          linkedUserId: null,
          verifiedAt: null,
          firstContactAt: new Date(),
          lastContactAt: new Date(),
        }),
      );
    } else {
      contact.lastContactAt = new Date();
      await this.contactRepository.save(contact);
    }

    let conversation = await this.conversationRepository.findOne({
      where: {
        channel: AiChannel.WHATSAPP,
        externalIdentifier: contact.contactIdentifier,
        status: AiConversationStatus.ACTIVE,
      },
    });
    if (!conversation) {
      const configuration = await this.aiAssistantService.getConfiguration();
      conversation = await this.conversationRepository.save(
        this.conversationRepository.create({
          userId: null,
          channel: AiChannel.WHATSAPP,
          externalIdentifier: contact.contactIdentifier,
          title: null,
          language: configuration.defaultLanguage,
          status: AiConversationStatus.ACTIVE,
          lastMessageAt: null,
        }),
      );
    }

    const assistantMessage =
      await this.aiAssistantService.processWhatsAppMessage(
        conversation.id,
        payload.text,
        event.externalEventId,
      );
    const delivery = await this.whatsappProvider.sendTextMessage({
      recipient: payload.from,
      text: assistantMessage.content,
    });
    assistantMessage.metadata = {
      ...(assistantMessage.metadata ?? {}),
      externalMessageId: delivery.messageId,
    };
    assistantMessage.deliveryStatus = 'SENT';
    await this.messageRepository.save(assistantMessage);
  }

  private async processDeliveryStatus(payload: WhatsappDeliveryStatus) {
    if (
      !payload ||
      typeof payload.messageId !== 'string' ||
      typeof payload.status !== 'string'
    ) {
      throw new Error('WHATSAPP_INVALID_DELIVERY_STATUS');
    }
    const message = await this.messageRepository
      .createQueryBuilder('message')
      .where("JSON_UNQUOTE(JSON_EXTRACT(message.metadata, '$.externalMessageId')) = :messageId", {
        messageId: payload.messageId,
      })
      .getOne();
    if (!message) return;
    message.deliveryStatus = payload.status.toUpperCase();
    await this.messageRepository.save(message);
  }

  private extractWebhookItems(payload: unknown) {
    const items: Array<InboundWhatsappMessage | WhatsappDeliveryStatus> = [];
    if (!this.isRecord(payload) || !Array.isArray(payload.entry)) return items;
    for (const entry of payload.entry) {
      if (!this.isRecord(entry) || !Array.isArray(entry.changes)) continue;
      for (const change of entry.changes) {
        if (!this.isRecord(change) || !this.isRecord(change.value)) continue;
        const value = change.value;
        if (Array.isArray(value.messages)) {
          for (const message of value.messages) {
            if (
              this.isRecord(message) &&
              message.type === 'text' &&
              typeof message.from === 'string' &&
              typeof message.id === 'string' &&
              typeof message.timestamp === 'string' &&
              this.isRecord(message.text) &&
              typeof message.text.body === 'string'
            ) {
              items.push({
                from: message.from,
                messageId: message.id,
                timestamp: message.timestamp,
                text: message.text.body,
              });
            }
          }
        }
        if (Array.isArray(value.statuses)) {
          for (const status of value.statuses) {
            if (
              this.isRecord(status) &&
              typeof status.id === 'string' &&
              typeof status.status === 'string'
            ) {
              items.push({
                messageId: status.id,
                status: status.status,
              });
            }
          }
        }
      }
    }
    return items;
  }

  private errorCodeFor(error: unknown) {
    if (error instanceof WhatsappProviderNotConfiguredError) {
      return error.code;
    }
    if (error instanceof Error && /^[A-Z0-9_]+$/.test(error.message)) {
      return error.message;
    }
    if (
      typeof error === 'object' &&
      error !== null &&
      'getResponse' in error &&
      typeof error.getResponse === 'function'
    ) {
      const response: unknown = error.getResponse();
      if (
        typeof response === 'object' &&
        response !== null &&
        'code' in response &&
        typeof response.code === 'string'
      ) {
        return response.code;
      }
    }
    return 'WHATSAPP_PROCESSING_FAILED';
  }

  private constantTimeEquals(expected: string, supplied: string) {
    const expectedBuffer = Buffer.from(expected);
    const suppliedBuffer = Buffer.from(supplied);
    return (
      expectedBuffer.length === suppliedBuffer.length &&
      timingSafeEqual(expectedBuffer, suppliedBuffer)
    );
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}
