import { apiClient } from '../../../lib/axios'
import type {
  Event,
  EventCoverage,
  EventCoverageInput,
  EventCoverageMedia,
  EventCoverageMediaInput,
  EventCoverageListQuery,
  EventInput,
  EventListQuery,
  EventsPage,
} from '../types'

export const EVENT_MEDIA_UPLOAD_ENDPOINT = '/admin/events/media/upload'

export type UploadedEventMedia = {
  mediaUrl: string
  thumbnailUrl: string | null
}

type ApiEnvelope<T> = {
  success: boolean
  message: string
  data: T
}

type ApiPage<T> = {
  items: T[]
  pagination: EventsPage['meta']
}

async function uploadMedia(file: File) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiClient.post<UploadedEventMedia>(
    EVENT_MEDIA_UPLOAD_ENDPOINT,
    formData,
  )
  return response.data
}

async function previewMedia(filename: string) {
  const response = await apiClient.get<Blob>(`/admin/events/media/${filename}`, { responseType: 'blob' })
  return response.data
}

export const eventMediaApi = { upload: uploadMedia, preview: previewMedia }

export const eventsApi = {
  async list(query: EventListQuery) {
    const response = await apiClient.get<ApiEnvelope<ApiPage<Event>>>('/admin/events', {
      params: query,
    })
    return {
      data: response.data.data.items,
      meta: response.data.data.pagination,
    }
  },

  async getById(id: string) {
    const response = await apiClient.get<ApiEnvelope<Event>>(`/admin/events/${id}`)
    return response.data.data
  },

  async create(input: EventInput) {
    const response = await apiClient.post<ApiEnvelope<Event>>('/admin/events', input)
    return response.data.data
  },

  async update(id: string, input: Partial<EventInput>) {
    const response = await apiClient.patch<ApiEnvelope<Event>>(
      `/admin/events/${id}`,
      input,
    )
    return response.data.data
  },

  async remove(id: string) {
    await apiClient.delete(`/admin/events/${id}`)
  },

  async publish(id: string) {
    const response = await apiClient.patch<ApiEnvelope<Event>>(
      `/admin/events/${id}/publish`,
    )
    return response.data.data
  },

  async unpublish(id: string) {
    const response = await apiClient.patch<ApiEnvelope<Event>>(
      `/admin/events/${id}/unpublish`,
    )
    return response.data.data
  },
}

export const eventCoveragesApi = {
  async list(query: EventCoverageListQuery) {
    const response = await apiClient.get<ApiEnvelope<ApiPage<EventCoverage>>>(
      '/admin/event-coverages',
      { params: query },
    )
    return {
      data: response.data.data.items,
      meta: response.data.data.pagination,
    }
  },

  async getById(id: string) {
    const response = await apiClient.get<ApiEnvelope<EventCoverage>>(
      `/admin/event-coverages/${id}`,
    )
    return response.data.data
  },

  async create(input: EventCoverageInput) {
    const response = await apiClient.post<ApiEnvelope<EventCoverage>>(
      '/admin/event-coverages',
      input,
    )
    return response.data.data
  },

  async update(id: string, input: Partial<EventCoverageInput>) {
    const response = await apiClient.patch<ApiEnvelope<EventCoverage>>(
      `/admin/event-coverages/${id}`,
      input,
    )
    return response.data.data
  },

  async remove(id: string) {
    await apiClient.delete(`/admin/event-coverages/${id}`)
  },

  async addMedia(id: string, input: EventCoverageMediaInput) {
    const response = await apiClient.post<ApiEnvelope<EventCoverageMedia>>(
      `/admin/event-coverages/${id}/media`,
      input,
    )
    return response.data.data
  },

  async updateMedia(
    id: string,
    mediaId: string,
    input: Partial<EventCoverageMediaInput>,
  ) {
    const response = await apiClient.patch<ApiEnvelope<EventCoverageMedia>>(
      `/admin/event-coverages/${id}/media/${mediaId}`,
      input,
    )
    return response.data.data
  },

  async removeMedia(id: string, mediaId: string) {
    await apiClient.delete(`/admin/event-coverages/${id}/media/${mediaId}`)
  },

  async publish(id: string) {
    const response = await apiClient.patch<ApiEnvelope<EventCoverage>>(
      `/admin/event-coverages/${id}/publish`,
    )
    return response.data.data
  },

  async unpublish(id: string) {
    const response = await apiClient.patch<ApiEnvelope<EventCoverage>>(
      `/admin/event-coverages/${id}/unpublish`,
    )
    return response.data.data
  },
}
