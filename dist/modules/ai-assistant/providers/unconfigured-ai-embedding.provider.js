"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnconfiguredAiEmbeddingProvider = void 0;
const ai_generation_provider_interface_1 = require("../interfaces/ai-generation-provider.interface");
class UnconfiguredAiEmbeddingProvider {
    async embed(_request) {
        throw new ai_generation_provider_interface_1.AiEmbeddingProviderNotConfiguredError();
    }
}
exports.UnconfiguredAiEmbeddingProvider = UnconfiguredAiEmbeddingProvider;
//# sourceMappingURL=unconfigured-ai-embedding.provider.js.map