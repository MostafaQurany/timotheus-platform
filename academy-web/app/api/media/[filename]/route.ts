import { timotheus } from '../../_shared/timotheus'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params
  const headers = new Headers()
  const range = request.headers.get('Range')
  if (range) headers.set('Range', range)
  try {
    const response = await timotheus(`academy/website/media/${encodeURIComponent(filename)}`, { headers })
    const forwarded = new Headers()
    for (const key of ['Content-Type', 'Content-Length', 'Content-Range', 'Accept-Ranges']) {
      const value = response.headers.get(key)
      if (value) forwarded.set(key, value)
    }
    forwarded.set('X-Content-Type-Options', 'nosniff')
    return new Response(response.body, { status: response.status, headers: forwarded })
  } catch {
    return new Response(null, { status: 503 })
  }
}
