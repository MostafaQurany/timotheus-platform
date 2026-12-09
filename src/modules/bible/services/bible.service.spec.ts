import { ServiceUnavailableException } from '@nestjs/common';
import { BibleService } from './bible.service';
import { FreeUseBibleProvider } from '../providers/free-use-bible.provider';
import { BibleTranslationEntity } from '../entities/bible-translation.entity';
import { BibleSyncLogEntity } from '../entities/bible-sync-log.entity';
import { BibleBookEntity } from '../entities/bible-book.entity';
import { BibleChapterEntity } from '../entities/bible-chapter.entity';
import { Repository } from 'typeorm';

describe('BibleService licensing and translation mapping', () => {
  const providerLicense = {
    attribution: 'not-required' as const,
    commercialUse: 'allowed' as const,
    derivatives: 'allowed' as const,
    copyleft: false,
    publicDomain: true,
  };
  const providerTranslations = [
    { id: 'arb_vdv', name: 'Arabic Van Dyck', language: 'arb', license: providerLicense, simpleCompleteTranslationApiLink: '/api/arb_vdv/complete.simple.json' },
    { id: 'BSB', name: 'Berean Standard Bible', language: 'eng', license: providerLicense, simpleCompleteTranslationApiLink: '/api/BSB/complete.simple.json' },
    { id: 'deu_l12', name: 'Lutherbibel 1912', language: 'deu', license: providerLicense, simpleCompleteTranslationApiLink: '/api/deu_l12/complete.simple.json' },
  ];

  let service: BibleService;
  let provider: {
    getAvailableTranslations: jest.Mock;
    getBooks: jest.Mock;
    getChapter: jest.Mock;
  };
  let translations: {
    find: jest.Mock;
    findOneBy: jest.Mock;
    create: jest.Mock;
    upsert: jest.Mock;
    save: jest.Mock;
  };
  let syncLogs: { create: jest.Mock; save: jest.Mock };
  let books: { create: jest.Mock; upsert: jest.Mock };
  let chapters: { create: jest.Mock; upsert: jest.Mock };

  beforeEach(() => {
    provider = {
      getAvailableTranslations: jest.fn(async () => ({ translations: providerTranslations })),
      getBooks: jest.fn(async () => ({ books: [] })),
      getChapter: jest.fn(async () => ({})),
    };
    translations = {
      find: jest.fn(async () => []),
      findOneBy: jest.fn(async () => null),
      create: jest.fn((record) => record),
      upsert: jest.fn(async () => undefined),
      save: jest.fn(async (record) => record),
    };
    syncLogs = {
      create: jest.fn((record) => record),
      save: jest.fn(async (record) => record),
    };
    books = {
      create: jest.fn((record) => record),
      upsert: jest.fn(async () => undefined),
    };
    chapters = {
      create: jest.fn((record) => record),
      upsert: jest.fn(async () => undefined),
    };
    service = new BibleService(
      provider as unknown as FreeUseBibleProvider,
      translations as unknown as Repository<BibleTranslationEntity>,
      syncLogs as unknown as Repository<BibleSyncLogEntity>,
      books as unknown as Repository<BibleBookEntity>,
      chapters as unknown as Repository<BibleChapterEntity>,
    );
  });

  it('maps verified provider editions to the requested application keys', async () => {
    const result = await service.getTranslations();

    expect(result.map(({ id, applicationKey }) => [id, applicationKey])).toEqual([
      ['arb_vdv', 'arabic_classic'],
      ['BSB', 'bsb'],
      ['deu_l12', 'classic'],
    ]);
    expect(result.every((item) => item.licenseVerified && item.offlineAllowed)).toBe(true);
  });

  it('does not expose offline or publishing permissions for an unverified provider license', async () => {
    provider.getAvailableTranslations.mockResolvedValue({
      translations: providerTranslations.map((item) =>
        item.id === 'BSB'
          ? {
              ...item,
              license: { ...providerLicense, publicDomain: false },
            }
          : item,
      ),
    });

    const result = await service.getTranslations();
    const bsb = result.find((item) => item.id === 'BSB')!;

    expect(bsb.licenseVerified).toBe(false);
    expect(bsb.licenseStatus).toBe('unverified');
    expect(bsb.offlineAllowed).toBe(false);
    expect(bsb.localStorageAllowed).toBe(false);
    expect(bsb.redistributionAllowed).toBe(false);
    expect(bsb.commercialUseAllowed).toBe(false);
  });

  it('blocks Bible content endpoints when provider license verification fails', async () => {
    provider.getAvailableTranslations.mockResolvedValue({
      translations: providerTranslations.map((item) =>
        item.id === 'BSB'
          ? {
              ...item,
              license: { ...providerLicense, derivatives: 'not-allowed' as const },
            }
          : item,
      ),
    });

    await expect(service.getBooks('BSB')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(provider.getBooks).not.toHaveBeenCalled();
  });

  it('accepts only HTTPS offline packages hosted by the Bible provider', async () => {
    await expect(service.getDownloadUrl('BSB')).resolves.toBe(
      'https://bible.helloao.org/api/BSB/complete.simple.json',
    );

    provider.getAvailableTranslations.mockResolvedValue({
      translations: providerTranslations.map((item) =>
        item.id === 'BSB'
          ? {
              ...item,
              simpleCompleteTranslationApiLink:
                'https://untrusted.example/api/BSB/complete.simple.json',
            }
          : item,
      ),
    });

    await expect(service.getDownloadUrl('BSB')).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('does not let admins enable a translation with unverified license metadata', async () => {
    const stored = { id: 'database-id', isEnabled: false };
    translations.findOneBy.mockResolvedValue(stored);
    provider.getAvailableTranslations.mockResolvedValue({
      translations: providerTranslations.map((item) =>
        item.id === 'BSB'
          ? {
              ...item,
              license: { ...providerLicense, publicDomain: false },
            }
          : item,
      ),
    });

    await expect(
      service.setTranslationEnabled('BSB', true),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(translations.save).not.toHaveBeenCalled();
  });

  it('updates license metadata when enabling a verified translation', async () => {
    const stored = { id: 'database-id', isEnabled: false, metadata: {} };
    translations.findOneBy.mockResolvedValue(stored);

    const result = await service.setTranslationEnabled('BSB', true);

    expect(result.isEnabled).toBe(true);
    expect(result.licenseVerified).toBe(true);
    expect(result.offlineAllowed).toBe(true);
    expect(result.metadata.licenseVerified).toBe(true);
    expect(translations.save).toHaveBeenCalledWith(stored);
  });

  it('keeps disabled translations out of the public catalog but visible to admins', async () => {
    translations.find.mockResolvedValue([
      { externalId: 'BSB', isEnabled: false },
    ]);

    const publicTranslations = await service.getTranslations();
    const adminTranslations = await service.getTranslations(true);

    expect(publicTranslations.some((item) => item.id === 'BSB')).toBe(false);
    expect(adminTranslations.find((item) => item.id === 'BSB')?.enabled).toBe(
      false,
    );
  });

  it('does not update translations before the provider catalog is validated', async () => {
    provider.getBooks.mockResolvedValue({ books: [] });
    syncLogs.save.mockImplementation(async (record) => record);

    await expect(service.syncTranslations()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(translations.upsert).not.toHaveBeenCalled();
  });
});
