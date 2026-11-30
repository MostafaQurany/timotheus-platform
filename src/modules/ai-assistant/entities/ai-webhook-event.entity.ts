import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AiWebhookEventStatus } from '../constants/ai-assistant.constants';

@Entity('ai_webhook_events')
@Index(['externalEventId'], { unique: true })
@Index(['status', 'receivedAt'])
export class AiWebhookEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'external_event_id', type: 'varchar', length: 255 })
  externalEventId: string;

  @Column({ name: 'event_type', type: 'varchar', length: 80 })
  eventType: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, unknown>;

  @Column({
    type: 'enum',
    enum: AiWebhookEventStatus,
    default: AiWebhookEventStatus.RECEIVED,
  })
  status: AiWebhookEventStatus;

  @Column({ name: 'retry_count', type: 'integer', default: 0 })
  retryCount: number;

  @Column({ name: 'error_code', type: 'varchar', length: 80, nullable: true })
  errorCode: string | null;

  @Column({ name: 'received_at', type: 'timestamp with time zone' })
  receivedAt: Date;

  @Column({ name: 'processed_at', type: 'timestamp with time zone', nullable: true })
  processedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;
}
