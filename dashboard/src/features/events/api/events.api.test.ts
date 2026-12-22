import { beforeEach, describe, expect, it, vi } from 'vitest'

const apiMocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}))

vi.mock('../../../lib/axios', () => ({ apiClient: apiMocks }))

import {
  EVENT_MEDIA_UPLOAD_ENDPOINT,
  eventCoveragesApi,
  eventMediaApi,
  eventsApi,
} from './events.api'

describe('events API', () => {
  beforeEach(() => vi.resetAllMocks())

  it('uses the existing admin list query contract', async () => {
    apiMocks.get.mockResolvedValue({
      data: {
        success: true,
        message: 'Events retrieved successfully',
        data: {
          items: [],
          pagination: { page: 2, limit: 20, total: 0, totalPages: 0 },
        },
      },
    })
    const query = { page: 2, limit: 20, type: 'upcoming' as const, lang: 'de' as const }

    await expect(eventsApi.list(query)).resolves.toEqual({
      data: [],
      meta: { page: 2, limit: 20, total: 0, totalPages: 0 },
    })

    expect(apiMocks.get).toHaveBeenCalledWith('/admin/events', {
      params: query,
    })
  })

  it('isolates the required upload endpoint and sends a multipart file field', async () => {
    const file = new File(['image'], 'cover.png', { type: 'image/png' })
    apiMocks.post.mockResolvedValue({
      data: {
        mediaUrl: 'https://storage.example/cover.png',
        thumbnailUrl: null,
      },
    })

    await expect(eventMediaApi.upload(file)).resolves.toEqual({
      mediaUrl: 'https://storage.example/cover.png',
      thumbnailUrl: null,
    })

    const [url, body] = apiMocks.post.mock.calls[0] as [string, FormData]
    expect(url).toBe(EVENT_MEDIA_UPLOAD_ENDPOINT)
    expect(url).toBe('/admin/events/media/upload')
    expect(body.get('file')).toBe(file)
  })

  it('uses the specified nested coverage media and lifecycle routes', async () => {
    apiMocks.patch.mockResolvedValue({ data: {} })
    apiMocks.delete.mockResolvedValue({ data: undefined })

    await eventCoveragesApi.updateMedia('coverage-1', 'media-2', {
      sortOrder: 3,
    })
    await eventCoveragesApi.publish('coverage-1')
    await eventCoveragesApi.removeMedia('coverage-1', 'media-2')

    expect(apiMocks.patch).toHaveBeenNthCalledWith(
      1,
      '/admin/event-coverages/coverage-1/media/media-2',
      { sortOrder: 3 },
    )
    expect(apiMocks.patch).toHaveBeenNthCalledWith(
      2,
      '/admin/event-coverages/coverage-1/publish',
    )
    expect(apiMocks.delete).toHaveBeenCalledWith(
      '/admin/event-coverages/coverage-1/media/media-2',
    )
  })

  it('unwraps the event coverage media API envelope', async () => {
    const media = {
      id: 'media-1',
      mediaType: 'image',
      mediaUrl: 'https://api.example.org/api/v1/events-media/photo.jpg',
      thumbnailUrl: null,
      sortOrder: 0,
      createdAt: '2026-01-02T00:00:00.000Z',
    }
    apiMocks.post.mockResolvedValue({
      data: {
        success: true,
        message: 'Coverage media uploaded successfully',
        data: media,
      },
    })

    await expect(
      eventCoveragesApi.addMedia('coverage-1', {
        mediaType: 'image',
        mediaUrl: media.mediaUrl,
        thumbnailUrl: null,
        sortOrder: 0,
      }),
    ).resolves.toEqual(media)
    expect(apiMocks.post).toHaveBeenCalledWith(
      '/admin/event-coverages/coverage-1/media',
      expect.objectContaining({ mediaUrl: media.mediaUrl }),
    )
  })
})
