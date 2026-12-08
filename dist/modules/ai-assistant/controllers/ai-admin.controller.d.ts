import { AiConversationFiltersDto } from '../dto/ai-conversation-filters.dto';
import { UpdateAiConfigurationDto } from '../dto/update-ai-configuration.dto';
import { AiAssistantService } from '../services/ai-assistant.service';
export declare class AiAdminController {
    private readonly aiAssistantService;
    constructor(aiAssistantService: AiAssistantService);
    getOverview(): Promise<{
        success: boolean;
        data: {
            enabled: boolean;
            providerConfigured: boolean;
            totalConversations: number;
            inAppConversations: number;
            whatsappConversations: number;
            totalMessages: number;
            failedRequests: number;
            totalTokens: number;
            knowledgeDocuments: number;
            publishedDocuments: number;
            whatsappConfigured: boolean;
        };
    }>;
    getConfiguration(): Promise<{
        success: boolean;
        data: {
            aiEnabled: boolean;
            generationProvider: string;
            generationModel: string;
            embeddingProvider: string;
            embeddingModel: string;
            defaultLanguage: import("../constants/ai-assistant.constants").AiLanguage;
            maxOutputTokens: number;
            ragTopK: number;
            similarityThreshold: number;
            maxMessageLength: number;
            maxRequestsPerUser: number;
            whatsappEnabled: boolean;
            academyWhatsappNumber: string;
            generationCredentialConfigured: boolean;
            embeddingCredentialConfigured: boolean;
        };
    }>;
    updateConfiguration(dto: UpdateAiConfigurationDto): Promise<{
        success: boolean;
        data: {
            aiEnabled: boolean;
            generationProvider: string;
            generationModel: string;
            embeddingProvider: string;
            embeddingModel: string;
            defaultLanguage: import("../constants/ai-assistant.constants").AiLanguage;
            maxOutputTokens: number;
            ragTopK: number;
            similarityThreshold: number;
            maxMessageLength: number;
            maxRequestsPerUser: number;
            whatsappEnabled: boolean;
            academyWhatsappNumber: string;
        };
    }>;
    listConversations(filters: AiConversationFiltersDto): Promise<{
        success: boolean;
        data: import("../entities/ai-conversation.entity").AiConversationEntity[];
    }>;
    getConversation(conversationId: string): Promise<{
        success: boolean;
        data: {
            conversation: import("../entities/ai-conversation.entity").AiConversationEntity;
            messages: import("../entities/ai-message.entity").AiMessageEntity[];
        };
    }>;
    getUsage(): Promise<{
        success: boolean;
        data: {
            requestCount: number;
            failedRequests: number;
            inputTokens: number;
            outputTokens: number;
            averageDurationMs: number;
            daily: any[];
        };
    }>;
}
