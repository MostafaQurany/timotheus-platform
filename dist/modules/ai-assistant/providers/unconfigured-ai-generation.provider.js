"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnconfiguredAiGenerationProvider = void 0;
const ai_generation_provider_interface_1 = require("../interfaces/ai-generation-provider.interface");
class UnconfiguredAiGenerationProvider {
    async generate(_request) {
        throw new ai_generation_provider_interface_1.AiProviderNotConfiguredError();
    }
}
exports.UnconfiguredAiGenerationProvider = UnconfiguredAiGenerationProvider;
//# sourceMappingURL=unconfigured-ai-generation.provider.js.map