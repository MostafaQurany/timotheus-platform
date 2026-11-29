import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum LighthouseLinkStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export type LighthouseLocalizedContent = {
  en?: string;
  ar?: string;
  de?: string;
};

@Entity('lighthouse_links')
@Index('IDX_lighthouse_links_status_order', ['status', 'sortOrder'])
export class LighthouseLinkEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'jsonb', default: () => '\'{"en":"","ar":"","de":""}\'' })
  title: LighthouseLocalizedContent;

  @Column({ type: 'jsonb', nullable: true })
  description: LighthouseLocalizedContent | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string | null;

  @Column({ name: 'image_url', type: 'text', nullable: true })
  imageUrl: string | null;

  @Column({ name: 'destination_url', type: 'text', nullable: true })
  destinationUrl: string | null;

  @Column({ name: 'sort_order', type: 'integer', default: 0 })
  sortOrder: number;

  @Column({
    type: 'enum',
    enum: LighthouseLinkStatus,
    default: LighthouseLinkStatus.DRAFT,
  })
  status: LighthouseLinkStatus;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt: Date;
}
