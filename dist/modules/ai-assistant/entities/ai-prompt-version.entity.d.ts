import { AiPromptStatus } from '../constants/ai-assistant.constants';
export declare class AiPromptVersionEntity {
    id: string;
    promptName: string;
    content: string;
    version: number;
    language: string;
    status: AiPromptStatus;
    createdBy: string;
    publishedBy: string | null;
    createdAt: Date;
    publishedAt: Date | null;
}
