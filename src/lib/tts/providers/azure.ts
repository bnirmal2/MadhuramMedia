import type { TtsProvider, TtsSynthesisRequest, TtsSynthesisResponse } from '../interface'

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export class AzureTtsProvider implements TtsProvider {
  readonly id = 'azure' as const
  readonly maxCharsPerChunk = 3800
  readonly maxBytesPerChunk = 12000

  async synthesizeChunk(request: TtsSynthesisRequest): Promise<TtsSynthesisResponse> {
    const key = process.env.AZURE_SPEECH_KEY
    const region = process.env.AZURE_SPEECH_REGION || 'centralindia'
    if (!key) {
      throw new Error('AZURE_SPEECH_KEY is not configured')
    }

    const voice = request.voice || 'ta-IN-PallaviNeural'
    const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${request.languageCode}"><voice name="${escapeXml(voice)}">${escapeXml(request.text)}</voice></speak>`

    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'MadhuramMediaCMS',
      },
      body: ssml,
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Azure TTS error (${res.status}): ${errText.slice(0, 240)}`)
    }

    const arrayBuf = await res.arrayBuffer()
    return {
      audioBuffer: Buffer.from(arrayBuf),
      contentType: 'audio/mpeg',
      provider: 'azure',
      voice,
      charactersUsed: request.text.length,
    }
  }
}
