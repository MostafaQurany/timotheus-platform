import { apiClient } from '../../../lib/axios'

export type AdminPromoLocale = 'en' | 'ar' | 'de'

export type LocalizedPromoText = Record<AdminPromoLocale, string>

export type HomePromoConfiguration = {
  id: string
  title: LocalizedPromoText
  subtitle: LocalizedPromoText
  sourceText: LocalizedPromoText
  videoUrl: string | null
  thumbnailUrl: string | null
  academyLinkUrl: string | null
  isEnabled: boolean
  updatedAt: string
}

type ApiEnvelope<T> = {
  success: boolean
  data: T
}

async function upload(file: File, kind: 'video' | 'thumbnail') {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await apiClient.post<
    ApiEnvelope<{ videoUrl?: string; thumbnailUrl?: string }>
  >(`/admin/home/featured-video/upload${kind === 'thumbnail' ? '-thumbnail' : ''}`, formData, { timeout: 10 * 60_000 }) // a 30 MB video needs longer than the usual limit
  const url = kind === 'video' ? data.data.videoUrl : data.data.thumbnailUrl
  if (!url) throw new Error('The server did not return the uploaded media URL.')
  return url
}

export const homePromoApi = {
  async get() {
    const { data } = await apiClient.get<ApiEnvelope<HomePromoConfiguration>>(
      '/admin/home/featured-video',
    )
    return data.data
  },

  async save(input: Omit<HomePromoConfiguration, 'id' | 'updatedAt'>) {
    const { data } = await apiClient.put<ApiEnvelope<HomePromoConfiguration>>(
      '/admin/home/featured-video',
      input,
    )
    return data.data
  },

  uploadVideo(file: File) {
    return upload(file, 'video')
  },

  uploadThumbnail(file: File) {
    return upload(file, 'thumbnail')
  },
}
