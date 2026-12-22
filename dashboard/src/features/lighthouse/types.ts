export type LighthouseLanguage = 'en' | 'ar' | 'de'

export type LocalizedContent = Record<LighthouseLanguage, string>

export type LighthouseLinkStatus = 'draft' | 'published' | 'archived'

export type LighthouseLink = {
  id: string
  title: LocalizedContent
  description: LocalizedContent | null
  icon: string | null
  imageUrl: string | null
  destinationUrl: string | null
  sortOrder: number
  status: LighthouseLinkStatus
  createdBy: string
  createdAt: string
  updatedAt: string
}

export type LighthouseLinkInput = {
  title: LocalizedContent
  description: LocalizedContent | null
  icon: string | null
  imageUrl: string | null
  destinationUrl: string | null
  sortOrder: number
}

export type LighthouseLinksPage = {
  data: LighthouseLink[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
