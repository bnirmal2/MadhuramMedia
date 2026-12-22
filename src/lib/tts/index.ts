import {
  applyPronunciationRules,
  buildSpokenArticleText,
  computeAudioSourceHash,
  extractLexicalPlainText,
  type PronunciationRuleInput,
} from '../editorial/lexical-text'
import { splitTextIntoTtsChunks } from './chunker'
import type { TtsProvider, TtsProviderId } from './interface'
import { concatenateMp3Buffers, estimateMp3DurationSeconds } from './mp3-concat'
import { AzureTtsProvider } from './providers/azure'
import { GoogleTtsProvider } from './providers/google'
import { MockTtsProvider } from './providers/mock'
import { SarvamTtsProvider } from './providers/sarvam'

export function getTtsProvider(providerId: TtsProviderId): TtsProvider {
  switch (providerId) {
    case 'azure':
      return new AzureTtsProvider()
    case 'google':
      return new GoogleTtsProvider()
    case 'sarvam':
      return new SarvamTtsProvider()
    case 'mock':
    default:
      return new MockTtsProvider()
  }
}

export interface GenerateArticleAudioInput {
  headline: string
  subheadline?: string | null
  content: unknown
  providerId: TtsProviderId
  voice?: string
  model?: string
  pronunciationRules?: PronunciationRuleInput[]
  monthlyUsedChars: number
  monthlyCharCap: number
}

export interface GenerateArticleAudioResult {
  audioBuffer: Buffer
  durationSeconds: number
  charactersUsed: number
  chunkCount: number
  sourceTextHash: string
  provider: TtsProviderId
  voice: string
}

export async function generateArticleAudio(
  input: GenerateArticleAudioInput,
): Promise<GenerateArticleAudioResult> {
  const provider = getTtsProvider(input.providerId)
  const bodyText = extractLexicalPlainText(input.content)
  const rawSpokenText = buildSpokenArticleText({
    headline: input.headline,
    subheadline: input.subheadline,
    bodyText,
  })

  if (!rawSpokenText) {
    throw new Error('கட்டுரையில் ஒலி உருவாக்க உரை இல்லை.')
  }

  const spokenText = applyPronunciationRules(
    rawSpokenText,
    input.pronunciationRules ?? [],
    input.providerId,
  )

  const estimatedChars = spokenText.length
  if (input.monthlyCharCap > 0 && input.monthlyUsedChars + estimatedChars > input.monthlyCharCap) {
    throw new Error(
      `மாதாந்திர TTS எழுத்து வரம்பு (${input.monthlyCharCap}) எட்டப்பட்டது. தற்போதைய பயன்பாடு: ${input.monthlyUsedChars}, தேவை: ${estimatedChars}.`,
    )
  }

  const chunks = splitTextIntoTtsChunks(spokenText, {
    maxChars: provider.maxCharsPerChunk,
    maxBytes: provider.maxBytesPerChunk,
  })

  const audioBuffers: Buffer[] = []
  let totalCharacters = 0
  let usedVoice = input.voice || ''

  for (const chunk of chunks) {
    const res = await provider.synthesizeChunk({
      text: chunk,
      languageCode: 'ta-IN',
      voice: input.voice,
      model: input.model,
    })
    audioBuffers.push(res.audioBuffer)
    totalCharacters += res.charactersUsed
    usedVoice = res.voice
  }

  const merged = concatenateMp3Buffers(audioBuffers)
  const durationSeconds = estimateMp3DurationSeconds(merged.length, 48)
  const sourceTextHash = computeAudioSourceHash({
    headline: input.headline,
    subheadline: input.subheadline,
    bodyText,
  })

  return {
    audioBuffer: merged,
    durationSeconds,
    charactersUsed: totalCharacters,
    chunkCount: chunks.length,
    sourceTextHash,
    provider: provider.id,
    voice: usedVoice,
  }
}
