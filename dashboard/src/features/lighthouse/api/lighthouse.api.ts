import { apiClient } from '../../../lib/axios'
import type {
  LighthouseLink,
  LighthouseLinkInput,
  LighthouseLinksPage,
} from '../types'

export const lighthouseApi = {
  async uploadImage(file: File) {
    const formData = new FormData()
    formData.append('file', file)

    const response = await apiClient.post<{ imageUrl: string }>(
      '/admin/lighthouse/links/images',
      formData,
    )
    return response.data
  },

  async list(page: number, limit: number) {
    const response = await apiClient.get<LighthouseLinksPage>(
      '/admin/lighthouse/links',
      { params: { page, limit } },
    )
    return response.data
  },

  async create(input: LighthouseLinkInput) {
    const response = await apiClient.post<LighthouseLink>(
      '/admin/lighthouse/links',
      input,
    )
    return response.data
  },

  async update(id: string, input: LighthouseLinkInput) {
    const response = await apiClient.patch<LighthouseLink>(
      `/admin/lighthouse/links/${id}`,
      input,
    )
    return response.data
  },

  async publish(id: string) {
    const response = await apiClient.patch<LighthouseLink>(
      `/admin/lighthouse/links/${id}/publish`,
    )
    return response.data
  },

  async unpublish(id: string) {
    const response = await apiClient.patch<LighthouseLink>(
      `/admin/lighthouse/links/${id}/unpublish`,
    )
    return response.data
  },

  async remove(id: string) {
    await apiClient.delete(`/admin/lighthouse/links/${id}`)
  },
}
