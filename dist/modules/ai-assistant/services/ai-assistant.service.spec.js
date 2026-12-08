"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
const ai_assistant_service_1 = require("./ai-assistant.service");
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
        };
        const usageRepository = {
            manager: {
                transaction: jest.fn((callback) => callback(transactionManager)),
            },
        };
        const conversationRepository = {
            findOne: jest.fn().mockResolvedValue({
                id: conversationId,
                userId,
                channel: ai_assistant_constants_1.AiChannel.IN_APP,
                status: ai_assistant_constants_1.AiConversationStatus.ACTIVE,
            }),
        };
        const service = new ai_assistant_service_1.AiAssistantService(conversationRepository, {}, {}, usageRepository, {}, { generate: jest.fn() }, {}, {}, {});
        jest.spyOn(service, 'getConfiguration').mockResolvedValue({
            maxMessageLength: 4000,
            maxRequestsPerUser: 20,
            aiEnabled: true,
        });
        const result = await service
            .sendMessage(userId, conversationId, { content: 'Hello' })
            .catch((error) => error);
        expect(result).toBeInstanceOf(common_1.HttpException);
        if (result instanceof common_1.HttpException) {
            expect(result.getStatus()).toBe(common_1.HttpStatus.TOO_MANY_REQUESTS);
            expect(result.getResponse()).toMatchObject({
                code: 'AI_REQUEST_LIMIT_EXCEEDED',
            });
        }
        expect(transactionManager.query).toHaveBeenCalledWith('SELECT pg_advisory_xact_lock(hashtext($1)::bigint)', [userId]);
        expect(transactionUsageRepository.createQueryBuilder).toHaveBeenCalled();
    });
});
//# sourceMappingURL=ai-assistant.service.spec.js.map