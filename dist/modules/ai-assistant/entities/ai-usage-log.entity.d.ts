import { AiChannel } from '../constants/ai-assistant.constants';
export declare class AiUsageLogEntity {
    id: string;
    userId: string | null;
    conversationId: string | null;
    channel: AiChannel;
    provider: string | null;
    model: string | null;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    processingDurationMs: number | null;
    requestStatus: string;
    errorCode: string | null;
    createdAt: Date;
}
