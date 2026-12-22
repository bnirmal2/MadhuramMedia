import { describe, expect, it } from 'vitest'
import {
  applyPronunciationRules,
  computeAudioSourceHash,
  extractLexicalPlainText,
} from '../../src/lib/editorial/lexical-text'
import { generateArticleAudio } from '../../src/lib/tts'
import { splitTextIntoTtsChunks } from '../../src/lib/tts/chunker'
import { concatenateMp3Buffers, createSilentMockMp3 } from '../../src/lib/tts/mp3-concat'
import { makeLexicalParagraphs } from '../../src/seed/sample-data'

describe('TTS pipeline', () => {
  it('strips Lexical markup and applies pronunciation replacements', () => {
    const content = makeLexicalParagraphs(['கி.பி. 1010 இல் கட்டப்பட்டது.', 'AI தொழில்நுட்பம் வளர்கிறது.'])
    const plain = extractLexicalPlainText(content)
    expect(plain).toContain('கி.பி. 1010')

    const replaced = applyPronunciationRules(
      plain,
      [
        { term: 'கி.பி.', replacement: 'கிறிஸ்துவுக்குப் பின்', isActive: true, providerScope: 'all' },
        { term: 'AI', replacement: 'ஏ ஐ', isActive: true, providerScope: 'sarvam' },
      ],
      'sarvam',
    )
    expect(replaced).toContain('கிறிஸ்துவுக்குப் பின்')
    expect(replaced).toContain('ஏ ஐ')
  })

  it('splits Tamil text at sentence boundaries within UTF-8 byte limits', () => {
    const sentence = 'சங்க இலக்கியத்தின் நுட்பமான உணர்வுகளை இன்று மீண்டும் வாசிப்போம்.'
    const longTamil = Array.from({ length: 40 }, () => sentence).join(' ')
    const chunks = splitTextIntoTtsChunks(longTamil, { maxChars: 1500, maxBytes: 4600 })
    expect(chunks.length).toBeGreaterThan(1)
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(1500)
      expect(Buffer.byteLength(chunk, 'utf8')).toBeLessThanOrEqual(4600)
    }
  })

  it('concatenates MP3 chunks while stripping duplicate ID3 headers', () => {
    const fakeId3 = Buffer.from([
      0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x04, 0x01, 0x02, 0x03, 0x04,
    ])
    const body1 = createSilentMockMp3(4)
    const body2 = createSilentMockMp3(4)
    const chunk1 = Buffer.concat([fakeId3, body1])
    const chunk2 = Buffer.concat([fakeId3, body2])

    const merged = concatenateMp3Buffers([chunk1, chunk2])
    expect(merged.length).toBe(chunk1.length + body2.length)
  })

  it('detects stale audio hash when text changes', () => {
    const h1 = computeAudioSourceHash({ headline: 'தலைப்பு', bodyText: 'உள்ளடக்கம் ஒன்று.' })
    const h2 = computeAudioSourceHash({ headline: 'தலைப்பு', bodyText: 'உள்ளடக்கம் இரண்டு.' })
    expect(h1).not.toBe(h2)
  })

  it('enforces monthly character cap and generates mock MP3 cleanly', async () => {
    const content = makeLexicalParagraphs(['வணக்கம் தமிழ் வாசகர்களே. இது சோதனை ஒலிப் பதிவு.'])

    await expect(
      generateArticleAudio({
        headline: 'சோதனை',
        content,
        providerId: 'mock',
        monthlyUsedChars: 999,
        monthlyCharCap: 1000,
      }),
    ).rejects.toThrow(/வரம்பு/)

    const ok = await generateArticleAudio({
      headline: 'சோதனை',
      content,
      providerId: 'mock',
      monthlyUsedChars: 0,
      monthlyCharCap: 50000,
    })
    expect(ok.audioBuffer.length).toBeGreaterThan(0)
    expect(ok.durationSeconds).toBeGreaterThan(0)
    expect(ok.charactersUsed).toBeGreaterThan(0)
    expect(ok.provider).toBe('mock')
  })
})
