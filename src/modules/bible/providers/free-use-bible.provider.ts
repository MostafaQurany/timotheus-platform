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
  private async getJson<T>(path: string): Promise<T> {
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

    return (await response.json()) as T;
  }

  getAvailableTranslations(): Promise<AvailableTranslationsResponse> {
    return this.getJson<AvailableTranslationsResponse>('/available_translations.json');
  }

  getBooks(translationId: string): Promise<Record<string, unknown>> {
    return this.getJson<Record<string, unknown>>(`/${encodeURIComponent(translationId)}/books.json`);
  }

  getChapter(
    translationId: string,
    bookId: string,
    chapterNumber: number,
  ): Promise<Record<string, unknown>> {
    return this.getJson<Record<string, unknown>>(
      `/${encodeURIComponent(translationId)}/${encodeURIComponent(bookId)}/${chapterNumber}.simple.json`,
    );
  }
}
