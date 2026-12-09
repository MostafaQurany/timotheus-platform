import { Column, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('bible_translations')
@Index('UQ_bible_translations_provider_external', ['provider', 'externalId'], { unique: true })
export class BibleTranslationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 40 })
  provider: string;

  @Column({ name: 'external_id', type: 'varchar', length: 80 })
  externalId: string;

  @Column({ type: 'varchar', length: 180 })
  name: string;

  @Column({ type: 'varchar', length: 30 })
  abbreviation: string;

  @Column({ name: 'language_code', type: 'varchar', length: 5 })
  languageCode: string;

  @Column({ type: 'varchar', length: 3 })
  direction: string;

  @Column({ name: 'copyright_text', type: 'text' })
  copyrightText: string;

  @Column({ name: 'copyright_url', type: 'text' })
  copyrightUrl: string;

  @Column({ name: 'license_type', type: 'varchar', length: 40, default: 'PUBLIC_DOMAIN' })
  licenseType: string;

  @Column({ name: 'offline_allowed', type: 'boolean', default: true })
  offlineAllowed: boolean;

  @Column({ name: 'distribution_allowed', type: 'boolean', default: true })
  distributionAllowed: boolean;

  @Column({ name: 'commercial_usage_allowed', type: 'boolean', default: true })
  commercialUsageAllowed: boolean;

  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  isEnabled: boolean;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  metadata: Record<string, unknown>;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
