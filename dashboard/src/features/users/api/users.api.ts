import { apiClient } from '../../../lib/axios'
import type { AdminUser, PaginatedUsers, UsersQuery } from '../types'

export const usersApi = {
  async list(query: UsersQuery) {
    const response = await apiClient.get<PaginatedUsers>('/admin/users', {
      params: {
        ...query,
        emailVerified:
          query.emailVerified === undefined
            ? undefined
            : String(query.emailVerified),
      },
    })
    return response.data
  },

  async getById(id: string) {
    const response = await apiClient.get<AdminUser>(`/admin/users/${id}`)
    return response.data
  },

  async updateStatus(id: string, status: AdminUser['status']) {
    const response = await apiClient.patch<AdminUser>(
      `/admin/users/${id}/status`,
      { status },
    )
    return response.data
  },
}
