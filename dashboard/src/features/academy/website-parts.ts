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
  // Written above the field.
  heading?: Text
  hint?: Text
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
    fields: [image('logoImage'), image('partnerImage'), site('brandShort'), site('brandName'), copy('nav', { fixed: true }), site('donate'), site('apply'), site('footerName'), site('footerTagline'), site('footerVerse'), copy('footer')],
  },
  {
    id: 'hero', title: ['Header video and picture', 'فيديو وصورة أول الصفحة', 'Titelvideo und Titelbild'],
    hint: ['Main picture and introduction video', 'الصورة الرئيسية وفيديو المقدمة', 'Hauptbild und Einführungsvideo'],
    fields: [{ path: 'heroVideo' }, site('watchButton')],
  },
  {
    id: 'home', title: ['Introduction and resource pictures', 'التعريف وصور الأقسام', 'Vorstellung und Bereichsbilder'],
    hint: ['The introduction and the four pictures of the home page', 'نص التعريف وصور الأقسام الأربعة في الرئيسية', 'Vorstellung und die vier Bereichsbilder der Startseite'],
    fields: [site('about'), site('aboutBody'), site('more'), site('resources'), image('eventsImage'), image('openHeavensImage'), image('devotionalImage'), image('articlesImage')],
  },
  {
    id: 'journey', title: ['The journey steps', 'خطوات الرحلة', 'Die Schritte der Reise'],
    hint: ['The four steps, their pictures and the figures below', 'الخطوات الأربعة وصورها والأرقام اللي تحتها', 'Die vier Schritte, ihre Bilder und die Zahlen darunter'],
    fields: [copy('heroTitlePrefix'), copy('heroTitleAccent'), copy('heroBody'), { path: 'journey' }, copy('previous'), copy('nextStep'), copy('startNow'), copy('stats', { fixed: true })],
  },
  {
    id: 'about', title: ['About us', 'من نحن', 'Über uns'],
    hint: ['About us, goals, the servant profile and values', 'من نحن والأهداف وصفات الخادم والقيم', 'Über uns, Ziele, Dienerprofil und Werte'],
    fields: [copy('aboutTitle'), copy('aboutBody1'), copy('aboutBody2'), copy('aboutTags'), copy('pillarsHeading'), copy('pillars', { fixed: true }), copy('mottoArabic', { fixed: true }), site('motto'), copy('profileHeading'), copy('profileIntro'), copy('profile', { fixed: true }), copy('profileClosing'), copy('valuesHeading'), copy('values', { fixed: true }), site('valuesMotto')],
  },
  {
    id: 'program', title: ['Study program', 'البرنامج الدراسي', 'Studienprogramm'],
    hint: ['Study cards, study methods and the application section', 'كروت الدراسة وتفاصيلها وطرق الدراسة وجزء التقديم', 'Studienkarten, Studienformen und der Bewerbungsbereich'],
    fields: [{ path: 'studyProgramHeading' }, { path: 'studyProgramCards', template: { title: { ar: '', en: '', de: '' }, description: { ar: '', en: '', de: '' }, image: '' } }, site('courses'), { ...copy('programHeading'), heading: ['How to study', 'طريقة الدراسة', 'Studienform'] }, copy('programBody'), copy('programRows'), { ...copy('enrollTitle'), heading: ['Application section', 'جزء التقديم', 'Bewerbungsbereich'] }, copy('enrollBody'), site('enrollButton'), site('enrollNote')],
  },
  {
    id: 'articles', title: ['Articles', 'المقالات', 'Artikel'],
    hint: ['Articles, their topics and pictures', 'المقالات وموضوعاتها وصورها', 'Artikel, Themen und Bilder'],
    fields: [image('articlesBannerImage'), { path: 'articleContent.{lang}.articles', template: { topicId: '', category: '', date: '', title: '', excerpt: '', content: '', image: '' } }, { path: 'articleTopics', template: { title: '', description: '', image: '', translations: perLanguage({ title: '', description: '' }) } }, { ...site('articlesTitle'), heading: ['Texts of the articles page', 'نصوص صفحة المقالات', 'Texte der Artikelseite'] }, site('articlesIntro'), site('topicsHeading'), site('topicsIntro'), site('topicArticles'), site('topicEmpty'), site('topicShowAll'), site('topicShowLess'), { path: 'articleContent.{lang}.title', heading: ['Articles on the home page', 'المقالات في الصفحة الرئيسية', 'Artikel auf der Startseite'] }, { path: 'articleContent.{lang}.body' }, { path: 'articleContent.{lang}.read' }, { path: 'articleContent.{lang}.featured' }, { path: 'articleContent.{lang}.allButton' }, { path: 'articleContent.{lang}.allTitle' }],
  },
  {
    id: 'devotional', title: ['Daily devotional', 'التأمل اليومي', 'Tägliche Andacht'],
    hint: ['The devotional, its verse and picture', 'نص التأمل والآية والصورة', 'Andacht, Vers und Bild'], fields: [
      { path: 'devotionals', hint: ['Each one appears on its day and stays until the next one. Later days are not visible to visitors.', 'كل تأمل بيظهر في يومه ويفضل لحد ما ييجي اللي بعده. الأيام اللي لسه ماجتش مش بتظهر للزوار.', 'Jede Andacht erscheint an ihrem Tag und bleibt bis zur nächsten. Spätere Tage sind für Besucher nicht sichtbar.'], template: { day: '', image: '', translations: perLanguage({ title: '', paragraphs: [], verse: '', reference: '' }) } },
      { path: 'dailyDevotional', heading: ['Standing devotional', 'التأمل الأساسي', 'Dauerhafte Andacht'], hint: ['Shown while no dated devotional has started.', 'بيظهر لو مفيش تأمل بتاريخ بدأ.', 'Wird gezeigt, solange keine datierte Andacht begonnen hat.'] },
    ],
  },
  {
    id: 'openHeavens', title: ['Open Heavens', 'سماوات مفتوحة', 'Offener Himmel'],
    hint: ['Text, picture and video of the prayer page', 'نص وصورة وفيديو صفحة الصلاة', 'Text, Bild und Video der Gebetsseite'], fields: [{ path: 'openHeavens' }, { ...site('prayerHeading'), heading: ['Prayer request form', 'فورم طلب الصلاة', 'Formular für Gebetsanliegen'] }, ...['prayerName', 'prayerRequest', 'prayerEmail', 'prayerPhone', 'prayerButton', 'prayerSent'].map(site)],
  },
  {
    id: 'contact', title: ['Contact us', 'راسلنا', 'Kontakt'],
    hint: ['WhatsApp, email and social links', 'الواتساب والإيميل وروابط السوشيال', 'WhatsApp, E-Mail und soziale Medien'], fields: [image('contactBannerImage'), site('contactTitle'), { path: 'contactInfo' }],
  },
  {
    id: 'donations', title: ['Donations', 'التبرع', 'Spenden'],
    hint: ['Donation text, bank accounts, form and partner', 'نص التبرع والحسابات البنكية والفورم والشريك', 'Spendentext, Bankkonten, Formular und Partner'], fields: [{ path: 'donationSettings.translations' }, { path: 'donationSettings.numbers', template: { label: '', number: '', note: '' } }, ...['donationTransferTo', 'donationReason', 'donationCopy', 'donationThanks'].map(site), { ...site('donationFormTitle'), heading: ['Donation form', 'فورم بيانات التبرع', 'Spendenformular'] }, ...['donationFormIntro', 'donationName', 'donationPhone', 'donationEmail', 'donationProof', 'donationButton', 'donationSent'].map(site), { ...image('partnerImage'), heading: ['Partner', 'الشريك', 'Partner'] }, site('partnerKicker'), site('partnerTitle')],
  },
  {
    id: 'events', title: ['Events', 'الأحداث والفعاليات', 'Veranstaltungen'],
    hint: ['The events and the texts of their page', 'الأحداث ونصوص صفحتها', 'Veranstaltungen und die Texte ihrer Seite'],
    fields: [site('eventsKicker'), site('eventsHeading'), site('eventsButton'), site('eventsEmpty')], link: { to: '/website/events', label: ['Add and edit events', 'إضافة وتعديل الأحداث', 'Veranstaltungen verwalten'] },
  },
]

