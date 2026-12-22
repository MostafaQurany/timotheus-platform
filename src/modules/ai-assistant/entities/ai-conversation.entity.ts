import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  AiChannel,
  AiConversationStatus,
  AiLanguage,
} from '../constants/ai-assistant.constants';
import { AiMessageEntity } from './ai-message.entity';

@Entity('ai_conversations')
@Index(['userId', 'channel', 'updatedAt'])
@Index(['channel', 'externalIdentifier'])
export class AiConversationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36, nullable: true })
  userId: string | null;

  @Column({ type: 'enum', enum: AiChannel })
  channel: AiChannel;

  @Column({ name: 'external_identifier', type: 'varchar', length: 255, nullable: true })
  externalIdentifier: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  title: string | null;

  @Column({ type: 'varchar', length: 2, default: 'en' })
  language: AiLanguage;

  @Column({
    type: 'enum',
    enum: AiConversationStatus,
    default: AiConversationStatus.ACTIVE,
  })
  status: AiConversationStatus;

  @Column({ name: 'last_message_at', type: 'datetime', precision: 6, nullable: true })
  lastMessageAt: Date | null;

  @OneToMany(() => AiMessageEntity, (message) => message.conversation)
  messages: AiMessageEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 })
  updatedAt: Date;
}
