import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BibleSyncLogEntity } from '../entities/bible-sync-log.entity';
import { BibleBookEntity } from '../entities/bible-book.entity';
import { BibleChapterEntity } from '../entities/bible-chapter.entity';
import { BibleTranslationEntity } from '../entities/bible-translation.entity';
import { FreeUseBibleProvider } from '../providers/free-use-bible.provider';

const APPROVED_TRANSLATIONS = [
  {
    id: 'arb_vdv',
    name: 'Arabic Van Dyck Bible',
    abbreviation: 'AVD',
    languageCode: 'ar',
    direction: 'rtl',
    copyrightText: 'Public domain. Arabic Van Dyck Bible, translated by the Syrian Mission; contributor: American Bible Society. Source: eBible.org.',
    copyrightUrl: 'https://ebible.org/arb-vd/copyright.htm',
  },
  {
    id: 'BSB',
    name: 'Berean Standard Bible',
    abbreviation: 'BSB',
    languageCode: 'en',
    direction: 'ltr',
    copyrightText: 'Public domain. Attribution is appreciated but not required. Source: Berean Bible.',
    copyrightUrl: 'https://berean.bible/terms.htm',
  },
  {
    id: 'deu_l12',
    name: 'Lutherbibel 1912',
    abbreviation: 'L1912',
    languageCode: 'de',
    direction: 'ltr',
    copyrightText: 'Public domain. German Luther Bible 1912. Source: eBible.org.',
    copyrightUrl: 'https://ebible.org/deu1912/copyright.htm',
  },
] as const;

@Injectable()
export class BibleService {
  constructor(
    private readonly provider: FreeUseBibleProvider,
    @InjectRepository(BibleTranslationEntity)
    private readonly translationsRepo: Repository<BibleTranslationEntity>,
    @InjectRepository(BibleSyncLogEntity)
    private readonly syncLogsRepo: Repository<BibleSyncLogEntity>,
    @InjectRepository(BibleBookEntity)
    private readonly booksRepo: Repository<BibleBookEntity>,
    @InjectRepository(BibleChapterEntity)
    private readonly chaptersRepo: Repository<BibleChapterEntity>,
  ) {}

  private getApproved(id: string) {
    const translation = APPROVED_TRANSLATIONS.find((item) => item.id === id);
    if (!translation) throw new NotFoundException('This Bible translation is not enabled.');
    return translation;
  }

  private async ensureEnabled(id: string) {
    const approved = this.getApproved(id);
    const saved = await this.translationsRepo.findOneBy({ provider: 'FREE_USE_BIBLE_API', externalId: id });
    if (saved && !saved.isEnabled) throw new NotFoundException('This Bible translation is currently unavailable.');
    return approved;
  }

  async getTranslations() {
    const { translations } = await this.provider.getAvailableTranslations();
    const stored = await this.translationsRepo.find();
    const storedById = new Map(stored.map((item) => [item.externalId, item]));

    return APPROVED_TRANSLATIONS.flatMap((approved) => {
      const source = translations.find((item) => item.id === approved.id);
      if (!source) return [];
      const saved = storedById.get(approved.id);
      if (saved?.isEnabled === false) return [];
      return [{
        id: approved.id,
        name: approved.name,
        abbreviation: approved.abbreviation,
        languageCode: approved.languageCode,
        direction: approved.direction,
        numberOfBooks: source.numberOfBooks,
        totalNumberOfChapters: source.totalNumberOfChapters,
        totalNumberOfVerses: source.totalNumberOfVerses,
        copyrightText: approved.copyrightText,
        copyrightUrl: approved.copyrightUrl,
        licenseType: 'PUBLIC_DOMAIN',
        offlineAllowed: true,
        distributionAllowed: true,
        commercialUsageAllowed: true,
        enabled: saved?.isEnabled ?? true,
      }];
    });
  }

  async getBooks(translationId: string) {
    await this.ensureEnabled(translationId);
    return this.provider.getBooks(translationId);
  }

  async getChapter(translationId: string, bookId: string, chapterNumber: number) {
    await this.ensureEnabled(translationId);
    if (!/^[A-Z0-9]{3}$/.test(bookId)) {
      throw new NotFoundException('Invalid Bible book identifier.');
    }
    if (!Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > 200) {
      throw new NotFoundException('Invalid Bible chapter number.');
    }
    return this.provider.getChapter(translationId, bookId, chapterNumber);
  }

