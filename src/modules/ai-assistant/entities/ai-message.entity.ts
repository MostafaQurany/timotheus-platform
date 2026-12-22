import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import {
  AiMessageSenderType,
  AiMessageStatus,
} from '../constants/ai-assistant.constants';
import { AiConversationEntity } from './ai-conversation.entity';

@Entity('ai_messages')
@Index(['conversationId', 'createdAt'])
export class AiMessageEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'conversation_id', type: 'varchar', length: 36 })
  conversationId: string;

  @ManyToOne(() => AiConversationEntity, (conversation) => conversation.messages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'conversation_id' })
  conversation: AiConversationEntity;

  @Column({ name: 'sender_type', type: 'enum', enum: AiMessageSenderType })
  senderType: AiMessageSenderType;

  @Column({ type: 'longtext' })
  content: string;

  @Column({ type: 'enum', enum: AiMessageStatus })
  status: AiMessageStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  provider: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  model: string | null;

  @Column({ name: 'input_tokens', type: 'integer', nullable: true })
  inputTokens: number | null;

  @Column({ name: 'output_tokens', type: 'integer', nullable: true })
  outputTokens: number | null;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, unknown> | null;

  @Column({ name: 'delivery_status', type: 'varchar', length: 32, nullable: true })
  deliveryStatus: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt: Date;
}
