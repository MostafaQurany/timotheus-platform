import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AI_EMBEDDING_PROVIDER,
  AiKnowledgeProcessingStatus,
  AiLanguage,
} from '../constants/ai-assistant.constants';
import { AiConfigurationEntity } from '../entities/ai-configuration.entity';
import { AiKnowledgeChunkEntity } from '../entities/ai-knowledge-chunk.entity';
import {
  AiEmbeddingProvider,
  AiEmbeddingProviderNotConfiguredError,
  RetrievedDocument,
} from '../interfaces/ai-generation-provider.interface';

@Injectable()
export class AiRetrievalService {
  constructor(
    @InjectRepository(AiKnowledgeChunkEntity)
    private readonly chunkRepository: Repository<AiKnowledgeChunkEntity>,
    @InjectRepository(AiConfigurationEntity)
    private readonly configurationRepository: Repository<AiConfigurationEntity>,
    @Inject(AI_EMBEDDING_PROVIDER)
    private readonly embeddingProvider: AiEmbeddingProvider,
    private readonly configService: ConfigService,
  ) {}

  async retrieve(query: string, language: AiLanguage): Promise<RetrievedDocument[]> {
    if (this.configService.get<string>('AI_RAG_ENABLED') !== 'true') return [];

    const configuration = await this.configurationRepository.findOne({
      where: { id: 'default' },
    });
    const topK = configuration?.ragTopK ?? 5;
    const threshold = configuration?.similarityThreshold ?? 0.7;
    const chunks = await this.chunkRepository.find({
      where: {
        language,
        document: { processingStatus: AiKnowledgeProcessingStatus.PUBLISHED },
      },
      relations: { document: true },
      take: 5000,
    });
    if (chunks.length === 0) return [];

    const model =
      configuration?.embeddingModel ??
      this.configService.get<string>('AI_EMBEDDING_MODEL')?.trim();
    if (!model) throw new AiEmbeddingProviderNotConfiguredError();

    let queryEmbedding: number[];
    try {
      const result = await this.embeddingProvider.embed({
        texts: [query],
        model,
        requestId: `${Date.now()}`,
      });
      if (
        result.embeddings.length !== 1 ||
        result.embeddings[0].length !== result.dimensions ||
        result.embeddings[0].some((value) => !Number.isFinite(value))
      ) {
        throw new ServiceUnavailableException({
          success: false,
          code: 'AI_EMBEDDING_INVALID_RESPONSE',
        });
      }
      queryEmbedding = result.embeddings[0];
    } catch (error) {
      if (error instanceof AiEmbeddingProviderNotConfiguredError) throw error;
      throw error;
    }

    return chunks
      .filter(
        (chunk) =>
          Array.isArray(chunk.embedding) &&
          chunk.embedding.length === queryEmbedding.length &&
          chunk.embedding.every((value) => Number.isFinite(value)),
      )
      .map((chunk) => ({
        chunk,
        score: this.cosineSimilarity(queryEmbedding, chunk.embedding!),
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

  private cosineSimilarity(left: number[], right: number[]) {
    let dot = 0;
    let leftMagnitude = 0;
    let rightMagnitude = 0;
    for (let index = 0; index < left.length; index += 1) {
      dot += left[index] * right[index];
      leftMagnitude += left[index] * left[index];
      rightMagnitude += right[index] * right[index];
    }
    if (leftMagnitude === 0 || rightMagnitude === 0) return 0;
    return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
  }
}
