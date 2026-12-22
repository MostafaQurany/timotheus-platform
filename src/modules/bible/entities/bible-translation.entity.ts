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

  @Column({ name: 'copyright_text', type: 'longtext' })
  copyrightText: string;

  @Column({ name: 'copyright_url', type: 'longtext' })
  copyrightUrl: string;

  @Column({ name: 'application_key', type: 'varchar', length: 40, default: '' })
  applicationKey: string;

  @Column({ name: 'copyright_holder', type: 'longtext', default: () => "('')" })
  copyrightHolder: string;

  @Column({ name: 'license_name', type: 'varchar', length: 80, default: 'Unverified' })
  licenseName: string;

  @Column({ name: 'license_url', type: 'longtext', default: () => "('')" })
  licenseUrl: string;

  @Column({ name: 'license_status', type: 'varchar', length: 20, default: 'unverified' })
  licenseStatus: string;

  @Column({ name: 'attribution_requirements', type: 'longtext', default: () => "('')" })
  attributionRequirements: string;

  @Column({ name: 'license_verified', type: 'boolean', default: false })
  licenseVerified: boolean;

  @Column({ name: 'local_storage_allowed', type: 'boolean', default: false })
  localStorageAllowed: boolean;

  @Column({ name: 'license_type', type: 'varchar', length: 40, default: 'UNVERIFIED' })
  licenseType: string;

  @Column({ name: 'offline_allowed', type: 'boolean', default: false })
  offlineAllowed: boolean;

  @Column({ name: 'distribution_allowed', type: 'boolean', default: false })
  distributionAllowed: boolean;

  @Column({ name: 'commercial_usage_allowed', type: 'boolean', default: false })
  commercialUsageAllowed: boolean;

  @Column({ name: 'is_enabled', type: 'boolean', default: true })
  isEnabled: boolean;

  @Column({ type: 'json', default: () => "('{}')" })
  metadata: Record<string, unknown>;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 })
  updatedAt: Date;
}
