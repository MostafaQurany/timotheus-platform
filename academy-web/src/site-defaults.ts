// Pictures and interface copy used until an administrator changes them in the dashboard.
// The API keeps the same values in src/database/seeds/academy-default-content.ts (a test compares them).
export const defaultSiteImages = {
  logoImage: '/logo.png',
  partnerImage: '/lighthouse-sponsor.png',
  eventsImage: '/images/events-hall.jpg',
  openHeavensImage: '/images/hero-journey.jpg',
  devotionalImage: '/images/devotional-pray.jpg',
  articlesImage: '/images/articles-tomb.jpg',
  articlesBannerImage: '/images/articles-tomb.jpg',
  contactBannerImage: '/images/contact-desk.jpg',
}

const shared = {
  brandShort: 'TMA',
  brandName: 'Timotheus Missionsakademie',
  motto: 'We Train. We Activate. We Send.',
  valuesMotto: 'soli Deo gloria',
  enrollNote: 'Lehre · Training · Sendung — نُعِدّ. نُدرّب. نُرسِل.',
  footerName: 'Timotheus Missionsakademie · Europe',
  footerTagline: 'LEHRE · TRAINING · SENDUNG',
  footerVerse: '2 Timotheus 2:2',
}

export const defaultSiteText = {
  ar: {
    intro: 'تعليم وتكوين كتابي لإعداد من دُعوا لخدمة الكنيسة ورسالتها.',
    applyButton: 'قدّم طلب الالتحاق', exploreButton: 'استكشف الدورات', watchButton: 'شاهد المقدمة',
    courses: 'الدورات', apply: 'التسجيل', donate: 'تبرّع',
    about: 'التعليم والتدريب والإرسالية',
    aboutBody: 'أكاديمية متخصصة في التعليم والتدريب والتأهيل الكتابي لإعداد قادة وخدام مؤهلين لخدمة الكنيسة والإرسالية في أوروبا والعالم.',
    more: 'اقرأ المزيد', resources: 'موارد الحياة الروحية', enrollButton: 'قدّم طلب الالتحاق', ...shared,
  },
  en: {
    intro: 'Biblical education and formation for those called to serve the Church and its mission.',
    applyButton: 'Apply to the Academy', exploreButton: 'Explore courses', watchButton: 'Watch introduction',
    courses: 'Courses', apply: 'Apply', donate: 'Donate',
    about: 'Education, training and mission',
    aboutBody: 'An academy dedicated to biblical education, training and equipping leaders and servants for the Church and its mission in Europe and the world.',
    more: 'Learn more', resources: 'Resources for spiritual life', enrollButton: 'Apply to join', ...shared,
  },
  de: {
    intro: 'Biblische Bildung und Ausbildung für Menschen, die zum Dienst in Gemeinde und Mission berufen sind.',
    applyButton: 'Jetzt bewerben', exploreButton: 'Kurse entdecken', watchButton: 'Einführung ansehen',
    courses: 'Kurse', apply: 'Bewerben', donate: 'Spenden',
    about: 'Bildung, Training und Mission',
    aboutBody: 'Eine Akademie für biblische Bildung und Ausbildung von Leitern und Mitarbeitenden für Gemeinde und Mission in Europa und weltweit.',
    more: 'Mehr erfahren', resources: 'Geistliche Ressourcen', enrollButton: 'Jetzt bewerben', ...shared,
  },
}

export type SiteImages = typeof defaultSiteImages
export type SiteText = typeof defaultSiteText.en

export function siteImages(saved?: Partial<SiteImages> | null): SiteImages {
  const filled = Object.entries(saved ?? {}).filter(([, value]) => typeof value === 'string' && value.trim())
  return { ...defaultSiteImages, ...Object.fromEntries(filled) }
}
