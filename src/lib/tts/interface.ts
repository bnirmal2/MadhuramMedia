export type TtsProviderId = 'azure' | 'google' | 'sarvam' | 'mock'

export interface TtsSynthesisRequest {
  text: string
  languageCode: string // 'ta-IN'
  voice?: string
  model?: string
}

export interface TtsSynthesisResponse {
  audioBuffer: Buffer
  contentType: string
  provider: TtsProviderId
  voice: string
  charactersUsed: number
}

export interface TtsProvider {
  readonly id: TtsProviderId
  /** Maximum characters per single REST API request. */
  readonly maxCharsPerChunk: number
  /** Maximum UTF-8 bytes per single REST API request (critical for Tamil!). */
  readonly maxBytesPerChunk: number
  synthesizeChunk(request: TtsSynthesisRequest): Promise<TtsSynthesisResponse>
}
