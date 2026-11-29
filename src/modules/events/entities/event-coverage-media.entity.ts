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

  @Column({ name: 'coverage_id', type: 'uuid' })
  coverageId: string;

  @ManyToOne(() => EventCoverageEntity, (coverage) => coverage.media, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'coverage_id' })
  coverage: EventCoverageEntity;

  @Column({ name: 'media_type', type: 'enum', enum: EventCoverageMediaType })
  mediaType: EventCoverageMediaType;

  @Column({ name: 'media_url', type: 'text' })
  mediaUrl: string;

  @Column({ name: 'thumbnail_url', type: 'text', nullable: true })
  thumbnailUrl: string | null;

  @Column({ name: 'sort_order', type: 'integer', default: 0 })
  sortOrder: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;
}
