import { AiEmbeddingProvider, AiEmbeddingRequest, AiEmbeddingResponse } from '../interfaces/ai-generation-provider.interface';
export declare class UnconfiguredAiEmbeddingProvider implements AiEmbeddingProvider {
    embed(_request: AiEmbeddingRequest): Promise<AiEmbeddingResponse>;
}
