import config from '@payload-config'
import { getPayload } from 'payload'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { safeRevalidatePaths } from '@/payload/hooks/common'

const bodySchema = z.object({
  articleId: z.union([z.string().min(1), z.number().int().positive()]),
})

export async function POST(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })

  if (!user) {
    return NextResponse.json({ error: 'அனுமதி இல்லை.' }, { status: 401 })
  }
  const role = (user as { role?: string }).role
  if (role !== 'admin' && role !== 'editor') {
    return NextResponse.json({ error: 'ஆசிரியர் அல்லது நிர்வாகி அனுமதி தேவை.' }, { status: 403 })
  }

  let parsed: { articleId: string | number }
  try {
    parsed = bodySchema.parse(await request.json())
  } catch {
    return NextResponse.json({ error: 'தவறான கோரிக்கை.' }, { status: 400 })
  }

  const article = await payload.findByID({
    collection: 'articles',
    id: parsed.articleId,
    draft: true,
    overrideAccess: true,
  })

  if (!article?.audio?.audioFile && !article?.audio?.manualAudioFile) {
    return NextResponse.json({ error: 'அனுமதிக்க ஒலி கோப்பு இல்லை.' }, { status: 400 })
  }

  await payload.update({
    collection: 'articles',
    id: article.id,
    data: {
      audio: {
        ...article.audio,
        status: 'approved',
        approvedBy: user.id,
        approvedAt: new Date().toISOString(),
      },
    },
    overrideAccess: true,
  })

  if (article.slug) {
    await safeRevalidatePaths([`/article/${article.slug}`])
  }

  return NextResponse.json({ ok: true })
}
