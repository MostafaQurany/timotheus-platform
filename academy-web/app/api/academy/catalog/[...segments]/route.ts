import { NextRequest, NextResponse } from 'next/server'
import { session, saveTokens } from '../../../_shared/session'
import { timotheus } from '../../../_shared/timotheus'

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const dynamic = 'force-dynamic'
export async function GET(request: NextRequest, { params }: { params: Promise<{ segments: string[] }> }) {
  const { segments } = await params
  const path = segments.join('/')
  const publicRoute = path === 'programs' || (segments.length === 3 && segments[0] === 'programs' && slug.test(segments[1]) && segments[2] === 'courses') || (segments.length === 2 && segments[0] === 'courses' && uuid.test(segments[1]))
  const privateRoute = (segments.length === 3 && segments[0] === 'courses' && uuid.test(segments[1]) && segments[2] === 'lessons') || (segments.length === 2 && segments[0] === 'lessons' && uuid.test(segments[1])) || path === 'admission-status' || path === 'student-profile'
  if (!publicRoute && !privateRoute) return NextResponse.json({ message: 'Not found' }, { status: 404 })
  const backendPath = path === 'programs' ? 'academy/website/shared-content' : path === 'admission-status' ? 'academy/admission-requests/me' : path === 'student-profile' ? 'academy/students/me' : path
  try {
    const current = privateRoute ? await session(request) : null
    if (privateRoute && !current) return NextResponse.json({ message: 'Authentication required' }, { status: 401 })
    const result = await timotheus(`${backendPath}?channel=website`, { headers: current ? { Authorization: `Bearer ${current.accessToken}` } : {} })
    const response = NextResponse.json(await result.json(), { status: result.status })
    if (current?.tokens) saveTokens(response, current.tokens, request)
    return response
  } catch { return NextResponse.json({ message: 'Academy service unavailable' }, { status: 503 }) }
}
