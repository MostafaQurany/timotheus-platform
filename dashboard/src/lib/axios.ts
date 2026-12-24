import axios, { type InternalAxiosRequestConfig } from 'axios'

import { env } from '../config/env'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from '../features/authentication/session'
import type { AuthPayload } from '../features/authentication/types'

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
  },
})

type ApiEnvelope<T> = {
  success: boolean
  data: T
}

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _adminRetried?: boolean
}

let refreshPromise: Promise<string> | null = null

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error)
    }

    const request = error.config as RetriableRequestConfig | undefined
    const url = request?.url ?? ''
    const isAuthRequest =
      url.includes('/admin/auth/login') ||
      url.includes('/admin/auth/refresh') ||
      url.includes('/admin/auth/forgot-password') ||
      url.includes('/admin/auth/reset-password')

    if (!request || request._adminRetried || isAuthRequest) {
      return Promise.reject(error)
    }

    request._adminRetried = true
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      clearTokens()
      window.dispatchEvent(new Event('admin:session-expired'))
      return Promise.reject(error)
    }

    refreshPromise ??= axios
      .post<ApiEnvelope<AuthPayload>>(
        `${env.apiBaseUrl}/admin/auth/refresh`,
        { refreshToken },
        { timeout: 15_000 },
      )
      .then(({ data }) => {
        saveTokens(data.data.tokens)
        return data.data.tokens.accessToken
      })
      .finally(() => {
        refreshPromise = null
      })

    try {
      const accessToken = await refreshPromise
      request.headers.set('Authorization', `Bearer ${accessToken}`)
      return apiClient(request)
    } catch (refreshError) {
      clearTokens()
      window.dispatchEvent(new Event('admin:session-expired'))
      return Promise.reject(refreshError)
    }
  },
)

export type ApiErrorCode =
  | 'bad-request'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'conflict'
  | 'validation'
  | 'rate-limited'
  | 'server-error'
  | 'network-error'
  | 'request-error'

export function getApiErrorCode(error: unknown): ApiErrorCode {
  if (!axios.isAxiosError(error)) return 'request-error'

  const status = error.response?.status
  if (status === undefined) return 'network-error'
  if (status === 400) return 'bad-request'
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'not-found'
  if (status === 409) return 'conflict'
  if (status === 422) return 'validation'
  if (status === 429) return 'rate-limited'
  if (status >= 500) return 'server-error'
  return 'request-error'
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<{ message?: unknown }>(error)) return fallback

  const message = error.response?.data?.message
  if (typeof message === 'string' && message.trim()) return message
  if (Array.isArray(message)) {
    const details = message.filter(
      (item): item is string => typeof item === 'string' && Boolean(item.trim()),
    )
    if (details.length > 0) return details.join(' ')
  }
  return fallback
}

/** For a toast under a translated title: what the server refused, when it said so. */
export function getApiErrorDetail(error: unknown): string | undefined {
  return getApiErrorMessage(error, '') || undefined
}
