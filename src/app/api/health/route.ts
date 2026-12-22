import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'madhuram-media-cms',
    timestamp: new Date().toISOString(),
  })
}
