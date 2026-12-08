import { Request } from 'express';
import { CreateConversationDto } from '../dto/create-conversation.dto';
import { SendMessageDto } from '../dto/send-message.dto';
import { AiAssistantService } from '../services/ai-assistant.service';
type AuthenticatedRequest = Request & {
    user: {
        id: string;
    };
};
export declare class AiChatController {
    private readonly aiAssistantService;
    constructor(aiAssistantService: AiAssistantService);
    getStatus(): Promise<{
        success: boolean;
        data: {
            enabled: boolean;
            providerConfigured: boolean;
            whatsappEnabled: boolean;
            academyWhatsappNumber: string;
        };
    }>;
    createConversation(request: AuthenticatedRequest, dto: CreateConversationDto): Promise<{
        success: boolean;
        data: import("../entities/ai-conversation.entity").AiConversationEntity;
    }>;
    listConversations(request: AuthenticatedRequest): Promise<{
        success: boolean;
        data: import("../entities/ai-conversation.entity").AiConversationEntity[];
    }>;
    getConversation(request: AuthenticatedRequest, conversationId: string): Promise<{
        success: boolean;
        data: import("../entities/ai-conversation.entity").AiConversationEntity;
    }>;
    getMessages(request: AuthenticatedRequest, conversationId: string): Promise<{
        success: boolean;
        data: import("../entities/ai-message.entity").AiMessageEntity[];
    }>;
    sendMessage(request: AuthenticatedRequest, conversationId: string, dto: SendMessageDto): Promise<{
        success: boolean;
        data: import("../entities/ai-message.entity").AiMessageEntity;
    }>;
    archiveConversation(request: AuthenticatedRequest, conversationId: string): Promise<{
        success: boolean;
        data: import("../entities/ai-conversation.entity").AiConversationEntity;
    }>;
}
export {};
