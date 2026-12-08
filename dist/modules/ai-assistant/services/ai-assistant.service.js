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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiAssistantService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const node_crypto_1 = require("node:crypto");
const typeorm_2 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
const ai_configuration_entity_1 = require("../entities/ai-configuration.entity");
const ai_conversation_entity_1 = require("../entities/ai-conversation.entity");
const ai_message_entity_1 = require("../entities/ai-message.entity");
const ai_usage_log_entity_1 = require("../entities/ai-usage-log.entity");
const ai_knowledge_document_entity_1 = require("../entities/ai-knowledge-document.entity");
const ai_generation_provider_interface_1 = require("../interfaces/ai-generation-provider.interface");
const ai_assistant_constants_2 = require("../constants/ai-assistant.constants");
const ai_prompt_service_1 = require("./ai-prompt.service");
const ai_retrieval_service_1 = require("./ai-retrieval.service");
const DEFAULT_CONFIGURATION = {
    aiEnabled: false,
    generationProvider: null,
    generationModel: null,
    embeddingProvider: null,
    embeddingModel: null,
    defaultLanguage: 'en',
    maxOutputTokens: 1000,
    ragTopK: 5,
    similarityThreshold: 0.7,
    maxMessageLength: 4000,
    maxRequestsPerUser: 20,
    whatsappEnabled: false,
    academyWhatsappNumber: null,
};
let AiAssistantService = class AiAssistantService {
    constructor(conversationRepository, messageRepository, configurationRepository, usageRepository, knowledgeRepository, generationProvider, configService, promptService, retrievalService) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.configurationRepository = configurationRepository;
        this.usageRepository = usageRepository;
        this.knowledgeRepository = knowledgeRepository;
        this.generationProvider = generationProvider;
        this.configService = configService;
        this.promptService = promptService;
        this.retrievalService = retrievalService;
    }
    async getPublicStatus() {
        const configuration = await this.getConfiguration();
        return {
            enabled: configuration.aiEnabled,
            providerConfigured: false,
            whatsappEnabled: configuration.whatsappEnabled &&
                this.configService.get('WHATSAPP_ENABLED') === 'true',
            academyWhatsappNumber: configuration.academyWhatsappNumber ??
                this.configService.get('ACADEMY_WHATSAPP_NUMBER') ??
                null,
        };
    }
    async createConversation(userId, dto) {
        const configuration = await this.getConfiguration();
        const conversation = this.conversationRepository.create({
            userId,
            channel: ai_assistant_constants_1.AiChannel.IN_APP,
            externalIdentifier: null,
            title: null,
            language: dto.language ?? configuration.defaultLanguage,
            status: ai_assistant_constants_1.AiConversationStatus.ACTIVE,
            lastMessageAt: null,
        });
        return this.conversationRepository.save(conversation);
    }
    async listUserConversations(userId) {
        return this.conversationRepository.find({
            where: { userId, channel: ai_assistant_constants_1.AiChannel.IN_APP },
            order: { lastMessageAt: 'DESC', updatedAt: 'DESC' },
            take: 100,
        });
    }
    async getUserConversation(userId, conversationId) {
        const conversation = await this.conversationRepository.findOne({
            where: {
                id: conversationId,
                userId,
                channel: ai_assistant_constants_1.AiChannel.IN_APP,
            },
        });
        if (!conversation)
            throw new common_1.NotFoundException('Conversation not found');
        return conversation;
    }
    async getUserMessages(userId, conversationId) {
        await this.getUserConversation(userId, conversationId);
        return this.messageRepository.find({
            where: { conversationId },
            order: { createdAt: 'ASC' },
            take: 500,
        });
    }
    async archiveConversation(userId, conversationId) {
        const conversation = await this.getUserConversation(userId, conversationId);
        conversation.status = ai_assistant_constants_1.AiConversationStatus.ARCHIVED;
        return this.conversationRepository.save(conversation);
    }
    async sendMessage(userId, conversationId, dto) {
        const conversation = await this.getUserConversation(userId, conversationId);
        if (conversation.status !== ai_assistant_constants_1.AiConversationStatus.ACTIVE) {
            throw new common_1.ForbiddenException('Conversation is not active');
        }
        const configuration = await this.getConfiguration();
        if (!configuration.aiEnabled) {
            throw new common_1.ServiceUnavailableException({
                success: false,
                code: 'AI_DISABLED',
            });
        }
        if (dto.content.length > configuration.maxMessageLength) {
            throw new common_1.BadRequestException({
                success: false,
                code: 'AI_MESSAGE_TOO_LONG',
            });
        }
        const usageReservation = await this.reserveUserRequest(userId, conversation.id, configuration.maxRequestsPerUser);
        return this.processMessage(conversation, dto.content, userId, undefined, usageReservation);
    }
    async processWhatsAppMessage(conversationId, content, externalEventId) {
        const conversation = await this.conversationRepository.findOne({
            where: {
                id: conversationId,
                channel: ai_assistant_constants_1.AiChannel.WHATSAPP,
                status: ai_assistant_constants_1.AiConversationStatus.ACTIVE,
            },
        });
        if (!conversation)
            throw new common_1.NotFoundException('WhatsApp conversation not found');
        const configuration = await this.getConfiguration();
        if (!configuration.whatsappEnabled ||
            this.configService.get('WHATSAPP_ENABLED') !== 'true') {
            throw new common_1.ServiceUnavailableException({
                success: false,
                code: 'WHATSAPP_DISABLED',
            });
        }
        if (!configuration.aiEnabled) {
            throw new common_1.ServiceUnavailableException({
                success: false,
                code: 'AI_DISABLED',
            });
        }
        if (content.length > configuration.maxMessageLength) {
            throw new common_1.BadRequestException({
                success: false,
                code: 'AI_MESSAGE_TOO_LONG',
            });
        }
        return this.processMessage(conversation, content, null, externalEventId);
    }
    async processMessage(conversation, content, userId, externalEventId, usageReservation) {
        const configuration = await this.getConfiguration();
        const normalizedContent = content.trim();
        let userMessage = null;
        if (externalEventId) {
            userMessage = await this.messageRepository
                .createQueryBuilder('message')
                .where('message.conversation_id = :conversationId', {
                conversationId: conversation.id,
            })
                .andWhere("message.metadata ->> 'externalEventId' = :externalEventId", {
                externalEventId,
            })
                .getOne();
        }
        if (!userMessage) {
            userMessage = this.messageRepository.create({
                conversationId: conversation.id,
                senderType: ai_assistant_constants_1.AiMessageSenderType.USER,
                content: normalizedContent,
                status: ai_assistant_constants_1.AiMessageStatus.COMPLETED,
                metadata: externalEventId ? { externalEventId } : null,
            });
            await this.messageRepository.save(userMessage);
        }
        if (!conversation.title)
            conversation.title = normalizedContent.slice(0, 80);
        conversation.lastMessageAt = new Date();
        await this.conversationRepository.save(conversation);
        let assistantMessage = externalEventId
            ? await this.messageRepository
                .createQueryBuilder('message')
                .where('message.conversation_id = :conversationId', {
                conversationId: conversation.id,
            })
                .andWhere("message.metadata ->> 'inReplyToMessageId' = :userMessageId", { userMessageId: userMessage.id })
                .getOne()
            : null;
        if (assistantMessage) {
            if (assistantMessage.status === ai_assistant_constants_1.AiMessageStatus.COMPLETED) {
                return assistantMessage;
            }
            assistantMessage.content = '';
            assistantMessage.status = ai_assistant_constants_1.AiMessageStatus.PROCESSING;
            assistantMessage.metadata = { inReplyToMessageId: userMessage.id };
        }
        else {
            assistantMessage = this.messageRepository.create({
                conversationId: conversation.id,
                senderType: ai_assistant_constants_1.AiMessageSenderType.ASSISTANT,
                content: '',
                status: ai_assistant_constants_1.AiMessageStatus.PROCESSING,
                metadata: { inReplyToMessageId: userMessage.id },
            });
        }
        await this.messageRepository.save(assistantMessage);
        const startedAt = Date.now();
        try {
            const history = await this.messageRepository.find({
                where: { conversationId: conversation.id },
                order: { createdAt: 'DESC' },
                take: 21,
            });
            const retrievedContext = await this.retrievalService.retrieve(normalizedContent, conversation.language);
            const response = await this.generationProvider.generate({
                systemInstruction: await this.promptService.getActiveSystemInstruction(conversation.language),
                messages: history
                    .filter((message) => message.status === ai_assistant_constants_1.AiMessageStatus.COMPLETED &&
                    (message.senderType === ai_assistant_constants_1.AiMessageSenderType.USER ||
                        message.senderType === ai_assistant_constants_1.AiMessageSenderType.ASSISTANT))
                    .reverse()
                    .map((message) => ({
                    role: message.senderType === ai_assistant_constants_1.AiMessageSenderType.USER ? 'user' : 'assistant',
                    content: message.content,
                })),
                retrievedContext,
                language: conversation.language,
                maxOutputTokens: configuration.maxOutputTokens,
                requestId: (0, node_crypto_1.randomUUID)(),
            });
            assistantMessage.content = response.text;
            assistantMessage.status = ai_assistant_constants_1.AiMessageStatus.COMPLETED;
            assistantMessage.provider = response.provider;
            assistantMessage.model = response.model;
            assistantMessage.inputTokens = response.inputTokens ?? null;
            assistantMessage.outputTokens = response.outputTokens ?? null;
            assistantMessage.metadata = {
                ...(assistantMessage.metadata ?? {}),
                sources: retrievedContext.map(({ documentId, title, category }) => ({
                    documentId,
                    title,
                    category,
                })),
            };
            await this.messageRepository.save(assistantMessage);
            await this.conversationRepository.update(conversation.id, {
                lastMessageAt: new Date(),
            });
            await this.recordUsage(usageReservation, {
                userId,
                conversationId: conversation.id,
                channel: conversation.channel,
                provider: response.provider,
                model: response.model,
                inputTokens: response.inputTokens ?? 0,
                outputTokens: response.outputTokens ?? 0,
                totalTokens: response.totalTokens ?? 0,
                processingDurationMs: Date.now() - startedAt,
                requestStatus: 'SUCCEEDED',
                errorCode: null,
            });
            return assistantMessage;
        }
        catch (error) {
            assistantMessage.status = ai_assistant_constants_1.AiMessageStatus.FAILED;
            assistantMessage.metadata = {
                ...(assistantMessage.metadata ?? {}),
                errorCode: this.aiErrorCode(error),
            };
            await this.messageRepository.save(assistantMessage);
            await this.recordUsage(usageReservation, {
                userId,
                conversationId: conversation.id,
                channel: conversation.channel,
                provider: null,
                model: null,
                inputTokens: 0,
                outputTokens: 0,
                totalTokens: 0,
                processingDurationMs: Date.now() - startedAt,
                requestStatus: 'FAILED',
                errorCode: this.aiErrorCode(error),
            });
            if (error instanceof ai_generation_provider_interface_1.AiProviderNotConfiguredError ||
                error instanceof ai_generation_provider_interface_1.AiEmbeddingProviderNotConfiguredError) {
                throw new common_1.ServiceUnavailableException({
                    success: false,
                    code: error.code,
                });
            }
            throw error;
        }
    }
    async reserveUserRequest(userId, conversationId, requestLimit) {
        return this.usageRepository.manager.transaction(async (manager) => {
            await manager.query('SELECT pg_advisory_xact_lock(hashtext($1)::bigint)', [userId]);
            const usageRepository = manager.getRepository(ai_usage_log_entity_1.AiUsageLogEntity);
            const since = new Date(Date.now() - 60 * 60 * 1000);
            const requestCount = await usageRepository
                .createQueryBuilder('usage')
                .where('usage.user_id = :userId', { userId })
                .andWhere('usage.channel = :channel', { channel: ai_assistant_constants_1.AiChannel.IN_APP })
                .andWhere('usage.created_at >= :since', { since })
                .getCount();
            if (requestCount >= requestLimit) {
                throw new common_1.HttpException({
                    success: false,
                    code: 'AI_REQUEST_LIMIT_EXCEEDED',
                }, common_1.HttpStatus.TOO_MANY_REQUESTS);
            }
            return usageRepository.save(usageRepository.create({
                userId,
                conversationId,
                channel: ai_assistant_constants_1.AiChannel.IN_APP,
                provider: null,
                model: null,
                inputTokens: 0,
                outputTokens: 0,
                totalTokens: 0,
                processingDurationMs: null,
                requestStatus: 'PROCESSING',
                errorCode: null,
            }));
        });
    }
    async recordUsage(reservation, values) {
        const usage = reservation ?? this.usageRepository.create(values);
        Object.assign(usage, values);
        await this.usageRepository.save(usage);
    }
    aiErrorCode(error) {
        if (error instanceof ai_generation_provider_interface_1.AiProviderNotConfiguredError ||
            error instanceof ai_generation_provider_interface_1.AiEmbeddingProviderNotConfiguredError) {
            return error.code;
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
        return 'AI_REQUEST_FAILED';
    }
    async getConfiguration() {
        const stored = await this.configurationRepository.findOne({
            where: { id: 'default' },
        });
        if (stored)
            return stored;
        return {
            id: 'default',
            ...DEFAULT_CONFIGURATION,
            aiEnabled: this.configService.get('AI_ENABLED') === 'true',
            generationProvider: this.configService.get('AI_GENERATION_PROVIDER')?.trim() || null,
            generationModel: this.configService.get('AI_GENERATION_MODEL')?.trim() || null,
            embeddingProvider: this.configService.get('AI_EMBEDDING_PROVIDER')?.trim() || null,
            embeddingModel: this.configService.get('AI_EMBEDDING_MODEL')?.trim() || null,
            maxOutputTokens: this.getIntegerConfig('AI_MAX_OUTPUT_TOKENS', DEFAULT_CONFIGURATION.maxOutputTokens, 1, 8192),
            ragTopK: this.getIntegerConfig('AI_RAG_TOP_K', DEFAULT_CONFIGURATION.ragTopK, 1, 20),
            similarityThreshold: this.getNumberConfig('AI_RAG_SIMILARITY_THRESHOLD', DEFAULT_CONFIGURATION.similarityThreshold, 0, 1),
            maxMessageLength: this.getIntegerConfig('AI_MAX_MESSAGE_LENGTH', DEFAULT_CONFIGURATION.maxMessageLength, 1, 4000),
            maxRequestsPerUser: this.getIntegerConfig('AI_MAX_REQUESTS_PER_USER', DEFAULT_CONFIGURATION.maxRequestsPerUser, 1, 1000),
            whatsappEnabled: this.configService.get('WHATSAPP_ENABLED') === 'true',
            academyWhatsappNumber: this.configService.get('ACADEMY_WHATSAPP_NUMBER') ?? null,
            updatedAt: new Date(0),
        };
    }
    async updateConfiguration(dto) {
        const current = await this.getConfiguration();
        const configuration = this.configurationRepository.create({
            ...current,
            ...dto,
            id: 'default',
        });
        return this.configurationRepository.save(configuration);
    }
    getIntegerConfig(key, fallback, min, max) {
        const raw = this.configService.get(key)?.trim();
        if (!raw)
            return fallback;
        const value = Number(raw);
        if (!Number.isInteger(value) || value < min || value > max) {
            throw new Error(`Invalid ${key}: expected an integer from ${min} to ${max}`);
        }
        return value;
    }
    getNumberConfig(key, fallback, min, max) {
        const raw = this.configService.get(key)?.trim();
        if (!raw)
            return fallback;
        const value = Number(raw);
        if (!Number.isFinite(value) || value < min || value > max) {
            throw new Error(`Invalid ${key}: expected a number from ${min} to ${max}`);
        }
        return value;
    }
    async getAdminOverview() {
        const [totalConversations, inAppConversations, whatsappConversations, totalMessages, failedMessages, usage] = await Promise.all([
            this.conversationRepository.count(),
            this.conversationRepository.count({ where: { channel: ai_assistant_constants_1.AiChannel.IN_APP } }),
            this.conversationRepository.count({ where: { channel: ai_assistant_constants_1.AiChannel.WHATSAPP } }),
            this.messageRepository.count(),
            this.messageRepository.count({ where: { status: ai_assistant_constants_1.AiMessageStatus.FAILED } }),
            this.usageRepository
                .createQueryBuilder('usage')
                .select('COALESCE(SUM(usage.totalTokens), 0)', 'totalTokens')
                .getRawOne(),
        ]);
        const configuration = await this.getConfiguration();
        return {
            enabled: configuration.aiEnabled,
            providerConfigured: false,
            totalConversations,
            inAppConversations,
            whatsappConversations,
            totalMessages,
            failedRequests: failedMessages,
            totalTokens: Number(usage?.totalTokens ?? 0),
            knowledgeDocuments: await this.knowledgeRepository.count(),
            publishedDocuments: await this.knowledgeRepository.count({
                where: {
                    processingStatus: ai_assistant_constants_1.AiKnowledgeProcessingStatus.PUBLISHED,
                },
            }),
            whatsappConfigured: Boolean(this.configService.get('WHATSAPP_PHONE_NUMBER_ID')?.trim() &&
                this.configService.get('WHATSAPP_ACCESS_TOKEN')?.trim()),
        };
    }
    async listAdminConversations(filters) {
        const query = this.conversationRepository
            .createQueryBuilder('conversation')
            .orderBy('conversation.updatedAt', 'DESC')
            .take(200);
        if (filters.channel) {
            query.andWhere('conversation.channel = :channel', {
                channel: filters.channel,
            });
        }
        if (filters.status) {
            query.andWhere('conversation.status = :status', {
                status: filters.status,
            });
        }
        if (filters.language) {
            query.andWhere('conversation.language = :language', {
                language: filters.language,
            });
        }
        if (filters.dateFrom) {
            query.andWhere('conversation.updatedAt >= :dateFrom', {
                dateFrom: filters.dateFrom,
            });
        }
        if (filters.dateTo) {
            query.andWhere('conversation.updatedAt <= :dateTo', {
                dateTo: filters.dateTo,
            });
        }
        if (filters.search?.trim()) {
            query.andWhere('(CAST(conversation.userId AS text) ILIKE :search OR conversation.externalIdentifier ILIKE :search)', { search: `%${filters.search.trim()}%` });
        }
        if (filters.failedOnly) {
            query
                .innerJoin('conversation.messages', 'failedMessage')
                .andWhere('failedMessage.status = :failedStatus', {
                failedStatus: ai_assistant_constants_1.AiMessageStatus.FAILED,
            })
                .distinct(true);
        }
        return query.getMany();
    }
    async getAdminConversation(conversationId) {
        const conversation = await this.conversationRepository.findOne({
            where: { id: conversationId },
        });
        if (!conversation)
            throw new common_1.NotFoundException('Conversation not found');
        const messages = await this.messageRepository.find({
            where: { conversationId },
            order: { createdAt: 'ASC' },
            take: 500,
        });
        return { conversation, messages };
    }
    async getUsageSummary() {
        const [requestCount, failedRequests, totals, daily] = await Promise.all([
            this.usageRepository.count(),
            this.usageRepository.count({ where: { requestStatus: 'FAILED' } }),
            this.usageRepository
                .createQueryBuilder('usage')
                .select('COALESCE(SUM(usage.inputTokens), 0)', 'inputTokens')
                .addSelect('COALESCE(SUM(usage.outputTokens), 0)', 'outputTokens')
                .addSelect('COALESCE(AVG(usage.processingDurationMs), 0)', 'averageDurationMs')
                .getRawOne(),
            this.usageRepository
                .createQueryBuilder('usage')
                .select("date_trunc('day', usage.createdAt)", 'date')
                .addSelect('COUNT(*)', 'requests')
                .addSelect('COALESCE(SUM(usage.totalTokens), 0)', 'tokens')
                .groupBy("date_trunc('day', usage.createdAt)")
                .orderBy('date', 'DESC')
                .limit(30)
                .getRawMany(),
        ]);
        return {
            requestCount,
            failedRequests,
            inputTokens: Number(totals?.inputTokens ?? 0),
            outputTokens: Number(totals?.outputTokens ?? 0),
            averageDurationMs: Number(totals?.averageDurationMs ?? 0),
            daily,
        };
    }
};
exports.AiAssistantService = AiAssistantService;
exports.AiAssistantService = AiAssistantService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ai_conversation_entity_1.AiConversationEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(ai_message_entity_1.AiMessageEntity)),
    __param(2, (0, typeorm_1.InjectRepository)(ai_configuration_entity_1.AiConfigurationEntity)),
    __param(3, (0, typeorm_1.InjectRepository)(ai_usage_log_entity_1.AiUsageLogEntity)),
    __param(4, (0, typeorm_1.InjectRepository)(ai_knowledge_document_entity_1.AiKnowledgeDocumentEntity)),
    __param(5, (0, common_1.Inject)(ai_assistant_constants_2.AI_GENERATION_PROVIDER)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository, Object, config_1.ConfigService,
        ai_prompt_service_1.AiPromptService,
        ai_retrieval_service_1.AiRetrievalService])
], AiAssistantService);
//# sourceMappingURL=ai-assistant.service.js.map