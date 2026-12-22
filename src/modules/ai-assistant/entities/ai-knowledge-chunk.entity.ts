import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AiKnowledgeDocumentEntity } from './ai-knowledge-document.entity';

@Entity('ai_knowledge_chunks')
@Index(['documentId', 'chunkIndex'], { unique: true })
export class AiKnowledgeChunkEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'document_id', type: 'varchar', length: 36 })
  documentId: string;

  @ManyToOne(() => AiKnowledgeDocumentEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'document_id' })
  document: AiKnowledgeDocumentEntity;

  @Column({ name: 'chunk_content', type: 'longtext' })
  chunkContent: string;

  @Column({ name: 'chunk_index', type: 'integer' })
  chunkIndex: number;

  @Column({ type: 'varchar', length: 2 })
  language: string;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, unknown> | null;

  @Column({ type: 'json', nullable: true })
  embedding: number[] | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt: Date;
}
