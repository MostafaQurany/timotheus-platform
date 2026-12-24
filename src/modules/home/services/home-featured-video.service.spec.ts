import { EventCoverageMediaType } from '../../events/entities/event-coverage-media.entity';
import { HomeFeaturedVideoService } from './home-featured-video.service';

describe('HomeFeaturedVideoService', () => {
  const text = { en: 'Hello', ar: 'أهلا' };
  let row: any;
  let storage: any;
  let service: HomeFeaturedVideoService;

  beforeEach(() => {
    row = { id: 'academy-promo', title: text, subtitle: text, sourceText: text, videoUrl: null, thumbnailUrl: null, academyLinkUrl: null, isEnabled: true };
    const videos: any = {
      findOneByOrFail: jest.fn(async () => row),
      save: jest.fn(async (value) => { row = value; }),
    };
    storage = {
      removeByUrl: jest.fn(),
      validateUploadedMediaUrl: jest.fn(async (url: string) => ({
        mediaUrl: url,
        mediaType: url.endsWith('.mp4') ? EventCoverageMediaType.VIDEO : EventCoverageMediaType.IMAGE,
      })),
    };
    service = new HomeFeaturedVideoService(videos, storage);
  });
  const dto = (changes = {}) => ({ title: text, subtitle: text, sourceText: text, isEnabled: true, ...changes });

  it('keeps the original link until a video is uploaded', async () => {
    expect(await service.forHome('ar')).toMatchObject({ title: 'أهلا', videoUrl: 'https://www.facebook.com/timotheusmission' });
  });

  it('gives the app the saved video, falling back to English text', async () => {
    await service.save(dto({ videoUrl: 'https://x/a.mp4', thumbnailUrl: 'https://x/a.png', academyLinkUrl: 'https://example.org' }));
    expect(await service.forHome('de')).toEqual({
      title: 'Hello', subtitle: 'Hello', sourceText: 'Hello',
      videoUrl: 'https://x/a.mp4', thumbnailUrl: 'https://x/a.png', academyLinkUrl: 'https://example.org',
    });
  });

  it('removes a replaced video file, not one that stays', async () => {
    await service.save(dto({ videoUrl: 'https://x/a.mp4', thumbnailUrl: 'https://x/a.png' }));
    storage.removeByUrl.mockClear();
    await service.save(dto({ videoUrl: 'https://x/b.mp4', thumbnailUrl: 'https://x/a.png' }));
    expect(storage.removeByUrl.mock.calls).toEqual([['https://x/a.mp4']]);
  });

  it('hides the card when it is switched off', async () => {
    await service.save(dto({ isEnabled: false }));
    expect(await service.forHome('en')).toBeNull();
  });

  it('refuses to show a card without a video, or a picture as the video', async () => {
    await expect(service.save(dto())).rejects.toThrow('Upload a video');
    await expect(service.save(dto({ videoUrl: 'https://x/a.png' }))).rejects.toThrow('Expected an uploaded video file');
  });
});
