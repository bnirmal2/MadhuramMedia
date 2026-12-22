import config from '@payload-config'
import { getPayload } from 'payload'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit'
import { getIstDateKey } from '@/lib/time/ist'

const bodySchema = z.object({
  articleId: z.number().int().positive(),
})

export async function POST(request: Request) {
  const ip = getClientIp(request)
  const rl = await checkRateLimit({ key: `views:${ip}`, limit: 60, windowSeconds: 60 })
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  const ua = (request.headers.get('user-agent') || '').toLowerCase()
  if (/bot|crawler|spider|curl|wget/.test(ua)) {
    return NextResponse.json({ ok: true, ignored: true })
  }

  let parsed: { articleId: number }
  try {
    parsed = bodySchema.parse(await request.json())
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  try {
    const payload = await getPayload({ config })
    const pool = (
      payload.db as unknown as {
        pool?: { query: (sql: string, params?: unknown[]) => Promise<unknown> }
      }
    ).pool

    if (pool) {
      await pool.query(`SELECT increment_article_view($1::integer, $2::date)`, [
        parsed.articleId,
        getIstDateKey(),
      ])
    }
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 202 })
  }
}
