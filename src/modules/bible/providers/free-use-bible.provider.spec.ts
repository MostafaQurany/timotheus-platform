import { ServiceUnavailableException } from '@nestjs/common';
import { FreeUseBibleProvider } from './free-use-bible.provider';

describe('FreeUseBibleProvider', () => {
  let provider: FreeUseBibleProvider;
  let fetchMock: jest.SpyInstance;

  beforeEach(() => {
    provider = new FreeUseBibleProvider();
    fetchMock = jest.spyOn(global, 'fetch');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('parses the verified-license fields from the provider translation catalog', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          translations: [
            {
              id: 'BSB',
              name: 'Berean Standard Bible',
              language: 'eng',
              licenseUrl: 'https://berean.bible/terms.htm',
              license: {
                attribution: 'not-required',
                commercialUse: 'allowed',
                derivatives: 'allowed',
                copyleft: false,
                publicDomain: true,
              },
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const result = await provider.getAvailableTranslations();

    expect(result.translations[0].license).toEqual({
      attribution: 'not-required',
      commercialUse: 'allowed',
      derivatives: 'allowed',
      copyleft: false,
      publicDomain: true,
    });
  });

  it('normalizes the provider nested chapter object and removes non-verse content', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          chapter: {
            number: 1,
            content: [
              { type: 'heading', text: 'Beginning' },
              { type: 'verse', number: 1, text: 'First verse' },
            ],
          },
        }),
        { status: 200 },
      ),
    );

    const result = await provider.getChapter('BSB', 'GEN', 1);

    expect(result['chapter']).toEqual({
      number: 1,
      content: [{ type: 'verse', number: 1, text: 'First verse' }],
    });
  });

  it('rejects empty or malformed chapters rather than returning readable-looking content', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          chapter: { number: 1, content: [{ type: 'heading', text: 'Empty' }] },
        }),
        { status: 200 },
      ),
    );

    await expect(provider.getChapter('BSB', 'GEN', 1)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
