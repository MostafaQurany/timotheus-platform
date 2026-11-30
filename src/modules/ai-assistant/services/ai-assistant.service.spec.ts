import { HttpException, HttpStatus } from '@nestjs/common';
import type { EntityManager, Repository } from 'typeorm';
import {
  AiChannel,
  AiConversationStatus,
} from '../constants/ai-assistant.constants';
import { AiConfigurationEntity } from '../entities/ai-configuration.entity';
import { AiConversationEntity } from '../entities/ai-conversation.entity';
import { AiKnowledgeDocumentEntity } from '../entities/ai-knowledge-document.entity';
import { AiMessageEntity } from '../entities/ai-message.entity';
import { AiUsageLogEntity } from '../entities/ai-usage-log.entity';
import { AiAssistantService } from './ai-assistant.service';

describe('AiAssistantService', () => {
  it('rejects a user request when the rolling hourly limit has been reached', async () => {
    const userId = 'user-id';
    const conversationId = 'conversation-id';
    const queryBuilder = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(20),
    };
    const transactionUsageRepository = {
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
    };
    const transactionManager = {
      query: jest.fn(),
      getRepository: jest.fn().mockReturnValue(transactionUsageRepository),
    } as unknown as EntityManager;
    const usageRepository = {
      manager: {
        transaction: jest.fn(
          (callback: (manager: EntityManager) => Promise<unknown>) =>
            callback(transactionManager),
        ),
      },
    } as unknown as Repository<AiUsageLogEntity>;
    const conversationRepository = {
      findOne: jest.fn().mockResolvedValue({
        id: conversationId,
        userId,
        channel: AiChannel.IN_APP,
        status: AiConversationStatus.ACTIVE,
      }),
    } as unknown as Repository<AiConversationEntity>;
    const service = new AiAssistantService(
      conversationRepository,
      {} as Repository<AiMessageEntity>,
      {} as Repository<AiConfigurationEntity>,
      usageRepository,
      {} as Repository<AiKnowledgeDocumentEntity>,
      { generate: jest.fn() },
      {} as never,
      {} as never,
      {} as never,
    );
    jest.spyOn(service, 'getConfiguration').mockResolvedValue({
      maxMessageLength: 4000,
      maxRequestsPerUser: 20,
      aiEnabled: true,
    } as AiConfigurationEntity);

    const result = await service
      .sendMessage(userId, conversationId, { content: 'Hello' })
      .catch((error: unknown) => error);
    expect(result).toBeInstanceOf(HttpException);
    if (result instanceof HttpException) {
      expect(result.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      expect(result.getResponse()).toMatchObject({
        code: 'AI_REQUEST_LIMIT_EXCEEDED',
      });
    }
    expect(transactionManager.query).toHaveBeenCalledWith(
      'SELECT pg_advisory_xact_lock(hashtext($1)::bigint)',
      [userId],
    );
    expect(transactionUsageRepository.createQueryBuilder).toHaveBeenCalled();
  });
});
