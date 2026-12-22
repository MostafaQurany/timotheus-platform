import { createHash } from 'node:crypto';

export interface EmbeddedMedia {
  /** Stable for identical bytes, so repeated imports reuse the same file. */
  id: string;
  mimetype: string;
  buffer: Buffer;
}

/**
 * The old Academy site stored uploads as base64 data URLs inside content.json. That can
 * exceed the database packet limit and would be sent to every visitor, so replace each
 * one with the URL of a stored file. The input is not modified.
 */
export function extractEmbeddedMedia(content: unknown, urlFor: (media: EmbeddedMedia) => string) {
  const media = new Map<string, EmbeddedMedia>();
  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(visit);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, visit(entry)]));
    }
    if (typeof value !== 'string' || !/^data:(?:image|video)\//i.test(value)) return value;
    const comma = value.indexOf(',');
    const header = /^data:((?:image|video)\/[\w.+-]+);base64$/i.exec(value.slice(0, comma));
    if (!header) throw new Error('content.json contains embedded media in an unsupported format');
    const buffer = Buffer.from(value.slice(comma + 1), 'base64');
    const digest = createHash('sha256').update(buffer).digest('hex');
    const id = [digest.slice(0, 8), digest.slice(8, 12), digest.slice(12, 16), digest.slice(16, 20), digest.slice(20, 32)].join('-');
    const item = media.get(id) ?? { id, mimetype: header[1].toLowerCase(), buffer };
    media.set(id, item);
    return urlFor(item);
  };
  return { content: visit(content), media: [...media.values()] };
}
