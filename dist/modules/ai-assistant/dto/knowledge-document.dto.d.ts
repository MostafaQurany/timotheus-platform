import { AiLanguage } from '../constants/ai-assistant.constants';
export declare class CreateKnowledgeDocumentDto {
    title?: string;
    description?: string;
    category?: string;
    language: AiLanguage;
}
export declare class UpdateKnowledgeDocumentDto {
    title?: string;
    description?: string | null;
    category?: string;
    language?: AiLanguage;
}
export interface UploadedKnowledgeFile {
    originalname: string;
    mimetype: string;
    buffer: Buffer;
    size: number;
}
