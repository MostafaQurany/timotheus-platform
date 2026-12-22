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

  @Column({ type: 'json', default: () => '(\'{"en":"","ar":"","de":""}\')' })
  title: EventLocalizedContent;

  @Column({ type: 'json', nullable: true })
  description: EventLocalizedContent | null;

  @Column({ name: 'short_description', type: 'json', nullable: true })
  shortDescription: EventLocalizedContent | null;

  @Column({ name: 'cover_image', type: 'longtext', nullable: true })
  coverImage: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string | null;

  @Column({ name: 'start_at', type: 'datetime', precision: 6, nullable: true })
  startAt: Date | null;

  @Column({ name: 'end_at', type: 'datetime', precision: 6, nullable: true })
  endAt: Date | null;

  @Column({ type: 'json', nullable: true })
  location: EventLocalizedContent | null;

  @Column({ name: 'registration_url', type: 'longtext', nullable: true })
  registrationUrl: string | null;

  @Column({ name: 'additional_info', type: 'json', nullable: true })
  additionalInfo: EventLocalizedContent | null;

  @Column({ type: 'enum', enum: EventStatus, default: EventStatus.DRAFT })
  status: EventStatus;

  @Column({ name: 'created_by', type: 'varchar', length: 36 })
  createdBy: string;

  @OneToMany(() => EventCoverageEntity, (coverage) => coverage.event)
  coverages: EventCoverageEntity[];

  @Column({ name: 'visible_on_website', default: true })
  visibleOnWebsite: boolean;

  @Column({ name: 'visible_on_mobile', default: true })
  visibleOnMobile: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 })
  updatedAt: Date;
}
