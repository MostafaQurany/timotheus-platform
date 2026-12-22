import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EventEntity, EventLocalizedContent } from './event.entity';
import { EventStatus } from './event-status.enum';
import { EventCoverageMediaEntity } from './event-coverage-media.entity';

@Entity('event_coverages')
@Index('IDX_event_coverages_status', ['status'])
@Index('IDX_event_coverages_event_id', ['eventId'])
export class EventCoverageEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'event_id', type: 'varchar', length: 36, nullable: true })
  eventId: string | null;

  @ManyToOne(() => EventEntity, (event) => event.coverages, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'event_id' })
  event: EventEntity | null;

  @Column({ type: 'json', default: () => '(\'{"en":"","ar":"","de":""}\')' })
  title: EventLocalizedContent;

  @Column({ type: 'json', nullable: true })
  description: EventLocalizedContent | null;

  @Column({ type: 'enum', enum: EventStatus, default: EventStatus.DRAFT })
  status: EventStatus;

  @Column({ name: 'created_by', type: 'varchar', length: 36 })
  createdBy: string;

  @OneToMany(() => EventCoverageMediaEntity, (media) => media.coverage)
  media: EventCoverageMediaEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 })
  updatedAt: Date;
}
