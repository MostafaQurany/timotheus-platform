import { apiClient } from '../../../lib/axios'

export type LocalizedText = { en: string; ar: string; de: string }
export type NotificationInput = { title: LocalizedText; body: LocalizedText; category: 'general' | 'academy' | 'events' }
export type AppNotification = NotificationInput & { id: string; createdAt: string; sentAt: string | null; readCount: number }

export const notificationsApi = {
  async list() {
    return (await apiClient.get<{ data: AppNotification[] }>('/admin/notifications')).data.data
  },
  /** Returns the id of the saved draft. */
  async save(id: string, input: NotificationInput) {
    if (!id) return (await apiClient.post<{ data: { id: string } }>('/admin/notifications', input)).data.data.id
    await apiClient.patch(`/admin/notifications/${id}`, input)
    return id
  },
  async send(id: string) {
    await apiClient.post(`/admin/notifications/${id}/send`)
  },
  async remove(id: string) {
    await apiClient.delete(`/admin/notifications/${id}`)
  },
}