  async getDownloadUrl(translationId: string): Promise<string> {
    await this.ensureEnabled(translationId);
    const { translations } = await this.provider.getAvailableTranslations();
    const source = translations.find((item) => item.id === translationId);
    if (!source) throw new NotFoundException('The selected translation is not currently available.');
    const downloadPath = source?.simpleCompleteTranslationApiLink;
    if (!downloadPath) {
      throw new ServiceUnavailableException('A complete offline package is not available for this translation.');
    }
    return new URL(downloadPath, 'https://bible.helloao.org').toString();
  }

  async syncTranslations() {
    const log = await this.syncLogsRepo.save(
      this.syncLogsRepo.create({ status: 'FAILED', translationCount: 0, errorDetails: null, completedAt: null }),
    );

    try {
      const { translations } = await this.provider.getAvailableTranslations();
      const records = APPROVED_TRANSLATIONS.map((approved) => {
        const source = translations.find((item) => item.id === approved.id);
        if (!source) throw new ServiceUnavailableException(`Approved translation ${approved.id} is missing from the provider catalog.`);
        return this.translationsRepo.create({
          provider: 'FREE_USE_BIBLE_API',
          externalId: approved.id,
          name: approved.name,
          abbreviation: approved.abbreviation,
          languageCode: approved.languageCode,
          direction: approved.direction,
          copyrightText: approved.copyrightText,
          copyrightUrl: approved.copyrightUrl,
          licenseType: 'PUBLIC_DOMAIN',
          offlineAllowed: true,
          distributionAllowed: true,
          commercialUsageAllowed: true,
          isEnabled: true,
          metadata: {
            numberOfBooks: source.numberOfBooks,
            totalNumberOfChapters: source.totalNumberOfChapters,
            totalNumberOfVerses: source.totalNumberOfVerses,
            sourceLicenseUrl: source.licenseUrl ?? approved.copyrightUrl,
          },
        });
      });

      await this.translationsRepo.upsert(records, ['provider', 'externalId']);
      for (const approved of APPROVED_TRANSLATIONS) {
        const translation = await this.translationsRepo.findOneBy({ provider: 'FREE_USE_BIBLE_API', externalId: approved.id });
        if (!translation) continue;
        const catalog = await this.provider.getBooks(approved.id);
        const rawBooks = Array.isArray(catalog['books']) ? catalog['books'] : [];
        const bookRecords: BibleBookEntity[] = [];
        const chapterRecords: BibleChapterEntity[] = [];
        for (const raw of rawBooks) {
          if (typeof raw !== 'object' || raw === null) continue;
          const book = raw as Record<string, unknown>;
          if (typeof book['id'] !== 'string') continue;
          const chaptersCount = typeof book['numberOfChapters'] === 'number' ? book['numberOfChapters'] : 0;
          bookRecords.push(this.booksRepo.create({
            translationId: translation.id,
            externalId: book['id'],
            name: typeof book['name'] === 'string' ? book['name'] : book['id'],
            commonName: typeof book['commonName'] === 'string' ? book['commonName'] : (typeof book['name'] === 'string' ? book['name'] : book['id']),
            sortOrder: typeof book['order'] === 'number' ? book['order'] : 0,
            chaptersCount,
            versesCount: typeof book['totalNumberOfVerses'] === 'number' ? book['totalNumberOfVerses'] : 0,
          }));
          for (let chapterNumber = 1; chapterNumber <= chaptersCount; chapterNumber++) {
            chapterRecords.push(this.chaptersRepo.create({ translationId: translation.id, bookExternalId: book['id'], chapterNumber, versesCount: 0 }));
          }
        }
        if (bookRecords.length) await this.booksRepo.upsert(bookRecords, ['translationId', 'externalId']);
        if (chapterRecords.length) await this.chaptersRepo.upsert(chapterRecords, ['translationId', 'bookExternalId', 'chapterNumber']);
      }
      log.status = 'SUCCESS';
      log.translationCount = records.length;
      log.completedAt = new Date();
      await this.syncLogsRepo.save(log);
      return { synced: records.length, translationIds: records.map((item) => item.externalId) };
    } catch (error) {
      log.status = 'FAILED';
      log.errorDetails = { message: error instanceof Error ? error.message : 'Unknown synchronization error' };
      log.completedAt = new Date();
      await this.syncLogsRepo.save(log);
      throw error;
    }
  }

  getSyncLogs() {
    return this.syncLogsRepo.find({ order: { startedAt: 'DESC' }, take: 50 });
  }
}
