import { AiWebhookEventStatus } from '../constants/ai-assistant.constants';
export declare class AiWebhookEventEntity {
    id: string;
    externalEventId: string;
    eventType: string;
    payload: Record<string, unknown>;
    status: AiWebhookEventStatus;
    retryCount: number;
    errorCode: string | null;
    receivedAt: Date;
    processedAt: Date | null;
    createdAt: Date;
}
