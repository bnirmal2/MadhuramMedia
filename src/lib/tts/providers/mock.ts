import type { TtsProvider, TtsSynthesisRequest, TtsSynthesisResponse } from '../interface'
import { createSilentMockMp3 } from '../mp3-concat'

export class MockTtsProvider implements TtsProvider {
  readonly id = 'mock' as const
  readonly maxCharsPerChunk = 2000
  readonly maxBytesPerChunk = 6000

  async synthesizeChunk(request: TtsSynthesisRequest): Promise<TtsSynthesisResponse> {
    const frames = Math.min(400, Math.max(24, Math.ceil(request.text.length / 8)))
    return {
      audioBuffer: createSilentMockMp3(frames),
      contentType: 'audio/mpeg',
      provider: 'mock',
      voice: request.voice || 'mock-ta-IN',
      charactersUsed: request.text.length,
    }
  }
}
