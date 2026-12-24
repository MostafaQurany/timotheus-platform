import type { Locale } from '../../i18n/messages'

export type Path = (string | number)[]
type Text = readonly [en: string, ar: string, de: string]
export type PartField = {
  // {lang} stands for the language being edited.
  path: string
  label?: Text
  // The website draws a set number of these, each with its own icon or position.
  fixed?: boolean
  // Fields every new item of this list starts with.
  template?: Record<string, unknown>
}
export type Part = { id: string; title: Text; hint: Text; fields: PartField[]; link?: { to: string; label: Text } }

export const textIn = (text: Text, locale: Locale) => text[locale === 'ar' ? 1 : locale === 'de' ? 2 : 0]

const perLanguage = (value: Record<string, unknown>) => ({ ar: { ...value }, en: { ...value }, de: { ...value } })
const site = (key: string): PartField => ({ path: `siteText.{lang}.${key}` })
const copy = (key: string, options: Omit<PartField, 'path'> = {}): PartField => ({ path: `translations.{lang}.${key}`, ...options })
const image = (key: string): PartField => ({ path: `siteImages.${key}` })

export const parts: Part[] = [
  {
    id: 'identity', title: ['Logo, menu and footer', 'اللوجو والقائمة وآخر الصفحة', 'Logo, Menü und Fußzeile'],
    hint: ['Shown on every page', 'بيظهروا في كل صفحات الموقع', 'Auf jeder Seite sichtbar'],
    fields: [image('logoImage'), image('partnerImage'), site('brandShort'), site('brandName'), copy('nav', { fixed: true }), site('courses'), site('donate'), site('apply'), site('footerName'), site('footerTagline'), site('footerVerse'), copy('footer')],
  },
  {
    id: 'hero', title: ['Top of the home page', 'أول الصفحة الرئيسية', 'Anfang der Startseite'],
    hint: ['Headline, main picture and introduction video', 'العنوان الكبير والصورة الرئيسية وفيديو المقدمة', 'Überschrift, Hauptbild und Einführungsvideo'],
    fields: [{ path: 'heroVideo' }, site('intro'), site('applyButton'), site('exploreButton'), site('watchButton')],
  },
  {
    id: 'home', title: ['Introduction and study program', 'التعريف والبرنامج الدراسي', 'Vorstellung und Studienprogramm'],
    hint: ['Introduction, study cards and the four resource pictures', 'نص التعريف وكروت الدراسة وصور الأقسام الأربعة', 'Vorstellung, Studienkarten und die vier Bereichsbilder'],
    fields: [site('about'), site('aboutBody'), site('more'), { path: 'studyProgramHeading' }, { path: 'studyProgramCards', template: { title: { ar: '', en: '', de: '' }, image: '' } }, site('resources'), image('eventsImage'), image('openHeavensImage'), image('devotionalImage'), image('articlesImage')],
  },
  {
    id: 'journey', title: ['The journey steps', 'خطوات الرحلة', 'Die Schritte der Reise'],
    hint: ['The four steps, their pictures and the figures below', 'الخطوات الأربعة وصورها والأرقام اللي تحتها', 'Die vier Schritte, ihre Bilder und die Zahlen darunter'],
    fields: [copy('heroTitlePrefix'), copy('heroTitleAccent'), copy('heroBody'), { path: 'journey' }, copy('previous'), copy('nextStep'), copy('startNow'), copy('stats', { fixed: true })],
  },
  {
    id: 'about', title: ['About, vision and values', 'من نحن والرؤية والقيم', 'Über uns, Vision und Werte'],
    hint: ['About us, goals, the servant profile and values', 'من نحن والأهداف وصفات الخادم والقيم', 'Über uns, Ziele, Dienerprofil und Werte'],
    fields: [copy('aboutTitle'), copy('aboutBody1'), copy('aboutBody2'), copy('aboutTags'), copy('pillarsHeading'), copy('pillars', { fixed: true }), copy('mottoArabic', { fixed: true }), site('motto'), copy('profileHeading'), copy('profileIntro'), copy('profile', { fixed: true }), copy('profileClosing'), copy('valuesHeading'), copy('values', { fixed: true }), site('valuesMotto')],
  },
  {
    id: 'enroll', title: ['How to study and apply', 'طريقة الدراسة والتقديم', 'Studienform und Bewerbung'],
    hint: ['The section above the footer', 'الجزء اللي قبل آخر الصفحة الرئيسية', 'Der Bereich über der Fußzeile'],
    fields: [copy('programHeading'), copy('programBody'), copy('programRows', { fixed: true }), copy('enrollTitle'), copy('enrollBody'), site('enrollButton'), site('enrollNote')],
  },
  {
    id: 'articles', title: ['Articles', 'المقالات', 'Artikel'],
    hint: ['Articles, their topics and pictures', 'المقالات وموضوعاتها وصورها', 'Artikel, Themen und Bilder'],
    fields: [image('articlesBannerImage'), { path: 'articleContent.{lang}.articles', template: { topicId: '', category: '', date: '', title: '', excerpt: '', content: '', image: '' } }, { path: 'articleTopics', template: { title: '', description: '', image: '', translations: perLanguage({ title: '', description: '' }) } }, { path: 'articleContent.{lang}.title' }, { path: 'articleContent.{lang}.body' }, { path: 'articleContent.{lang}.kicker' }, { path: 'articleContent.{lang}.read' }, { path: 'articleContent.{lang}.featured' }, { path: 'articleContent.{lang}.allButton' }, { path: 'articleContent.{lang}.allTitle' }],
  },
  {
    id: 'devotional', title: ['Daily devotional', 'التأمل اليومي', 'Tägliche Andacht'],
    hint: ['The devotional, its verse and picture', 'نص التأمل والآية والصورة', 'Andacht, Vers und Bild'], fields: [{ path: 'dailyDevotional' }],
  },
  {
    id: 'openHeavens', title: ['Open Heavens', 'سماوات مفتوحة', 'Offener Himmel'],
    hint: ['Text, picture and video of the prayer page', 'نص وصورة وفيديو صفحة الصلاة', 'Text, Bild und Video der Gebetsseite'], fields: [{ path: 'openHeavens' }],
  },
  {
    id: 'contact', title: ['Contact us', 'التواصل', 'Kontakt'],
    hint: ['WhatsApp, email and social links', 'الواتساب والإيميل وروابط السوشيال', 'WhatsApp, E-Mail und soziale Medien'], fields: [image('contactBannerImage'), { path: 'contactInfo' }],
  },
  {
    id: 'donations', title: ['Donations', 'التبرعات', 'Spenden'],
    hint: ['Donation text and bank account', 'نص التبرع والحساب البنكي', 'Spendentext und Bankkonto'], fields: [{ path: 'donationSettings.translations' }, { path: 'donationSettings.numbers', fixed: true }],
  },
  {
    id: 'events', title: ['Events', 'الأحداث', 'Veranstaltungen'],
    hint: ['Edited on their own page', 'ليها صفحة لوحدها', 'Eigene Seite'], fields: [], link: { to: '/website/events', label: ['Open Events', 'افتح صفحة الأحداث', 'Veranstaltungen öffnen'] },
  },
]

