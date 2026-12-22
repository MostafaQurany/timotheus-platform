import { apiClient } from '../../../lib/axios'
import type {
  DashboardOverview,
  RegistrationStatistics,
} from '../types'
import type { AdminUser } from '../../users/types'

type ApiEnvelope<T> = {
  success: boolean
  data: T
}

export const dashboardApi = {
  async getOverview() {
    const response =
      await apiClient.get<ApiEnvelope<DashboardOverview>>(
        '/admin/dashboard/overview',
      )
    return response.data.data
  },

  async getRegistrations(range: number) {
    const response =
      await apiClient.get<ApiEnvelope<RegistrationStatistics>>(
        '/admin/dashboard/registrations',
        { params: { range } },
      )
    return response.data.data
  },

  async getRecentUsers() {
    const response = await apiClient.get<ApiEnvelope<AdminUser[]>>(
      '/admin/dashboard/recent-users',
    )
    return response.data.data
  },
}
