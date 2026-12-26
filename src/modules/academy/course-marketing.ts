import { ProgramType } from '../programs/entities/program.entity';

// MySQL returns JSON columns parsed; MariaDB returns them as text.
export const parsedJson = (value: unknown): unknown => {
  if (typeof value !== 'string') return value;
  try { return JSON.parse(value); } catch { return null; }
};

/** The Academy WhatsApp number from the published website content; the app's register button falls back to it. */
export function whatsappOf(published: unknown): string | null {
  const content = parsedJson(published) as { contactInfo?: { whatsappNumber?: unknown } } | null;
  const number = content?.contactInfo?.whatsappNumber;
  return typeof number === 'string' && number.trim() ? number.trim() : null;
}

/** The program behind an address such as `language-school`; `built-on-rock` is kept for older app versions. */
export function programSlugType(slug: string): ProgramType | null {
  const type = slug === 'built-on-rock' ? ProgramType.BUILT_ON_THE_ROCK : slug.replace(/-/g, '_');
  return Object.values(ProgramType).includes(type as ProgramType) ? (type as ProgramType) : null;
}