const labels: Record<string, Text> = {
  logoImage: ['Academy logo', 'لوجو الأكاديمية', 'Logo der Akademie'], partnerImage: ['Partner logo', 'لوجو الشريك', 'Logo des Partners'],
  eventsImage: ['Events picture', 'صورة الأحداث', 'Bild Veranstaltungen'], openHeavensImage: ['Open Heavens picture', 'صورة سماوات مفتوحة', 'Bild Offener Himmel'],
  devotionalImage: ['Daily devotional picture', 'صورة التأمل اليومي', 'Bild Tägliche Andacht'], articlesImage: ['Articles picture', 'صورة المقالات', 'Bild Artikel'],
  articlesBannerImage: ['Picture at the top of the articles page', 'الصورة فوق صفحة المقالات', 'Bild oben auf der Artikelseite'], contactBannerImage: ['Picture at the top of the contact page', 'الصورة فوق صفحة التواصل', 'Bild oben auf der Kontaktseite'],
  brandShort: ['Short name beside the logo', 'الاسم المختصر جنب اللوجو', 'Kurzname neben dem Logo'], brandName: ['Full name beside the logo', 'الاسم الكامل جنب اللوجو', 'Voller Name neben dem Logo'],
  nav: ['Menu links', 'روابط القائمة', 'Menülinks'], courses: ['Courses link', 'رابط الدورات', 'Link Kurse'], donate: ['Donate button', 'زرار التبرع', 'Spenden-Button'], apply: ['Apply button in the menu', 'زرار التسجيل في القائمة', 'Bewerben-Button im Menü'],
  footerName: ['Name in the footer', 'الاسم في آخر الصفحة', 'Name in der Fußzeile'], footerTagline: ['Tagline in the footer', 'الشعار في آخر الصفحة', 'Slogan in der Fußzeile'], footerVerse: ['Verse in the footer', 'الشاهد في آخر الصفحة', 'Bibelstelle in der Fußzeile'], footer: ['Copyright line', 'سطر حقوق النشر', 'Copyright-Zeile'],
  heroVideo: ['Main picture and video', 'الصورة الرئيسية والفيديو', 'Hauptbild und Video'], posterUrl: ['Main picture', 'الصورة الرئيسية', 'Hauptbild'], posterFit: ['How the main picture is shown', 'طريقة عرض الصورة الرئيسية', 'Darstellung des Hauptbilds'], mp4Url: ['Introduction video', 'فيديو المقدمة', 'Einführungsvideo'], mode: ['Video source', 'مصدر الفيديو', 'Videoquelle'], youtubeUrl: ['YouTube link', 'رابط يوتيوب', 'YouTube-Link'],
  headline: ['Main headline', 'العنوان الكبير', 'Hauptüberschrift'], subtitle: ['Line under the headline', 'السطر تحت العنوان', 'Zeile unter der Überschrift'], intro: ['Introduction', 'النص التعريفي', 'Einleitung'],
  applyButton: ['Apply button', 'زرار طلب الالتحاق', 'Bewerben-Button'], exploreButton: ['Courses button', 'زرار الدورات', 'Kurse-Button'], watchButton: ['Video button', 'زرار الفيديو', 'Video-Button'],
  about: ['Introduction heading', 'عنوان التعريف', 'Überschrift der Vorstellung'], aboutBody: ['Introduction text', 'نص التعريف', 'Vorstellungstext'], more: ['"Learn more" link', 'رابط اقرأ المزيد', 'Link „Mehr erfahren“'], resources: ['Resources heading', 'عنوان الموارد', 'Überschrift Ressourcen'],
  studyProgramHeading: ['Study program heading', 'عنوان البرنامج الدراسي', 'Überschrift Studienprogramm'], studyProgramCards: ['Study cards', 'كروت الدراسة', 'Studienkarten'],
  heroTitlePrefix: ['Heading', 'العنوان', 'Überschrift'], heroTitleAccent: ['Heading, golden part', 'العنوان، الجزء الدهبي', 'Überschrift, goldener Teil'], heroBody: ['Text under the heading', 'النص تحت العنوان', 'Text unter der Überschrift'],
  tag: ['Step name', 'اسم الخطوة', 'Name des Schritts'], alt: ['Picture description', 'وصف الصورة', 'Bildbeschreibung'], verse: ['Verse', 'الآية', 'Vers'], previous: ['Previous button', 'زرار السابق', 'Zurück-Button'], nextStep: ['Next button', 'زرار الخطوة التالية', 'Weiter-Button'], startNow: ['Start button', 'زرار ابدأ رحلتك', 'Start-Button'], stats: ['Figures', 'الأرقام', 'Zahlen'],
  aboutTitle: ['About us heading', 'عنوان من نحن', 'Überschrift Über uns'], aboutBody1: ['About us, first paragraph', 'من نحن، الفقرة الأولى', 'Über uns, erster Absatz'], aboutBody2: ['About us, second paragraph', 'من نحن، الفقرة التانية', 'Über uns, zweiter Absatz'], aboutTags: ['Highlights', 'المميزات', 'Merkmale'],
  pillarsHeading: ['Goals heading', 'عنوان الأهداف', 'Überschrift Ziele'], pillars: ['Goals', 'الأهداف', 'Ziele'], mottoArabic: ['Motto words', 'كلمات الشعار', 'Mottowörter'], motto: ['Motto sentence', 'جملة الشعار', 'Mottosatz'],
  profileHeading: ['Servant profile heading', 'عنوان صفات الخادم', 'Überschrift Dienerprofil'], profileIntro: ['Servant profile introduction', 'مقدمة صفات الخادم', 'Einleitung Dienerprofil'], profile: ['Servant profile', 'صفات الخادم', 'Dienerprofil'], profileClosing: ['Servant profile closing', 'خاتمة صفات الخادم', 'Abschluss Dienerprofil'],
  valuesHeading: ['Values heading', 'عنوان القيم', 'Überschrift Werte'], values: ['Values', 'القيم', 'Werte'], valuesMotto: ['Line under the values', 'السطر تحت القيم', 'Zeile unter den Werten'],
  programHeading: ['Heading', 'العنوان', 'Überschrift'], programBody: ['Text', 'النص', 'Text'], programRows: ['Study methods', 'طرق الدراسة', 'Studienformen'], enrollTitle: ['Application heading', 'عنوان التقديم', 'Überschrift Bewerbung'], enrollBody: ['Application text', 'نص التقديم', 'Bewerbungstext'], enrollButton: ['Application button', 'زرار التقديم', 'Bewerbungs-Button'], enrollNote: ['Line under the button', 'السطر تحت الزرار', 'Zeile unter dem Button'],
  t: ['Title', 'العنوان', 'Titel'], d: ['Description', 'الوصف', 'Beschreibung'], label: ['Title', 'العنوان', 'Titel'], body: ['Text', 'النص', 'Text'], title: ['Title', 'العنوان', 'Titel'], description: ['Description', 'الوصف', 'Beschreibung'], image: ['Picture', 'الصورة', 'Bild'], videoUrl: ['Video (optional)', 'فيديو (اختياري)', 'Video (optional)'],
  articles: ['Articles', 'المقالات', 'Artikel'], articleTopics: ['Article topics', 'موضوعات المقالات', 'Artikelthemen'], topicId: ['Topic', 'الموضوع', 'Thema'], category: ['Category', 'التصنيف', 'Kategorie'], date: ['Date', 'التاريخ', 'Datum'], excerpt: ['Summary', 'الملخص', 'Zusammenfassung'], content: ['Full article', 'نص المقال كامل', 'Vollständiger Artikel'],
  kicker: ['Small line above the heading', 'السطر الصغير فوق العنوان', 'Kleine Zeile über der Überschrift'], read: ['Read button', 'زرار قراءة المقال', 'Lesen-Button'], featured: ['Featured label', 'كلمة مقال مميز', 'Hervorgehoben-Hinweis'], allButton: ['All articles button', 'زرار كل المقالات', 'Alle-Artikel-Button'], allTitle: ['All articles heading', 'عنوان كل المقالات', 'Überschrift alle Artikel'],
  dailyDevotional: ['Devotional', 'التأمل', 'Andacht'], badge: ['Small label', 'العنوان الصغير', 'Kleine Beschriftung'], paragraphs: ['Paragraphs', 'الفقرات', 'Absätze'], reference: ['Reference', 'الشاهد', 'Bibelstelle'], openHeavens: ['Prayer page', 'صفحة الصلاة', 'Gebetsseite'],
  contactInfo: ['Contact details', 'بيانات التواصل', 'Kontaktdaten'], heading: ['Heading', 'العنوان', 'Überschrift'], whatsappLabel: ['WhatsApp text', 'نص الواتساب', 'WhatsApp-Text'], whatsappNumber: ['WhatsApp number', 'رقم الواتساب', 'WhatsApp-Nummer'], emailLabel: ['Email text', 'نص الإيميل', 'E-Mail-Text'], emailAddress: ['Email address', 'الإيميل', 'E-Mail-Adresse'], socialHeading: ['Social media heading', 'عنوان السوشيال', 'Überschrift soziale Medien'],
  facebookUrl: ['Facebook link', 'رابط فيسبوك', 'Facebook-Link'], instagramUrl: ['Instagram link', 'رابط إنستجرام', 'Instagram-Link'], tiktokUrl: ['TikTok link', 'رابط تيك توك', 'TikTok-Link'],
  numbers: ['Bank account', 'الحساب البنكي', 'Bankkonto'], number: ['Account number (IBAN)', 'رقم الحساب (IBAN)', 'Kontonummer (IBAN)'], note: ['Note', 'ملاحظة', 'Hinweis'], translations: ['Text', 'النصوص', 'Texte'],
}
export const fieldLabel = (key: string, locale: Locale) => labels[key] ? textIn(labels[key], locale) : key

