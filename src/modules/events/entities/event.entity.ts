import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EventCoverageEntity } from './event-coverage.entity';
import { EventStatus } from './event-status.enum';
export { EventStatus } from './event-status.enum';

export type EventLocalizedContent = {
  en?: string;
  ar?: string;
  de?: string;
};

@Entity('events')
@Index('IDX_events_status', ['status'])
@Index('IDX_events_start_at', ['startAt'])
export class EventEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'jsonb', default: () => '\'{"en":"","ar":"","de":""}\'' })
  title: EventLocalizedContent;

  @Column({ type: 'jsonb', nullable: true })
  description: EventLocalizedContent | null;

  @Column({ name: 'short_description', type: 'jsonb', nullable: true })
  shortDescription: EventLocalizedContent | null;

  @Column({ name: 'cover_image', type: 'text', nullable: true })
  coverImage: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string | null;

  @Column({ name: 'start_at', type: 'timestamp with time zone', nullable: true })
  startAt: Date | null;

  @Column({ name: 'end_at', type: 'timestamp with time zone', nullable: true })
  endAt: Date | null;

  @Column({ type: 'jsonb', nullable: true })
  location: EventLocalizedContent | null;

  @Column({ name: 'registration_url', type: 'text', nullable: true })
  registrationUrl: string | null;

  @Column({ name: 'additional_info', type: 'jsonb', nullable: true })
  additionalInfo: EventLocalizedContent | null;

  @Column({ type: 'enum', enum: EventStatus, default: EventStatus.DRAFT })
  status: EventStatus;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy: string;

  @OneToMany(() => EventCoverageEntity, (coverage) => coverage.event)
  coverages: EventCoverageEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt: Date;
}
