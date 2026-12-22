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

  @Column({ type: 'json' })
  title: { en: string; ar: string; de: string };

  @Column({ type: 'json' })
  description: { en: string; ar: string; de: string };

  @Column({ nullable: true })
  coverImageUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ name: 'visible_on_website', default: true })
  visibleOnWebsite: boolean;

  @Column({ name: 'visible_on_mobile', default: true })
  visibleOnMobile: boolean;

  @CreateDateColumn({ type: 'datetime', precision: 6 })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime', precision: 6 })
  updatedAt: Date;
}
