import { Injectable, ServiceUnavailableException } from '@nestjs/common';

const API_BASE_URL = 'https://bible.helloao.org/api';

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

  getAvailableTranslations(): Promise<{ translations: Array<Record<string, any>> }> {
    return this.getJson('/available_translations.json');
  }

  getBooks(translationId: string): Promise<Record<string, unknown>> {
    return this.getJson(`/${encodeURIComponent(translationId)}/books.json`);
  }

  getChapter(
    translationId: string,
    bookId: string,
    chapterNumber: number,
  ): Promise<Record<string, unknown>> {
    return this.getJson(
      `/${encodeURIComponent(translationId)}/${encodeURIComponent(bookId)}/${chapterNumber}.simple.json`,
    );
  }

  getCompleteTranslation(translationId: string): Promise<Record<string, unknown>> {
    return this.getJson(`/${encodeURIComponent(translationId)}/complete.simple.json`);
  }
}
