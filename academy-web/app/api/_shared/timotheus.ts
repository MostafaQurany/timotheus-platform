const apiBase = (process.env.TIMOTHEUS_API_URL ?? 'http://127.0.0.1:3000/api/v1').replace(/\/+$/, '')

type ApiFetch = (path: string, init?: RequestInit) => Promise<Response>

export function timotheus(path: string, init: RequestInit = {}) {
  // Set when the API serves this site from its own process (src/website/website.ts).
  const local = (globalThis as { timotheusFetch?: ApiFetch }).timotheusFetch
  if (local) return local(`/api/v1/${path}`, init)
  return fetch(`${apiBase}/${path}`, { ...init, cache: 'no-store' })
}

export function jsonBody(input: unknown): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) }
}

export function errorMessage(body: unknown, fallback: string) {
  if (body && typeof body === 'object' && 'message' in body) {
    if (typeof body.message === 'string') return body.message
    if (Array.isArray(body.message)) return body.message.join(' · ')
  }
  return fallback
}
