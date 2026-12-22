import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AiKnowledgeProcessingStatus, AiLanguage } from '../constants/ai-assistant.constants';

@Entity('ai_knowledge_documents')
@Index(['processingStatus', 'createdAt'])
export class AiKnowledgeDocumentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'longtext', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 100, default: 'general' })
  category: string;

  @Column({ type: 'varchar', length: 2 })
  language: AiLanguage;

  @Column({ name: 'original_file_name', type: 'varchar', length: 255 })
  originalFileName: string;

  @Column({
    name: 'stored_file_name',
    type: 'varchar',
    length: 80,
    select: false,
  })
  storedFileName: string;

  @Column({ name: 'file_type', type: 'varchar', length: 100 })
  fileType: string;

  @Column({ name: 'file_size', type: 'integer' })
  fileSize: number;

  @Column({ name: 'extracted_text', type: 'longtext', nullable: true, select: false })
  extractedText: string | null;

  @Column({
    name: 'processing_status',
    type: 'enum',
    enum: AiKnowledgeProcessingStatus,
    default: AiKnowledgeProcessingStatus.UPLOADED,
  })
  processingStatus: AiKnowledgeProcessingStatus;

  @Column({ name: 'uploaded_by', type: 'varchar', length: 36 })
  uploadedBy: string;

  @Column({ name: 'reviewed_by', type: 'varchar', length: 36, nullable: true })
  reviewedBy: string | null;

  @Column({ name: 'failure_code', type: 'varchar', length: 80, nullable: true })
  failureCode: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 })
  updatedAt: Date;
}
