import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bible_chapters')
@Index('UQ_bible_chapters_book_number', ['translationId', 'bookExternalId', 'chapterNumber'], { unique: true })
export class BibleChapterEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'translation_id', type: 'varchar', length: 36 })
  translationId: string;

  @Column({ name: 'book_external_id', type: 'varchar', length: 12 })
  bookExternalId: string;

  @Column({ name: 'chapter_number', type: 'integer' })
  chapterNumber: number;

  @Column({ name: 'verses_count', type: 'integer', default: 0 })
  versesCount: number;
}
