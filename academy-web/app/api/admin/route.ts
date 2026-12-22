import { NextResponse } from 'next/server'
import { errorMessage, jsonBody, timotheus } from '../_shared/timotheus'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const input = await request.json()
    if (input.action === 'publicContent') {
      const result = await timotheus('academy/website/content')
      const body = await result.json()
      if (!result.ok) return NextResponse.json({ ok: false, error: errorMessage(body, 'Content unavailable') }, { status: result.status })
      return NextResponse.json({ ok: true, content: body.data, unpublished: body.unpublished === true })
    }
    if (input.action === 'submitMessage' || (!input.action && input.type === 'contact')) {
      const { action: _action, ...payload } = input
      const result = await timotheus('academy/website/submissions', jsonBody(payload))
      const body = await result.json()
      return NextResponse.json(result.ok ? { ok: true } : { ok: false, error: errorMessage(body, 'Submission failed') }, { status: result.status })
    }
    return NextResponse.json({ ok: false, error: 'Manage the Academy in the Timotheus dashboard.' }, { status: 403 })
  } catch {
    return NextResponse.json({ ok: false, error: 'Timotheus service unavailable' }, { status: 503 })
  }
}
