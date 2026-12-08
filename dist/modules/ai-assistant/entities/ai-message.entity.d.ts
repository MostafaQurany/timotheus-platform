import { AiMessageSenderType, AiMessageStatus } from '../constants/ai-assistant.constants';
import { AiConversationEntity } from './ai-conversation.entity';
export declare class AiMessageEntity {
    id: string;
    conversationId: string;
    conversation: AiConversationEntity;
    senderType: AiMessageSenderType;
    content: string;
    status: AiMessageStatus;
    provider: string | null;
    model: string | null;
    inputTokens: number | null;
    outputTokens: number | null;
    metadata: Record<string, unknown> | null;
    deliveryStatus: string | null;
    createdAt: Date;
}
