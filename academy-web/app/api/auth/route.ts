import { NextRequest, NextResponse } from 'next/server'
import { errorMessage, jsonBody, timotheus } from '../_shared/timotheus'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
import { clearTokens, profile, saveTokens, session } from '../_shared/session'

export async function GET(request: NextRequest) {
  try {
    const current = await session(request)
    const response = NextResponse.json({ user: current?.user ?? null })
    if (current?.tokens) saveTokens(response, current.tokens, request)
    else if (!current) clearTokens(response)
    return response
  } catch {
    return NextResponse.json({ error: 'Timotheus service unavailable' }, { status: 503 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, email, password, name, token, newPassword } = await request.json()
    if(action==='forgot'||action==='reset') {
      const result=await timotheus(action==='forgot'?'auth/forgot-password':'auth/reset-password',jsonBody(action==='forgot'?{email}:{token,newPassword}));
      const body=await result.json();
      const response=NextResponse.json(result.ok?{ok:true}:{error:errorMessage(body,'Account recovery unavailable')},{status:result.status});
      if(result.ok&&action==='reset')clearTokens(response);
      return response;
    }
    if (action !== 'login' && action !== 'register') return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    const payload = action === 'register' ? { email, password, fullName: name } : { email, password }
    const result = await timotheus(`auth/${action}`, jsonBody(payload))
    const body = await result.json()
    if (!result.ok) return NextResponse.json({ error: errorMessage(body, 'Authentication failed') }, { status: result.status })
    const { user, tokens } = body.data
    const response = NextResponse.json({ user: profile(user) })
    saveTokens(response, tokens, request)
    return response
  } catch {
    return NextResponse.json({ error: 'Authentication service unavailable' }, { status: 503 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const current = await session(request)
    if (current) {
      const logout = await timotheus('auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${current.accessToken}` } })
      if (!logout.ok) return NextResponse.json({ error: 'Unable to revoke session' }, { status: logout.status })
    }
  } catch {
    return NextResponse.json({ error: 'Authentication service unavailable' }, { status: 503 })
  }
  const response = NextResponse.json({ ok: true })
  clearTokens(response)
  return response
}
