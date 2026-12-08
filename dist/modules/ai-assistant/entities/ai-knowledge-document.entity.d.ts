import { AiKnowledgeProcessingStatus, AiLanguage } from '../constants/ai-assistant.constants';
export declare class AiKnowledgeDocumentEntity {
    id: string;
    title: string;
    description: string | null;
    category: string;
    language: AiLanguage;
    originalFileName: string;
    storedFileName: string;
    fileType: string;
    fileSize: number;
    extractedText: string | null;
    processingStatus: AiKnowledgeProcessingStatus;
    uploadedBy: string;
    reviewedBy: string | null;
    failureCode: string | null;
    createdAt: Date;
    updatedAt: Date;
}
