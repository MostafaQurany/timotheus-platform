import { AiLanguage } from '../constants/ai-assistant.constants';

export interface AiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface RetrievedDocument {
  documentId: string;
  title: string;
  content: string;
  category: string;
}

export interface AiGenerationRequest {
  systemInstruction: string;
  messages: AiMessage[];
  retrievedContext: RetrievedDocument[];
  language: AiLanguage;
  maxOutputTokens: number;
  requestId: string;
}

export interface AiGenerationResponse {
  text: string;
  provider: string;
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}

export interface AiGenerationProvider {
  generate(request: AiGenerationRequest): Promise<AiGenerationResponse>;
}

export interface AiEmbeddingRequest {
  texts: string[];
  model: string;
  requestId: string;
}

export interface AiEmbeddingResponse {
  model: string;
  dimensions: number;
  embeddings: number[][];
}

export interface AiEmbeddingProvider {
  embed(request: AiEmbeddingRequest): Promise<AiEmbeddingResponse>;
}

export class AiProviderNotConfiguredError extends Error {
  readonly code = 'AI_PROVIDER_NOT_CONFIGURED';

  constructor() {
    super('AI generation provider is not configured');
    this.name = 'AiProviderNotConfiguredError';
  }
}

export class AiEmbeddingProviderNotConfiguredError extends Error {
  readonly code = 'AI_EMBEDDING_PROVIDER_NOT_CONFIGURED';

  constructor() {
    super('AI embedding provider is not configured');
    this.name = 'AiEmbeddingProviderNotConfiguredError';
  }
}
