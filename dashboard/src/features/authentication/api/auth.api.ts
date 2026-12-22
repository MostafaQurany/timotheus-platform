import { apiClient } from '../../../lib/axios'
import type { AdminIdentity, AuthPayload } from '../types'

type ApiEnvelope<T> = {
  success: boolean
  data: T
}

export const authApi = {
  async login(credentials: { email: string; password: string }) {
    const response = await apiClient.post<ApiEnvelope<AuthPayload>>(
      '/admin/auth/login',
      credentials,
    )
    return response.data.data
  },

  async me() {
    const response =
      await apiClient.get<ApiEnvelope<AdminIdentity>>('/admin/auth/me')
    return response.data.data
  },

  async logout() {
    await apiClient.post('/admin/auth/logout')
  },
}
