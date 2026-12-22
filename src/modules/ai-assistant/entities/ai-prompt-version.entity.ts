import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AiPromptStatus } from '../constants/ai-assistant.constants';

@Entity('ai_prompt_versions')
@Index(['promptName', 'language', 'version'], { unique: true })
@Index(['promptName', 'language', 'status'])
export class AiPromptVersionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'prompt_name', type: 'varchar', length: 100 })
  promptName: string;

  @Column({ type: 'longtext' })
  content: string;

  @Column({ type: 'integer' })
  version: number;

  @Column({ type: 'varchar', length: 2, default: 'en' })
  language: string;

  @Column({ type: 'enum', enum: AiPromptStatus, default: AiPromptStatus.DRAFT })
  status: AiPromptStatus;

  @Column({ name: 'created_by', type: 'varchar', length: 36 })
  createdBy: string;

  @Column({ name: 'published_by', type: 'varchar', length: 36, nullable: true })
  publishedBy: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt: Date;

  @Column({ name: 'published_at', type: 'datetime', precision: 6, nullable: true })
  publishedAt: Date | null;
}
