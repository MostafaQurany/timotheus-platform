import type { AuthTokens } from './types'

const accessTokenKey = 'friends-of-timothy-admin-access-token'
const refreshTokenKey = 'friends-of-timothy-admin-refresh-token'

export function getAccessToken() {
  return window.sessionStorage.getItem(accessTokenKey)
}

export function getRefreshToken() {
  return window.sessionStorage.getItem(refreshTokenKey)
}

export function saveTokens(tokens: AuthTokens) {
  window.sessionStorage.setItem(accessTokenKey, tokens.accessToken)
  window.sessionStorage.setItem(refreshTokenKey, tokens.refreshToken)
}

export function clearTokens() {
  window.sessionStorage.removeItem(accessTokenKey)
  window.sessionStorage.removeItem(refreshTokenKey)
}
