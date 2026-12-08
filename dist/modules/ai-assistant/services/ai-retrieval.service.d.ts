import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { AiLanguage } from '../constants/ai-assistant.constants';
import { AiConfigurationEntity } from '../entities/ai-configuration.entity';
import { AiKnowledgeChunkEntity } from '../entities/ai-knowledge-chunk.entity';
import { AiEmbeddingProvider, RetrievedDocument } from '../interfaces/ai-generation-provider.interface';
export declare class AiRetrievalService {
    private readonly chunkRepository;
    private readonly configurationRepository;
    private readonly embeddingProvider;
    private readonly configService;
    constructor(chunkRepository: Repository<AiKnowledgeChunkEntity>, configurationRepository: Repository<AiConfigurationEntity>, embeddingProvider: AiEmbeddingProvider, configService: ConfigService);
    retrieve(query: string, language: AiLanguage): Promise<RetrievedDocument[]>;
    private cosineSimilarity;
}
