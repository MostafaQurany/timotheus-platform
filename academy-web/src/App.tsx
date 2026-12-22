'use client'

import ArrowIcon from '@/components/ArrowIcon'

import { useEffect, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from 'react'
import VideoHero from '@/components/VideoHero'
import AcademyCatalog from '@/components/AcademyCatalog'
import TopicArticles, { type ArticleSummary } from '@/components/TopicArticles'
import DailyDevotionalView from '@/components/DailyDevotionalView'
import ContactUsView from '@/components/ContactUsView'
import PlaceholderSection from '@/components/PlaceholderSection'
import RegisterModal from '@/components/RegisterModal'
import SearchModal from '@/components/SearchModal'
import BottomWave from '@/components/BottomWave'
import OpenHeavensView from '@/components/OpenHeavensView'
import EventsView from '@/components/EventsView'
import { getArticleTopicCopy, getLocalizedCopy } from '@/types/cms'
import type {
  ArticleTopic,
  ContactInfo,
  DailyDevotional,
  HeroVideoConfig,
  Language,
  OpenHeavensConfig,
  ProgramItem,
  StudyProgramCard,
  TimotheusEvent,
  UserProfile,
} from '@/types/cms'

type CmsContent = {
  visibility?: Record<string, Partial<Record<'website' | 'mobile', boolean>>>;
  translations: typeof translations
  articleContent: Record<Language, ArticleContentLocale>
  stepImages: string[]
  donationSettings: DonationSettings
  heroVideo: HeroVideoConfig
  articleTopics: ArticleTopic[]
  dailyDevotional: DailyDevotional
  contactInfo: ContactInfo
  openHeavens: OpenHeavensConfig
  events: TimotheusEvent[]
  programItems: ProgramItem[]
  studyProgramHeading: Record<Language, string>
  studyProgramCards: StudyProgramCard[]
}
type ArticleContentLocale = {
  kicker: string
  title: string
  body: string
  read: string
  featured: string
  allButton: string
  allTitle: string
  articles: ArticleSummary[]
}
type DonationNumber = { label: string; number: string; note: string }
type DonationSettings = {
  title: string
  intro: string
  numbers: DonationNumber[]
  translations?: Partial<Record<Language, { title: string; intro: string }>>
}
/* ------------------------------------------------------------------ */
/* Iconography — thin gold line icons                                  */
/* ------------------------------------------------------------------ */
type IconProps = { className?: string }
const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

const IconTarget = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
  </svg>
)
const IconEye = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)
const IconSend = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M21 3 3 10.5l6.5 2.5L12 20l3-8Z" />
    <path d="m9.5 13 5.5-6.5" />
  </svg>
)
const IconBook = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M12 5.5C10 4 6.5 3.8 4 4.5v14c2.5-.7 6-.5 8 1 2-1.5 5.5-1.7 8-1v-14c-2.5-.7-6-.5-8 1Z" />
    <path d="M12 5.5v15" />
  </svg>
)
const IconFlame = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M12 3s5 3.5 5 8.5a5 5 0 0 1-10 0c0-1.6.7-2.8 1.5-3.5C9 9.5 10 11 10 11s-.5-4 2-8Z" />
  </svg>
)
const IconCross = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M12 3v18M7 8h10" />
  </svg>
)
const IconCrown = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M3 8l3.5 3L12 5l5.5 6L21 8l-1.5 10h-15L3 8Z" />
  </svg>
)
const IconSeal = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <circle cx="12" cy="9.5" r="5.5" />
    <path d="m9 14-1.5 6L12 18l4.5 2L15 14" />
  </svg>
)
const IconGroup = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <circle cx="8" cy="8.5" r="2.6" />
    <circle cx="16" cy="8.5" r="2.6" />
    <path d="M3.5 19c0-2.7 2-4.4 4.5-4.4s4.5 1.7 4.5 4.4M12.5 19c.4-2 2-3.2 3.5-3.2 2.5 0 4.5 1.7 4.5 4.4" />
  </svg>
)
const IconGlobe = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.5 2.4 2.5 14.6 0 17M12 3.5C9.5 5.9 9.5 18.1 12 20.5" />
  </svg>
)
const IconHeart = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M12 20S4 15 4 9.5A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 8 2.5C20 15 12 20 12 20Z" />
  </svg>
)
const IconMonitor = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <rect x="3" y="4.5" width="18" height="12" rx="1.5" />
    <path d="M8.5 20h7M12 16.5V20" />
  </svg>
)
const IconPhone = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M6.5 3.5h3l1.5 4-2 1.5a15 15 0 0 0 6 6l1.5-2 4 1.5v3c0 1-1 1.5-2 1.5C10.5 19 5 13.5 5 6.5c0-1 .5-2 1.5-3Z" />
  </svg>
)
const IconUpload = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke}>
    <path d="M12 16V4m0 0L8 8m4-4 4 4M5 14v5h14v-5" />
  </svg>
)

/* TMA monogram — a serif T laced with a cross */
const Monogram = ({ className }: IconProps) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden>
    <path d="M9 10h30" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M24 10v30" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
    <path
      d="M31 14v22M27 20h8"
      stroke="var(--color-gold)"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
)

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */
const pillars = [
  {
    key: 'goal',
    label: 'هدفنا',
    icon: IconTarget,
    body: 'إخراج خادمٍ تيموثاوس؛ خادمٍ أمين، وقائدٍ ناضج، قادرٍ على تفسير كلمة الله باستقامة، وقيادة الآخرين بمحبة، وصناعة تلاميذ يواصلون رسالة الإنجيل من جيلٍ إلى جيل لنفع الخدمة وامتداد الملكوت.',
  },
  {
    key: 'vision',
    label: 'رؤيتنا',
    icon: IconEye,
    body: 'أن نرى جيلاً من القادة والخدام على مثال تيموثاوس، راسخين في كلمة الله، ناضجين في الشخصية، مؤهلين في القيادة، ومرسَلين لإحداث تأثيرٍ مستدام في الكنيسة والمجتمع.',
  },
  {
    key: 'mission',
    label: 'رسالتنا',
    icon: IconSend,
    body: 'إعداد وتشكيل وإرسال قادةٍ وخدامٍ أمناء، من خلال تعليمٍ كتابي محافظ وتدريبٍ عملي وتنميةٍ روحية وشخصية، لبناء جيلٍ قادرٍ على صناعة تلاميذ يقودون آخرين للمسيح ويخدمون الكنيسة بكفاءةٍ وأمانة.',
  },
] as const

const marks = [
  { letter: 'T', title: 'Training', ar: 'التدريب', icon: IconBook },
  { letter: 'A', title: 'Activation', ar: 'التفعيل', icon: IconGroup },
  { letter: 'S', title: 'Sending', ar: 'الإرسال', icon: IconGlobe },
] as const

const profile = [
  { n: '١', title: 'إيمانياً', body: 'ثابتٌ في المسيح، راسخٌ في الإيمان، متمسكٌ بالحق.', icon: IconCross },
  { n: '٢', title: 'روحياً', body: 'يحيا حياة الصلاة، والقداسة، والامتلاء بالروح القدس.', icon: IconFlame },
  { n: '٣', title: 'كتابياً', body: 'يفهم كلمة الله، ويفسّرها باستقامة، ويعلّمها بأمانة.', icon: IconBook },
  { n: '٤', title: 'نفسياً', body: 'ناضجٌ ومتزن، قادرٌ على التعامل مع الضغوط والخدمة طويلة الأمد.', icon: IconHeart },
  { n: '٥', title: 'شخصياً', body: 'قدوةٌ في السلوك، والمحبة، والطهارة، والتواضع.', icon: IconSeal },
  { n: '٦', title: 'قيادياً', body: 'يقود بروح الخادم، ويبني فرقاً، ويصنع قادةً آخرين.', icon: IconGroup },
  { n: '٧', title: 'إرسالياً', body: 'يحمل قلباً للأمم، ويكرز بالإنجيل، ويصنع تلاميذ، ويؤسّس خدماتٍ جديدة.', icon: IconGlobe },
] as const

const values = [
  { title: 'راسخٌ كتابياً', en: 'Biblically Grounded', icon: IconBook },
  { title: 'ناضجٌ روحياً', en: 'Spiritually Mature', icon: IconFlame },
  { title: 'شبيهٌ بالمسيح', en: 'Christlike Character', icon: IconCross },
  { title: 'يقود بخدمة', en: 'Leadership', icon: IconGroup },
  { title: 'يخدم بإتقان', en: 'Excellence', icon: IconSeal },
  { title: 'يصنع تلاميذ', en: 'Multiplication', icon: IconCrown },
  { title: 'مرسَلٌ للعالم', en: 'Mission', icon: IconGlobe },
] as const

const steps = [
  {
    tag: 'الخطوة الأولى',
    title: 'كل رحلةٍ تبدأ بنداء',
    body: 'ربما يضع الله في قلبك شوقاً لتخدمه أكثر. هنا تبدأ القصة — لا بامتحانٍ ولا بمنهج، بل بقلبٍ مستعدٍ أن يقول: "ها أنذا، أرسِلني".',
    verse: 'كما دعا بولس تيموثاوس ليسير معه.',
    icon: IconHeart,
    image:
      'https://images.unsplash.com/photo-1511376979163-f804dff7ad7b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
    alt: 'مُرشدٌ يتحدث مع شابٍّ في جلسةٍ ودّية',
  },
  {
    tag: 'الخطوة الثانية',
    title: 'نتجذّر في الكلمة',
    body: 'نغوص معاً في الكتاب المقدس — نفهمه، ونحياه. تعليمٌ كتابيٌّ حيّ يبني قلبك وعقلك، ليصير أساسك صلباً يصمد أمام كل ريح.',
    verse: 'راسخين في الحق، متمسكين بالكلمة.',
    icon: IconBook,
    image:
      'https://images.unsplash.com/photo-1481141973768-673903376812?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
    alt: 'يدان مفتوحتان على صفحات الكتاب المقدس',
  },
  {
    tag: 'الخطوة الثالثة',
    title: 'ننمو في علاقاتٍ حيّة',
    body: 'التلمذة لا تُصنع في القاعات وحدها، بل في الحياة المشتركة. مؤتمراتٌ ولقاءاتٌ وصداقاتٌ تُفعِّل مواهبك وتُنضج شخصيتك وسط عائلةٍ من الخدام.',
    verse: 'نتدرّب، ونُفعَّل، ونخدم معاً.',
    icon: IconGroup,
    image:
      'https://images.unsplash.com/photo-1625283518288-00362afc8663?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
    alt: 'أصدقاء يضحكون معاً في الهواء الطلق',
  },
  {
    tag: 'الخطوة الرابعة',
    title: 'نُرسَل إلى العالم',
    body: 'بعد سنتين من الإعداد، تنطلق خادماً أميناً وقائداً ناضجاً — لتصنع تلاميذ آخرين، وتترك أثراً حقيقياً في الكنيسة والمجتمع، جيلاً بعد جيل.',
    verse: 'اذهبوا وتلمذوا جميع الأمم.',
    icon: IconGlobe,
    image:
      'https://images.unsplash.com/photo-1500964757637-c85e8a162699?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
    alt: 'مسافرٌ يتأمل الأفق عند شروق الشمس فوق الجبال',
  },
] as const

const nav = [
  { href: '#about', label: 'من نحن' },
  { href: '#program', label: 'البرنامج الدراسي' },
  { href: '#articles', label: 'المقالات' },
  { href: '#daily-devotional', label: 'تأمل يومي' },
  { href: '#new-heavens', label: 'سماوات مفتوحة' },
  { href: '#events', label: 'الأحداث والفعاليات' },
  { href: '#contact', label: 'راسلنا' },
]

const articleContent = {
  ar: {
    kicker: 'Academy journal',
    title: 'مقالات وموارد للخدمة والنمو',
    body: 'مساحة تجمع أفكارًا عملية وكتابية تساعد الخادم على النمو في القيادة، التلمذة، والحياة الروحية.',
    read: 'اقرأ المقال',
    featured: 'مقال مميز',
    allButton: 'شاهد جميع المقالات',
    allTitle: 'كل مقالات الأكاديمية',
    articles: [
      {
        topicId: 'who-is-jesus',
        category: 'من هو يسوع؟',
        date: '10 أغسطس 2026',
        title: 'ألوهية المسيح',
        excerpt: 'دراسة كتابية في لاهوت المسيح وشهادة الكتاب المقدس عن هويته الإلهية.',
        image: '/images/topic-crown.jpg',
      },
      {
        topicId: 'who-is-jesus',
        category: 'من هو يسوع؟',
        date: '10 أغسطس 2026',
        title: 'تجسد المسيح',
        excerpt: 'لماذا صار الكلمة جسداً وحلّ بيننا، وما معنى التجسد لحياتنا اليومية؟',
        image: '/images/topic-manger.jpg',
      },
      {
        topicId: 'who-is-jesus',
        category: 'من هو يسوع؟',
        date: '10 أغسطس 2026',
        title: 'لماذا جاء يسوع؟',
        excerpt: 'رسالة المسيح الفدائية وإعلانه لمحبة الآب وخلاص العالم.',
        image: '/images/devotional-pray.jpg',
      },
      {
        topicId: 'who-is-jesus',
        category: 'من هو يسوع؟',
        date: '10 أغسطس 2026',
        title: 'موت المسيح وقيامته',
        excerpt: 'قوة الصليب والقيامة كأساس للإيمان المسيحي والرجاء الحي.',
        image: '/images/articles-tomb.jpg',
      },
      {
        topicId: 'new-creation',
        category: 'الخليقة الجديدة',
        date: '10 أغسطس 2026',
        title: 'الخادم الأمين في زمن متغير',
        excerpt: 'كيف نبني ثباتًا كتابيًا ومرونة عملية وسط تحديات الخدمة اليومية؟',
        image:
          'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1000&q=80',
      },
      {
        topicId: 'holy-spirit',
        category: 'الروح القدس',
        date: '10 أغسطس 2026',
        title: 'لماذا نحتاج إلى تدريب مستمر؟',
        excerpt: 'التدريب ليس حدثًا منفصلًا، بل إيقاع يشكّل القائد والخادم على المدى الطويل.',
        image: '/images/topic-dove.jpg',
      },
      {
        topicId: 'salvation',
        category: 'الخلاص',
        date: '10 أغسطس 2026',
        title: 'كيف نقرأ الكلمة للخدمة لا للمعلومة فقط؟',
        excerpt: 'قراءة الكتاب المقدس تبدأ بالفهم، لكنها تكتمل بالطاعة والتعليم وصناعة التلاميذ.',
        image: '/images/about-bible.jpg',
      },
    ],
  },
  en: {
    kicker: 'Academy journal',
    title: 'Articles and resources for ministry growth',
    body: 'A curated space for practical and biblical reflections that help servants grow in leadership, discipleship, and spiritual life.',
    read: 'Read article',
    featured: 'Featured article',
    allButton: 'View all articles',
    allTitle: 'All academy articles',
    articles: [
      {
        category: 'Discipleship',
        date: 'August 10, 2026',
        title: 'The faithful servant in a changing time',
        excerpt: 'How do we build biblical stability and practical flexibility amid daily ministry challenges?',
        image:
          'https://images.unsplash.com/photo-1519389950473-47ba0277781c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
      },
      {
        category: 'Leadership',
        date: 'August 10, 2026',
        title: 'Why continuous training matters',
        excerpt: 'Training is not a one-time event; it is a rhythm that shapes leaders and servants over time.',
        image:
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
      },
      {
        category: 'Scripture',
        date: 'August 10, 2026',
        title: 'Reading the word for ministry, not information only',
        excerpt: 'Bible reading begins with understanding, but matures through obedience, teaching, and disciple making.',
        image:
          'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
      },
    ],
  },
  de: {
    kicker: 'Akademie Journal',
    title: 'Artikel und Ressourcen für Wachstum im Dienst',
    body: 'Ein kuratierter Raum mit praktischen und biblischen Impulsen für Leitung, Jüngerschaft und geistliches Leben.',
    read: 'Artikel lesen',
    featured: 'Ausgewählter Artikel',
    allButton: 'Alle Artikel ansehen',
    allTitle: 'Alle Akademie-Artikel',
    articles: [
      {
        category: 'Jüngerschaft',
        date: '10. August 2026',
        title: 'Der treue Diener in einer sich wandelnden Zeit',
        excerpt: 'Wie bauen wir biblische Stabilität und praktische Flexibilität im Dienstalltag auf?',
        image:
          'https://images.unsplash.com/photo-1519389950473-47ba0277781c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
      },
      {
        category: 'Leitung',
        date: '10. August 2026',
        title: 'Warum kontinuierliches Training wichtig ist',
        excerpt: 'Training ist kein einzelnes Ereignis, sondern ein Rhythmus, der Leiter und Diener langfristig formt.',
        image:
          'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
      },
      {
        category: 'Bibel',
        date: '10. August 2026',
        title: 'Das Wort für den Dienst lesen, nicht nur für Information',
        excerpt: 'Bibellesen beginnt mit Verstehen und wächst durch Gehorsam, Lehre und Jüngerschaft.',
        image:
          'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1200&q=80',
      },
    ],
  },
} as const

