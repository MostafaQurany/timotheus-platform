import { AiChannel, AiConversationStatus, AiLanguage } from '../constants/ai-assistant.constants';
import { AiMessageEntity } from './ai-message.entity';
export declare class AiConversationEntity {
    id: string;
    userId: string | null;
    channel: AiChannel;
    externalIdentifier: string | null;
    title: string | null;
    language: AiLanguage;
    status: AiConversationStatus;
    lastMessageAt: Date | null;
    messages: AiMessageEntity[];
    createdAt: Date;
    updatedAt: Date;
}
