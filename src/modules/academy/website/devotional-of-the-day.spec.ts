import { academyToday, withDevotionalOfTheDay } from './devotional-of-the-day';

const text = (title: string) => ({ title, paragraphs: [title], verse: 'v', reference: 'r' });
const dailyDevotional = { badge: 'B', title: 'Standing', image: '/base.jpg', translations: { ar: { badge: 'ب', ...text('ثابت') }, en: { badge: 'B', ...text('Standing') }, de: { badge: 'D', ...text('Fest') } } };
const item = (day: string, translations: object, image = '') => ({ id: day, day, image, translations });

describe('devotional of the day', () => {
  it('shows the newest one that has started and hides the later ones', () => {
    const content = { dailyDevotional, devotionals: [item('2027-01-01', { en: text('First'), ar: text('أول') }), item('2027-01-03', { en: text('Third') }), item('2027-01-02', { en: text('Second'), ar: text('تاني') }, '/two.jpg')] };
    const shown = withDevotionalOfTheDay(content, '2027-01-02') as any;
    expect(shown.devotionals).toBeUndefined();
    expect(shown.dailyDevotional).toMatchObject({ title: 'تاني', image: '/two.jpg' });
    expect(shown.dailyDevotional.translations.ar).toMatchObject({ badge: 'ب', title: 'تاني' });
    expect(shown.dailyDevotional.translations.de).toMatchObject({ badge: 'D', title: 'Second' });
    expect(JSON.stringify(shown)).not.toContain('Third');
  });

  it('keeps the standing devotional when none has started or been written', () => {
    for (const devotionals of [undefined, [], [item('2027-05-01', { en: text('Later') })], [item('2026-01-01', { en: text(' ') })], [item('', { en: text('No day') })]]) {
      expect(withDevotionalOfTheDay({ dailyDevotional, devotionals }, '2027-01-02')).toEqual({ dailyDevotional });
    }
  });

  it('changes the day at midnight in Germany', () => {
    expect(academyToday(new Date('2027-01-01T22:59:00Z'))).toBe('2027-01-01');
    expect(academyToday(new Date('2027-01-01T23:01:00Z'))).toBe('2027-01-02');
  });
});
