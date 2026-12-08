import { AdminRequest } from '../../admin/types/admin-request.type';
import { CreatePromptVersionDto, UpdatePromptVersionDto } from '../dto/prompt-version.dto';
import { AiPromptService } from '../services/ai-prompt.service';
export declare class AiPromptController {
    private readonly promptService;
    constructor(promptService: AiPromptService);
    list(): Promise<{
        success: boolean;
        data: import("../entities/ai-prompt-version.entity").AiPromptVersionEntity[];
    }>;
    create(dto: CreatePromptVersionDto, request: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/ai-prompt-version.entity").AiPromptVersionEntity;
    }>;
    updateDraft(id: string, dto: UpdatePromptVersionDto): Promise<{
        success: boolean;
        data: import("../entities/ai-prompt-version.entity").AiPromptVersionEntity;
    }>;
    publish(id: string, request: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/ai-prompt-version.entity").AiPromptVersionEntity;
    }>;
    rollback(id: string, request: AdminRequest): Promise<{
        success: boolean;
        data: import("../entities/ai-prompt-version.entity").AiPromptVersionEntity;
    }>;
}
