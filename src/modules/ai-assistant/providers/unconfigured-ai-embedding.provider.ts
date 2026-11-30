import {
  AiEmbeddingProvider,
  AiEmbeddingRequest,
  AiEmbeddingResponse,
  AiEmbeddingProviderNotConfiguredError,
} from '../interfaces/ai-generation-provider.interface';

export class UnconfiguredAiEmbeddingProvider implements AiEmbeddingProvider {
  async embed(_request: AiEmbeddingRequest): Promise<AiEmbeddingResponse> {
    throw new AiEmbeddingProviderNotConfiguredError();
  }
}
