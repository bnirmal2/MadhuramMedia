import type { TtsProvider, TtsSynthesisRequest, TtsSynthesisResponse } from '../interface'

export class GoogleTtsProvider implements TtsProvider {
  readonly id = 'google' as const
  // Google REST API enforces a strict 5,000-byte limit per request (keep margin for safety)
  readonly maxCharsPerChunk = 1500
  readonly maxBytesPerChunk = 4600

  async synthesizeChunk(request: TtsSynthesisRequest): Promise<TtsSynthesisResponse> {
    const apiKey = process.env.GOOGLE_TTS_API_KEY
    if (!apiKey) {
      throw new Error('GOOGLE_TTS_API_KEY is not configured')
    }

    const voiceName = request.voice || 'ta-IN-Standard-A'

    const res = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text: request.text },
          voice: {
            languageCode: request.languageCode || 'ta-IN',
            name: voiceName,
          },
          audioConfig: {
            audioEncoding: 'MP3',
            sampleRateHertz: 24000,
          },
        }),
      },
    )

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Google TTS error (${res.status}): ${errText.slice(0, 240)}`)
    }

    const data = (await res.json()) as { audioContent?: string }
    if (!data.audioContent) {
      throw new Error('Google TTS returned empty audioContent')
    }

    return {
      audioBuffer: Buffer.from(data.audioContent, 'base64'),
      contentType: 'audio/mpeg',
      provider: 'google',
      voice: voiceName,
      charactersUsed: request.text.length,
    }
  }
}
