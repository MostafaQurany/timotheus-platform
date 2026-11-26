import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum ProgramType {
  BUILT_ON_THE_ROCK = 'built_on_the_rock',
  OPEN_HEAVENS = 'open_heavens',
  LANGUAGE_SCHOOL = 'language_school',
}

@Entity('programs')
export class ProgramEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ProgramType,
    unique: true,
  })
  type: ProgramType;

  @Column({ type: 'jsonb' })
  title: { en: string; ar: string; de: string };

  @Column({ type: 'jsonb' })
  description: { en: string; ar: string; de: string };

  @Column({ nullable: true })
  coverImageUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
