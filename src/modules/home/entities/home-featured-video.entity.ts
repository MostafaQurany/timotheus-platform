import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type LocalizedText = { en?: string; ar?: string; de?: string };

/** The table holds one row with this id. */
export const HOME_FEATURED_VIDEO_ID = 'academy-promo';

@Entity('home_featured_video')
export class HomeFeaturedVideoEntity {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  id: string;

  @Column({ type: 'json' })
  title: LocalizedText;

  @Column({ type: 'json' })
  subtitle: LocalizedText;

  @Column({ name: 'source_text', type: 'json' })
  sourceText: LocalizedText;

  @Column({ name: 'video_url', type: 'longtext', nullable: true })
  videoUrl: string | null;

  @Column({ name: 'thumbnail_url', type: 'longtext', nullable: true })
  thumbnailUrl: string | null;

  @Column({ name: 'academy_link_url', type: 'longtext', nullable: true })
  academyLinkUrl: string | null;

  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  isEnabled: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 })
  updatedAt: Date;
}
