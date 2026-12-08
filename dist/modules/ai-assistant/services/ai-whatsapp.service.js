"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AiWhatsappService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiWhatsappService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const node_crypto_1 = require("node:crypto");
const typeorm_2 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
const ai_configuration_entity_1 = require("../entities/ai-configuration.entity");
const ai_conversation_entity_1 = require("../entities/ai-conversation.entity");
const ai_message_entity_1 = require("../entities/ai-message.entity");
const ai_webhook_event_entity_1 = require("../entities/ai-webhook-event.entity");
const ai_whatsapp_contact_entity_1 = require("../entities/ai-whatsapp-contact.entity");
const whatsapp_provider_interface_1 = require("../interfaces/whatsapp-provider.interface");
const ai_assistant_service_1 = require("./ai-assistant.service");
let AiWhatsappService = AiWhatsappService_1 = class AiWhatsappService {
    constructor(eventRepository, contactRepository, conversationRepository, messageRepository, configurationRepository, whatsappProvider, aiAssistantService, configService) {
        this.eventRepository = eventRepository;
        this.contactRepository = contactRepository;
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.configurationRepository = configurationRepository;
        this.whatsappProvider = whatsappProvider;
        this.aiAssistantService = aiAssistantService;
        this.configService = configService;
        this.logger = new common_1.Logger(AiWhatsappService_1.name);
    }
    verifyWebhook(mode, token, challenge) {
        const expectedToken = this.configService
            .get('WHATSAPP_VERIFY_TOKEN')
            ?.trim();
        if (!expectedToken) {
            throw new common_1.ServiceUnavailableException({
                success: false,
                code: 'WHATSAPP_WEBHOOK_NOT_CONFIGURED',
            });
        }
        if (mode !== 'subscribe' ||
            !this.constantTimeEquals(expectedToken, token ?? '')) {
            throw new common_1.ServiceUnavailableException({
                success: false,
                code: 'WHATSAPP_WEBHOOK_VERIFICATION_FAILED',
            });
        }
        return challenge;
    }
    verifySignature(rawBody, signature) {
        const appSecret = this.configService
            .get('WHATSAPP_APP_SECRET')
            ?.trim();
        if (!rawBody || !appSecret || !signature || !/^sha256=[a-f0-9]{64}$/i.test(signature)) {
            return false;
        }
        const expected = (0, node_crypto_1.createHmac)('sha256', appSecret)
            .update(rawBody)
            .digest();
        const provided = Buffer.from(signature.slice('sha256='.length), 'hex');
        return provided.length === expected.length && (0, node_crypto_1.timingSafeEqual)(provided, expected);
    }
    async receiveWebhook(payload) {
        const items = this.extractWebhookItems(payload);
        let received = 0;
        let duplicates = 0;
        for (const item of items) {
            const eventId = 'text' in item ? item.messageId : `${item.messageId}:${item.status}`;
            const eventType = 'text' in item ? 'messages.text' : 'messages.status';
            const eventPayload = item;
            const insert = await this.eventRepository
                .createQueryBuilder()
                .insert()
                .values({
                externalEventId: eventId,
                eventType,
                payload: eventPayload,
                status: ai_assistant_constants_1.AiWebhookEventStatus.RECEIVED,
                retryCount: 0,
                errorCode: null,
                receivedAt: new Date(),
                processedAt: null,
            })
                .orIgnore()
                .returning(['id'])
                .execute();
            const insertedId = insert.raw[0]?.id;
            if (!insertedId) {
                duplicates += 1;
                continue;
            }
            received += 1;
            const event = await this.eventRepository.findOne({
                where: { id: insertedId },
            });
            if (event)
                await this.processEvent(event);
        }
        return { received, duplicates };
    }
    async getAdminStatus() {
        const configuration = await this.configurationRepository.findOne({
            where: { id: 'default' },
        });
        const lastEvent = await this.eventRepository.findOne({
            order: { receivedAt: 'DESC' },
            select: ['id', 'eventType', 'status', 'errorCode', 'receivedAt'],
        });
        const [received, processed, failed] = await Promise.all([
            this.eventRepository.count(),
            this.eventRepository.count({
                where: { status: ai_assistant_constants_1.AiWebhookEventStatus.PROCESSED },
            }),
            this.eventRepository.count({
                where: { status: ai_assistant_constants_1.AiWebhookEventStatus.FAILED },
            }),
        ]);
        return {
            enabled: (configuration?.whatsappEnabled ??
                this.configService.get('WHATSAPP_ENABLED') === 'true') &&
                this.configService.get('WHATSAPP_ENABLED') === 'true',
            configured: Boolean(this.configService.get('WHATSAPP_PHONE_NUMBER_ID')?.trim() &&
                this.configService.get('WHATSAPP_BUSINESS_ACCOUNT_ID')?.trim() &&
                this.configService.get('WHATSAPP_ACCESS_TOKEN')?.trim() &&
                this.configService.get('WHATSAPP_APP_SECRET')?.trim() &&
                this.configService.get('WHATSAPP_VERIFY_TOKEN')?.trim()),
            phoneNumberId: this.configService.get('WHATSAPP_PHONE_NUMBER_ID') ?? null,
            businessAccountId: this.configService.get('WHATSAPP_BUSINESS_ACCOUNT_ID') ?? null,
            webhookConfigured: Boolean(this.configService.get('WHATSAPP_VERIFY_TOKEN')?.trim() &&
                this.configService.get('WHATSAPP_APP_SECRET')?.trim()),
            lastEvent: lastEvent ?? null,
            receivedEvents: received,
            processedEvents: processed,
            failedEvents: failed,
        };
    }
    async retryEvent(id) {
        const event = await this.eventRepository.findOne({ where: { id } });
        if (!event)
            throw new common_1.ConflictException('Webhook event was not found');
        if (event.status === ai_assistant_constants_1.AiWebhookEventStatus.PROCESSED) {
            throw new common_1.ConflictException('Processed webhook events cannot be retried');
        }
        await this.processEvent(event);
        return this.eventRepository.findOne({ where: { id } });
    }
    async processEvent(event) {
        event.status = ai_assistant_constants_1.AiWebhookEventStatus.PROCESSING;
        event.retryCount += 1;
        event.errorCode = null;
        await this.eventRepository.save(event);
        try {
            if (event.eventType === 'messages.text') {
                await this.processInboundMessage(event, event.payload);
            }
            else {
                await this.processDeliveryStatus(event.payload);
            }
            event.status = ai_assistant_constants_1.AiWebhookEventStatus.PROCESSED;
            event.processedAt = new Date();
        }
        catch (error) {
            event.status = ai_assistant_constants_1.AiWebhookEventStatus.FAILED;
            event.errorCode = this.errorCodeFor(error);
            this.logger.warn(`WhatsApp event ${event.id} failed with ${event.errorCode}`);
        }
        await this.eventRepository.save(event);
    }
    async processInboundMessage(event, payload) {
        if (!payload ||
            typeof payload.from !== 'string' ||
            !/^\d{7,20}$/.test(payload.from) ||
            typeof payload.messageId !== 'string' ||
            typeof payload.text !== 'string' ||
            !payload.text.trim()) {
            throw new Error('WHATSAPP_INVALID_INBOUND_MESSAGE');
        }
        let contact = await this.contactRepository.findOne({
            where: { contactIdentifier: payload.from },
        });
        if (!contact) {
            contact = await this.contactRepository.save(this.contactRepository.create({
                contactIdentifier: payload.from,
                phoneNumber: payload.from,
                linkedUserId: null,
                verifiedAt: null,
                firstContactAt: new Date(),
                lastContactAt: new Date(),
            }));
        }
        else {
            contact.lastContactAt = new Date();
            await this.contactRepository.save(contact);
        }
        let conversation = await this.conversationRepository.findOne({
            where: {
                channel: ai_assistant_constants_1.AiChannel.WHATSAPP,
                externalIdentifier: contact.contactIdentifier,
                status: ai_assistant_constants_1.AiConversationStatus.ACTIVE,
            },
        });
        if (!conversation) {
            const configuration = await this.aiAssistantService.getConfiguration();
            conversation = await this.conversationRepository.save(this.conversationRepository.create({
                userId: null,
                channel: ai_assistant_constants_1.AiChannel.WHATSAPP,
                externalIdentifier: contact.contactIdentifier,
                title: null,
                language: configuration.defaultLanguage,
                status: ai_assistant_constants_1.AiConversationStatus.ACTIVE,
                lastMessageAt: null,
            }));
        }
        const assistantMessage = await this.aiAssistantService.processWhatsAppMessage(conversation.id, payload.text, event.externalEventId);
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
    async processDeliveryStatus(payload) {
        if (!payload ||
            typeof payload.messageId !== 'string' ||
            typeof payload.status !== 'string') {
            throw new Error('WHATSAPP_INVALID_DELIVERY_STATUS');
        }
        const message = await this.messageRepository
            .createQueryBuilder('message')
            .where("message.metadata ->> 'externalMessageId' = :messageId", {
            messageId: payload.messageId,
        })
            .getOne();
        if (!message)
            return;
        message.deliveryStatus = payload.status.toUpperCase();
        await this.messageRepository.save(message);
    }
    extractWebhookItems(payload) {
        const items = [];
        if (!this.isRecord(payload) || !Array.isArray(payload.entry))
            return items;
        for (const entry of payload.entry) {
            if (!this.isRecord(entry) || !Array.isArray(entry.changes))
                continue;
            for (const change of entry.changes) {
                if (!this.isRecord(change) || !this.isRecord(change.value))
                    continue;
                const value = change.value;
                if (Array.isArray(value.messages)) {
                    for (const message of value.messages) {
                        if (this.isRecord(message) &&
                            message.type === 'text' &&
                            typeof message.from === 'string' &&
                            typeof message.id === 'string' &&
                            typeof message.timestamp === 'string' &&
                            this.isRecord(message.text) &&
                            typeof message.text.body === 'string') {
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
                        if (this.isRecord(status) &&
                            typeof status.id === 'string' &&
                            typeof status.status === 'string') {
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
    errorCodeFor(error) {
        if (error instanceof whatsapp_provider_interface_1.WhatsappProviderNotConfiguredError) {
            return error.code;
        }
        if (error instanceof Error && /^[A-Z0-9_]+$/.test(error.message)) {
            return error.message;
        }
        if (typeof error === 'object' &&
            error !== null &&
            'getResponse' in error &&
            typeof error.getResponse === 'function') {
            const response = error.getResponse();
            if (typeof response === 'object' &&
                response !== null &&
                'code' in response &&
                typeof response.code === 'string') {
                return response.code;
            }
        }
        return 'WHATSAPP_PROCESSING_FAILED';
    }
    constantTimeEquals(expected, supplied) {
        const expectedBuffer = Buffer.from(expected);
        const suppliedBuffer = Buffer.from(supplied);
        return (expectedBuffer.length === suppliedBuffer.length &&
            (0, node_crypto_1.timingSafeEqual)(expectedBuffer, suppliedBuffer));
    }
    isRecord(value) {
        return typeof value === 'object' && value !== null;
    }
};
exports.AiWhatsappService = AiWhatsappService;
exports.AiWhatsappService = AiWhatsappService = AiWhatsappService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ai_webhook_event_entity_1.AiWebhookEventEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(ai_whatsapp_contact_entity_1.AiWhatsappContactEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(ai_conversation_entity_1.AiConversationEntity)),
    __param(3, (0, typeorm_1.InjectRepository)(ai_message_entity_1.AiMessageEntity)),
    __param(4, (0, typeorm_1.InjectRepository)(ai_configuration_entity_1.AiConfigurationEntity)),
    __param(5, (0, common_1.Inject)(ai_assistant_constants_1.WHATSAPP_PROVIDER)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository, Object, ai_assistant_service_1.AiAssistantService,
        config_1.ConfigService])
], AiWhatsappService);
//# sourceMappingURL=ai-whatsapp.service.js.map