/** The sections a visitor can lose sight of with one switch, and the content that decides it. */
export const visibilityKeys: Record<string, string[]> = { articles: ['articleContent', 'articleTopics'], devotional: ['dailyDevotional'], openHeavens: ['openHeavens'], events: ['events'], contact: ['contactInfo'], donations: ['donationSettings'] }

export const partPath = (id: string) => `/website/content/${id}`

const labels: Record<string, Text> = {
  logoImage: ['Academy logo', 'لوجو الأكاديمية', 'Logo der Akademie'], partnerImage: ['Partner logo', 'لوجو الشريك', 'Logo des Partners'],
  eventsImage: ['Events picture', 'صورة الأحداث', 'Bild Veranstaltungen'], openHeavensImage: ['Open Heavens picture', 'صورة سماوات مفتوحة', 'Bild Offener Himmel'],
  devotionalImage: ['Daily devotional picture', 'صورة التأمل اليومي', 'Bild Tägliche Andacht'], articlesImage: ['Articles picture', 'صورة المقالات', 'Bild Artikel'],
  articlesBannerImage: ['Picture at the top of the articles page', 'الصورة فوق صفحة المقالات', 'Bild oben auf der Artikelseite'], contactBannerImage: ['Picture at the top of the contact page', 'الصورة فوق صفحة التواصل', 'Bild oben auf der Kontaktseite'],
  brandShort: ['Short name beside the logo', 'الاسم المختصر جنب اللوجو', 'Kurzname neben dem Logo'], brandName: ['Full name beside the logo', 'الاسم الكامل جنب اللوجو', 'Voller Name neben dem Logo'],
  nav: ['Menu links', 'روابط القائمة', 'Menülinks'], courses: ['Courses link', 'رابط الدورات', 'Link Kurse'], donate: ['Donate button', 'زرار التبرع', 'Spenden-Button'], apply: ['Apply button in the menu', 'زرار التسجيل في القائمة', 'Bewerben-Button im Menü'],
  footerName: ['Name in the footer', 'الاسم في آخر الصفحة', 'Name in der Fußzeile'], footerTagline: ['Tagline in the footer', 'الشعار في آخر الصفحة', 'Slogan in der Fußzeile'], footerVerse: ['Verse in the footer', 'الشاهد في آخر الصفحة', 'Bibelstelle in der Fußzeile'], footer: ['Copyright line', 'سطر حقوق النشر', 'Copyright-Zeile'],
  heroVideo: ['Main picture and video', 'الصورة الرئيسية والفيديو', 'Hauptbild und Video'], posterUrl: ['Main picture', 'الصورة الرئيسية', 'Hauptbild'], posterFit: ['How the main picture is shown', 'طريقة عرض الصورة الرئيسية', 'Darstellung des Hauptbilds'], mp4Url: ['Introduction video', 'فيديو المقدمة', 'Einführungsvideo'], mode: ['Video source', 'مصدر الفيديو', 'Videoquelle'], youtubeUrl: ['YouTube link', 'رابط يوتيوب', 'YouTube-Link'],
  headline: ['Page title (search engines only)', 'عنوان الصفحة (لمحركات البحث بس)', 'Seitentitel (nur für Suchmaschinen)'], subtitle: ['Line under the headline', 'السطر تحت العنوان', 'Zeile unter der Überschrift'], intro: ['Introduction', 'النص التعريفي', 'Einleitung'],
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
  devotionals: ['Devotionals by date', 'التأملات بالتاريخ', 'Andachten nach Datum'],
  day: ['Day', 'اليوم', 'Tag'],
  eventsKicker: ['Small line above the heading', 'السطر الصغير فوق العنوان', 'Kleine Zeile über der Überschrift'],
  eventsHeading: ['Page heading', 'عنوان الصفحة', 'Seitenüberschrift'],
  eventsButton: ['Register button', 'زرار التسجيل', 'Anmelde-Button'],
  eventsEmpty: ['Text when there are no events', 'النص لو مفيش أحداث', 'Text ohne Veranstaltungen'],
  articlesTitle: ['Page heading', 'عنوان الصفحة', 'Seitenüberschrift'],
  articlesIntro: ['Page introduction', 'مقدمة الصفحة', 'Seiteneinleitung'],
  topicsHeading: ['Topics heading', 'عنوان الموضوعات', 'Überschrift Themen'],
  topicsIntro: ['Topics introduction', 'مقدمة الموضوعات', 'Einleitung Themen'],
  topicArticles: ['Line above the articles of a topic', 'السطر فوق مقالات الموضوع', 'Zeile über den Artikeln eines Themas'],
  topicEmpty: ['Text when a topic has no articles', 'النص لو الموضوع مفيهوش مقالات', 'Text ohne Artikel'],
  topicShowAll: ['Show all button', 'زرار عرض الكل', 'Alle-anzeigen-Button'],
  topicShowLess: ['Show less button', 'زرار عرض أقل', 'Weniger-anzeigen-Button'],
  contactTitle: ['Page heading', 'عنوان الصفحة', 'Seitenüberschrift'],
  prayerHeading: ['Form heading', 'عنوان الفورم', 'Formularüberschrift'],
  prayerName: ['Name field', 'خانة الاسم', 'Feld Name'],
  prayerRequest: ['Request field', 'خانة الطلب', 'Feld Anliegen'],
  prayerEmail: ['Email field', 'خانة الإيميل', 'Feld E-Mail'],
  prayerPhone: ['WhatsApp field', 'خانة الواتساب', 'Feld WhatsApp'],
  prayerButton: ['Send button', 'زرار الإرسال', 'Senden-Button'],
  prayerSent: ['Message after sending', 'الرسالة بعد الإرسال', 'Nachricht nach dem Senden'],
  donationTransferTo: ['Line above the account', 'السطر فوق الحساب', 'Zeile über dem Konto'],
  donationReason: ['Transfer reason label', 'كلمة سبب التحويل', 'Beschriftung Verwendungszweck'],
  donationCopy: ['Copy button', 'زرار النسخ', 'Kopieren-Button'],
  donationThanks: ['Thank you line', 'جملة الشكر', 'Dankeszeile'],
  donationFormTitle: ['Form heading', 'عنوان الفورم', 'Formularüberschrift'],
  donationFormIntro: ['Form introduction', 'مقدمة الفورم', 'Formulareinleitung'],
  donationName: ['Name field', 'خانة الاسم', 'Feld Name'],
  donationPhone: ['Phone field', 'خانة التليفون', 'Feld Telefon'],
  donationEmail: ['Email field', 'خانة الإيميل', 'Feld E-Mail'],
  donationProof: ['Receipt field', 'خانة صورة التحويل', 'Feld Beleg'],
  donationButton: ['Send button', 'زرار الإرسال', 'Senden-Button'],
  donationSent: ['Message after sending', 'الرسالة بعد الإرسال', 'Nachricht nach dem Senden'],
  partnerKicker: ['Small line above the partner', 'السطر الصغير فوق الشريك', 'Kleine Zeile über dem Partner'],
  partnerTitle: ['Partner heading', 'عنوان الشريك', 'Überschrift Partner'],
  numbers: ['Bank accounts', 'الحسابات البنكية', 'Bankkonten'], number: ['Account number (IBAN)', 'رقم الحساب (IBAN)', 'Kontonummer (IBAN)'], note: ['Note', 'ملاحظة', 'Hinweis'], translations: ['Text', 'النصوص', 'Texte'],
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

export const isImageKey = (key: string) => /image$|^posterUrl$/i.test(key)

/** Every picture of the website, grouped by the part it belongs to. */
export function pictures(draft: unknown, language: string, locale: Locale) {
  const seen = new Set<string>()
  return parts.map(part => {
    const items: { path: Path; name: string }[] = []
    const add = (path: Path, name: string) => {
      if (seen.has(path.join('.'))) return
      seen.add(path.join('.'))
      items.push({ path, name })
    }
    const walk = (value: unknown, path: Path, name: string) => {
      if (Array.isArray(value)) return value.forEach((item, index) => {
        const title = getIn(item, ['translations', language, 'title']) || getIn(item, ['title', language]) || getIn(item, ['title'])
        walk(item, [...path, index], typeof title === 'string' && title ? title : `${name} ${index + 1}`)
      })
      if (value === null || typeof value !== 'object') return
      for (const [key, entry] of Object.entries(value)) {
        if (typeof entry === 'string' && isImageKey(key)) add([...path, key], typeof path.at(-1) === 'number' ? name : key === 'image' ? name : fieldLabel(key, locale))
        else if (key !== 'translations') walk(entry, [...path, key], name)
      }
    }
    for (const field of part.fields) {
      if (field.path === 'journey') {
        for (const index of [0, 1, 2, 3]) {
          const [image, , title] = journeyStep(draft, index, language)
          add(image.path, `${index + 1}. ${String(getIn(draft, title.path) ?? '')}`)
        }
        continue
      }
      const path = field.path.replace('{lang}', language).split('.')
      const key = path[path.length - 1]
      if (isImageKey(key)) add(path, fieldLabel(key, locale))
      else walk(getIn(draft, path), path, fieldLabel(key, locale))
    }
    return { part, items }
  }).filter(group => group.items.length)
}