const translations = {
  ar: {
    academyName: 'أكاديمية تيموثاوس',
    joinCohort: 'انضمّ إلى الدفعة',
    menu: 'القائمة',
    nav,
    heroTitlePrefix: 'رحلتك لتصير خادماً',
    heroTitleAccent: 'على مثال تيموثاوس',
    heroTitle: (
      <>
        رحلتك لتصير خادماً <span className="text-gold-300">على مثال تيموثاوس</span>
      </>
    ),
    heroBody: 'أربع خطواتٍ بسيطة تأخذك من النداء الأول إلى الإرسال. تنقّل بينها واكتشف الرحلة.',
    previous: 'السابق',
    nextStep: 'الخطوة التالية ←',
    startNow: 'ابدأ رحلتك الآن ←',
    stats: [
      ['سنتان', 'برنامج مكثّف'],
      ['٧', 'أبعاد للتشكيل'],
      ['أوروبا', 'خدمة عربية'],
    ],
    aboutTitle: 'من نحن',
    aboutBody1:
      'أكاديمية تيموثاوس (TMA) هي منصة تعليمية وتدريبية وإرسالية، تهدف إلى إعداد وتأهيل وتمكين خدام وقادة الكنائس في أوروبا على أساس الكتاب المقدس، لتأثير فاعل في الكنيسة والمجتمع.',
    aboutBody2:
      'نؤمن أن التلمذة الحقيقية تُصنع في العلاقات، كما تلمذ بولس تيموثاوس، لا في القاعات وحدها. لذلك نجمع بين العمق الكتابي والتدريب العملي والمرافقة الشخصية على مدار البرنامج.',
    aboutTags: ['تعليم كتابي محافظ', 'تدريب عملي وتطبيقي', 'تنمية روحية وشخصية', 'بناء قادة أمناء'],
    pillarsHeading: 'ما الذي يقودنا',
    mottoArabic: ['التدريب', 'التفعيل', 'الإرسال'],
    profileHeading: 'خادمٌ مثل تيموثاوس هو شخص…',
    profileIntro: 'سبعة أبعاد متكاملة نعمل على تشكيلها في كل دارس، حتى يخرج خادماً أميناً وقائداً ناضجاً.',
    profileClosing: 'تشكيلٌ كاملٌ للإنسان — قلباً وعقلاً وشخصيةً وخدمة.',
    valuesHeading: 'القيم الأساسية · تخريج خادم',
    programHeading: 'وسيلة تحقيق الرؤية',
    programBody:
      'تتحقق هذه الرؤية من خلال كورسات ومحاضرات بنظامَي الأونلاين عبر منصة Microsoft Teams والحضور الفعلي، من خلال مؤتمرات مكثفة على مدار سنتين لبناء العلاقات الحية والتدريب العملي.',
    programRows: [
      { t: 'تعلّم أونلاين', d: 'محاضرات حيّة عبر Microsoft Teams طوال العام.' },
      { t: 'مؤتمرات حضورية', d: 'لقاءات مكثفة لبناء علاقات حيّة وتدريب عملي.' },
      { t: 'إرسال وخدمة', d: 'تطبيق ميداني داخل الكنائس المحلية في أوروبا.' },
    ],
    enrollTitle: 'انضمّ إلى دفعة الإعداد القادمة',
    enrollBody: 'سجّل اهتمامك وسيتواصل معك فريق الأكاديمية بتفاصيل القبول والدراسة.',
    fullName: 'الاسم الكامل',
    email: 'البريد الإلكتروني',
    churchCity: 'الكنيسة / المدينة',
    submit: 'أرسل طلب الانضمام',
    submitted: 'تمّ استلام طلبك — شكراً لك',
    footer: '© أكاديمية تيموثاوس الإرسالية — لخدمة الكنائس العربية في أوروبا.',
    pillars: [
      {
        label: 'هدفنا',
        body:
          'إخراج خادم تيموثاوس: خادم أمين، وقائد ناضج، قادر على تفسير كلمة الله باستقامة، وقيادة الآخرين بمحبة، وصناعة تلاميذ يواصلون رسالة الإنجيل من جيل إلى جيل.',
      },
      {
        label: 'رؤيتنا',
        body:
          'أن نرى جيلاً من القادة والخدام على مثال تيموثاوس، راسخين في كلمة الله، ناضجين في الشخصية، مؤهلين في القيادة، ومرسلين لإحداث تأثير مستدام في الكنيسة والمجتمع.',
      },
      {
        label: 'رسالتنا',
        body:
          'إعداد وتشكيل وإرسال قادة وخدام أمناء، من خلال تعليم كتابي محافظ وتدريب عملي وتنمية روحية وشخصية.',
      },
    ],
    steps: [
      {
        tag: 'الخطوة الأولى',
        title: 'كل رحلة تبدأ بنداء',
        body:
          'ربما يضع الله في قلبك شوقاً لتخدمه أكثر. هنا تبدأ القصة، لا بامتحان ولا بمنهج، بل بقلب مستعد أن يقول: ها أنا، أرسلني.',
        verse: 'كما دعا بولس تيموثاوس ليسير معه.',
        alt: 'مرشد يتحدث مع شاب في جلسة ودية',
      },
      {
        tag: 'الخطوة الثانية',
        title: 'نتجذّر في الكلمة',
        body:
          'نغوص معاً في الكتاب المقدس: نفهمه، ونحياه. تعليم كتابي حي يبني قلبك وعقلك، ليصير أساسك صلباً.',
        verse: 'راسخين في الحق، متمسكين بالكلمة.',
        alt: 'يدان مفتوحتان على صفحات الكتاب المقدس',
      },
      {
        tag: 'الخطوة الثالثة',
        title: 'ننمو في علاقات حية',
        body:
          'التلمذة لا تُصنع في القاعات وحدها، بل في الحياة المشتركة. مؤتمرات ولقاءات وصداقات تفعل مواهبك وتنضج شخصيتك.',
        verse: 'نتدرب، ونتفعل، ونخدم معاً.',
        alt: 'أصدقاء يضحكون معاً في الهواء الطلق',
      },
      {
        tag: 'الخطوة الرابعة',
        title: 'نُرسل إلى العالم',
        body:
          'بعد سنتين من الإعداد، تنطلق خادماً أميناً وقائداً ناضجاً لتصنع تلاميذ آخرين وتترك أثراً حقيقياً في الكنيسة والمجتمع.',
        verse: 'اذهبوا وتلمذوا جميع الأمم.',
        alt: 'مسافر يتأمل الأفق عند شروق الشمس',
      },
    ],
    profile: [
      { n: '١', title: 'إيمانياً', body: 'ثابت في المسيح، راسخ في الإيمان، متمسك بالحق.' },
      { n: '٢', title: 'روحياً', body: 'يحيا حياة الصلاة والقداسة والامتلاء بالروح القدس.' },
      { n: '٣', title: 'كتابياً', body: 'يفهم كلمة الله ويفسرها باستقامة ويعلمها بأمانة.' },
      { n: '٤', title: 'نفسياً', body: 'ناضج ومتزن، قادر على التعامل مع الضغوط والخدمة طويلة الأمد.' },
      { n: '٥', title: 'شخصياً', body: 'قدوة في السلوك والمحبة والطهارة والتواضع.' },
      { n: '٦', title: 'قيادياً', body: 'يقود بروح الخادم، ويبني فرقاً، ويصنع قادة آخرين.' },
      { n: '٧', title: 'إرسالياً', body: 'يحمل قلباً للأمم، ويكرز بالإنجيل، ويصنع تلاميذ.' },
    ],
    values: [
      { title: 'راسخ كتابياً', en: 'Biblically Grounded' },
      { title: 'ناضج روحياً', en: 'Spiritually Mature' },
      { title: 'شبيه بالمسيح', en: 'Christlike Character' },
      { title: 'يقود بخدمة', en: 'Leadership' },
      { title: 'يخدم بإتقان', en: 'Excellence' },
      { title: 'يصنع تلاميذ', en: 'Multiplication' },
      { title: 'مرسل للعالم', en: 'Mission' },
    ],
  },
  en: {
    academyName: 'Timotheus Mission Academy',
    joinCohort: 'Join the cohort',
    menu: 'Menu',
    nav: [
      { href: '#about', label: 'About' },
      { href: '#program', label: 'Study Program' },
      { href: '#articles', label: 'Articles' },
      { href: '#daily-devotional', label: 'Daily Devotional' },
      { href: '#new-heavens', label: 'Open Heavens' },
      { href: '#events', label: 'Events' },
      { href: '#contact', label: 'Contact Us' },
    ],
    heroTitle: (
      <>
        Your journey to become a servant <span className="text-gold-300">in the spirit of Timothy</span>
      </>
    ),
    heroTitlePrefix: 'Your journey to become a servant',
    heroTitleAccent: 'in the spirit of Timothy',
    heroBody: 'Four clear steps take you from the first call to being sent. Move through them and discover the journey.',
    previous: 'Previous',
    nextStep: 'Next step ←',
    startNow: 'Start your journey now ←',
    stats: [
      ['Two years', 'Intensive program'],
      ['7', 'formation dimensions'],
      ['Europe', 'Arabic ministry'],
    ],
    aboutTitle: 'Who we are',
    aboutBody1:
      'Timotheus Mission Academy (TMA) is an educational, training, and mission platform that prepares, equips, and empowers servants and leaders of churches in Europe on the foundation of scripture for effective impact in church and society.',
    aboutBody2:
      'We believe real discipleship is formed in relationships, as Paul discipled Timothy, not in classrooms alone. We combine biblical depth, practical training, and personal mentoring throughout the program.',
    aboutTags: ['Conservative biblical teaching', 'Practical training', 'Spiritual and personal formation', 'Faithful leadership'],
    pillarsHeading: 'What guides us',
    mottoArabic: ['Training', 'Activation', 'Sending'],
    profileHeading: 'A servant like Timothy is a person...',
    profileIntro: 'Seven integrated dimensions shape each student into a faithful servant and mature leader.',
    profileClosing: 'Whole-person formation: heart, mind, character, and ministry.',
    valuesHeading: 'Core values · Graduating a servant',
    programHeading: 'How the vision is fulfilled',
    programBody:
      'This vision is fulfilled through courses and lectures online via Microsoft Teams and in-person gatherings, including intensive conferences over two years that build living relationships and practical training.',
    programRows: [
      { t: 'Online learning', d: 'Live lectures through Microsoft Teams throughout the year.' },
      { t: 'In-person conferences', d: 'Focused gatherings for relationships and practical training.' },
      { t: 'Mission and service', d: 'Field application inside local churches in Europe.' },
    ],
    enrollTitle: 'Join the next formation cohort',
    enrollBody: 'Register your interest and the academy team will contact you with admission and study details.',
    fullName: 'Full name',
    email: 'Email address',
    churchCity: 'Church / city',
    submit: 'Send application',
    submitted: 'Your request was received — thank you',
    footer: '© Timotheus Mission Academy — serving Arabic churches in Europe.',
    pillars: [
      {
        label: 'Our Goal',
        body:
          'To form Timothy-like servants: faithful servants and mature leaders who handle God’s word with integrity, lead others with love, and make disciples who carry the gospel from generation to generation.',
      },
      {
        label: 'Our Vision',
        body:
          'To see a generation of leaders and servants shaped like Timothy: grounded in God’s word, mature in character, equipped in leadership, and sent to create lasting impact in church and society.',
      },
      {
        label: 'Our Mission',
        body:
          'To prepare, shape, and send faithful leaders and servants through conservative biblical teaching, practical training, and spiritual and personal formation.',
      },
    ],
    steps: [
      {
        tag: 'Step one',
        title: 'Every journey begins with a call',
        body:
          'God may be placing in your heart a desire to serve him more deeply. The story starts here, not with a test or syllabus, but with a heart ready to say: here I am, send me.',
        verse: 'As Paul called Timothy to walk with him.',
        alt: 'A mentor speaking with a young person in a friendly setting',
      },
      {
        tag: 'Step two',
        title: 'We become rooted in the word',
        body:
          'Together we go deep into scripture: understanding it, living it, and teaching it faithfully so your foundation becomes strong in every season.',
        verse: 'Grounded in truth and holding fast to the word.',
        alt: 'Hands resting on open Bible pages',
      },
      {
        tag: 'Step three',
        title: 'We grow in living relationships',
        body:
          'Discipleship is not formed in classrooms alone, but in shared life. Conferences, gatherings, and friendships activate gifts and mature character.',
        verse: 'We train, activate, and serve together.',
        alt: 'Friends laughing together outdoors',
      },
      {
        tag: 'Step four',
        title: 'We are sent into the world',
        body:
          'After two years of preparation, servants are sent as faithful and mature leaders to make disciples and leave real impact in church and society.',
        verse: 'Go and make disciples of all nations.',
        alt: 'A traveler looking toward the horizon at sunrise',
      },
    ],
    profile: [
      { n: '1', title: 'Faith', body: 'Rooted in Christ, established in faith, and committed to truth.' },
      { n: '2', title: 'Spiritual life', body: 'Lives a life of prayer, holiness, and fullness of the Holy Spirit.' },
      { n: '3', title: 'Scripture', body: 'Understands God’s word, interprets it rightly, and teaches it faithfully.' },
      { n: '4', title: 'Emotional maturity', body: 'Mature and balanced, able to handle pressure and long-term ministry.' },
      { n: '5', title: 'Character', body: 'An example in conduct, love, purity, and humility.' },
      { n: '6', title: 'Leadership', body: 'Leads with the spirit of a servant, builds teams, and raises other leaders.' },
      { n: '7', title: 'Mission', body: 'Carries a heart for the nations, preaches the gospel, and makes disciples.' },
    ],
    values: [
      { title: 'Biblically grounded', en: 'Biblically Grounded' },
      { title: 'Spiritually mature', en: 'Spiritually Mature' },
      { title: 'Christlike character', en: 'Christlike Character' },
      { title: 'Servant leadership', en: 'Leadership' },
      { title: 'Excellence in service', en: 'Excellence' },
      { title: 'Disciple making', en: 'Multiplication' },
      { title: 'Sent to the world', en: 'Mission' },
    ],
  },
  de: {
    academyName: 'Timotheus Missionsakademie',
    joinCohort: 'Zur Gruppe anmelden',
    menu: 'Menü',
    nav: [
      { href: '#about', label: 'Über uns' },
      { href: '#program', label: 'Studienprogramm' },
      { href: '#articles', label: 'Artikel' },
      { href: '#daily-devotional', label: 'Tägliche Andacht' },
      { href: '#new-heavens', label: 'Offene Himmel' },
      { href: '#events', label: 'Veranstaltungen' },
      { href: '#contact', label: 'Kontakt' },
    ],
    heroTitle: (
      <>
        Deine Reise, ein Diener <span className="text-gold-300">nach dem Vorbild von Timotheus</span> zu werden
      </>
    ),
    heroTitlePrefix: 'Deine Reise, ein Diener',
    heroTitleAccent: 'nach dem Vorbild von Timotheus zu werden',
    heroBody: 'Vier klare Schritte führen dich vom ersten Ruf bis zur Sendung. Gehe sie durch und entdecke den Weg.',
    previous: 'Zurück',
    nextStep: 'Nächster Schritt ←',
    startNow: 'Reise jetzt starten ←',
    stats: [
      ['Zwei Jahre', 'Intensives Programm'],
      ['7', 'Dimensionen der Formung'],
      ['Europa', 'Arabischer Dienst'],
    ],
    aboutTitle: 'Über uns',
    aboutBody1:
      'Die Timotheus Missionsakademie (TMA) ist eine Lehr-, Trainings- und Missionsplattform, die Diener und Leiter von Gemeinden in Europa auf biblischer Grundlage vorbereitet, ausrüstet und stärkt.',
    aboutBody2:
      'Wir glauben, dass echte Jüngerschaft in Beziehungen entsteht, wie Paulus Timotheus begleitet hat, nicht nur im Unterricht. Darum verbinden wir biblische Tiefe, praktisches Training und persönliche Begleitung.',
    aboutTags: ['Biblische Lehre', 'Praktisches Training', 'Geistliche und persönliche Formung', 'Treue Leiterschaft'],
    pillarsHeading: 'Was uns leitet',
    mottoArabic: ['Training', 'Aktivierung', 'Sendung'],
    profileHeading: 'Ein Diener wie Timotheus ist...',
    profileIntro: 'Sieben integrierte Dimensionen formen jeden Studenten zu einem treuen Diener und reifen Leiter.',
    profileClosing: 'Ganzheitliche Formung: Herz, Denken, Charakter und Dienst.',
    valuesHeading: 'Grundwerte · Einen Diener formen',
    programHeading: 'Wie die Vision umgesetzt wird',
    programBody:
      'Diese Vision wird durch Kurse und Vorträge online über Microsoft Teams sowie durch Präsenztreffen verwirklicht, mit intensiven Konferenzen über zwei Jahre.',
    programRows: [
      { t: 'Online lernen', d: 'Live-Vorträge über Microsoft Teams während des Jahres.' },
      { t: 'Präsenzkonferenzen', d: 'Fokussierte Treffen für Beziehungen und praktisches Training.' },
      { t: 'Mission und Dienst', d: 'Praktische Anwendung in lokalen Gemeinden in Europa.' },
    ],
    enrollTitle: 'Schließe dich der nächsten Ausbildungsgruppe an',
    enrollBody: 'Registriere dein Interesse, und das Akademie-Team kontaktiert dich mit Details zu Aufnahme und Studium.',
    fullName: 'Vollständiger Name',
    email: 'E-Mail-Adresse',
    churchCity: 'Gemeinde / Stadt',
    submit: 'Anfrage senden',
    submitted: 'Deine Anfrage wurde empfangen — danke',
    footer: '© Timotheus Missionsakademie — Dienst für arabische Gemeinden in Europa.',
    pillars: [
      {
        label: 'Unser Ziel',
        body:
          'Diener nach dem Vorbild von Timotheus formen: treue Diener und reife Leiter, die Gottes Wort aufrichtig auslegen, andere in Liebe führen und Jünger machen.',
      },
      {
        label: 'Unsere Vision',
        body:
          'Eine Generation von Leitern und Dienern sehen, die im Wort Gottes gegründet, charakterlich reif, in Leiterschaft ausgerüstet und für nachhaltigen Einfluss gesandt sind.',
      },
      {
        label: 'Unsere Mission',
        body:
          'Treue Leiter und Diener vorbereiten, formen und senden durch biblische Lehre, praktisches Training sowie geistliche und persönliche Formung.',
      },
    ],
    steps: [
      {
        tag: 'Schritt eins',
        title: 'Jede Reise beginnt mit einem Ruf',
        body:
          'Vielleicht legt Gott in dein Herz den Wunsch, ihm tiefer zu dienen. Hier beginnt die Geschichte: mit einem Herzen, das sagt: Hier bin ich, sende mich.',
        verse: 'Wie Paulus Timotheus rief, mit ihm zu gehen.',
        alt: 'Ein Mentor spricht mit einem jungen Menschen',
      },
      {
        tag: 'Schritt zwei',
        title: 'Wir wurzeln im Wort',
        body:
          'Gemeinsam gehen wir tief in die Schrift: wir verstehen sie, leben sie und lehren sie treu, damit dein Fundament stark wird.',
        verse: 'In der Wahrheit gegründet und am Wort festhaltend.',
        alt: 'Hände auf geöffneten Bibelseiten',
      },
      {
        tag: 'Schritt drei',
        title: 'Wir wachsen in lebendigen Beziehungen',
        body:
          'Jüngerschaft entsteht nicht nur im Unterricht, sondern im gemeinsamen Leben. Konferenzen, Treffen und Freundschaften aktivieren Gaben und formen Charakter.',
        verse: 'Wir trainieren, aktivieren und dienen gemeinsam.',
        alt: 'Freunde lachen gemeinsam im Freien',
      },
      {
        tag: 'Schritt vier',
        title: 'Wir werden in die Welt gesandt',
        body:
          'Nach zwei Jahren der Vorbereitung werden Diener als treue und reife Leiter gesandt, um Jünger zu machen und echten Einfluss zu hinterlassen.',
        verse: 'Geht hin und macht alle Nationen zu Jüngern.',
        alt: 'Ein Reisender blickt bei Sonnenaufgang zum Horizont',
      },
    ],
    profile: [
      { n: '1', title: 'Glaube', body: 'In Christus verwurzelt, im Glauben gegründet und der Wahrheit verpflichtet.' },
      { n: '2', title: 'Geistliches Leben', body: 'Lebt ein Leben des Gebets, der Heiligkeit und der Fülle des Heiligen Geistes.' },
      { n: '3', title: 'Schrift', body: 'Versteht Gottes Wort, legt es richtig aus und lehrt es treu.' },
      { n: '4', title: 'Reife', body: 'Reif und ausgeglichen, fähig mit Druck und langfristigem Dienst umzugehen.' },
      { n: '5', title: 'Charakter', body: 'Ein Vorbild in Verhalten, Liebe, Reinheit und Demut.' },
      { n: '6', title: 'Leitung', body: 'Leitet mit dienendem Herzen, baut Teams und formt weitere Leiter.' },
      { n: '7', title: 'Mission', body: 'Trägt ein Herz für die Nationen, verkündet das Evangelium und macht Jünger.' },
    ],
    values: [
      { title: 'Biblisch gegründet', en: 'Biblically Grounded' },
      { title: 'Geistlich reif', en: 'Spiritually Mature' },
      { title: 'Christusähnlicher Charakter', en: 'Christlike Character' },
      { title: 'Dienende Leitung', en: 'Leadership' },
      { title: 'Exzellenz im Dienst', en: 'Excellence' },
      { title: 'Jünger machen', en: 'Multiplication' },
      { title: 'In die Welt gesandt', en: 'Mission' },
    ],
  },
} as const

