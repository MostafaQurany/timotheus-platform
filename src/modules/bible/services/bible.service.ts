import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BibleSyncLogEntity } from '../entities/bible-sync-log.entity';
import { BibleBookEntity } from '../entities/bible-book.entity';
import { BibleChapterEntity } from '../entities/bible-chapter.entity';
import { BibleTranslationEntity } from '../entities/bible-translation.entity';
import {
  FreeUseBibleProvider,
  ProviderTranslation,
} from '../providers/free-use-bible.provider';

const APPROVED_TRANSLATIONS = [
  {
    id: 'arb_vdv',
    applicationKey: 'arabic_classic',
    name: 'Arabic Van Dyck Bible',
    abbreviation: 'AVD',
    languageCode: 'ar',
    direction: 'rtl',
    copyrightHolder: 'Syrian Mission; contributor: American Bible Society',
    copyrightText: 'Arabic Van Dyck Bible, translated by the Syrian Mission; contributor: American Bible Society. Source: eBible.org.',
    copyrightUrl: 'https://ebible.org/arb-vd/copyright.htm',
    licenseUrl: 'https://ebible.org/arb-vd/copyright.htm',
    attributionRequirements: 'Attribution is not required.',
  },
  {
    id: 'BSB',
    applicationKey: 'bsb',
    name: 'Berean Standard Bible',
    abbreviation: 'BSB',
    languageCode: 'en',
    direction: 'ltr',
    copyrightHolder: 'Berean Bible Translation Committee',
    copyrightText: 'Berean Standard Bible. Attribution is appreciated but not required. Source: Berean Bible.',
    copyrightUrl: 'https://berean.bible/terms.htm',
    licenseUrl: 'https://berean.bible/terms.htm',
    attributionRequirements: 'Attribution is appreciated but not required.',
  },
  {
    id: 'deu_l12',
    applicationKey: 'classic',
    name: 'Lutherbibel 1912',
    abbreviation: 'L1912',
    languageCode: 'de',
    direction: 'ltr',
    copyrightHolder: 'Martin Luther; eBible.org edition',
    copyrightText: 'German Luther Bible 1912. Source: eBible.org.',
    copyrightUrl: 'https://ebible.org/deu1912/copyright.htm',
    licenseUrl: 'https://ebible.org/deu1912/copyright.htm',
    attributionRequirements: 'Attribution is not required.',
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

  private isLicenseVerified(license: ProviderTranslation['license']) {
    return (
      license?.publicDomain === true &&
      license.commercialUse === 'allowed' &&
      license.derivatives === 'allowed' &&
      license.copyleft === false
    );
  }

  private getAuthorizedPackageUrl(path: string | undefined) {
    if (!path) return null;
    try {
      const url = new URL(path, 'https://bible.helloao.org');
      if (
        url.protocol !== 'https:' ||
        url.origin !== 'https://bible.helloao.org' ||
        !url.pathname.startsWith('/api/')
      ) {
        return null;
      }
      return url.toString();
    } catch {
      return null;
    }
  }

  private async ensureEnabled(id: string) {
    const approved = this.getApproved(id);
    const saved = await this.translationsRepo.findOneBy({ provider: 'FREE_USE_BIBLE_API', externalId: id });
    if (saved && !saved.isEnabled) throw new NotFoundException('This Bible translation is currently unavailable.');
    const { translations } = await this.provider.getAvailableTranslations();
    const source = translations.find((item) => item.id === id);
    if (!source || !this.isLicenseVerified(source.license)) {
      throw new ServiceUnavailableException('The license for this Bible translation is not currently verified.');
    }
    return { approved, source };
  }

  private normalizeBooks(
    catalog: Record<string, unknown>,
    translation: ProviderTranslation,
  ) {
    const rawBooks = catalog['books'];
    if (!Array.isArray(rawBooks) || rawBooks.length === 0) {
      throw new ServiceUnavailableException(
        `Translation ${translation.id} has no valid book catalog.`,
      );
    }

    const bookIds = new Set<string>();
    let totalChapters = 0;
    let totalVerses = 0;
    const books = rawBooks.map((raw) => {
      if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
        throw new ServiceUnavailableException(
          `Translation ${translation.id} contains an invalid book entry.`,
        );
      }
      const book = raw as Record<string, unknown>;
      if (
        typeof book['id'] !== 'string' ||
        !/^[A-Z0-9]{3}$/.test(book['id']) ||
        bookIds.has(book['id']) ||
        typeof book['numberOfChapters'] !== 'number' ||
        !Number.isInteger(book['numberOfChapters']) ||
        book['numberOfChapters'] < 1 ||
        typeof book['order'] !== 'number' ||
        !Number.isInteger(book['order']) ||
        book['order'] < 1 ||
        typeof book['totalNumberOfVerses'] !== 'number' ||
        !Number.isInteger(book['totalNumberOfVerses']) ||
        book['totalNumberOfVerses'] < 1
      ) {
        throw new ServiceUnavailableException(
          `Translation ${translation.id} contains an invalid book entry.`,
        );
      }
      bookIds.add(book['id']);
      totalChapters += book['numberOfChapters'];
      totalVerses += book['totalNumberOfVerses'];
      return {
        externalId: book['id'],
        name:
          typeof book['name'] === 'string' ? book['name'] : book['id'],
        commonName:
          typeof book['commonName'] === 'string'
            ? book['commonName']
            : typeof book['name'] === 'string'
              ? book['name']
              : book['id'],
        sortOrder: book['order'],
        chaptersCount: book['numberOfChapters'],
        versesCount: book['totalNumberOfVerses'],
      };
    });

    if (
      (translation.numberOfBooks !== undefined &&
        books.length !== translation.numberOfBooks) ||
      (translation.totalNumberOfChapters !== undefined &&
        totalChapters !== translation.totalNumberOfChapters) ||
      (translation.totalNumberOfVerses !== undefined &&
        totalVerses !== translation.totalNumberOfVerses)
    ) {
      throw new ServiceUnavailableException(
        `Translation ${translation.id} has an incomplete book catalog.`,
      );
    }
    return books;
  }

  async getTranslations(includeDisabled = false) {
    const { translations } = await this.provider.getAvailableTranslations();
    const stored = await this.translationsRepo.find();
    const storedById = new Map(stored.map((item) => [item.externalId, item]));

    return APPROVED_TRANSLATIONS.flatMap((approved) => {
      const source = translations.find((item) => item.id === approved.id);
      if (!source) return [];
      const saved = storedById.get(approved.id);
      if (!includeDisabled && saved?.isEnabled === false) return [];
      const licenseVerified = this.isLicenseVerified(source.license);
      return [{
        id: approved.id,
        applicationKey: approved.applicationKey,
        name: approved.name,
        abbreviation: approved.abbreviation,
        languageCode: approved.languageCode,
        direction: approved.direction,
        numberOfBooks: source.numberOfBooks,
        totalNumberOfChapters: source.totalNumberOfChapters,
        totalNumberOfVerses: source.totalNumberOfVerses,
        copyrightText: licenseVerified ? approved.copyrightText : 'License information has not been verified.',
        copyrightUrl: approved.copyrightUrl,
        copyrightHolder: approved.copyrightHolder,
        licenseName: licenseVerified ? 'Public Domain' : 'Unverified',
        licenseUrl: approved.licenseUrl,
        licenseStatus: licenseVerified ? 'verified' : 'unverified',
        licenseVerified,
        attributionRequirements: approved.attributionRequirements,
        localStorageAllowed: licenseVerified,
        offlineAllowed:
          licenseVerified &&
          this.getAuthorizedPackageUrl(source.simpleCompleteTranslationApiLink) !== null,
        redistributionAllowed: licenseVerified,
        commercialUseAllowed: licenseVerified,
        enabled: saved?.isEnabled ?? true,
      }];
    });
  }

  async setTranslationEnabled(id: string, isEnabled: boolean) {
    const approved = this.getApproved(id);
    const translation = await this.translationsRepo.findOneBy({
      provider: 'FREE_USE_BIBLE_API',
      externalId: id,
    });
    if (!translation) {
      throw new NotFoundException('Synchronize the Bible catalog before managing this translation.');
    }

    if (isEnabled) {
      const { translations } = await this.provider.getAvailableTranslations();
      const source = translations.find((item) => item.id === id);
      if (!source || !this.isLicenseVerified(source.license)) {
        throw new ServiceUnavailableException(
          'A translation cannot be enabled until its license is verified.',
        );
      }
      translation.applicationKey = approved.applicationKey;
      translation.copyrightHolder = approved.copyrightHolder;
      translation.licenseName = 'Public Domain';
      translation.licenseUrl = approved.licenseUrl;
      translation.licenseVerified = true;
      translation.licenseStatus = 'verified';
      translation.attributionRequirements =
        approved.attributionRequirements;
      translation.licenseType = 'PUBLIC_DOMAIN';
      translation.offlineAllowed =
        this.getAuthorizedPackageUrl(source.simpleCompleteTranslationApiLink) !== null;
      translation.localStorageAllowed = true;
      translation.distributionAllowed = true;
      translation.commercialUsageAllowed = true;
      translation.metadata = {
        ...translation.metadata,
        applicationKey: approved.applicationKey,
        copyrightHolder: approved.copyrightHolder,
        licenseName: 'Public Domain',
        licenseStatus: 'verified',
        licenseVerified: true,
        licenseUrl: approved.licenseUrl,
        attributionRequirements: approved.attributionRequirements,
        localStorageAllowed: true,
        redistributionAllowed: true,
        providerLicense: source.license,
        sha256: source.sha256,
      };
    }

    translation.isEnabled = isEnabled;
    return this.translationsRepo.save(translation);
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
    const { source } = await this.ensureEnabled(translationId);
    const downloadUrl = this.getAuthorizedPackageUrl(
      source.simpleCompleteTranslationApiLink,
    );
    if (!downloadUrl) {
      throw new ServiceUnavailableException('A complete offline package is not available for this translation.');
    }
    return downloadUrl;
  }

  async syncTranslations() {
    const log = await this.syncLogsRepo.save(
      this.syncLogsRepo.create({ status: 'FAILED', translationCount: 0, errorDetails: null, completedAt: null }),
    );

    try {
      const { translations } = await this.provider.getAvailableTranslations();
      const catalogs = await Promise.all(
        APPROVED_TRANSLATIONS.map(async (approved) => {
          const source = translations.find((item) => item.id === approved.id);
          if (!source) {
            throw new ServiceUnavailableException(
              `Approved translation ${approved.id} is missing from the provider catalog.`,
            );
          }
          if (!this.isLicenseVerified(source.license)) {
            throw new ServiceUnavailableException(
              `The license for approved translation ${approved.id} could not be verified.`,
            );
          }
          const bookCatalog = await this.provider.getBooks(approved.id);
          return {
            approved,
            source,
            books: this.normalizeBooks(bookCatalog, source),
          };
        }),
      );
      const stored = await this.translationsRepo.find();
      const storedById = new Map(stored.map((item) => [item.externalId, item]));
      const records = catalogs.map(({ approved, source }) => {
        return this.translationsRepo.create({
          provider: 'FREE_USE_BIBLE_API',
          externalId: approved.id,
          name: approved.name,
          abbreviation: approved.abbreviation,
          languageCode: approved.languageCode,
          direction: approved.direction,
          copyrightText: approved.copyrightText,
          copyrightUrl: approved.copyrightUrl,
          applicationKey: approved.applicationKey,
          copyrightHolder: approved.copyrightHolder,
          licenseName: 'Public Domain',
          licenseUrl: approved.licenseUrl,
          licenseStatus: 'verified',
          attributionRequirements: approved.attributionRequirements,
          licenseVerified: true,
          localStorageAllowed: true,
          licenseType: 'PUBLIC_DOMAIN',
          offlineAllowed:
            this.getAuthorizedPackageUrl(source.simpleCompleteTranslationApiLink) !== null,
          distributionAllowed: true,
          commercialUsageAllowed: true,
          isEnabled: storedById.get(approved.id)?.isEnabled ?? true,
          metadata: {
            applicationKey: approved.applicationKey,
            copyrightHolder: approved.copyrightHolder,
            licenseName: 'Public Domain',
            licenseStatus: 'verified',
            licenseVerified: true,
            licenseUrl: approved.licenseUrl,
            attributionRequirements: approved.attributionRequirements,
            localStorageAllowed: true,
            redistributionAllowed: true,
            numberOfBooks: source.numberOfBooks,
            totalNumberOfChapters: source.totalNumberOfChapters,
            totalNumberOfVerses: source.totalNumberOfVerses,
            sourceLicenseUrl: source.licenseUrl ?? approved.copyrightUrl,
            providerLicense: source.license,
            sha256: source.sha256,
          },
        });
      });

      await this.translationsRepo.upsert(records, ['provider', 'externalId']);
      for (const { approved, books: catalogBooks } of catalogs) {
        const translation = await this.translationsRepo.findOneBy({ provider: 'FREE_USE_BIBLE_API', externalId: approved.id });
        if (!translation) continue;
        const bookRecords: BibleBookEntity[] = [];
        const chapterRecords: BibleChapterEntity[] = [];
        for (const book of catalogBooks) {
          bookRecords.push(this.booksRepo.create({
            translationId: translation.id,
            externalId: book.externalId,
            name: book.name,
            commonName: book.commonName,
            sortOrder: book.sortOrder,
            chaptersCount: book.chaptersCount,
            versesCount: book.versesCount,
          }));
          for (let chapterNumber = 1; chapterNumber <= book.chaptersCount; chapterNumber++) {
            chapterRecords.push(this.chaptersRepo.create({ translationId: translation.id, bookExternalId: book.externalId, chapterNumber, versesCount: 0 }));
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
