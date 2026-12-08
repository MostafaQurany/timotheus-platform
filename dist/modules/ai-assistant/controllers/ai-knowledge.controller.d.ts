import { AdminRequest } from '../../admin/types/admin-request.type';
import { CreateKnowledgeDocumentDto, UpdateKnowledgeDocumentDto, UploadedKnowledgeFile } from '../dto/knowledge-document.dto';
import { AiKnowledgeService } from '../services/ai-knowledge.service';
export declare class AiKnowledgeController {
    private readonly knowledgeService;
    constructor(knowledgeService: AiKnowledgeService);
    list(): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
    upload(file: UploadedKnowledgeFile | undefined, dto: CreateKnowledgeDocumentDto, request: AdminRequest): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    preview(id: string): Promise<{
        success: boolean;
        data: {
            extractedText: string;
            chunks: import("../entities/ai-knowledge-chunk.entity").AiKnowledgeChunkEntity[];
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    getOne(id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    update(id: string, dto: UpdateKnowledgeDocumentDto): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    process(id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    retry(id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    publish(id: string, request: AdminRequest): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    archive(id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            category: string;
            language: import("../constants/ai-assistant.constants").AiLanguage;
            originalFileName: string;
            fileType: string;
            fileSize: number;
            processingStatus: import("../constants/ai-assistant.constants").AiKnowledgeProcessingStatus;
            uploadedBy: string;
            reviewedBy: string;
            failureCode: string;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
}
