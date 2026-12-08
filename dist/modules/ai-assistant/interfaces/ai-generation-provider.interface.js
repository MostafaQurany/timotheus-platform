"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiEmbeddingProviderNotConfiguredError = exports.AiProviderNotConfiguredError = void 0;
class AiProviderNotConfiguredError extends Error {
    constructor() {
        super('AI generation provider is not configured');
        this.code = 'AI_PROVIDER_NOT_CONFIGURED';
        this.name = 'AiProviderNotConfiguredError';
    }
}
exports.AiProviderNotConfiguredError = AiProviderNotConfiguredError;
class AiEmbeddingProviderNotConfiguredError extends Error {
    constructor() {
        super('AI embedding provider is not configured');
        this.code = 'AI_EMBEDDING_PROVIDER_NOT_CONFIGURED';
        this.name = 'AiEmbeddingProviderNotConfiguredError';
    }
}
exports.AiEmbeddingProviderNotConfiguredError = AiEmbeddingProviderNotConfiguredError;
//# sourceMappingURL=ai-generation-provider.interface.js.map