export function getIn(source: unknown, path: Path): unknown {
  return path.reduce<unknown>((value, key) => (value as Record<string | number, unknown> | null | undefined)?.[key], source)
}

function assign<T>(source: T, path: Path, value: unknown): T {
  if (!path.length) return value as T
  const [key, ...rest] = path
  const base = source as Record<string | number, unknown> | unknown[] | null | undefined
  const next = assign(getIn(base, [key]), rest, value)
  if (Array.isArray(base)) return base.map((item, index) => index === key ? next : item) as T
  return { ...base, [key]: next } as T
}

// The mobile app reads the untranslated fields, which hold the Arabic text, so both stay the same.
export function setIn<T>(source: T, path: Path, value: unknown): T {
  const updated = assign(source, path, value)
  const at = path.indexOf('translations')
  if (at < 1 || path[at + 1] !== 'ar' || path.length < at + 3) return updated
  const plain = [...path.slice(0, at), path[at + 2]]
  return getIn(updated, plain) === undefined ? updated : assign(updated, plain, getIn(updated, path.slice(0, at + 3)))
}

// A step is stored in "programItems" when it exists there, because the website prefers that copy.
export function journeyStep(draft: unknown, index: number, language: string): { key: string; path: Path }[] {
  const text: Path = ['translations', language, 'steps', index]
  const override: Path = ['programItems', index]
  if (!getIn(draft, override)) return [{ key: 'image', path: ['stepImages', index] }, ...['tag', 'title', 'body', 'verse', 'alt'].map(key => ({ key, path: [...text, key] }))]
  return [{ key: 'image', path: [...override, 'image'] }, ...['tag', 'title', 'description', 'verse'].map(key => ({ key, path: [...override, 'translations', language, key] })), { key: 'alt', path: [...text, 'alt'] }]
}
