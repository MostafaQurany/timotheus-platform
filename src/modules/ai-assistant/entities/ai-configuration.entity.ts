import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { AiLanguage } from '../constants/ai-assistant.constants';

@Entity('ai_configurations')
export class AiConfigurationEntity {
  @PrimaryColumn({ type: 'varchar', length: 32, default: 'default' })
  id: string;

  @Column({ name: 'ai_enabled', type: 'boolean', default: false })
  aiEnabled: boolean;

  @Column({ name: 'generation_provider', type: 'varchar', length: 80, nullable: true })
  generationProvider: string | null;

  @Column({ name: 'generation_model', type: 'varchar', length: 120, nullable: true })
  generationModel: string | null;

  @Column({ name: 'embedding_provider', type: 'varchar', length: 80, nullable: true })
  embeddingProvider: string | null;

  @Column({ name: 'embedding_model', type: 'varchar', length: 120, nullable: true })
  embeddingModel: string | null;

  @Column({ name: 'default_language', type: 'varchar', length: 2, default: 'en' })
  defaultLanguage: AiLanguage;

  @Column({ name: 'max_output_tokens', type: 'integer', default: 1000 })
  maxOutputTokens: number;

  @Column({ name: 'rag_top_k', type: 'integer', default: 5 })
  ragTopK: number;

  @Column({ name: 'similarity_threshold', type: 'double precision', default: 0.7 })
  similarityThreshold: number;

  @Column({ name: 'max_message_length', type: 'integer', default: 4000 })
  maxMessageLength: number;

  @Column({ name: 'max_requests_per_user', type: 'integer', default: 20 })
  maxRequestsPerUser: number;

  @Column({ name: 'whatsapp_enabled', type: 'boolean', default: false })
  whatsappEnabled: boolean;

  @Column({ name: 'academy_whatsapp_number', type: 'varchar', length: 32, nullable: true })
  academyWhatsappNumber: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt: Date;
}
