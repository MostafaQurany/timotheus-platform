import { AiKnowledgeDocumentEntity } from './ai-knowledge-document.entity';
export declare class AiKnowledgeChunkEntity {
    id: string;
    documentId: string;
    document: AiKnowledgeDocumentEntity;
    chunkContent: string;
    chunkIndex: number;
    language: string;
    metadata: Record<string, unknown> | null;
    embedding: number[] | null;
    createdAt: Date;
}
