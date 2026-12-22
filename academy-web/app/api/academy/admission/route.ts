import { NextRequest, NextResponse } from 'next/server'
import { saveTokens, session } from '../../_shared/session'
import { jsonBody, timotheus } from '../../_shared/timotheus'

export async function POST(request: NextRequest) {
  try {
    const current = await session(request)
    if (!current) return NextResponse.json({ message: 'Sign in to apply.' }, { status: 401 })
    const { applicantNote } = await request.json()
    const init = jsonBody({ applicantNote })
    const headers = new Headers(init.headers)
    headers.set('Authorization', `Bearer ${current.accessToken}`)
    const result = await timotheus('academy/admission-requests', { ...init, headers })
    const response = NextResponse.json(await result.json(), { status: result.status })
    if (current.tokens) saveTokens(response, current.tokens, request)
    return response
  } catch {
    return NextResponse.json({ message: 'Academy service unavailable' }, { status: 503 })
  }
}
