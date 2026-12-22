import config from '@payload-config'
import { getPayload } from 'payload'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { checkRateLimit } from '@/lib/security/rate-limit'
import { getIstMonthKey } from '@/lib/time/ist'
import { generateArticleAudio } from '@/lib/tts'
import type { TtsProviderId } from '@/lib/tts/interface'

const bodySchema = z.object({
  articleId: z.union([z.string().min(1), z.number().int().positive()]),
})

export async function POST(request: Request) {
  const startedAt = Date.now()
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })

  if (!user) {
    return NextResponse.json({ error: 'அனுமதி இல்லை. முதலில் உள்நுழையவும்.' }, { status: 401 })
  }

  const role = (user as { role?: string }).role
  if (role !== 'admin' && role !== 'editor') {
    return NextResponse.json(
      { error: 'ஆசிரியர் அல்லது நிர்வாகி மட்டுமே AI ஒலி உருவாக்க முடியும்.' },
      { status: 403 },
    )
  }

  const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
  if (settings.ttsEnabled === false) {
    return NextResponse.json({ error: 'TTS ஒலி உருவாக்கம் தற்காலிகமாக நிறுத்தப்பட்டுள்ளது.' }, { status: 403 })
  }

  const cooldownSeconds = Math.max(5, Number(settings.ttsCooldownSeconds ?? 15))
  const rl = await checkRateLimit({
    key: `tts:user:${user.id}`,
    limit: 1,
    windowSeconds: cooldownSeconds,
  })
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `தயவுசெய்து ${cooldownSeconds} விநாடிகள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.` },
      { status: 429 },
    )
  }

  let parsed: { articleId: string | number }
  try {
    parsed = bodySchema.parse(await request.json())
  } catch {
    return NextResponse.json({ error: 'தவறான கோரிக்கை.' }, { status: 400 })
  }

  const monthKey = getIstMonthKey()
  const monthlyLogs = await payload.find({
    collection: 'tts-usage-logs',
    where: {
      and: [{ monthKey: { equals: monthKey } }, { status: { equals: 'success' } }],
    },
    limit: 500,
    overrideAccess: true,
  })
  const monthlyUsed = monthlyLogs.docs.reduce(
    (sum, doc) => sum + Number(doc.charactersUsed ?? 0),
    0,
  )
  const monthlyCap = Number(settings.ttsMonthlyCharCap ?? 250000)

  const providerId = ((settings.ttsProvider as TtsProviderId) || 'mock') as TtsProviderId
  const voiceByProvider: Record<TtsProviderId, string | undefined> = {
    azure: settings.azureVoice || 'ta-IN-PallaviNeural',
    google: settings.googleVoice || 'ta-IN-Standard-A',
    sarvam: settings.sarvamVoice || 'anushka',
    mock: 'mock-ta-IN',
  }

  try {
    const [article, rulesRes] = await Promise.all([
      payload.findByID({
        collection: 'articles',
        id: parsed.articleId,
        locale: 'ta',
        draft: true,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'pronunciation-rules',
        where: { isActive: { equals: true } },
        limit: 200,
        overrideAccess: true,
      }),
    ])

    const generated = await generateArticleAudio({
      headline: String(article.headline || ''),
      subheadline: typeof article.subheadline === 'string' ? article.subheadline : null,
      content: article.content,
      providerId,
      voice: voiceByProvider[providerId],
      model: settings.sarvamModel || 'bulbul:v3',
      pronunciationRules: rulesRes.docs.map((r) => ({
        term: String(r.term),
        replacement: String(r.replacement),
        isActive: r.isActive,
        providerScope: r.providerScope,
      })),
      monthlyUsedChars: monthlyUsed,
      monthlyCharCap: monthlyCap,
    })

    const fileName = `article-${article.slug}-${Date.now()}.mp3`
    const uploadedAudio = await payload.create({
      collection: 'audio-media',
      data: {
        label: `${article.headline} (AI)`.slice(0, 120),
        source: 'ai',
        durationSeconds: generated.durationSeconds,
      },
      file: {
        data: generated.audioBuffer,
        mimetype: 'audio/mpeg',
        name: fileName,
        size: generated.audioBuffer.length,
      },
      overrideAccess: true,
    })

    await payload.update({
      collection: 'articles',
      id: article.id,
      data: {
        audio: {
          status: 'draft',
          source: 'ai',
          provider: generated.provider,
          voice: generated.voice,
          audioFile: uploadedAudio.id,
          durationSeconds: generated.durationSeconds,
          charactersUsed: generated.charactersUsed,
          sourceTextHash: generated.sourceTextHash,
          generatedAt: new Date().toISOString(),
          lastError: null,
        },
      },
      overrideAccess: true,
    })

    await payload.create({
      collection: 'tts-usage-logs',
      data: {
        article: article.id,
        provider: generated.provider,
        voice: generated.voice,
        charactersUsed: generated.charactersUsed,
        monthKey,
        status: 'success',
        triggeredBy: user.id,
        durationMs: Date.now() - startedAt,
      },
      overrideAccess: true,
    })

    return NextResponse.json({
      ok: true,
      audioUrl: uploadedAudio.url ?? null,
      durationSeconds: generated.durationSeconds,
      charactersUsed: generated.charactersUsed,
      chunkCount: generated.chunkCount,
      monthlyUsed: monthlyUsed + generated.charactersUsed,
      monthlyCap,
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'TTS generation failed'
    await payload
      .create({
        collection: 'tts-usage-logs',
        data: {
          article: parsed.articleId as never,
          provider: providerId,
          voice: voiceByProvider[providerId],
          charactersUsed: 0,
          monthKey,
          status: 'failed',
          triggeredBy: user.id,
          durationMs: Date.now() - startedAt,
          errorMessage: msg.slice(0, 500),
        },
        overrideAccess: true,
      })
      .catch(() => {})

    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
