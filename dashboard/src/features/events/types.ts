export type EventLanguage = 'en' | 'ar' | 'de'

export type EventLocalizedContent = Record<EventLanguage, string>

export type EventStatus = 'draft' | 'published' | 'archived'

export type EventListType = 'all' | 'upcoming' | 'past'

export type Event = {
  id: string
  title: EventLocalizedContent
  description: EventLocalizedContent
  shortDescription: EventLocalizedContent
  coverImage: string
  category: string | null
  startAt: string
  endAt: string
  location: EventLocalizedContent | null
  registrationUrl: string | null
  visibleOnWebsite?: boolean
  visibleOnMobile?: boolean
  additionalInfo: EventLocalizedContent | null
  status: EventStatus
  createdBy: string
  createdAt: string
  updatedAt: string
}

export type EventInput = {
  title: EventLocalizedContent
  description: EventLocalizedContent
  shortDescription: EventLocalizedContent
  coverImage: string | null
  category: string | null
  startAt: string | null
  endAt: string | null
  location: EventLocalizedContent | null
  registrationUrl: string | null
  visibleOnWebsite?: boolean
  visibleOnMobile?: boolean
  additionalInfo: EventLocalizedContent | null
}

export type EventListQuery = {
  channel?: 'website' | 'mobile'
  page: number
  limit: number
  type?: EventListType
  status?: EventStatus
  category?: string
  lang?: EventLanguage
}

export type EventCoverageListQuery = {
  page: number
  limit: number
  status?: EventStatus
  eventId?: string
}

export type EventCoverageMedia = {
  id: string
  mediaType: 'image' | 'video'
  mediaUrl: string
  thumbnailUrl: string | null
  sortOrder: number
  createdAt: string
}

export type EventCoverage = {
  id: string
  eventId: string | null
  event: Pick<Event, 'id' | 'title'> | null
  title: EventLocalizedContent
  description: EventLocalizedContent
  status: EventStatus
  media?: EventCoverageMedia[]
  mediaCount?: number
  createdBy: string
  createdAt: string
  updatedAt: string
}

export type EventCoverageInput = {
  eventId: string | null
  title: EventLocalizedContent
  description: EventLocalizedContent
}

export type EventCoverageMediaInput = {
  mediaType: EventCoverageMedia['mediaType']
  mediaUrl: string
  thumbnailUrl: string | null
  sortOrder: number
}

export type EventsPage = {
  data: Event[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type EventCoveragesPage = {
  data: EventCoverage[]
  meta: EventsPage['meta']
}
