import { academyDefaultContent } from '../../../database/seeds/academy-default-content';
import { withSiteDefaults } from './academy-website.controller';

// require, not import: an import would pull the website into the API build and move dist/main.js.
const { defaultSiteImages, defaultSiteText } = require('../../../../academy-web/src/site-defaults');

describe('editable site pictures and copy', () => {
  it('keeps the API defaults identical to the website defaults', () => {
    expect(academyDefaultContent.siteImages).toEqual(defaultSiteImages);
    expect(academyDefaultContent.siteText).toEqual(defaultSiteText);
  });

  it('fills in the new sections without replacing saved values', () => {
    const filled = withSiteDefaults({ siteImages: { logoImage: '/new.png' }, siteText: { ar: { motto: '' } }, stepImages: ['/a.jpg'] })!;
    expect(filled.siteImages).toEqual({ ...defaultSiteImages, logoImage: '/new.png' });
    expect(filled.siteText.ar.motto).toBe('');
    expect(filled.siteText.en).toEqual(defaultSiteText.en);
    expect(filled.stepImages).toEqual(['/a.jpg']);
    const older = withSiteDefaults({ donationSettings: { title: 'عنوان', intro: 'نص', numbers: [] } })!;
    expect(older.donationSettings.translations.ar).toEqual({ title: 'عنوان', intro: 'نص' });
    expect(older.donationSettings.translations.en.title).toBe('Support the mission');
    expect(withSiteDefaults(null)).toBeNull();
  });
});