const getCopy = (language: Language) => (language === 'ar' ? null : translations[language])
function slugifyArticleTitle(value: string) {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'article'
}

function getArticleSlug(article: ArticleSummary, index: number) {
  if (article.slug) return article.slug
  if (article.id) return article.id
  const topicPart = 'topicId' in article && article.topicId
    ? slugifyArticleTitle(article.topicId)
    : 'article'
  return `${topicPart}-${index + 1}`
}

const defaultHeroVideo: HeroVideoConfig = {
  mode: 'youtube',
  youtubeUrl: '',
  mp4Url: '',
  posterUrl: '/images/hero-journey.jpg',
  headline: 'رحلة تشكيل... من تلميذ إلى خادم',
  subtitle: 'تعليم • تدريب • إرسالية',
  appBadgeTitle: 'قريباً التطبيق',
  appBadgeSub: 'Coming Soon',
  translations: {
    ar: { headline: 'رحلة تشكيل... من تلميذ إلى خادم', subtitle: 'تعليم • تدريب • إرسالية', appBadgeTitle: 'قريباً التطبيق', appBadgeSub: 'قريباً' },
    en: { headline: 'A Journey of Formation... From Disciple to Servant', subtitle: 'Teaching • Training • Mission', appBadgeTitle: 'App Coming', appBadgeSub: 'Coming Soon' },
    de: { headline: 'Eine Reise der Prägung... vom Jünger zum Diener', subtitle: 'Lehre • Training • Sendung', appBadgeTitle: 'App erscheint', appBadgeSub: 'Demnächst' },
  },
}

const defaultArticleTopics: ArticleTopic[] = [
  {
    id: 'who-is-jesus',
    title: 'من هو يسوع؟',
    description: 'مقالات متعمقة للتعرف على شخص المسيح، هويته، عمله وخلصه.',
    image: '/images/topic-crown.jpg',
    translations: {
      ar: { title: 'من هو يسوع؟', description: 'مقالات متعمقة للتعرف على شخص المسيح، هويته، عمله وخلصه.' },
      en: { title: 'Who Is Jesus?', description: 'Explore the person of Christ, his identity, work, and salvation.' },
      de: { title: 'Wer ist Jesus?', description: 'Entdecke die Person Christi, seine Identität, sein Wirken und sein Heil.' },
    },
  },
  {
    id: 'new-creation',
    title: 'الخليقة الجديدة',
    description: 'مقالات حول الحياة الجديدة في المسيح، وهوية المؤمن وثمارها.',
    image: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=800&q=80',
    translations: {
      ar: { title: 'الخليقة الجديدة', description: 'مقالات حول الحياة الجديدة في المسيح، وهوية المؤمن وثمارها.' },
      en: { title: 'New Creation', description: 'Articles about new life in Christ, the believer’s identity, and its fruit.' },
      de: { title: 'Neue Schöpfung', description: 'Artikel über das neue Leben in Christus, die Identität der Gläubigen und ihre Frucht.' },
    },
  },
  {
    id: 'holy-spirit',
    title: 'الروح القدس',
    description: 'مقالات للتعرف على شخص الروح القدس، عمله في المؤمن، والحياة المملوءة بالروح.',
    image: '/images/topic-dove.jpg',
    translations: {
      ar: { title: 'الروح القدس', description: 'مقالات للتعرف على شخص الروح القدس، عمله في المؤمن، والحياة المملوءة بالروح.' },
      en: { title: 'The Holy Spirit', description: 'Articles about the Holy Spirit, his work in believers, and Spirit-filled life.' },
      de: { title: 'Der Heilige Geist', description: 'Artikel über den Heiligen Geist, sein Wirken in Gläubigen und ein Leben im Geist.' },
    },
  },
  {
    id: 'salvation',
    title: 'الخلاص',
    description: 'مقالات في معنى الخلاص، النعمة والإيمان، التوبة، وضمان الخلاص.',
    image: '/images/devotional-pray.jpg',
    translations: {
      ar: { title: 'الخلاص', description: 'مقالات في معنى الخلاص، النعمة والإيمان، التوبة، وضمان الخلاص.' },
      en: { title: 'Salvation', description: 'Articles about salvation, grace and faith, repentance, and assurance.' },
      de: { title: 'Erlösung', description: 'Artikel über Erlösung, Gnade und Glauben, Umkehr und Heilsgewissheit.' },
    },
  },
]

const defaultDailyDevotional: DailyDevotional = {
  badge: 'التأمل اليومي',
  title: 'أهمية الصلاة',
  image: '/images/devotional-pray.jpg',
  paragraphs: [
    'الصلاة ليست مجرد كلمات نرددها، بل هي علاقة حية مع الله. من خلالها نقترب منه، ونفتح أمامه قلوبنا، ونشاركه احتياجاتنا وأفكارنا، ونختبر سلامه وإرشاده في حياتنا اليومية.',
    'الصلاة تقوّي إيماننا، وتجدد ثقتنا في عنايته، وتمنحنا القدرة على مواجهة التحديات بسلام وثبات، لأنها تذكّرنا دائماً بأننا لسنا وحدنا، بل لنا أبٌ يسمع، يهتم، ويقودنا.',
  ],
  verse: '«وكُلُّ مَا تَظلُبُونَهُ فِي الصَّلاةِ بِإِيمانٍ تَنالُونَهُ».',
  reference: 'متى 21:22',
  translations: {
    ar: {
      badge: 'التأمل اليومي',
      title: 'أهمية الصلاة',
      paragraphs: [
        'الصلاة ليست مجرد كلمات نرددها، بل هي علاقة حية مع الله. من خلالها نقترب منه، ونفتح أمامه قلوبنا، ونشاركه احتياجاتنا وأفكارنا، ونختبر سلامه وإرشاده في حياتنا اليومية.',
        'الصلاة تقوّي إيماننا، وتجدد ثقتنا في عنايته، وتمنحنا القدرة على مواجهة التحديات بسلام وثبات، لأنها تذكّرنا دائماً بأننا لسنا وحدنا، بل لنا أبٌ يسمع، يهتم، ويقودنا.',
      ],
      verse: '«وكُلُّ مَا تَظلُبُونَهُ فِي الصَّلاةِ بِإِيمانٍ تَنالُونَهُ».',
      reference: 'متى 21:22',
    },
    en: {
      badge: 'Daily Devotional',
      title: 'The Importance of Prayer',
      paragraphs: [
        'Prayer is not merely a set of words we repeat; it is a living relationship with God. Through it, we draw near to Him, open our hearts, share our needs and thoughts, and experience His peace and guidance.',
        'Prayer strengthens our faith, renews our trust in His care, and equips us to face challenges with peace and stability, reminding us that we are not alone.',
      ],
      verse: '"Whatever you ask in prayer, with faith, you will receive."',
      reference: 'Matthew 21:22',
    },
    de: {
      badge: 'Tägliche Andacht',
      title: 'Die Bedeutung des Gebets',
      paragraphs: [
        'Gebet ist nicht nur eine Reihe wiederholter Worte, sondern eine lebendige Beziehung zu Gott. Dadurch kommen wir zu ihm, öffnen ihm unsere Herzen und erleben seinen Frieden und seine Führung.',
        'Gebet stärkt unseren Glauben, erneuert unser Vertrauen in seine Fürsorge und befähigt uns, Herausforderungen mit Frieden und Standhaftigkeit zu begegnen.',
      ],
      verse: '"Alles, worum ihr im Gebet glaubt, werdet ihr empfangen."',
      reference: 'Matthäus 21:22',
    },
  },
}

