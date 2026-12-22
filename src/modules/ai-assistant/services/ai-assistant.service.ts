import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import {
  AiChannel,
  AiConversationStatus,
  AiKnowledgeProcessingStatus,
  AiMessageSenderType,
  AiMessageStatus,
} from '../constants/ai-assistant.constants';
import { CreateConversationDto } from '../dto/create-conversation.dto';
import { SendMessageDto } from '../dto/send-message.dto';
import { UpdateAiConfigurationDto } from '../dto/update-ai-configuration.dto';
import { AiConfigurationEntity } from '../entities/ai-configuration.entity';
import { AiConversationEntity } from '../entities/ai-conversation.entity';
import { AiMessageEntity } from '../entities/ai-message.entity';
import { AiUsageLogEntity } from '../entities/ai-usage-log.entity';
import { AiKnowledgeDocumentEntity } from '../entities/ai-knowledge-document.entity';
import {
  AiGenerationProvider,
  AiEmbeddingProviderNotConfiguredError,
  AiProviderNotConfiguredError,
} from '../interfaces/ai-generation-provider.interface';
import { AI_GENERATION_PROVIDER } from '../constants/ai-assistant.constants';
import { AiPromptService } from './ai-prompt.service';
import { AiRetrievalService } from './ai-retrieval.service';
import { AiConversationFiltersDto } from '../dto/ai-conversation-filters.dto';

