import { RawBodyRequest } from '@nestjs/common';
import { Request } from 'express';
import { AiWhatsappService } from '../services/ai-whatsapp.service';
export declare class WhatsappWebhookController {
    private readonly whatsappService;
    constructor(whatsappService: AiWhatsappService);
    verify(mode: string, token: string, challenge: string): string;
    receive(request: RawBodyRequest<Request>, signature?: string): Promise<{
        success: boolean;
        data: {
            received: number;
            duplicates: number;
        };
    }>;
}
export declare class AdminWhatsappController {
    private readonly whatsappService;
    constructor(whatsappService: AiWhatsappService);
    getStatus(): Promise<{
        success: boolean;
        data: {
            enabled: boolean;
            configured: boolean;
            phoneNumberId: string;
            businessAccountId: string;
            webhookConfigured: boolean;
            lastEvent: import("../entities/ai-webhook-event.entity").AiWebhookEventEntity;
            receivedEvents: number;
            processedEvents: number;
            failedEvents: number;
        };
    }>;
    retryEvent(id: string): Promise<{
        success: boolean;
        data: import("../entities/ai-webhook-event.entity").AiWebhookEventEntity;
    }>;
}