const defaultContactInfo: ContactInfo = {
  heading: 'تواصل معنا من خلال الأرقام الآتية:',
  whatsappLabel: 'تواصل معنا عبر الواتساب',
  whatsappNumber: '+49 152 34567890',
  emailLabel: 'أو عبر البريد الإلكتروني',
  emailAddress: 'info@tmaeurope.org',
  socialHeading: 'تابعنا على منصات التواصل الاجتماعي',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  tiktokUrl: 'https://tiktok.com',
  youtubeUrl: 'https://youtube.com',
  translations: {
    ar: { heading: 'تواصل معنا من خلال الأرقام الآتية:', whatsappLabel: 'تواصل معنا عبر الواتساب', emailLabel: 'أو عبر البريد الإلكتروني', socialHeading: 'تابعنا على منصات التواصل الاجتماعي' },
    en: { heading: 'Reach us through:', whatsappLabel: 'Contact us via WhatsApp', emailLabel: 'Or via email', socialHeading: 'Follow us on social media' },
    de: { heading: 'Kontaktieren Sie uns:', whatsappLabel: 'Kontakt über WhatsApp', emailLabel: 'Oder per E-Mail', socialHeading: 'Folgen Sie uns in den sozialen Medien' },
  },
}

const defaultOpenHeavens: OpenHeavensConfig = {
  title: 'سماوات مفتوحة',
  subtitle: 'معًا في الصلاة، متحدون في الإيمان.',
  description:
    '«سماوات مفتوحة» هي خدمة صلاة نجتمع فيها بقلب واحد أمام الله، لنرفع احتياجاتنا وطلبات الآخرين، ونصلي من أجل العائلات والكنائس والخدمة والنفوس، مؤمنين بقوة الصلاة وأهمية أن نحمل أثقال بعضنا البعض.\n\nنجتمع للصلاة في الثلاثاء الأول والثلاثاء الثالث من كل شهر، لنخصص وقتًا للشركة مع الله والتشفع من أجل الآخرين.\n\nمهما كان احتياجك أو الظروف التي تمر بها، يسعدنا أن نشاركك الصلاة ونرفع طلبتك أمام الرب.\n\nأرسل لنا طلبة صلاتك، لنكون متحدين معك في الصلاة.',
  verse: '«صَلُّوا بَعْضُكُمْ لأَجْلِ بَعْضٍ» (يعقوب 5: 16).',
  image: '/images/hero-journey.jpg',
  videoUrl: '',
  translations: {
    ar: { title: 'سماوات مفتوحة', subtitle: 'معًا في الصلاة، متحدون في الإيمان.', description: '«سماوات مفتوحة» هي خدمة صلاة نجتمع فيها بقلب واحد أمام الله، لنرفع احتياجاتنا وطلبات الآخرين، ونصلي من أجل العائلات والكنائس والخدمة والنفوس، مؤمنين بقوة الصلاة وأهمية أن نحمل أثقال بعضنا البعض.\n\nنجتمع للصلاة في الثلاثاء الأول والثلاثاء الثالث من كل شهر، لنخصص وقتًا للشركة مع الله والتشفع من أجل الآخرين.\n\nمهما كان احتياجك أو الظروف التي تمر بها، يسعدنا أن نشاركك الصلاة ونرفع طلبتك أمام الرب.\n\nأرسل لنا طلبة صلاتك، لنكون متحدين معك في الصلاة.', verse: '«صَلُّوا بَعْضُكُمْ لأَجْلِ بَعْضٍ» (يعقوب 5: 16).' },
    en: { title: 'Open Heavens', subtitle: 'Together in prayer, united in faith.', description: 'Open Heavens is a prayer gathering where we come before God with one heart, lifting our needs and the needs of others and praying for families, churches, ministry, and souls.', verse: '"Pray for one another." (James 5:16)' },
    de: { title: 'Offene Himmel', subtitle: 'Gemeinsam im Gebet, vereint im Glauben.', description: 'Offene Himmel ist ein Gebetsgottesdienst, bei dem wir mit einem Herzen vor Gott kommen, unsere Anliegen und die anderer vor ihn bringen und für Familien, Gemeinden, Dienst und Seelen beten.', verse: '"Betet füreinander." (Jakobus 5,16)' },
  },
}

const defaultEvents: TimotheusEvent[] = [
  {
    id: 'opening-conference',
    title: 'مؤتمر أكاديمية تيموثاوس',
    date: '2026',
    location: 'أوروبا',
    description: 'لقاء مكثف للتدريب والتأمل والخدمة المشتركة.',
    link: '',
    image: '/images/events-hall.jpg',
    videoUrl: '',
    translations: {
      ar: { title: 'مؤتمر أكاديمية تيموثاوس', date: '2026', location: 'أوروبا', description: 'لقاء مكثف للتدريب والتأمل والخدمة المشتركة.' },
      en: { title: 'Timotheus Academy Conference', date: '2026', location: 'Europe', description: 'An intensive gathering for training, reflection, and shared ministry.' },
      de: { title: 'Timotheus-Akademie-Konferenz', date: '2026', location: 'Europa', description: 'Eine intensive Veranstaltung für Training, Besinnung und gemeinsamen Dienst.' },
    },
  },
]

const defaultProgramItems: ProgramItem[] = [
  {
    id: 'step-1',
    tag: 'الخطوة الأولى',
    title: 'كل رحلةٍ تبدأ بنداء',
    description: 'ربما يضع الله في قلبك شوقاً لتخدمه أكثر.',
    verse: 'كما دعا بولس تيموثاوس ليسير معه.',
    image: '/images/hero-journey.jpg',
    videoUrl: '',
    link: '#top',
    translations: {
      ar: { tag: 'الخطوة الأولى', title: 'كل رحلةٍ تبدأ بنداء', description: 'ربما يضع الله في قلبك شوقاً لتخدمه أكثر.', verse: 'كما دعا بولس تيموثاوس ليسير معه.' },
      en: { tag: 'First Step', title: 'Every journey begins with a calling', description: 'God may place a desire in your heart to serve Him more deeply.', verse: 'As Paul called Timothy to journey with him.' },
      de: { tag: 'Erster Schritt', title: 'Jede Reise beginnt mit einer Berufung', description: 'Gott kann dir den Wunsch ins Herz legen, ihn tiefer zu dienen.', verse: 'Wie Paulus Timotheus zu einer gemeinsamen Reise berief.' },
    },
  },
]

const defaultStudyProgramCards: StudyProgramCard[] = [
  {
    id: 'biblical-studies',
    title: { ar: 'الدراسات الكتابية واللاهوتية', en: 'Biblical Studies', de: 'Biblische Studien' },
    image: '/images/about-bible.jpg',
  },
  {
    id: 'leadership-training',
    title: { ar: 'التدريب القيادي', en: 'Leadership Training', de: 'Leitungstraining' },
    image: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'mission-ministry',
    title: { ar: 'الإرسالية والخدمة', en: 'Mission & Ministry', de: 'Mission & Dienst' },
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'spiritual-growth',
    title: { ar: 'النمو الروحي', en: 'Spiritual Growth', de: 'Geistliches Wachstum' },
    image: '/images/devotional-pray.jpg',
  },
]

const createDefaultCms = (): CmsContent => ({
  translations,
  articleContent: JSON.parse(JSON.stringify(articleContent)),
  stepImages: steps.map((item) => item.image),
  donationSettings: {
    title: 'ساهم في استمرار الرسالة',
    intro: 'يمكنك دعم تدريب وتأهيل خدام وقادة الكنائس العربية من خلال التحويل البنكي إلى الحساب التالي، ثم إرسال بيانات التحويل في النموذج.',
    numbers: [
      {
        label: 'Lighthouse Haiger e.V.',
        number: 'DE88 5176 2434 0016 2656 08',
        note: 'Reason for transfer: Timothy Academy',
      },
    ],
  },
  heroVideo: defaultHeroVideo,
  articleTopics: defaultArticleTopics,
  dailyDevotional: defaultDailyDevotional,
  contactInfo: defaultContactInfo,
  openHeavens: defaultOpenHeavens,
  events: defaultEvents,
  programItems: defaultProgramItems,
  studyProgramHeading: { ar: 'البرنامج الدراسي', en: 'Study Program', de: 'Studienprogramm' },
  studyProgramCards: defaultStudyProgramCards,
})

function hydrateCms(input: Partial<CmsContent> | null | undefined): CmsContent {
  const defaults = createDefaultCms()
  const savedArticleTopics = input?.articleTopics ?? defaults.articleTopics
  return {
    ...defaults,
    ...input,
    translations: {
      ar: { ...defaults.translations.ar, ...input?.translations?.ar, heroTitle: defaults.translations.ar.heroTitle },
      en: { ...defaults.translations.en, ...input?.translations?.en, heroTitle: defaults.translations.en.heroTitle },
      de: { ...defaults.translations.de, ...input?.translations?.de, heroTitle: defaults.translations.de.heroTitle },
    },
    articleContent: Object.fromEntries((['en','ar','de'] as Language[]).map(locale=>[locale,{
      ...defaults.articleContent[locale],...input?.articleContent?.[locale],
      articles:Array.isArray(input?.articleContent?.[locale]?.articles)?input!.articleContent![locale].articles:defaults.articleContent[locale].articles,
    }])) as Record<Language,ArticleContentLocale>,
    stepImages: input?.stepImages ?? defaults.stepImages,
    donationSettings: {
      ...defaults.donationSettings,
      ...input?.donationSettings,
      translations: {
        ar: {
          title: defaults.donationSettings.title,
          intro: defaults.donationSettings.intro,
          ...input?.donationSettings?.translations?.ar,
        },
        en: {
          title: 'Support the mission',
          intro: 'Support the training and equipping of servants and church leaders through the bank transfer below, then submit your transfer details.',
          ...input?.donationSettings?.translations?.en,
        },
        de: {
          title: 'Unterstützen Sie die Mission',
          intro: 'Unterstützen Sie die Ausbildung und Ausrüstung von Dienern und Gemeindeleitern mit einer Überweisung und senden Sie anschließend die Überweisungsdaten.',
          ...input?.donationSettings?.translations?.de,
        },
      },
      numbers: (() => {
        const savedNumbers = input?.donationSettings?.numbers ?? []
        const bankTransfer = savedNumbers.find((item) =>
          /bank|تحويل بنكي/i.test(item.label),
        )
        return [
          bankTransfer && !/أضف|add/i.test(bankTransfer.number)
            ? bankTransfer
            : defaults.donationSettings.numbers[0],
        ]
      })(),
    },
    heroVideo: {
      ...defaults.heroVideo,
      ...input?.heroVideo,
      translations: {
        ar: { ...defaults.heroVideo.translations?.ar, ...input?.heroVideo?.translations?.ar } as NonNullable<HeroVideoConfig['translations']>[Language],
        en: { ...defaults.heroVideo.translations?.en, ...input?.heroVideo?.translations?.en } as NonNullable<HeroVideoConfig['translations']>[Language],
        de: { ...defaults.heroVideo.translations?.de, ...input?.heroVideo?.translations?.de } as NonNullable<HeroVideoConfig['translations']>[Language],
      },
    },
    articleTopics: savedArticleTopics.map((topic) => {
      const defaultTopic = defaults.articleTopics.find((item) => item.id === topic.id)
      const baseCopy = { title: topic.title, description: topic.description }
      return {
        ...defaultTopic,
        ...topic,
        translations: {
          ar: {
            ...(defaultTopic?.translations?.ar ?? baseCopy),
            ...topic.translations?.ar,
          },
          en: {
            ...(defaultTopic?.translations?.en ?? baseCopy),
            ...topic.translations?.en,
          },
          de: {
            ...(defaultTopic?.translations?.de ?? baseCopy),
            ...topic.translations?.de,
          },
        },
      }
    }),
    dailyDevotional: {
      ...defaults.dailyDevotional,
      ...input?.dailyDevotional,
      translations: {
        ar: { ...defaults.dailyDevotional.translations?.ar, ...input?.dailyDevotional?.translations?.ar } as NonNullable<DailyDevotional['translations']>[Language],
        en: { ...defaults.dailyDevotional.translations?.en, ...input?.dailyDevotional?.translations?.en } as NonNullable<DailyDevotional['translations']>[Language],
        de: { ...defaults.dailyDevotional.translations?.de, ...input?.dailyDevotional?.translations?.de } as NonNullable<DailyDevotional['translations']>[Language],
      },
    },
    contactInfo: {
      ...defaults.contactInfo,
      ...input?.contactInfo,
      youtubeUrl: input?.contactInfo?.youtubeUrl || defaults.contactInfo.youtubeUrl,
      translations: {
        ar: { ...defaults.contactInfo.translations?.ar, ...input?.contactInfo?.translations?.ar } as NonNullable<ContactInfo['translations']>[Language],
        en: { ...defaults.contactInfo.translations?.en, ...input?.contactInfo?.translations?.en } as NonNullable<ContactInfo['translations']>[Language],
        de: { ...defaults.contactInfo.translations?.de, ...input?.contactInfo?.translations?.de } as NonNullable<ContactInfo['translations']>[Language],
      },
    },
    openHeavens: {
      ...defaults.openHeavens,
      ...input?.openHeavens,
      translations: {
        ar: { ...defaults.openHeavens.translations?.ar, ...input?.openHeavens?.translations?.ar } as NonNullable<OpenHeavensConfig['translations']>[Language],
        en: { ...defaults.openHeavens.translations?.en, ...input?.openHeavens?.translations?.en } as NonNullable<OpenHeavensConfig['translations']>[Language],
        de: { ...defaults.openHeavens.translations?.de, ...input?.openHeavens?.translations?.de } as NonNullable<OpenHeavensConfig['translations']>[Language],
      },
    },
    events: (input?.events ?? defaults.events).map((event) => {
      const defaultEvent = defaults.events.find((item) => item.id === event.id)
      return {
        ...defaultEvent,
        ...event,
        translations: {
          ar: { ...defaultEvent?.translations?.ar, ...event.translations?.ar } as NonNullable<TimotheusEvent['translations']>[Language],
          en: { ...defaultEvent?.translations?.en, ...event.translations?.en } as NonNullable<TimotheusEvent['translations']>[Language],
          de: { ...defaultEvent?.translations?.de, ...event.translations?.de } as NonNullable<TimotheusEvent['translations']>[Language],
        },
      }
    }),
    programItems: (input?.programItems ?? defaults.programItems).map((item) => {
      const defaultItem = defaults.programItems.find((program) => program.id === item.id)
      return {
        ...defaultItem,
        ...item,
        translations: {
          ar: { ...defaultItem?.translations?.ar, ...item.translations?.ar } as NonNullable<ProgramItem['translations']>[Language],
          en: { ...defaultItem?.translations?.en, ...item.translations?.en } as NonNullable<ProgramItem['translations']>[Language],
          de: { ...defaultItem?.translations?.de, ...item.translations?.de } as NonNullable<ProgramItem['translations']>[Language],
        },
      }
    }),
    studyProgramHeading: { ...defaults.studyProgramHeading, ...input?.studyProgramHeading },
    studyProgramCards: (input?.studyProgramCards ?? defaults.studyProgramCards).map((card, index) => {
      const defaultCard = defaults.studyProgramCards.find((item) => item.id === card.id) ?? defaults.studyProgramCards[index]
      return {
        id: card.id,
        title: { ...defaultCard?.title, ...card.title },
        image: card.image || defaultCard?.image || '/images/about-bible.jpg',
      }
    }),
  }
}