const DEFAULT_CONFIGURATION: Omit<AiConfigurationEntity, 'id' | 'updatedAt'> = {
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

@Injectable()
export class AiAssistantService {
  constructor(
    @InjectRepository(AiConversationEntity)
    private readonly conversationRepository: Repository<AiConversationEntity>,
    @InjectRepository(AiMessageEntity)
    private readonly messageRepository: Repository<AiMessageEntity>,
    @InjectRepository(AiConfigurationEntity)
    private readonly configurationRepository: Repository<AiConfigurationEntity>,
    @InjectRepository(AiUsageLogEntity)
    private readonly usageRepository: Repository<AiUsageLogEntity>,
    @InjectRepository(AiKnowledgeDocumentEntity)
    private readonly knowledgeRepository: Repository<AiKnowledgeDocumentEntity>,
    @Inject(AI_GENERATION_PROVIDER)
    private readonly generationProvider: AiGenerationProvider,
    private readonly configService: ConfigService,
    private readonly promptService: AiPromptService,
    private readonly retrievalService: AiRetrievalService,
  ) {}

  async getPublicStatus() {
    const configuration = await this.getConfiguration();
    return {
      enabled: configuration.aiEnabled,
      providerConfigured: false,
      whatsappEnabled:
        configuration.whatsappEnabled &&
        this.configService.get<string>('WHATSAPP_ENABLED') === 'true',
      academyWhatsappNumber: configuration.academyWhatsappNumber ??
        this.configService.get<string>('ACADEMY_WHATSAPP_NUMBER') ??
        null,
    };
  }

  async createConversation(
    userId: string,
    dto: CreateConversationDto,
  ): Promise<AiConversationEntity> {
    const configuration = await this.getConfiguration();
    const conversation = this.conversationRepository.create({
      userId,
      channel: AiChannel.IN_APP,
      externalIdentifier: null,
      title: null,
      language: dto.language ?? configuration.defaultLanguage,
      status: AiConversationStatus.ACTIVE,
      lastMessageAt: null,
    });
    return this.conversationRepository.save(conversation);
  }

  async listUserConversations(userId: string): Promise<AiConversationEntity[]> {
    return this.conversationRepository.find({
      where: { userId, channel: AiChannel.IN_APP },
      order: { lastMessageAt: 'DESC', updatedAt: 'DESC' },
      take: 100,
    });
  }

  async getUserConversation(
    userId: string,
    conversationId: string,
  ): Promise<AiConversationEntity> {
    const conversation = await this.conversationRepository.findOne({
      where: {
        id: conversationId,
        userId,
        channel: AiChannel.IN_APP,
      },
    });
    if (!conversation) throw new NotFoundException('Conversation not found');
    return conversation;
  }

  async getUserMessages(
    userId: string,
    conversationId: string,
  ): Promise<AiMessageEntity[]> {
    await this.getUserConversation(userId, conversationId);
    return this.messageRepository.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      take: 500,
    });
  }

  async archiveConversation(
    userId: string,
    conversationId: string,
  ): Promise<AiConversationEntity> {
    const conversation = await this.getUserConversation(userId, conversationId);
    conversation.status = AiConversationStatus.ARCHIVED;
    return this.conversationRepository.save(conversation);
  }

  async sendMessage(
    userId: string,
    conversationId: string,
    dto: SendMessageDto,
  ): Promise<AiMessageEntity> {
    const conversation = await this.getUserConversation(userId, conversationId);
    if (conversation.status !== AiConversationStatus.ACTIVE) {
      throw new ForbiddenException('Conversation is not active');
    }

    const configuration = await this.getConfiguration();
    if (!configuration.aiEnabled) {
      throw new ServiceUnavailableException({
        success: false,
        code: 'AI_DISABLED',
      });
    }
    if (dto.content.length > configuration.maxMessageLength) {
      throw new BadRequestException({
        success: false,
        code: 'AI_MESSAGE_TOO_LONG',
      });
    }

    const usageReservation = await this.reserveUserRequest(
      userId,
      conversation.id,
      configuration.maxRequestsPerUser,
    );
    return this.processMessage(
      conversation,
      dto.content,
      userId,
      undefined,
      usageReservation,
    );
  }

  async processWhatsAppMessage(
    conversationId: string,
    content: string,
    externalEventId: string,
  ): Promise<AiMessageEntity> {
    const conversation = await this.conversationRepository.findOne({
      where: {
        id: conversationId,
        channel: AiChannel.WHATSAPP,
        status: AiConversationStatus.ACTIVE,
      },
    });
    if (!conversation) throw new NotFoundException('WhatsApp conversation not found');
    const configuration = await this.getConfiguration();
    if (
      !configuration.whatsappEnabled ||
      this.configService.get<string>('WHATSAPP_ENABLED') !== 'true'
    ) {
      throw new ServiceUnavailableException({
        success: false,
        code: 'WHATSAPP_DISABLED',
      });
    }
    if (!configuration.aiEnabled) {
      throw new ServiceUnavailableException({
        success: false,
        code: 'AI_DISABLED',
      });
    }
    if (content.length > configuration.maxMessageLength) {
      throw new BadRequestException({
        success: false,
        code: 'AI_MESSAGE_TOO_LONG',
      });
    }
    return this.processMessage(
      conversation,
      content,
      null,
      externalEventId,
    );
  }

  private async processMessage(
    conversation: AiConversationEntity,
    content: string,
    userId: string | null,
    externalEventId?: string,
    usageReservation?: AiUsageLogEntity,
  ): Promise<AiMessageEntity> {
    const configuration = await this.getConfiguration();
    const normalizedContent = content.trim();
    let userMessage: AiMessageEntity | null = null;
    if (externalEventId) {
      userMessage = await this.messageRepository
        .createQueryBuilder('message')
        .where('message.conversation_id = :conversationId', {
          conversationId: conversation.id,
        })
        .andWhere("JSON_UNQUOTE(JSON_EXTRACT(message.metadata, '$.externalEventId')) = :externalEventId", {
          externalEventId,
        })
        .getOne();
    }
    if (!userMessage) {
      userMessage = this.messageRepository.create({
        conversationId: conversation.id,
        senderType: AiMessageSenderType.USER,
        content: normalizedContent,
        status: AiMessageStatus.COMPLETED,
        metadata: externalEventId ? { externalEventId } : null,
      });
      await this.messageRepository.save(userMessage);
    }
    if (!conversation.title) conversation.title = normalizedContent.slice(0, 80);
    conversation.lastMessageAt = new Date();
    await this.conversationRepository.save(conversation);

    let assistantMessage = externalEventId
      ? await this.messageRepository
          .createQueryBuilder('message')
          .where('message.conversation_id = :conversationId', {
            conversationId: conversation.id,
          })
          .andWhere(
            "JSON_UNQUOTE(JSON_EXTRACT(message.metadata, '$.inReplyToMessageId')) = :userMessageId",
            { userMessageId: userMessage.id },
          )
          .getOne()
      : null;
    if (assistantMessage) {
      if (assistantMessage.status === AiMessageStatus.COMPLETED) {
        return assistantMessage;
      }
      assistantMessage.content = '';
      assistantMessage.status = AiMessageStatus.PROCESSING;
      assistantMessage.metadata = { inReplyToMessageId: userMessage.id };
    } else {
      assistantMessage = this.messageRepository.create({
        conversationId: conversation.id,
        senderType: AiMessageSenderType.ASSISTANT,
        content: '',
        status: AiMessageStatus.PROCESSING,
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
      const retrievedContext = await this.retrievalService.retrieve(
        normalizedContent,
        conversation.language,
      );
      const response = await this.generationProvider.generate({
        systemInstruction:
          await this.promptService.getActiveSystemInstruction(
            conversation.language,
          ),
        messages: history
          .filter(
            (message) =>
              message.status === AiMessageStatus.COMPLETED &&
              (message.senderType === AiMessageSenderType.USER ||
                message.senderType === AiMessageSenderType.ASSISTANT),
          )
          .reverse()
          .map((message) => ({
            role: message.senderType === AiMessageSenderType.USER ? 'user' : 'assistant',
            content: message.content,
          })),
        retrievedContext,
        language: conversation.language,
        maxOutputTokens: configuration.maxOutputTokens,
        requestId: randomUUID(),
      });
      assistantMessage.content = response.text;
      assistantMessage.status = AiMessageStatus.COMPLETED;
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
    } catch (error) {
      assistantMessage.status = AiMessageStatus.FAILED;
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
      if (
        error instanceof AiProviderNotConfiguredError ||
        error instanceof AiEmbeddingProviderNotConfiguredError
      ) {
        throw new ServiceUnavailableException({
          success: false,
          code: error.code,
        });
      }
      throw error;
    }
  }

  private async reserveUserRequest(
    userId: string,
    conversationId: string,
    requestLimit: number,
  ): Promise<AiUsageLogEntity> {
    return this.usageRepository.manager.transaction(async (manager) => {
      await manager.query(
        'SELECT id FROM users WHERE id = ? FOR UPDATE',
        [userId],
      );
      const usageRepository = manager.getRepository(AiUsageLogEntity);
      const since = new Date(Date.now() - 60 * 60 * 1000);
      const requestCount = await usageRepository
        .createQueryBuilder('usage')
        .where('usage.user_id = :userId', { userId })
        .andWhere('usage.channel = :channel', { channel: AiChannel.IN_APP })
        .andWhere('usage.created_at >= :since', { since })
        .getCount();

      if (requestCount >= requestLimit) {
        throw new HttpException(
          {
            success: false,
            code: 'AI_REQUEST_LIMIT_EXCEEDED',
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      return usageRepository.save(
        usageRepository.create({
          userId,
          conversationId,
          channel: AiChannel.IN_APP,
          provider: null,
          model: null,
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          processingDurationMs: null,
          requestStatus: 'PROCESSING',
          errorCode: null,
        }),
      );
    });
  }

  private async recordUsage(
    reservation: AiUsageLogEntity | undefined,
    values: Pick<
      AiUsageLogEntity,
      | 'userId'
      | 'conversationId'
      | 'channel'
      | 'provider'
      | 'model'
      | 'inputTokens'
      | 'outputTokens'
      | 'totalTokens'
      | 'processingDurationMs'
      | 'requestStatus'
      | 'errorCode'
    >,
  ) {
    const usage = reservation ?? this.usageRepository.create(values);
    Object.assign(usage, values);
    await this.usageRepository.save(usage);
  }

  private aiErrorCode(error: unknown) {
    if (
      error instanceof AiProviderNotConfiguredError ||
      error instanceof AiEmbeddingProviderNotConfiguredError
    ) {
      return error.code;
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
    return 'AI_REQUEST_FAILED';
  }

  async getConfiguration(): Promise<AiConfigurationEntity> {
    const stored = await this.configurationRepository.findOne({
      where: { id: 'default' },
    });
    if (stored) return stored;

    return {
      id: 'default',
      ...DEFAULT_CONFIGURATION,
      aiEnabled: this.configService.get<string>('AI_ENABLED') === 'true',
      generationProvider:
        this.configService.get<string>('AI_GENERATION_PROVIDER')?.trim() || null,
      generationModel:
        this.configService.get<string>('AI_GENERATION_MODEL')?.trim() || null,
      embeddingProvider:
        this.configService.get<string>('AI_EMBEDDING_PROVIDER')?.trim() || null,
      embeddingModel:
        this.configService.get<string>('AI_EMBEDDING_MODEL')?.trim() || null,
      maxOutputTokens: this.getIntegerConfig(
        'AI_MAX_OUTPUT_TOKENS',
        DEFAULT_CONFIGURATION.maxOutputTokens,
        1,
        8192,
      ),
      ragTopK: this.getIntegerConfig(
        'AI_RAG_TOP_K',
        DEFAULT_CONFIGURATION.ragTopK,
        1,
        20,
      ),
      similarityThreshold: this.getNumberConfig(
        'AI_RAG_SIMILARITY_THRESHOLD',
        DEFAULT_CONFIGURATION.similarityThreshold,
        0,
        1,
      ),
      maxMessageLength: this.getIntegerConfig(
        'AI_MAX_MESSAGE_LENGTH',
        DEFAULT_CONFIGURATION.maxMessageLength,
        1,
        4000,
      ),
      maxRequestsPerUser: this.getIntegerConfig(
        'AI_MAX_REQUESTS_PER_USER',
        DEFAULT_CONFIGURATION.maxRequestsPerUser,
        1,
        1000,
      ),
      whatsappEnabled: this.configService.get<string>('WHATSAPP_ENABLED') === 'true',
      academyWhatsappNumber:
        this.configService.get<string>('ACADEMY_WHATSAPP_NUMBER') ?? null,
      updatedAt: new Date(0),
    };
  }

  async updateConfiguration(
    dto: UpdateAiConfigurationDto,
  ): Promise<AiConfigurationEntity> {
    const current = await this.getConfiguration();
    const configuration = this.configurationRepository.create({
      ...current,
      ...dto,
      id: 'default',
    });
    return this.configurationRepository.save(configuration);
  }

  private getIntegerConfig(
    key: string,
    fallback: number,
    min: number,
    max: number,
  ) {
    const raw = this.configService.get<string>(key)?.trim();
    if (!raw) return fallback;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new Error(`Invalid ${key}: expected an integer from ${min} to ${max}`);
    }
    return value;
  }

  private getNumberConfig(
    key: string,
    fallback: number,
    min: number,
    max: number,
  ) {
    const raw = this.configService.get<string>(key)?.trim();
    if (!raw) return fallback;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < min || value > max) {
      throw new Error(`Invalid ${key}: expected a number from ${min} to ${max}`);
    }
    return value;
  }

  async getAdminOverview() {
    const [totalConversations, inAppConversations, whatsappConversations, totalMessages, failedMessages, usage] =
      await Promise.all([
        this.conversationRepository.count(),
        this.conversationRepository.count({ where: { channel: AiChannel.IN_APP } }),
        this.conversationRepository.count({ where: { channel: AiChannel.WHATSAPP } }),
        this.messageRepository.count(),
        this.messageRepository.count({ where: { status: AiMessageStatus.FAILED } }),
        this.usageRepository
          .createQueryBuilder('usage')
          .select('COALESCE(SUM(usage.totalTokens), 0)', 'totalTokens')
          .getRawOne<{ totalTokens: string }>(),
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
          processingStatus: AiKnowledgeProcessingStatus.PUBLISHED,
        },
      }),
      whatsappConfigured: Boolean(
        this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID')?.trim() &&
          this.configService.get<string>('WHATSAPP_ACCESS_TOKEN')?.trim(),
      ),
    };
  }

  async listAdminConversations(filters: AiConversationFiltersDto) {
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
      query.andWhere(
        '(LOWER(conversation.userId) LIKE LOWER(:search) OR LOWER(conversation.externalIdentifier) LIKE LOWER(:search))',
        { search: `%${filters.search.trim()}%` },
      );
    }
    if (filters.failedOnly) {
      query
        .innerJoin('conversation.messages', 'failedMessage')
        .andWhere('failedMessage.status = :failedStatus', {
          failedStatus: AiMessageStatus.FAILED,
        })
        .distinct(true);
    }
    return query.getMany();
  }

  async getAdminConversation(conversationId: string) {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId },
    });
    if (!conversation) throw new NotFoundException('Conversation not found');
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
        .getRawOne<{
          inputTokens: string;
          outputTokens: string;
          averageDurationMs: string;
        }>(),
      this.usageRepository
        .createQueryBuilder('usage')
        .select("DATE(usage.createdAt)", 'date')
        .addSelect('COUNT(*)', 'requests')
        .addSelect('COALESCE(SUM(usage.totalTokens), 0)', 'tokens')
        .groupBy("DATE(usage.createdAt)")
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
}
