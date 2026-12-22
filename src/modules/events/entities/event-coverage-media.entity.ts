import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EventCoverageEntity } from './event-coverage.entity';

export enum EventCoverageMediaType {
  IMAGE = 'image',
  VIDEO = 'video',
}

@Entity('event_coverage_media')
@Index('IDX_event_coverage_media_order', ['coverageId', 'sortOrder'])
export class EventCoverageMediaEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'coverage_id', type: 'varchar', length: 36 })
  coverageId: string;

  @ManyToOne(() => EventCoverageEntity, (coverage) => coverage.media, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'coverage_id' })
  coverage: EventCoverageEntity;

  @Column({ name: 'media_type', type: 'enum', enum: EventCoverageMediaType })
  mediaType: EventCoverageMediaType;

  @Column({ name: 'media_url', type: 'longtext' })
  mediaUrl: string;

  @Column({ name: 'thumbnail_url', type: 'longtext', nullable: true })
  thumbnailUrl: string | null;

  @Column({ name: 'sort_order', type: 'integer', default: 0 })
  sortOrder: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 })
  createdAt: Date;
}