async function websiteApi(action: string,payload:Record<string,unknown>) {
  const response=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...payload})})
  const data=await response.json().catch(()=>({}))
  if(!response.ok||data.ok===false)throw new Error(data.error||'Unable to submit the request.')
  return data
}

async function submitContactMessage(form: HTMLFormElement, language: Language) {
  const formData = new FormData(form)
  const proof = formData.get('donationProof')
  let donationProof = ''
  if (proof instanceof File && proof.size > 0) {
    if (proof.size > 2.5 * 1024 * 1024) throw new Error('حجم الصورة يجب أن يكون أقل من 2.5 ميجابايت.')
    donationProof = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('تعذر قراءة الصورة.'))
      reader.readAsDataURL(proof)
    })
  }
  await websiteApi('submitMessage', {
    name: String(formData.get('name') || ''),
    email: String(formData.get('email') || ''),
    churchCity: String(formData.get('churchCity') || ''),
    phone: String(formData.get('phone') || ''),
    type: formData.get('type') || 'contact',
    donationProof,
    language,
  })
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

function ArticlesSection({
  articles,
  language,
  onOpenArticle,
  onShareArticle,
}: {
  articles: ArticleContentLocale
  language: Language
  onOpenArticle: (index: number) => void
  onShareArticle: (index: number) => void
}) {
  if(!articles.articles.length)return <section id="articles" className="bg-ink px-5 py-16 text-white"><div className="academy-container"><h2 className="font-display text-3xl">{articles.title}</h2><p className="mt-4">{language==='ar'?'لا توجد مقالات منشورة بعد.':language==='de'?'Es sind noch keine Artikel veröffentlicht.':'No articles have been published yet.'}</p></div></section>
  return (
    <section
      id="articles"
      className="bg-navy-panel relative overflow-hidden border-t border-gold/20 px-5 py-24 text-white md:px-10"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(201,162,39,0.12),transparent_30%),radial-gradient(circle_at_80%_85%,rgba(244,233,196,0.06),transparent_32%)]" />
      <div className="relative mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            
            <h2 className="mt-5 font-display text-3xl font-semibold text-parchment md:text-4xl">
              {articles.title}
            </h2>
            <p className="mt-4 text-lg leading-loose text-parchment/65">{articles.body}</p>
          </div>

        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <article className="group overflow-hidden rounded-[2rem] border border-gold/20 bg-ink-700/70 shadow-2xl shadow-black/35">
            <div className="relative min-h-[23rem] h-full overflow-hidden">
              <img
                src={articles.articles[0].image}
                alt={articles.articles[0].title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-gold px-3 py-1 text-xs font-medium text-ink">
                    {articles.featured}
                  </span>
                  <span className="text-sm text-parchment/65">{articles.articles[0].date}</span>
                </div>
                <p className="font-latin text-xs uppercase tracking-[0.25em] text-gold-300">
                  {articles.articles[0].category}
                </p>
                <h3 className="mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight text-parchment md:text-4xl">
                  {articles.articles[0].title}
                </h3>
                <p className="mt-4 max-w-2xl leading-8 text-parchment/72">
                  {articles.articles[0].excerpt}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenArticle(0)}
                  className="mt-6 inline-flex rounded-full border border-gold/35 bg-ink/60 px-5 py-2.5 text-sm text-gold-300 transition-colors hover:bg-gold hover:text-ink"
                >
                  {articles.read}
                </button>
                <button
                  type="button"
                  onClick={() => onShareArticle(0)}
                  className="ms-3 mt-6 inline-flex min-h-10 items-center gap-2 rounded-full border border-gold/40 bg-ink/60 px-4 py-2 text-sm text-gold-300 transition-colors hover:bg-gold hover:text-ink"
                  aria-label={language === 'ar' ? 'مشاركة المقال' : 'Share article'}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                    <path d="m8.6 10.6 6.8-4.1M8.6 13.4l6.8 4.1" />
                  </svg>
                  {language === 'ar' ? 'مشاركة' : language === 'de' ? 'Teilen' : 'Share'}
                </button>
              </div>
            </div>
          </article>

          <div className="grid gap-5">
            {articles.articles.slice(1, 3).map((article, index) => (
              <article
                key={`featured-${index}-${article.title}`}
                className="group grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] sm:grid-cols-[11rem_1fr]"
              >
                <div className="relative min-h-48 overflow-hidden sm:min-h-full">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-ink/15" />
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-parchment/50">
                    <span className="text-gold-300">{article.category}</span>
                    <span>{article.date}</span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-semibold leading-tight text-parchment">
                    {article.title}
                  </h3>
                  <p className="mt-3 leading-7 text-parchment/62">{article.excerpt}</p>
                  <button
                    type="button"
                    onClick={() => onOpenArticle(index + 1)}
                    className="mt-5 inline-flex text-sm text-gold-300 transition-colors hover:text-gold-100"
                  >
                    {articles.read}
                  </button>
                  <button
                    type="button"
                    onClick={() => onShareArticle(index + 1)}
                    className="ms-3 mt-5 inline-flex h-9 items-center gap-2 rounded-full border border-gold/35 px-3 text-xs text-gold-300 transition-colors hover:bg-gold hover:text-ink"
                    aria-label={language === 'ar' ? 'مشاركة المقال' : 'Share article'}
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                      <path d="m8.6 10.6 6.8-4.1M8.6 13.4l6.8 4.1" />
                    </svg>
                    {language === 'ar' ? 'مشاركة' : language === 'de' ? 'Teilen' : 'Share'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href="#all-articles"
            className="rounded-full border border-gold/35 bg-gold/10 px-7 py-3 text-sm font-medium text-gold-300 transition-colors hover:bg-gold hover:text-ink"
          >
            {articles.allButton}
          </a>
        </div>
      </div>
    </section>
  )
}

function ArticleInlineText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_)/g)

  return (
    <>
      {parts.map((part, index) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link) {
          const label = link[1]
          const rawHref = link[2].trim()
          const isSafeHref =
            /^https?:\/\//i.test(rawHref) ||
            /^mailto:/i.test(rawHref) ||
            rawHref.startsWith('/') ||
            rawHref.startsWith('#')
          const href = isSafeHref ? rawHref : '#'
          return (
            <a
              key={`${part}-${index}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold-300 underline decoration-gold/50 underline-offset-4"
            >
              {label}
            </a>
          )
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={`${part}-${index}`}>{part.slice(2, -2)}</strong>
        }
        if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) {
          return <em key={`${part}-${index}`}>{part.slice(1, -1)}</em>
        }
        return <span key={`${part}-${index}`}>{part}</span>
      })}
    </>
  )
}

function ArticleFormattedText({ content }: { content: string }) {
  const normalized = content.replace(/\r\n?/g, '\n').trimEnd()
  const lines = normalized.split('\n')
  const elements: ReactNode[] = []
  let paragraphLines: string[] = []
  let bulletItems: string[] = []
  let orderedItems: string[] = []

  const flushParagraph = () => {
    if (!paragraphLines.length) return
    elements.push(
      <p key={`paragraph-${elements.length}`} className="whitespace-pre-wrap text-xl leading-9 text-parchment/78">
        {paragraphLines.map((line, index) => (
          <span key={`${line}-${index}`}>
            {index > 0 && <br />}
            <ArticleInlineText text={line} />
          </span>
        ))}
      </p>,
    )
    paragraphLines = []
  }

  const flushLists = () => {
    if (bulletItems.length) {
      elements.push(
        <ul key={`bullets-${elements.length}`} className="list-disc space-y-2 ps-6 text-lg leading-8 text-parchment/78">
          {bulletItems.map((item, index) => (
            <li key={`${item}-${index}`}><ArticleInlineText text={item} /></li>
          ))}
        </ul>,
      )
      bulletItems = []
    }
    if (orderedItems.length) {
      elements.push(
        <ol key={`ordered-${elements.length}`} className="list-decimal space-y-2 ps-6 text-lg leading-8 text-parchment/78">
          {orderedItems.map((item, index) => (
            <li key={`${item}-${index}`}><ArticleInlineText text={item} /></li>
          ))}
        </ol>,
      )
      orderedItems = []
    }
  }

  for (const line of lines) {
    if (!line.trim()) {
      flushParagraph()
      flushLists()
      continue
    }

    const heading = line.match(/^#{1,3}\s+(.+)$/)
    if (heading) {
      flushParagraph()
      flushLists()
      elements.push(
        <h3 key={`heading-${elements.length}`} className="mt-7 mb-3 font-display text-2xl font-semibold text-parchment">
          <ArticleInlineText text={heading[1]} />
        </h3>,
      )
      continue
    }

    const bullet = line.match(/^[-*]\s+(.+)$/)
    if (bullet) {
      flushParagraph()
      flushListsForOrderedOnly()
      bulletItems.push(bullet[1])
      continue
    }

    const ordered = line.match(/^\d+[.)]\s+(.+)$/)
    if (ordered) {
      flushParagraph()
      flushListsForBulletOnly()
      orderedItems.push(ordered[1])
      continue
    }

    flushLists()
    paragraphLines.push(line)
  }

  function flushListsForOrderedOnly() {
    if (orderedItems.length) {
      elements.push(
        <ol key={`ordered-${elements.length}`} className="list-decimal space-y-2 ps-6 text-lg leading-8 text-parchment/78">
          {orderedItems.map((item, index) => (
            <li key={`${item}-${index}`}><ArticleInlineText text={item} /></li>
          ))}
        </ol>,
      )
      orderedItems = []
    }
  }

  function flushListsForBulletOnly() {
    if (bulletItems.length) {
      elements.push(
        <ul key={`bullets-${elements.length}`} className="list-disc space-y-2 ps-6 text-lg leading-8 text-parchment/78">
          {bulletItems.map((item, index) => (
            <li key={`${item}-${index}`}><ArticleInlineText text={item} /></li>
          ))}
        </ul>,
      )
      bulletItems = []
    }
  }

  flushParagraph()
  flushLists()

  return <div className="space-y-5">{elements}</div>
}

function AllArticlesPage({
  articles,
  onOpenArticle,
  onShareArticle,
}: {
  articles: ArticleContentLocale
  onOpenArticle: (index: number) => void
  onShareArticle: (index: number) => void
}) {
  return (
    <section className="min-h-screen px-5 pb-24 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-6xl">
        <a
          href="#articles"
          className="mb-8 inline-flex rounded-full border border-white/15 px-5 py-2 text-sm text-parchment/70 transition-colors hover:border-gold/50 hover:text-gold-300"
        >
          ← Back
        </a>
        <div className="max-w-3xl">
          
          <h1 className="mt-5 font-display text-4xl font-semibold text-parchment md:text-5xl">
            {articles.allTitle}
          </h1>
          <p className="mt-4 text-lg leading-loose text-parchment/65">{articles.body}</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.articles.map((article, index) => (
            <article
              key={`all-${index}-${article.title}`}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={article.image}
                  alt={article.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-3 text-xs text-parchment/50">
                  <span className="text-gold-300">{article.category}</span>
                  <span>{article.date}</span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-semibold leading-tight text-parchment">
                  {article.title}
                </h2>
                <p className="mt-3 leading-7 text-parchment/62">{article.excerpt}</p>
                <button
                  type="button"
                  onClick={() => onOpenArticle(index)}
                  className="mt-5 rounded-full border border-gold/30 px-4 py-2 text-sm text-gold-300 transition-colors hover:bg-gold hover:text-ink"
                >
                  {articles.read}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function DonationsPage({ settings, language }: { settings: DonationSettings; language: Language }) {
  const [status, setStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [copied, setCopied] = useState('')
  const [proofName, setProofName] = useState('')
  const [proofPreview, setProofPreview] = useState('')
  const copy =
    language === 'ar'
      ? {
          kicker: 'ادعم الرسالة',
          title: settings.title,
          intro: settings.intro,
          bankTransferTo: 'التحويل البنكي إلى',
          transferReason: 'سبب التحويل',
          copied: 'تم النسخ',
          copyIban: 'نسخ IBAN',
          thankYou: 'شكراً لك',
          donationDetailsTitle: 'أرسل تفاصيل تبرعك',
          donationDetailsIntro: 'بعد التحويل، املأ البيانات التالية ليساعدنا ذلك في مراجعة التبرع والتواصل معك عند الحاجة.',
          fullName: 'الاسم الكامل',
          phone: 'رقم التليفون',
          email: 'البريد الإلكتروني',
          donationImage: 'صورة التبرع',
          optional: 'اختياري',
          uploadHint: 'ارفع صورة التحويل — JPG أو PNG حتى 2.5MB',
          imageReady: 'تم اختيار الصورة وجاهزة للإرسال',
          sending: 'جار الإرسال...',
          submit: 'إرسال بيانات التبرع',
          submitted: 'تم استلام بيانات التبرع، شكرًا لمساهمتك.',
          submitError: 'تعذر إرسال البيانات الآن.',
          partnerKicker: 'شريكنا الداعم',
          partnerTitle: 'بدعم من شريكنا',
          partnerAlt: 'لايتهاوس للإرسالية العربية - الشريك الراعي',
        }
      : language === 'de'
        ? {
            kicker: 'Unterstütze die Mission',
            title: settings.translations?.de?.title || settings.title,
            intro: settings.translations?.de?.intro || settings.intro,
            bankTransferTo: 'Banküberweisung an',
            transferReason: 'Verwendungszweck',
            copied: 'Kopiert',
            copyIban: 'IBAN kopieren',
            thankYou: 'Vielen Dank',
            donationDetailsTitle: 'Spendenangaben senden',
            donationDetailsIntro: 'Fülle nach der Überweisung die folgenden Angaben aus, damit wir deine Spende prüfen und dich bei Bedarf kontaktieren können.',
            fullName: 'Vollständiger Name',
            phone: 'Telefonnummer',
            email: 'E-Mail-Adresse',
            donationImage: 'Spendenbeleg',
            optional: 'optional',
            uploadHint: 'Überweisungsbeleg hochladen — JPG oder PNG, bis zu 2,5 MB',
            imageReady: 'Bild ausgewählt und zum Senden bereit',
            sending: 'Wird gesendet...',
            submit: 'Spendenangaben senden',
            submitted: 'Deine Spendenangaben wurden empfangen. Vielen Dank für deine Unterstützung.',
            submitError: 'Die Angaben konnten derzeit nicht gesendet werden.',
            partnerKicker: 'Unser Förderpartner',
            partnerTitle: 'Unterstützt von unserem Partner',
            partnerAlt: 'Lighthouse Arabische Mission - Förderpartner',
          }
        : {
            kicker: 'Support the mission',
            title: settings.translations?.en?.title || settings.title,
            intro: settings.translations?.en?.intro || settings.intro,
            bankTransferTo: 'Bank transfer to',
            transferReason: 'Reason for transfer',
            copied: 'Copied',
            copyIban: 'Copy IBAN',
            thankYou: 'Thank you',
            donationDetailsTitle: 'Submit your donation details',
            donationDetailsIntro: 'After completing the transfer, fill in the details below so we can review your donation and contact you if needed.',
            fullName: 'Full name',
            phone: 'Phone number',
            email: 'Email address',
            donationImage: 'Donation receipt',
            optional: 'optional',
            uploadHint: 'Upload your transfer receipt — JPG or PNG, up to 2.5 MB',
            imageReady: 'Image selected and ready to submit',
            sending: 'Sending...',
            submit: 'Submit donation details',
            submitted: 'Your donation details have been received. Thank you for your support.',
            submitError: 'Could not submit your details right now.',
            partnerKicker: 'Our supporting partner',
            partnerTitle: 'Supported by our partner',
            partnerAlt: 'Lighthouse Arabische Mission - supporting partner',
          }

  return (
    <main className="min-h-screen px-5 pb-24 pt-32 md:px-10 md:pt-40">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          
          <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-parchment md:text-6xl">{copy.title}</h1>
          <p className="mt-5 text-lg leading-loose text-parchment/70">{copy.intro}</p>
        </div>

        <div className="mt-12 grid max-w-2xl gap-5">
          {settings.numbers.map((item) => (
            <div key={`${item.label}-${item.number}`} className="rounded-[1.75rem] border border-gold/25 bg-white/[0.04] p-6 transition-colors hover:border-gold/60">
              <p className="text-sm font-semibold text-gold-300">{copy.bankTransferTo}</p>
              <p className="mt-3 font-display text-2xl font-semibold text-parchment">{item.label}</p>
              <p className="mt-6 text-xs uppercase tracking-[0.2em] text-parchment/50">IBAN</p>
              <p className="mt-2 break-words font-latin text-xl tracking-wide text-parchment sm:text-2xl" dir="ltr">{item.number}</p>
              <p className="mt-5 text-xs uppercase tracking-[0.2em] text-parchment/50">{copy.transferReason}</p>
              <p className="mt-2 text-base text-parchment/80">{item.note.replace(/^Reason for transfer:\s*/i, '')}</p>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(item.number); setCopied(item.number); window.setTimeout(() => setCopied(''), 1800) }} className="mt-5 min-h-11 rounded-full border border-gold/35 px-4 py-2 text-sm text-gold-300 transition-colors hover:bg-gold hover:text-ink">{copied === item.number ? copy.copied : copy.copyIban}</button>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <p className="font-latin text-xs uppercase tracking-[0.28em] text-gold-300">{copy.thankYou}</p>
            <h2 className="mt-4 font-display text-3xl font-semibold text-parchment">{copy.donationDetailsTitle}</h2>
            <p className="mt-4 leading-8 text-parchment/60">{copy.donationDetailsIntro}</p>
          </div>
          <form className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 md:p-8" onSubmit={async (event) => { event.preventDefault(); const form = event.currentTarget; setSubmitting(true); setStatus(''); try { await submitContactMessage(form, language); form.reset(); setProofName(''); setProofPreview(''); setStatus(copy.submitted); } catch (error) { setStatus(error instanceof Error ? error.message : copy.submitError); } finally { setSubmitting(false) } }}>
            <input type="hidden" name="type" value="donation" />
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block"><span className="mb-2 block text-sm text-parchment/70">{copy.fullName}</span><input required name="name" className="w-full rounded-xl border border-white/12 bg-ink/70 px-4 py-3 text-parchment outline-none focus:border-gold/60" /></label>
              <label className="block"><span className="mb-2 block text-sm text-parchment/70">{copy.phone}</span><input required name="phone" type="tel" dir="ltr" className="w-full rounded-xl border border-white/12 bg-ink/70 px-4 py-3 text-parchment outline-none focus:border-gold/60" /></label>
              <label className="block md:col-span-2"><span className="mb-2 block text-sm text-parchment/70">{copy.email}</span><input required name="email" type="email" dir="ltr" className="w-full rounded-xl border border-white/12 bg-ink/70 px-4 py-3 text-parchment outline-none focus:border-gold/60" /></label>
              <label className="block md:col-span-2"><span className="mb-2 block text-sm text-parchment/70">{copy.donationImage} <span className="text-parchment/40">({copy.optional})</span></span><span className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gold/35 bg-ink/50 px-4 py-3 text-sm text-parchment/60 transition-colors hover:border-gold/70 hover:text-gold-300"><IconUpload className="h-5 w-5 flex-none" />{proofName ? <span className="min-w-0 flex-1 truncate text-gold-300" title={proofName}>{proofName}</span> : <span className="flex-1">{copy.uploadHint}</span>}<input name="donationProof" type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; setProofName(file?.name || ''); setProofPreview(file ? URL.createObjectURL(file) : '') }} /></span>{proofPreview && <span className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-ink/50 p-2"><img src={proofPreview} alt={copy.donationImage} className="h-14 w-14 rounded-lg object-cover" /><span className="text-xs text-parchment/55">{copy.imageReady}</span></span>}</label>
            </div>
            <button disabled={submitting} type="submit" className="mt-6 min-h-12 w-full rounded-xl bg-gold px-6 py-3.5 font-medium text-ink transition-colors hover:bg-gold-300 disabled:cursor-not-allowed disabled:opacity-60">{submitting ? copy.sending : copy.submit}</button>
            {status && <p role="status" className="mt-4 rounded-xl border border-gold/25 bg-gold/10 px-4 py-3 text-center text-sm text-gold-300">{status}</p>}
          </form>
        </div>

        <section className="mt-16 px-4 py-6 text-center" aria-label={copy.partnerTitle}>
          <p className="font-latin text-xs uppercase tracking-[0.3em] text-gold-300/75">{copy.partnerKicker}</p>
          <p className="mt-3 font-display text-xl font-semibold text-parchment">{copy.partnerTitle}</p>
          <img src="/lighthouse-sponsor.png" alt={copy.partnerAlt} className="mx-auto mt-7 h-auto max-h-32 w-full max-w-md object-contain brightness-0 invert opacity-90" />
        </section>
      </div>
    </main>
  )
}

function AdminInput({
  label,
  value,
  onChange,
  textarea = false,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  textarea?: boolean
  type?: string
}) {
  const className =
    'w-full rounded-xl border border-white/12 bg-ink/70 px-4 py-3 text-parchment placeholder:text-parchment/35 outline-none transition-colors focus:border-gold/60'

  return (
    <label className="block">
      <span className="mb-2 block text-sm text-parchment/65">{label}</span>
      {textarea ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} className={className} />
      ) : (
        <input type={type} value={value} onChange={(event) => onChange(event.target.value)} className={className} />
      )}
    </label>
  )
}

function MultilingualInput({
  label,
  getValue,
  onChange,
  textarea = false,
}: {
  label: string
  getValue: (language: Language) => string
  onChange: (language: Language, value: string) => void
  textarea?: boolean
}) {
  return (
    <fieldset className="grid gap-3 rounded-2xl border border-white/10 p-4">
      <legend className="px-2 text-sm font-semibold text-gold-300">{label}</legend>
      {(['ar', 'en', 'de'] as Language[]).map((language) => (
        <AdminInput
          key={language}
          label={`${language === 'ar' ? 'العربية' : language === 'en' ? 'English' : 'Deutsch'} (${language.toUpperCase()})`}
          value={getValue(language)}
          textarea={textarea}
          onChange={(value) => onChange(language, value)}
        />
      ))}
    </fieldset>
  )
}

export default function App({ initialContent = null, initialLanguage = 'en', preview = false, resetToken }: { initialContent?: Partial<CmsContent> | null; initialLanguage?: Language; preview?: boolean;resetToken?:string }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [step, setStep] = useState(0)
  const [autoplay, setAutoplay] = useState(true)
  const [pillar, setPillar] = useState(0)
  const [pillarAuto, setPillarAuto] = useState(true)
  const [language, setLanguageState] = useState<Language>(initialLanguage)
  useEffect(()=>{const urlLanguage=new URL(window.location.href).searchParams.get('lang');if(!urlLanguage){const saved=window.localStorage.getItem('tma-language');if(saved==='ar'||saved==='de'||saved==='en')setLanguageState(saved)}},[])
  const setLanguage=(value:Language)=>{setLanguageState(value);window.localStorage.setItem('tma-language',value);const url=new URL(window.location.href);url.searchParams.set('lang',value);window.history.replaceState(null,'',url)}
  const [selectedArticle, setSelectedArticle] = useState<number | null>(null)
  const [articleShareStatus, setArticleShareStatus] = useState('')
  const [showAllArticles, setShowAllArticles] = useState(false)
  const [showDonations, setShowDonations] = useState(false)
  const [activePage, setActivePage] = useState<'home' | 'articles' | 'daily-devotional' | 'new-heavens' | 'events' | 'contact' | 'courses'>('home')
  const [searchOpen, setSearchOpen] = useState(false)
  const [registerOpen, setRegisterOpen] = useState(Boolean(resetToken))
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [cms, setCms] = useState<CmsContent>(() => hydrateCms(initialContent))
  const [contactStatus, setContactStatus] = useState('')
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const copy = cms.translations[language]
  const text = language === 'ar' ? { courses: 'الدورات', apply: 'التسجيل', donate: 'تبرّع', search: 'بحث', menu: 'القائمة', explore: 'استكشف الأكاديمية', about: 'التعليم والتدريب والإرسالية', aboutBody: 'أكاديمية متخصصة في التعليم والتدريب والتأهيل الكتابي لإعداد قادة وخدام مؤهلين لخدمة الكنيسة والإرسالية في أوروبا والعالم.', resources: 'موارد الحياة الروحية', more: 'اقرأ المزيد', skip: 'انتقل إلى المحتوى' } : language === 'de' ? { courses: 'Kurse', apply: 'Bewerben', donate: 'Spenden', search: 'Suche', menu: 'Menü', explore: 'Die Akademie entdecken', about: 'Bildung, Training und Mission', aboutBody: 'Eine Akademie für biblische Bildung und Ausbildung von Leitern und Mitarbeitenden für Gemeinde und Mission in Europa und weltweit.', resources: 'Geistliche Ressourcen', more: 'Mehr erfahren', skip: 'Zum Inhalt springen' } : { courses: 'Courses', apply: 'Apply', donate: 'Donate', search: 'Search', menu: 'Menu', explore: 'Explore the Academy', about: 'Education, training and mission', aboutBody: 'An academy dedicated to biblical education, training and equipping leaders and servants for the Church and its mission in Europe and the world.', resources: 'Resources for spiritual life', more: 'Learn more', skip: 'Skip to content' }
  const visibilityFor: Record<string,string> = {'#articles':'articleContent','#daily-devotional':'dailyDevotional','#new-heavens':'openHeavens'}
  const visible = (href:string) => !visibilityFor[href] || cms.visibility?.[visibilityFor[href]]?.website !== false
  const pageNav = [...(copy?.nav ?? nav), {href:'#courses',label:text.courses}].filter(item=>visible(item.href))
  const pageSteps = (copy ? steps.map((item, index) => ({ ...item, ...copy.steps[index] })) : steps).map(
    (item, index) => {
      const configured = cms.programItems[index]
      const localized = configured
        ? getLocalizedCopy(configured, configured.translations, language)
        : null
      return {
        ...item,
        tag: localized?.tag || item.tag,
        title: localized?.title || item.title,
        body: localized?.description || item.body,
        verse: localized?.verse || item.verse,
        image: configured?.image || cms.stepImages[index] || item.image,
      }
    },
  )
  const pagePillars = copy ? pillars.map((item, index) => ({ ...item, ...copy.pillars[index] })) : pillars
  const pageProfile = copy ? profile.map((item, index) => ({ ...item, ...copy.profile[index] })) : profile
  const pageValues = copy ? values.map((item, index) => ({ ...item, ...copy.values[index] })) : values
  const pageMarks = copy ? marks.map((item, index) => ({ ...item, ar: copy.mottoArabic[index] })) : marks
  const pageProgramRows = copy?.programRows
  const articleCopy = cms.articleContent[language]
  const articles = {
    ...articleCopy,
    articles: articleCopy.articles.map((article) => {
      const topicId = 'topicId' in article ? article.topicId : undefined
      const topic = cms.articleTopics.find((item) => item.id === topicId)
      return topic ? { ...article, category: getArticleTopicCopy(topic, language).title } : article
    }),
  }
  const openArticle = selectedArticle === null ? null : articles.articles[selectedArticle]
  const dir = language === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [cms, language])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  useEffect(() => {
    if(preview)return
    fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ action: 'publicContent' }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data?.ok && data.content) {
          setCms(hydrateCms(data.content))
        }
      })
      .catch(() => undefined)
  }, [preview])

  useEffect(() => {
    if(preview)return
    fetch('/api/auth')
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setCurrentUser(d.user)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    const syncHash = () => {
      const h = window.location.hash
      if (h === '#admin') {
        window.location.hash = '#top'
        return
      }
      setShowAllArticles(h === '#all-articles')
      setShowDonations(h === '#donations')
      if (!visible(h === '#all-articles' || h.startsWith('#article/') ? '#articles' : h)) { window.location.hash = '#top'; return }
      if (h.startsWith('#article/')) {
        const slug = decodeURIComponent(h.slice('#article/'.length))
        const index = articles.articles.findIndex((article, articleIndex) => getArticleSlug(article, articleIndex) === slug)
        setActivePage('articles')
        setSelectedArticle(index >= 0 ? index : null)
        if (index < 0) setArticleShareStatus(language === 'ar' ? 'المقال غير موجود.' : language === 'de' ? 'Artikel nicht gefunden.' : 'Article not found.')
        return
      }
      setSelectedArticle(null)
      if (h === '#courses') setActivePage('courses')
      else if (h === '#articles') setActivePage('articles')
      else if (h === '#daily-devotional') setActivePage('daily-devotional')
      else if (h === '#new-heavens') setActivePage('new-heavens')
      else if (h === '#events') setActivePage('events')
      else if (h === '#contact') setActivePage('contact')
      else if (!h || h === '#top' || h === '#about' || h === '#program' || h === '#pillars' || h === '#profile' || h === '#values') {
        setActivePage('home')
      }
    }
    syncHash()
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [cms, language])

  const navigateTo = (hash: string) => {
    window.location.hash = hash
    if (hash === '#top' || hash === '#courses' || hash === '#articles' || hash === '#daily-devotional' || hash === '#new-heavens' || hash === '#events' || hash === '#contact' || hash === '#donations' || hash === '#admin') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const openArticleByIndex = (index: number) => {
    const article = articles.articles[index]
    if (!article) return
    setArticleShareStatus('')
    setSelectedArticle(index)
    window.location.hash = `article/${encodeURIComponent(getArticleSlug(article, index))}`
  }

  const shareArticleByIndex = async (index: number) => {
    const article = articles.articles[index]
    if (!article) return
    const url = new URL(window.location.href)
    url.searchParams.set('lang', language)
    url.hash = `article/${encodeURIComponent(getArticleSlug(article, index))}`

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(url.toString())
      setArticleShareStatus(language === 'ar' ? 'تم نسخ رابط المقال.' : language === 'de' ? 'Artikellink kopiert.' : 'Article link copied.')
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = url.toString()
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      textarea.remove()
      setArticleShareStatus(
        copied
          ? (language === 'ar' ? 'تم نسخ رابط المقال.' : language === 'de' ? 'Artikellink kopiert.' : 'Article link copied.')
          : (language === 'ar' ? 'تعذر نسخ الرابط. انسخه من شريط العنوان.' : language === 'de' ? 'Link konnte nicht kopiert werden.' : 'Could not copy the link.')
      )
    }
  }

  const closeArticle = () => {
    setSelectedArticle(null)
    setArticleShareStatus('')
    if (window.location.hash.startsWith('#article/')) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#articles`)
      setActivePage('articles')
    }
  }

  // Gently walk the visitor through the journey until they take control.
  useEffect(() => {
    if (!autoplay) return
    const id = window.setTimeout(
      () => setStep((s) => (s + 1) % pageSteps.length),
      5200,
    )
    return () => window.clearTimeout(id)
  }, [step, autoplay, pageSteps.length])

  const goTo = (i: number) => {
    setAutoplay(false)
    setStep((i + pageSteps.length) % pageSteps.length)
  }

  const active = pageSteps[step]
  const ActiveIcon = active.icon
  const isLast = step === pageSteps.length - 1

  // Pillar page viewer — auto-pages like a banner until the visitor takes over.
  useEffect(() => {
    if (!pillarAuto) return
    const id = window.setTimeout(() => setPillar((p) => (p + 1) % pagePillars.length), 6000)
    return () => window.clearTimeout(id)
  }, [pillar, pillarAuto, pagePillars.length])

  const goPillar = (i: number) => {
    setPillarAuto(false)
    setPillar((i + pagePillars.length) % pagePillars.length)
  }

  const activePillar = pagePillars[pillar]
  const PillarIcon = activePillar.icon

  return (
    <div dir={dir} lang={language} className="academy-site min-h-screen bg-white font-body text-ink">
      {/* ---------------------------------------------------------- Nav */}
      <a className="academy-skip-link" href="#main-content">{text.skip}</a>
      <header className={`academy-header${scrolled ? ' academy-header-scrolled' : ''}`}>
        <div className="academy-header-inner">
          <a href="#top" className="academy-brand" aria-label="Timotheus Mission Academy" onClick={() => setOpen(false)}><img src="/logo.png" alt="" width="48" height="48"/><span><strong>TMA</strong><small>Timotheus Missionsakademie</small></span></a>
          <nav className="academy-desktop-nav" aria-label={text.menu}>{pageNav.map(item=><a href={item.href} key={item.href} onClick={()=>navigateTo(item.href)} aria-current={item.href===`#${activePage}`?'page':undefined}>{item.label}</a>)}</nav>
          <div className="academy-header-actions">
            <button type="button" className="academy-icon-button" onClick={()=>setSearchOpen(true)} aria-label={text.search}><svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg></button>
            <div className="academy-language" aria-label={language === 'ar' ? 'اللغة' : language === 'de' ? 'Sprache' : 'Language'}>{(['ar','en','de'] as Language[]).map(locale=><button key={locale} type="button" onClick={()=>setLanguage(locale)} aria-pressed={language===locale}>{locale.toUpperCase()}</button>)}</div>
            <a className="academy-donate" href="#donations" onClick={()=>navigateTo('#donations')}>{text.donate}</a>
            <button className="academy-button academy-button-primary academy-header-apply" type="button" onClick={()=>setRegisterOpen(true)}>{currentUser?currentUser.name.split(' ')[0]:text.apply}</button>
            <button className="academy-icon-button academy-menu-toggle" type="button" onClick={()=>setOpen(value=>!value)} aria-expanded={open} aria-controls="academy-mobile-menu" aria-label={text.menu}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{open?<path d="m6 6 12 12M18 6 6 18"/>:<path d="M4 6h16M4 12h16M4 18h16"/>}</svg></button>
          </div>
        </div>
        {open&&<nav id="academy-mobile-menu" className="academy-mobile-nav" aria-label={text.menu}>{pageNav.map(item=><a href={item.href} key={item.href} onClick={()=>{setOpen(false);navigateTo(item.href)}}>{item.label}</a>)}<a href="#donations" onClick={()=>{setOpen(false);navigateTo('#donations')}}>{text.donate}</a><button type="button" className="academy-button academy-button-primary" onClick={()=>{setOpen(false);setRegisterOpen(true)}}>{text.apply}</button><div className="academy-language" aria-label="Language">{(['ar','en','de'] as Language[]).map(locale=><button type="button" key={locale} aria-pressed={language===locale} onClick={()=>setLanguage(locale)}>{locale.toUpperCase()}</button>)}</div></nav>}
      </header>
      <main id="main-content" tabIndex={-1}>
      {preview&&<div role="status" className="academy-admission-status">{language==='ar'?'معاينة المسودة':language==='de'?'Entwurfsvorschau':'Draft preview'}</div>}

      {showDonations ? (
        <div className="bg-ink text-parchment">
          <DonationsPage settings={cms.donationSettings} language={language} />
        </div>
      ) : showAllArticles || activePage === 'articles' ? (
        <TopicArticles
          topics={cms.articleTopics}
          articles={articles.articles}
          language={language}
          onOpenArticle={openArticleByIndex}
          onShareArticle={shareArticleByIndex}
          onBackHome={() => navigateTo('#top')}
        />
      ) : activePage === 'daily-devotional' ? (
        <DailyDevotionalView
          devotional={cms.dailyDevotional}
          language={language}
          onBackHome={() => navigateTo('#top')}
        />
      ) : activePage === 'contact' ? (
        <ContactUsView
          contact={cms.contactInfo}
          language={language}
          onBackHome={() => navigateTo('#top')}
        />
      ) : activePage === 'new-heavens' ? (
        <OpenHeavensView
          config={cms.openHeavens}
          language={language}
          onBackHome={() => navigateTo('#top')}
        />
      ) : activePage === 'courses' ? (
        <AcademyCatalog language={language} user={currentUser} onApply={()=>setRegisterOpen(true)} />
      ) : activePage === 'events' ? (
        <EventsView
          events={cms.events}
          language={language}
          onBackHome={() => navigateTo('#top')}
        />
      ) : (
        <>
      {/* ---------------------------------------------------------- Video Hero */}
      <VideoHero config={cms.heroVideo} language={language} onApply={()=>setRegisterOpen(true)} />

      <section className="academy-overview">
        <div className="academy-container academy-overview-inner">
          <div className="academy-about-copy"><h2>{text.about}</h2><p>{text.aboutBody}</p><a href="#about" className="academy-text-button">{text.more}<ArrowIcon /></a></div>
          <div className="academy-program-overview"><div className="academy-section-heading"><h2>{cms.studyProgramHeading[language]}</h2><a href="#courses" className="academy-text-button">{text.courses}<ArrowIcon /></a></div><div className="academy-study-grid">{cms.studyProgramCards.map(track=><a href="#program" key={track.id} className="academy-study-card"><img src={track.image} alt="" loading="lazy" onError={event=>{if(!event.currentTarget.src.endsWith('/images/about-bible.jpg'))event.currentTarget.src='/images/about-bible.jpg'}}/><span>{track.title[language]||track.title.en}<ArrowIcon /></span></a>)}</div></div>
        </div>
      </section>
      <section className="academy-resource-section"><div className="academy-container"><h2>{text.resources}</h2><div className="academy-resource-grid">{[{href:'#events',image:'/images/events-hall.jpg'},{href:'#new-heavens',image:'/images/hero-journey.jpg'},{href:'#daily-devotional',image:'/images/devotional-pray.jpg'},{href:'#articles',image:'/images/articles-tomb.jpg'}].filter(item=>visible(item.href)).map(item=><a className="academy-resource" href={item.href} key={item.href}><img src={item.image} alt="" loading="lazy"/><span>{pageNav.find(navItem=>navItem.href===item.href)?.label}<ArrowIcon /></span></a>)}</div></div></section>

      <section className="academy-journey relative overflow-hidden border-t border-ink/10 bg-parchment/50 px-5 pb-20 pt-20 md:px-10">
        <div className="relative mx-auto max-w-6xl text-center">
          <h2 className="mx-auto max-w-3xl font-display text-3xl font-bold leading-[1.3] text-ink md:text-5xl">
            {copy.heroTitlePrefix} <span className="text-gold">{copy.heroTitleAccent}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-loose text-ink/70">
            {copy?.heroBody ?? 'أربع خطواتٍ بسيطة تأخذك من النداء الأول إلى الإرسال. تنقّل بينها واكتشف الرحلة.'}
          </p>
        </div>

        {/* step rail */}
        <div className="relative mx-auto mt-12 max-w-4xl">
          <div className="absolute right-0 left-0 top-5 h-px bg-ink/15" />
          <div
            className="absolute start-0 top-5 h-px bg-gold transition-all duration-500"
            style={{ width: `${(step / (steps.length - 1)) * 100}%` }}
          />
          <ol className="relative flex justify-between">
            {pageSteps.map((s, i) => {
              const done = i <= step
              return (
                <li key={s.tag} className="flex flex-col items-center gap-3">
                  <button
                    onClick={() => goTo(i)}
                    aria-label={s.title}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-bold transition-all duration-300 ${
                      done
                        ? 'border-gold bg-gold text-ink shadow'
                        : 'border-ink/20 bg-white text-ink/50 hover:border-gold'
                    } ${i === step ? 'scale-110 shadow-lg shadow-gold/25' : ''}`}
                  >
                    {language === 'ar' ? ['١', '٢', '٣', '٤'][i] : i + 1}
                  </button>
                  <span
                    className={`hidden text-xs font-semibold transition-colors sm:block ${
                      i === step ? 'text-ink' : 'text-ink/50'
                    }`}
                  >
                    {s.tag}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>

        {/* active step card */}
        <div className="relative mx-auto mt-12 max-w-5xl overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-xl">
          <div className="grid md:grid-cols-2">
            {/* image */}
            <div className="relative min-h-[16rem] bg-parchment md:min-h-[26rem]">
              <img
                key={active.image}
                src={active.image}
                alt={active.alt}
                className="absolute inset-0 h-full w-full animate-[fade_0.6s_ease] object-cover"
                style={{ animationName: 'fade' }}
              />
              <div className="absolute bottom-4 start-4 flex items-center gap-2 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-bold text-gold-300 backdrop-blur">
                <ActiveIcon className="h-4 w-4" />
                {active.tag}
              </div>
            </div>

            {/* content */}
            <div key={step} className="flex animate-[fade_0.5s_ease] flex-col justify-center p-8 md:p-12">
              <p className="font-latin text-xs font-bold tracking-[0.3em] text-gold">
                {String(step + 1).padStart(2, '0')} / 0{steps.length}
              </p>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink md:text-4xl">
                {active.title}
              </h2>
              <p className="mt-5 leading-loose text-ink/75">{active.body}</p>
              <p className="mt-5 flex items-center gap-3 font-scripture text-lg italic text-ink/80">
                <span className="h-px w-6 bg-gold" />
                {active.verse}
              </p>

              {/* controls */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => goTo(step - 1)}
                  disabled={step === 0}
                  className="rounded-full border border-ink/20 px-5 py-2.5 text-sm font-semibold text-ink/80 transition-colors enabled:hover:border-gold enabled:hover:bg-gold-100/50 disabled:opacity-30"
                >
                  <ArrowIcon backwards /> {(copy?.previous ?? 'السابق').replace(/[←→]/g,'').trim()}
                </button>
                {isLast ? (
                  <a
                    href="#program"
                    className="rounded-full bg-gradient-to-l from-gold to-gold-300 px-6 py-2.5 text-sm font-bold text-ink shadow transition-transform hover:scale-105"
                  >
                    {(copy?.startNow ?? 'ابدأ رحلتك الآن').replace(/[←→]/g,'').trim()} <ArrowIcon />
                  </a>
                ) : (
                  <button
                    onClick={() => goTo(step + 1)}
                    className="rounded-full bg-gradient-to-l from-gold to-gold-300 px-6 py-2.5 text-sm font-bold text-ink shadow transition-transform hover:scale-105"
                  >
                    {(copy?.nextStep ?? 'الخطوة التالية').replace(/[←→]/g,'').trim()} <ArrowIcon />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* quick stats */}
        <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-3 gap-6 border-t border-ink/10 pt-8 text-center">
          {(copy?.stats ?? [
            ['سنتان', 'برنامج مكثّف'],
            ['٧', 'أبعاد للتشكيل'],
            ['أوروبا', 'خدمة عربية'],
          ]).map(([n, l]) => (
            <div key={l}>
              <dt className="font-display text-3xl font-bold text-ink">{n}</dt>
              <dd className="mt-1 text-sm font-medium text-ink/60">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------------------------------------------------------- About */}
      <section id="about" className="border-t border-ink/10 px-5 py-24 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-start">
          <div>
            
            <h2 className="mt-5 font-display text-3xl font-semibold text-ink md:text-4xl">
              {copy?.aboutTitle ?? 'من نحن'}
            </h2>
          </div>
          <div className="space-y-6 text-lg leading-loose text-ink/70">
            <p>
              {copy?.aboutBody1 ?? (
                <>
                  أكاديمية تيموثاوس <span className="font-latin text-gold">(TMA)</span> هي منصةٌ
                  تعليميةٌ وتدريبيةٌ وإرسالية، تهدف إلى إعداد وتأهيل وتمكين خدام وقادة الكنائس في أوروبا
                  على أساس الكتاب المقدس، لتأثيرٍ فاعلٍ في الكنيسة والمجتمع.
                </>
              )}
            </p>
            <p className="text-ink/70">
              {copy?.aboutBody2 ??
                'نؤمن أن التلمذة الحقيقية تُصنع في العلاقات — كما تلمذ بولس تيموثاوس — لا في القاعات وحدها. لذلك نجمع بين العمق الكتابي والتدريب العملي والمرافقة الشخصية على مدار البرنامج.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {(copy?.aboutTags ?? ['تعليم كتابي محافظ', 'تدريب عملي وتطبيقي', 'تنمية روحية وشخصية', 'بناء قادة أمناء']).map(
                (t) => (
                  <span
                    key={t}
                    className="rounded-full border border-gold/20 bg-white shadow-sm px-4 py-2 text-sm text-ink/70"
                  >
                    {t}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Pillars */}
      <section
        id="pillars"
        className="relative border-t border-ink/10 bg-parchment/50 px-5 py-24 md:px-10"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center text-center">
            
            <h2 className="mt-5 font-display text-3xl font-semibold text-ink md:text-4xl">
              {copy?.pillarsHeading ?? 'ما الذي يقودنا'}
            </h2>
          </div>

          {/* page viewer tabs */}
          <div className="mt-12 flex justify-center gap-2 sm:gap-3">
            {pagePillars.map((p, i) => (
              <button
                key={p.key}
                onClick={() => goPillar(i)}
                className={`rounded-full px-5 py-2 text-sm transition-colors sm:px-7 sm:py-2.5 ${
                  i === pillar
                    ? 'bg-gold text-ink'
                    : 'border border-ink/15 text-ink/70 hover:border-gold/50 hover:text-gold'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* page viewer stage */}
          <div className="bg-navy-panel relative mt-8 overflow-hidden rounded-[2rem] border border-gold/25 text-white shadow-xl">
            <div
              key={pillar}
              className="grid animate-[fade_0.5s_ease] gap-8 p-8 md:grid-cols-[auto_1fr] md:items-center md:gap-12 md:p-14"
            >
              <div className="flex flex-col items-center gap-4 md:items-start">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-gold/35 bg-gold/15 text-gold-300">
                  <PillarIcon className="h-12 w-12" />
                </div>
                <p className="font-latin text-sm tracking-[0.3em] text-gold-300/80">
                  {String(pillar + 1).padStart(2, '0')} / 0{pagePillars.length}
                </p>
              </div>
              <div>
                <h3 className="font-display text-3xl font-bold text-white md:text-4xl">
                  {activePillar.label}
                </h3>
                <p className="mt-5 text-lg leading-loose text-white/85">{activePillar.body}</p>
              </div>
            </div>

            {/* controls */}
            <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
              <button
                onClick={() => goPillar(pillar - 1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-gold hover:text-gold-300"
                aria-label={language === 'ar' ? 'السابق' : 'Previous'}
              >
                <ArrowIcon backwards />
              </button>
              <div className="flex gap-2">
                {pagePillars.map((p, i) => (
                  <button
                    key={p.key}
                    onClick={() => goPillar(i)}
                    aria-label={p.label}
                    className={`h-1.5 rounded-full transition-all ${
                      i === pillar ? 'w-8 bg-gold' : 'w-3 bg-white/25 hover:bg-white/45'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => goPillar(pillar + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-gold hover:text-gold-300"
                aria-label={language === 'ar' ? 'التالي' : 'Next'}
              >
                <ArrowIcon />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- Motto */}
      <section className="relative overflow-hidden px-5 py-20 md:px-10">
        <div className="bg-navy-panel mx-auto max-w-5xl rounded-[2rem] border border-gold/30 px-6 py-12 text-center text-white shadow-xl md:px-16">
          
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {pageMarks.map((m) => {
              const Icon = m.icon
              return (
                <div key={m.letter} className="flex flex-col items-center">
                  <div className="relative flex h-16 w-16 items-center justify-center">
                    <span className="font-display text-5xl font-bold text-gold/25">{m.letter}</span>
                    <Icon className="absolute h-7 w-7 text-gold-300" />
                  </div>
                  <p className="mt-3 text-lg font-semibold text-white">{m.ar}</p>
                </div>
              )
            })}
          </div>
          <div className="mx-auto mt-10 h-px w-24 bg-gold/40" />
          <p className="mt-6 font-scripture text-2xl italic tracking-wide text-gold-300" dir="ltr">
            We Train. We Activate. We Send.
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------- Profile */}
      <section id="profile" className="border-t border-ink/10 px-5 py-24 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            
            <h2 className="mt-5 font-display text-3xl font-semibold text-ink md:text-4xl">
              {copy?.profileHeading ?? 'خادمٌ مثل تيموثاوس هو شخص…'}
            </h2>
            <p className="mt-4 leading-loose text-ink/70">
              {copy?.profileIntro ?? 'سبعة أبعادٍ متكاملة نعمل على تشكيلها في كل دارس، حتى يخرج خادماً أميناً وقائداً ناضجاً.'}
            </p>
          </div>

          <div className="academy-formation-list">
            {pageProfile.map(p=>{const Icon=p.icon;return <div className="academy-formation-row" key={p.title}><Icon className="h-6 w-6 shrink-0"/><div><h3>{p.title}</h3><p>{p.body}</p></div></div>})}
          </div>
          <p className="academy-formation-close">{copy?.profileClosing ?? 'تشكيلٌ كاملٌ للإنسان — قلباً وعقلاً وشخصيةً وخدمة.'}</p>
        </div>
      </section>

      {/* ---------------------------------------------------------- Values */}
      <section
        id="values"
        className="relative border-t border-ink/10 bg-parchment/50 px-5 py-24 md:px-10"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center text-center">
            
            <h2 className="mt-5 font-display text-3xl font-semibold text-ink md:text-4xl">
              {copy?.valuesHeading ?? 'القيم الأساسية · تخريج خادم'}
            </h2>
          </div>

          <ul className="academy-values-list">
            {pageValues.map(v=>{const Icon=v.icon;return <li key={v.en}><Icon className="h-6 w-6 shrink-0"/><h3>{v.title}</h3></li>})}
          </ul>
          <p className="academy-values-motto" dir="ltr">soli Deo gloria</p>
        </div>
      </section>

      {visible('#articles')&&<ArticlesSection
        articles={articles}
        language={language}
        onOpenArticle={openArticleByIndex}
        onShareArticle={shareArticleByIndex}
      />}

      {/* ---------------------------------------------------------- Program */}
      <section id="program" className="border-t border-ink/10 px-5 py-24 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            
            <h2 className="mt-5 font-display text-3xl font-semibold text-ink md:text-4xl">
              {copy?.programHeading ?? 'وسيلة تحقيق الرؤية'}
            </h2>
            <p className="mt-5 text-lg leading-loose text-ink/70">
              {copy?.programBody ?? (
                <>
                  تتحقق هذه الرؤية من خلال كورساتٍ ومحاضراتٍ بنظامَي الأونلاين عبر منصة
                  <span className="font-latin text-gold"> Microsoft Teams </span>
                  والحضور الفعلي، من خلال مؤتمراتٍ مكثفةٍ على مدار سنتين لبناء العلاقات الحية والتدريب
                  العملي.
                </>
              )}
            </p>

            <div className="mt-9 space-y-4">
              {(pageProgramRows ?? [
                { icon: IconMonitor, t: 'تعلّم أونلاين', d: 'محاضراتٌ حيّة عبر Microsoft Teams طوال العام.' },
                { icon: IconGroup, t: 'مؤتمراتٌ حضورية', d: 'لقاءاتٌ مكثفة لبناء علاقاتٍ حيّة وتدريبٍ عملي.' },
                { icon: IconGlobe, t: 'إرسالٌ وخدمة', d: 'تطبيقٌ ميداني داخل الكنائس المحلية في أوروبا.' },
              ]).map((row, index) => {
                const Icon = ([IconMonitor, IconGroup, IconGlobe][index] ?? IconMonitor) as (props: IconProps) => ReactNode
                return (
                  <div key={row.t} className="flex items-start gap-4">
                    <div className="flex h-11 w-11 flex-none items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-display text-lg text-ink">{row.t}</p>
                      <p className="text-sm leading-relaxed text-ink/70">{row.d}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* enrolment card */}
          <div className="bg-navy-panel rounded-[2rem] border border-gold/30 p-8 text-white shadow-2xl shadow-ink/25 md:p-10">
            <h3 className="font-display text-2xl font-bold text-white">
              {copy?.enrollTitle ?? 'انضمّ إلى دفعة الإعداد القادمة'}
            </h3>
            <p className="mt-3 leading-loose text-white/80">
              {copy?.enrollBody ?? 'سجّل اهتمامك وسيتواصل معك فريق الأكاديمية بتفاصيل القبول والدراسة.'}
            </p>
            <button type="button" onClick={()=>setRegisterOpen(true)} className="academy-button academy-button-primary mt-7 w-full">{language==='ar'?'قدّم طلب الالتحاق':language==='de'?'Jetzt bewerben':'Apply to join'}</button>
            <p className="mt-4 text-center text-xs text-white/70">
              Lehre · Training · Sendung — نُعِدّ. نُدرّب. نُرسِل.
            </p>
          </div>
        </div>
      </section>

        </>
      )}

      </main>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        language={language}
        articles={visible('#articles')?articles.articles:[]}
        topics={visible('#articles')?cms.articleTopics:[]}
        devotional={visible('#daily-devotional')?cms.dailyDevotional:null}
        hiddenPages={Object.keys(visibilityFor).filter(href=>!visible(href))}
        onNavigate={navigateTo}
        onOpenArticle={openArticleByIndex}
      />

      <RegisterModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        language={language}
        user={currentUser}
        onUserChange={setCurrentUser}
        resetToken={resetToken}
      />

      {openArticle && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/80 p-4 backdrop-blur-sm md:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={openArticle.title}
          onClick={closeArticle}
        >
          <article
            className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[2rem] border border-gold/25 bg-ink-800 shadow-2xl shadow-black/60"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative h-64 overflow-hidden md:h-80">
              <img src={openArticle.image} alt={openArticle.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-800 via-ink-800/35 to-transparent" />
              <button
                type="button"
                onClick={closeArticle}
                className="absolute top-5 h-10 w-10 rounded-full border border-white/20 bg-ink/65 text-xl text-parchment backdrop-blur transition-colors hover:border-gold/60 hover:text-gold-300 ltr:right-5 rtl:left-5"
                aria-label={language === 'ar' ? 'إغلاق' : language === 'de' ? 'Schließen' : 'Close'}
              >
                ×
              </button>
              <div className="absolute bottom-0 p-6 md:p-8">
                <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
                  <span className="rounded-full bg-gold px-3 py-1 font-medium text-ink">{openArticle.category}</span>
                  <span className="text-parchment/65">{openArticle.date}</span>
                </div>
                <h2 className="font-display text-3xl font-semibold leading-tight text-parchment md:text-4xl">
                  {openArticle.title}
                </h2>
              </div>
            </div>

            <div className="max-h-[45vh] overflow-y-auto p-6 md:p-8">
              <ArticleFormattedText content={openArticle.content?.trim() || openArticle.excerpt} />
              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={async () => {
                    if (selectedArticle === null) return
                    const url = new URL(window.location.href)
                    url.searchParams.set('lang', language)
                    url.hash = `article/${encodeURIComponent(getArticleSlug(openArticle, selectedArticle))}`
                    try {
                      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
                      await navigator.clipboard.writeText(url.toString())
                      setArticleShareStatus(language === 'ar' ? 'تم نسخ رابط المقال.' : language === 'de' ? 'Artikellink kopiert.' : 'Article link copied.')
                    } catch {
                      const textarea = document.createElement('textarea')
                      textarea.value = url.toString()
                      textarea.style.position = 'fixed'
                      textarea.style.opacity = '0'
                      document.body.appendChild(textarea)
                      textarea.select()
                      const copied = document.execCommand('copy')
                      textarea.remove()
                      setArticleShareStatus(
                        copied
                          ? (language === 'ar' ? 'تم نسخ رابط المقال.' : language === 'de' ? 'Artikellink kopiert.' : 'Article link copied.')
                          : (language === 'ar' ? 'تعذر نسخ الرابط. انسخه من شريط العنوان.' : language === 'de' ? 'Link konnte nicht kopiert werden. Kopieren Sie ihn aus der Adresszeile.' : 'Could not copy the link. Copy it from the address bar.')
                      )
                    }
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-5 py-2.5 text-sm font-bold text-gold-300 transition-colors hover:bg-gold hover:text-ink"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <path d="m8.6 10.6 6.8-4.1M8.6 13.4l6.8 4.1" />
                  </svg>
                  {language === 'ar' ? 'مشاركة المقال' : language === 'de' ? 'Artikel teilen' : 'Share article'}
                </button>
                {articleShareStatus && (
                  <p role="status" className="text-sm font-semibold text-gold-300">{articleShareStatus}</p>
                )}
              </div>
            </div>
          </article>
        </div>
      )}

      {!openArticle && articleShareStatus && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-gold/40 bg-ink px-5 py-3 text-sm font-semibold text-gold-300 shadow-xl"
        >
          {articleShareStatus}
        </div>
      )}

      {/* ---------------------------------------------------------- Footer */}
      <footer className="border-t border-ink/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 py-8 text-center md:flex-row md:justify-between md:px-10 md:text-start">
          <div className="flex items-center gap-3">
            <img src="/lighthouse-sponsor.png" alt="Lighthouse Arabische Mission" className="h-10 w-auto object-contain" />
            <img src="/logo.png" alt="شعار أكاديمية تيموثاوس" className="h-11 w-11 object-contain" />
            <div className="leading-tight">
              <p className="font-latin font-bold tracking-[0.22em] text-ink">TMA</p>
              <p className="text-xs font-semibold text-ink/60">Timotheus Missionsakademie · Europe</p>
            </div>
          </div>

          <p className="font-latin text-xs font-semibold tracking-[0.25em] text-ink/60">
            LEHRE · TRAINING · SENDUNG
          </p>

          <div className="flex flex-col items-center gap-1 md:items-end">
            <a
              href="https://www.tma-academy.eu"
              className="text-sm font-bold text-ink transition-colors hover:text-gold"
              dir="ltr"
            >
              www.tma-academy.eu
            </a>
            <p className="font-scripture text-sm italic text-ink/70" dir="ltr">
              2 Timotheus 2:2
            </p>
          </div>
        </div>
        <p className="mx-auto max-w-7xl border-t border-ink/10 px-5 py-3 text-center text-xs font-medium text-ink/55">
          {copy?.footer ?? `© ${new Date().getFullYear()} أكاديمية تيموثاوس الإرسالية — لخدمة الكنائس العربية في أوروبا.`}
        </p>
        {/* Bottom Sweeping Navy & Gold S-Wave matching Reference Mockups 2, 3 & 4 */}

      </footer>
    </div>
  )
}
