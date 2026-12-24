type Content = Record<string, any>;

/** The academy's day, whatever time zone the server runs in. */
export const academyToday = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(now);

/**
 * Shows the newest dated devotional that has started in place of the standing one.
 * The dated list never leaves the API, so later devotionals stay private until their day.
 */
export function withDevotionalOfTheDay<T extends Content>(content: T, today = academyToday()): T {
  const { devotionals, ...rest } = content;
  const written = (copy: Content | undefined) => Boolean(copy?.title?.trim());
  const [current] = (Array.isArray(devotionals) ? devotionals : [])
    .filter((item: Content) => /^\d{4}-\d{2}-\d{2}$/.test(item?.day ?? '') && item.day <= today && ['ar', 'en', 'de'].some((locale) => written(item.translations?.[locale])))
    .sort((a: Content, b: Content) => b.day.localeCompare(a.day));
  if (!current || !rest.dailyDevotional) return rest as T;
  const base = rest.dailyDevotional;
  // A language that was not written shows this devotional in another language, never yesterday's text.
  const fallback = ['en', 'ar', 'de'].map((locale) => current.translations[locale]).find(written);
  const translations = Object.fromEntries(['ar', 'en', 'de'].map((locale) => {
    const copy = written(current.translations[locale]) ? current.translations[locale] : fallback;
    const { title, paragraphs = [], verse = '', reference = '' } = copy;
    return [locale, { badge: base.translations?.[locale]?.badge ?? base.badge, title, paragraphs, verse, reference }];
  }));
  return { ...rest, dailyDevotional: { ...base, ...translations.ar, image: current.image || base.image, translations } } as unknown as T;
}
