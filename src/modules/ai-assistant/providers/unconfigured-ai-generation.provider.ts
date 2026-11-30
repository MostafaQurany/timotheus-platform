import {
  AiGenerationProvider,
  AiGenerationRequest,
  AiGenerationResponse,
  AiProviderNotConfiguredError,
} from '../interfaces/ai-generation-provider.interface';

export class UnconfiguredAiGenerationProvider implements AiGenerationProvider {
  async generate(
    _request: AiGenerationRequest,
  ): Promise<AiGenerationResponse> {
    throw new AiProviderNotConfiguredError();
  }
}
