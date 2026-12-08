import { AiLanguage } from '../constants/ai-assistant.constants';
export declare class UpdateAiConfigurationDto {
    aiEnabled?: boolean;
    generationProvider?: string | null;
    generationModel?: string | null;
    embeddingProvider?: string | null;
    embeddingModel?: string | null;
    defaultLanguage?: AiLanguage;
    maxOutputTokens?: number;
    ragTopK?: number;
    similarityThreshold?: number;
    maxMessageLength?: number;
    maxRequestsPerUser?: number;
    whatsappEnabled?: boolean;
    academyWhatsappNumber?: string | null;
}
