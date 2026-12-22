import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bible_books')
@Index('UQ_bible_books_translation_external', ['translationId', 'externalId'], { unique: true })
export class BibleBookEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'translation_id', type: 'varchar', length: 36 })
  translationId: string;

  @Column({ name: 'external_id', type: 'varchar', length: 12 })
  externalId: string;

  @Column({ type: 'varchar', length: 180 })
  name: string;

  @Column({ name: 'common_name', type: 'varchar', length: 180 })
  commonName: string;

  @Column({ name: 'sort_order', type: 'integer' })
  sortOrder: number;

  @Column({ name: 'chapters_count', type: 'integer' })
  chaptersCount: number;

  @Column({ name: 'verses_count', type: 'integer', default: 0 })
  versesCount: number;
}
