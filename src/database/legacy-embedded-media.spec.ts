import { extractEmbeddedMedia } from './legacy-embedded-media';

const png = `data:image/png;base64,${Buffer.from('image bytes').toString('base64')}`;
const mp4 = `data:video/mp4;base64,${Buffer.from('video bytes').toString('base64')}`;
const urlFor = (media: { id: string }) => `https://api.example.invalid/${media.id}`;

describe('extractEmbeddedMedia', () => {
  it('replaces nested data URLs, stores duplicates once and leaves other values alone', () => {
    const source = { hero: { mp4Url: mp4, title: 'data: text' }, steps: [png, png, '/images/a.jpg'], count: 2, none: null };
    const result = extractEmbeddedMedia(source, urlFor);
    const [video, image] = result.media;
    expect(result.media).toHaveLength(2);
    expect(video).toMatchObject({ mimetype: 'video/mp4', buffer: Buffer.from('video bytes') });
    expect(image.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(result.content).toEqual({
      hero: { mp4Url: urlFor(video), title: 'data: text' },
      steps: [urlFor(image), urlFor(image), '/images/a.jpg'], count: 2, none: null,
    });
    expect(source.hero.mp4Url).toBe(mp4);
    expect(extractEmbeddedMedia(source, urlFor).media.map(item => item.id)).toEqual([video.id, image.id]);
  });

  it('rejects embedded media it cannot decode', () => {
    expect(() => extractEmbeddedMedia({ a: 'data:image/svg+xml,<svg/>' }, urlFor)).toThrow('unsupported format');
  });
});
