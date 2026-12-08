import { AiChannel, AiConversationStatus } from '../constants/ai-assistant.constants';
export declare class AiConversationFiltersDto {
    channel?: AiChannel;
    status?: AiConversationStatus;
    language?: string;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
    failedOnly?: boolean;
}
