"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiRetrievalService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ai_assistant_constants_1 = require("../constants/ai-assistant.constants");
const ai_configuration_entity_1 = require("../entities/ai-configuration.entity");
const ai_knowledge_chunk_entity_1 = require("../entities/ai-knowledge-chunk.entity");
const ai_generation_provider_interface_1 = require("../interfaces/ai-generation-provider.interface");
let AiRetrievalService = class AiRetrievalService {
    constructor(chunkRepository, configurationRepository, embeddingProvider, configService) {
        this.chunkRepository = chunkRepository;
        this.configurationRepository = configurationRepository;
        this.embeddingProvider = embeddingProvider;
        this.configService = configService;
    }
    async retrieve(query, language) {
        if (this.configService.get('AI_RAG_ENABLED') !== 'true')
            return [];
        const configuration = await this.configurationRepository.findOne({
            where: { id: 'default' },
        });
        const topK = configuration?.ragTopK ?? 5;
        const threshold = configuration?.similarityThreshold ?? 0.7;
        const chunks = await this.chunkRepository.find({
            where: {
                language,
                document: { processingStatus: ai_assistant_constants_1.AiKnowledgeProcessingStatus.PUBLISHED },
            },
            relations: { document: true },
            take: 5000,
        });
        if (chunks.length === 0)
            return [];
        const model = configuration?.embeddingModel ??
            this.configService.get('AI_EMBEDDING_MODEL')?.trim();
        if (!model)
            throw new ai_generation_provider_interface_1.AiEmbeddingProviderNotConfiguredError();
        let queryEmbedding;
        try {
            const result = await this.embeddingProvider.embed({
                texts: [query],
                model,
                requestId: `${Date.now()}`,
            });
            if (result.embeddings.length !== 1 ||
                result.embeddings[0].length !== result.dimensions ||
                result.embeddings[0].some((value) => !Number.isFinite(value))) {
                throw new common_1.ServiceUnavailableException({
                    success: false,
                    code: 'AI_EMBEDDING_INVALID_RESPONSE',
                });
            }
            queryEmbedding = result.embeddings[0];
        }
        catch (error) {
            if (error instanceof ai_generation_provider_interface_1.AiEmbeddingProviderNotConfiguredError)
                throw error;
            throw error;
        }
        return chunks
            .filter((chunk) => Array.isArray(chunk.embedding) &&
            chunk.embedding.length === queryEmbedding.length &&
            chunk.embedding.every((value) => Number.isFinite(value)))
            .map((chunk) => ({
            chunk,
            score: this.cosineSimilarity(queryEmbedding, chunk.embedding),
        }))
            .filter(({ score }) => score >= threshold)
            .sort((left, right) => right.score - left.score)
            .slice(0, topK)
            .map(({ chunk }) => ({
            documentId: chunk.documentId,
            title: chunk.document.title,
            content: chunk.chunkContent,
            category: chunk.document.category,
        }));
    }
    cosineSimilarity(left, right) {
        let dot = 0;
        let leftMagnitude = 0;
        let rightMagnitude = 0;
        for (let index = 0; index < left.length; index += 1) {
            dot += left[index] * right[index];
            leftMagnitude += left[index] * left[index];
            rightMagnitude += right[index] * right[index];
        }
        if (leftMagnitude === 0 || rightMagnitude === 0)
            return 0;
        return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
    }
};
exports.AiRetrievalService = AiRetrievalService;
exports.AiRetrievalService = AiRetrievalService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ai_knowledge_chunk_entity_1.AiKnowledgeChunkEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(ai_configuration_entity_1.AiConfigurationEntity)),
    __param(2, (0, common_1.Inject)(ai_assistant_constants_1.AI_EMBEDDING_PROVIDER)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository, Object, config_1.ConfigService])
], AiRetrievalService);
//# sourceMappingURL=ai-retrieval.service.js.map