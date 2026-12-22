import type { TtsProvider, TtsSynthesisRequest, TtsSynthesisResponse } from '../interface'

export class SarvamTtsProvider implements TtsProvider {
  readonly id = 'sarvam' as const
  // Sarvam REST API max text limit is 2,500 chars per request
  readonly maxCharsPerChunk = 2300
  readonly maxBytesPerChunk = 7500

  async synthesizeChunk(request: TtsSynthesisRequest): Promise<TtsSynthesisResponse> {
    const apiKey = process.env.SARVAM_API_KEY
    if (!apiKey) {
      throw new Error('SARVAM_API_KEY is not configured')
    }

    const voice = request.voice || 'anushka'
    const model = request.model || 'bulbul:v3'

    const res = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': apiKey,
      },
      body: JSON.stringify({
        text: request.text,
        target_language_code: request.languageCode || 'ta-IN',
        speaker: voice,
        model,
        output_audio_codec: 'mp3',
        speech_sample_rate: 24000,
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Sarvam TTS error (${res.status}): ${errText.slice(0, 240)}`)
    }

    const data = (await res.json()) as { audios?: string[] }
    const b64 = data.audios?.[0]
    if (!b64) {
      throw new Error('Sarvam TTS returned empty audios array')
    }

    return {
      audioBuffer: Buffer.from(b64, 'base64'),
      contentType: 'audio/mpeg',
      provider: 'sarvam',
      voice,
      charactersUsed: request.text.length,
    }
  }
}
