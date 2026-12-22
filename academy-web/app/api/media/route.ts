import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json({ ok: false, error: 'Manage media in the Timotheus dashboard.' }, { status: 403 })
}
