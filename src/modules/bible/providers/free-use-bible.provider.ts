import { Injectable, ServiceUnavailableException } from '@nestjs/common';

const API_BASE_URL = 'https://bible.helloao.org/api';

export interface ProviderTranslation {
  id: string;
  name: string;
  shortName?: string;
  language: string;
  textDirection?: string;
  licenseUrl?: string;
  licenseNotice?: string;
  licenseNotes?: string | null;
  license?: {
    attribution?: 'required' | 'not-required';
    commercialUse?: 'allowed' | 'not-allowed';
    derivatives?: 'allowed' | 'not-allowed';
    copyleft?: boolean;
    publicDomain?: boolean;
  };
  sha256?: string;
  numberOfBooks?: number;
  totalNumberOfChapters?: number;
  totalNumberOfVerses?: number;
  completeTranslationApiLink?: string;
  simpleCompleteTranslationApiLink?: string;
}

export interface AvailableTranslationsResponse {
  translations: ProviderTranslation[];
}

@Injectable()
export class FreeUseBibleProvider {
  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private async getJson(path: string): Promise<unknown> {
    let response: Response;
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(30000),
      });
    } catch {
      throw new ServiceUnavailableException('The Bible content provider is temporarily unavailable.');
    }

    if (!response.ok) {
      throw new ServiceUnavailableException(
        `The Bible content provider returned HTTP ${response.status}.`,
      );
    }

    try {
      return await response.json();
    } catch {
      throw new ServiceUnavailableException(
        'The Bible content provider returned invalid JSON.',
      );
    }
  }

  async getAvailableTranslations(): Promise<AvailableTranslationsResponse> {
    const payload = await this.getJson('/available_translations.json');
    if (!this.isRecord(payload) || !Array.isArray(payload['translations'])) {
      throw new ServiceUnavailableException(
        'The Bible provider catalog has an invalid structure.',
      );
    }

    const translations: ProviderTranslation[] = [];
    for (const raw of payload['translations']) {
      if (!this.isRecord(raw) ||
          typeof raw['id'] !== 'string' ||
          typeof raw['name'] !== 'string' ||
          typeof raw['language'] !== 'string') {
        throw new ServiceUnavailableException(
          'The Bible provider catalog contains an invalid translation.',
        );
      }
      const license = this.isRecord(raw['license']) ? raw['license'] : undefined;
      translations.push({
        id: raw['id'],
        name: raw['name'],
        language: raw['language'],
        shortName: typeof raw['shortName'] === 'string' ? raw['shortName'] : undefined,
        textDirection: typeof raw['textDirection'] === 'string' ? raw['textDirection'] : undefined,
        licenseUrl: typeof raw['licenseUrl'] === 'string' ? raw['licenseUrl'] : undefined,
        licenseNotice: typeof raw['licenseNotice'] === 'string' ? raw['licenseNotice'] : undefined,
        licenseNotes: typeof raw['licenseNotes'] === 'string' ? raw['licenseNotes'] : null,
        license: license ? {
          attribution: license['attribution'] === 'required' || license['attribution'] === 'not-required'
            ? license['attribution']
            : undefined,
          commercialUse: license['commercialUse'] === 'allowed' || license['commercialUse'] === 'not-allowed'
            ? license['commercialUse']
            : undefined,
          derivatives: license['derivatives'] === 'allowed' || license['derivatives'] === 'not-allowed'
            ? license['derivatives']
            : undefined,
          copyleft: typeof license['copyleft'] === 'boolean' ? license['copyleft'] : undefined,
          publicDomain: typeof license['publicDomain'] === 'boolean' ? license['publicDomain'] : undefined,
        } : undefined,
        sha256: typeof raw['sha256'] === 'string' ? raw['sha256'] : undefined,
        numberOfBooks: typeof raw['numberOfBooks'] === 'number' ? raw['numberOfBooks'] : undefined,
        totalNumberOfChapters: typeof raw['totalNumberOfChapters'] === 'number'
          ? raw['totalNumberOfChapters']
          : undefined,
        totalNumberOfVerses: typeof raw['totalNumberOfVerses'] === 'number'
          ? raw['totalNumberOfVerses']
          : undefined,
        completeTranslationApiLink: typeof raw['completeTranslationApiLink'] === 'string'
          ? raw['completeTranslationApiLink']
          : undefined,
        simpleCompleteTranslationApiLink: typeof raw['simpleCompleteTranslationApiLink'] === 'string'
          ? raw['simpleCompleteTranslationApiLink']
          : undefined,
      });
    }
    return { translations };
  }

  async getBooks(translationId: string): Promise<Record<string, unknown>> {
    const payload = await this.getJson(`/${encodeURIComponent(translationId)}/books.json`);
    if (!this.isRecord(payload) || !Array.isArray(payload['books'])) {
      throw new ServiceUnavailableException(
        'The Bible provider returned an invalid book catalog.',
      );
    }
    for (const book of payload['books']) {
      if (
        !this.isRecord(book) ||
        typeof book['id'] !== 'string' ||
        typeof book['numberOfChapters'] !== 'number' ||
        !Number.isInteger(book['numberOfChapters']) ||
        book['numberOfChapters'] < 1 ||
        typeof book['order'] !== 'number' ||
        !Number.isInteger(book['order']) ||
        book['order'] < 1
      ) {
        throw new ServiceUnavailableException(
          'The Bible provider book catalog contains an invalid entry.',
        );
      }
    }
    return payload;
  }

  async getChapter(
    translationId: string,
    bookId: string,
    chapterNumber: number,
  ): Promise<Record<string, unknown>> {
    const payload = await this.getJson(
      `/${encodeURIComponent(translationId)}/${encodeURIComponent(bookId)}/${chapterNumber}.simple.json`,
    );
    if (!this.isRecord(payload) || !this.isRecord(payload['chapter'])) {
      throw new ServiceUnavailableException(
        'The Bible provider returned an invalid chapter.',
      );
    }
    const chapter = payload['chapter'];
    const content = chapter['content'];
    if (chapter['number'] !== chapterNumber || !Array.isArray(content)) {
      throw new ServiceUnavailableException(
        'The Bible provider returned a chapter without content.',
      );
    }
    const verses: Record<string, unknown>[] = [];
    const verseNumbers = new Set<number>();
    for (const item of content) {
      if (!this.isRecord(item)) {
        throw new ServiceUnavailableException(
          'The Bible provider returned invalid chapter content.',
        );
      }
      if (item['type'] !== 'verse') continue;
      const verseNumber = item['number'];
      if (typeof verseNumber !== 'number' ||
          !Number.isInteger(verseNumber) ||
          verseNumber < 1 ||
          typeof item['text'] !== 'string' ||
          item['text'].trim().length === 0 ||
          verseNumbers.has(verseNumber)) {
        throw new ServiceUnavailableException(
          'The Bible provider returned an invalid verse.',
        );
      }
      verseNumbers.add(verseNumber);
      verses.push(item);
    }
    if (verses.length === 0) {
      throw new ServiceUnavailableException(
        'The Bible provider returned an empty chapter.',
      );
    }
    return {
      ...payload,
      chapter: { ...chapter, content: verses },
    };
  }
}
