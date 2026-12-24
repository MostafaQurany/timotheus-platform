export type Language = 'ar' | 'en' | 'de'

export type HeroVideoConfig = {
  mode: 'youtube' | 'mp4'
  youtubeUrl: string
  mp4Url: string
  posterUrl: string
  posterFit?: string
  headline: string
  subtitle: string
  appBadgeTitle: string
  appBadgeSub: string
  translations?: Partial<Record<Language, {
    headline: string
    subtitle: string
    appBadgeTitle: string
    appBadgeSub: string
  }>>
}

export type ArticleTopic = {
  id: string
  title: string
  description: string
  image: string
  translations?: Partial<Record<Language, { title: string; description: string }>>
}

export function getArticleTopicCopy(topic: ArticleTopic, language: Language) {
  const translation = topic.translations?.[language]
  return {
    title: translation?.title || topic.title,
    description: translation?.description || topic.description,
  }
}

export function getLocalizedCopy<T extends Record<string, unknown>>(
  base: T,
  translations: Partial<Record<Language, Partial<T>>> | undefined,
  language: Language,
): T {
  const translation = translations?.[language]
  if (!translation) return base
  return { ...base, ...Object.fromEntries(
    Object.entries(translation).filter(([, value]) => value !== undefined && value !== null),
  ) } as T
}

export type DailyDevotional = {
  badge: string
  title: string
  image: string
  paragraphs: string[]
  verse: string
  reference: string
  translations?: Partial<Record<Language, {
    badge: string
    title: string
    paragraphs: string[]
    verse: string
    reference: string
  }>>
}

export type ContactInfo = {
  heading: string
  whatsappLabel: string
  whatsappNumber: string
  emailLabel: string
  emailAddress: string
  socialHeading: string
  facebookUrl: string
  instagramUrl: string
  tiktokUrl: string
  youtubeUrl: string
  translations?: Partial<Record<Language, {
    heading: string
    whatsappLabel: string
    emailLabel: string
    socialHeading: string
  }>>
}

export type UserProfile = {
  id: string
  name: string
  email: string
  createdAt: string
}

export type OpenHeavensConfig = {
  title: string
  subtitle: string
  description: string
  verse: string
  image: string
  videoUrl: string
  translations?: Partial<Record<Language, {
    title: string
    subtitle: string
    description: string
    verse: string
  }>>
}

export type TimotheusEvent = {
  id: string
  title: string
  date: string
  location: string
  description: string
  link: string
  image: string
  videoUrl: string
  translations?: Partial<Record<Language, {
    title: string
    date: string
    location: string
    description: string
  }>>
}

export type ProgramItem = {
  id: string
  tag: string
  title: string
  description: string
  verse: string
  image: string
  videoUrl: string
  link: string
  translations?: Partial<Record<Language, {
    tag: string
    title: string
    description: string
    verse: string
  }>>
}

export type StudyProgramCard = {
  id: string
  title: Record<Language, string>
  description?: Record<Language, string>
  image: string
}
