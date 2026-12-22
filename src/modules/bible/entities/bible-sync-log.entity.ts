import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bible_sync_logs')
export class BibleSyncLogEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20 })
  status: 'SUCCESS' | 'FAILED';

  @Column({ name: 'translation_count', type: 'integer', default: 0 })
  translationCount: number;

  @Column({ name: 'error_details', type: 'json', nullable: true })
  errorDetails: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'started_at', type: 'datetime', precision: 6 })
  startedAt: Date;

  @Column({ name: 'completed_at', type: 'datetime', precision: 6, nullable: true })
  completedAt: Date | null;
}
