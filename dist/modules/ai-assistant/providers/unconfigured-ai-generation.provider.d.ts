import { AiGenerationProvider, AiGenerationRequest, AiGenerationResponse } from '../interfaces/ai-generation-provider.interface';
export declare class UnconfiguredAiGenerationProvider implements AiGenerationProvider {
    generate(_request: AiGenerationRequest): Promise<AiGenerationResponse>;
}
