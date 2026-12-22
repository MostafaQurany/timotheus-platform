import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type LocalizedText = { en?: string; ar?: string; de?: string };

export enum PrayerContentStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  HIDDEN = 'HIDDEN',
}

export enum PrayerMeetingStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  HIDDEN = 'HIDDEN',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity('prayer_schedules')
@Index(['status', 'displayOrder'])
export class PrayerScheduleEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'json' }) title: LocalizedText;
  @Column({ type: 'json', nullable: true }) description: LocalizedText | null;
  @Column({ name: 'prayer_day', type: 'varchar', length: 100 }) prayerDay: string;
  @Column({ name: 'prayer_time', type: 'time' }) prayerTime: string;
  @Column({ type: 'varchar', length: 100 }) timezone: string;
  @Column({ type: 'json', nullable: true }) location: LocalizedText | null;
  @Column({ name: 'meeting_link', type: 'longtext', nullable: true }) meetingLink: string | null;
  @Column({ type: 'json', nullable: true }) instructions: LocalizedText | null;
  @Column({ name: 'display_order', type: 'integer', default: 0 }) displayOrder: number;
  @Column({ type: 'enum', enum: PrayerContentStatus, default: PrayerContentStatus.DRAFT }) status: PrayerContentStatus;
  @Column({ name: 'created_by', type: 'varchar', length: 36 }) createdBy: string;
  @Column({ name: 'updated_by', type: 'varchar', length: 36, nullable: true }) updatedBy: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 }) updatedAt: Date;
}

@Entity('prayer_groups')
@Index(['status', 'displayOrder'])
export class PrayerGroupEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'json' }) name: LocalizedText;
  @Column({ type: 'json', nullable: true }) description: LocalizedText | null;
  @Column({ name: 'image_url', type: 'longtext', nullable: true }) imageUrl: string | null;
  @Column({ name: 'joining_link', type: 'longtext', nullable: true }) joiningLink: string | null;
  @Column({ name: 'joining_instructions', type: 'json', nullable: true }) joiningInstructions: LocalizedText | null;
  @Column({ name: 'additional_information', type: 'json', nullable: true }) additionalInformation: LocalizedText | null;
  @Column({ name: 'display_order', type: 'integer', default: 0 }) displayOrder: number;
  @Column({ type: 'enum', enum: PrayerContentStatus, default: PrayerContentStatus.DRAFT }) status: PrayerContentStatus;
  @Column({ name: 'created_by', type: 'varchar', length: 36 }) createdBy: string;
  @Column({ name: 'updated_by', type: 'varchar', length: 36, nullable: true }) updatedBy: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 }) updatedAt: Date;
}

@Entity('prayer_meetings')
@Index(['status', 'meetingDate', 'startTime'])
export class PrayerMeetingEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'json' }) title: LocalizedText;
  @Column({ type: 'json', nullable: true }) description: LocalizedText | null;
  @Column({ name: 'meeting_date', type: 'date' }) meetingDate: string;
  @Column({ name: 'start_time', type: 'time' }) startTime: string;
  @Column({ name: 'end_time', type: 'time', nullable: true }) endTime: string | null;
  @Column({ type: 'varchar', length: 100 }) timezone: string;
  @Column({ type: 'json', nullable: true }) location: LocalizedText | null;
  @Column({ name: 'meeting_link', type: 'longtext', nullable: true }) meetingLink: string | null;
  @Column({ type: 'json', nullable: true }) instructions: LocalizedText | null;
  @Column({ name: 'display_order', type: 'integer', default: 0 }) displayOrder: number;
  @Column({ type: 'enum', enum: PrayerMeetingStatus, default: PrayerMeetingStatus.DRAFT }) status: PrayerMeetingStatus;
  @Column({ name: 'created_by', type: 'varchar', length: 36 }) createdBy: string;
  @Column({ name: 'updated_by', type: 'varchar', length: 36, nullable: true }) updatedBy: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'datetime', precision: 6 }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime', precision: 6 }) updatedAt: Date;
}
