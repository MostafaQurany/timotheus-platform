import { NextRequest, NextResponse } from 'next/server'
import { jsonBody, timotheus } from './timotheus'

const accessCookie = 'tma_access_token'
const refreshCookie = 'tma_refresh_token'

type Tokens = { accessToken: string; refreshToken: string }
type Profile = { id: string; fullName: string; email: string; createdAt?: string }

export function profile(user: Profile) {
  return { id: user.id, name: user.fullName, email: user.email, createdAt: user.createdAt ?? '' }
}

export function saveTokens(response: NextResponse, tokens: Tokens, request: NextRequest) {
  const secure = request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https'
  const options = { httpOnly: true, sameSite: 'lax' as const, secure, path: '/' }
  response.cookies.set(accessCookie, tokens.accessToken, { ...options, maxAge: 30 * 24 * 60 * 60 })
  response.cookies.set(refreshCookie, tokens.refreshToken, { ...options, maxAge: 30 * 24 * 60 * 60 })
}

export function clearTokens(response: NextResponse) {
  response.cookies.delete(accessCookie)
  response.cookies.delete(refreshCookie)
}

export async function session(request: NextRequest) {
  let accessToken = request.cookies.get(accessCookie)?.value
  let tokens: Tokens | undefined
  let result = accessToken ? await timotheus('auth/me', { headers: { Authorization: `Bearer ${accessToken}` } }) : null
  if ((!result || result.status === 401) && request.cookies.get(refreshCookie)?.value) {
    const refresh = await timotheus('auth/refresh', jsonBody({ refreshToken: request.cookies.get(refreshCookie)?.value }))
    if (refresh.ok) {
      const payload = await refresh.json()
      tokens = payload.data.tokens as Tokens
      accessToken = tokens.accessToken
      result = await timotheus('auth/me', { headers: { Authorization: `Bearer ${accessToken}` } })
    }
  }
  if (!result?.ok || !accessToken) return null
  const body = await result.json()
  return { user: profile(body.data), accessToken, tokens }
}

