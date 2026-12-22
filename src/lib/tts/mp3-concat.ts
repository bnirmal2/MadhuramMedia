/**
 * Pure TypeScript MP3 chunk joiner for serverless environments (no system ffmpeg required).
 * Strips duplicate ID3v2 headers and trailing ID3v1 tags from subsequent chunks so the
 * resulting Buffer is a single clean MP3 stream.
 */

function getId3v2Size(buf: Buffer): number {
  if (buf.length < 10) return 0
  if (buf[0] !== 0x49 || buf[1] !== 0x44 || buf[2] !== 0x33) return 0 // 'ID3'
  // Synchsafe 28-bit integer
  const size =
    ((buf[6] & 0x7f) << 21) |
    ((buf[7] & 0x7f) << 14) |
    ((buf[8] & 0x7f) << 7) |
    (buf[9] & 0x7f)
  const footer = (buf[5] & 0x10) !== 0 ? 10 : 0
  return Math.min(buf.length, 10 + size + footer)
}

function stripId3Tags(buf: Buffer, stripLeadingId3v2: boolean): Buffer {
  let start = 0
  let end = buf.length

  if (stripLeadingId3v2) {
    start = getId3v2Size(buf)
  }

  // Strip trailing ID3v1 tag ('TAG' at -128 bytes)
  if (end - start >= 128 && buf.toString('ascii', end - 128, end - 125) === 'TAG') {
    end -= 128
  }

  return buf.subarray(start, end)
}

export function concatenateMp3Buffers(chunks: Buffer[]): Buffer {
  const nonEmpty = chunks.filter((c) => c.length > 0)
  if (nonEmpty.length === 0) {
    throw new Error('No MP3 audio chunks to concatenate')
  }
  if (nonEmpty.length === 1) {
    return nonEmpty[0]
  }

  const cleaned = nonEmpty.map((chunk, index) => stripId3Tags(chunk, index > 0))
  return Buffer.concat(cleaned)
}

/**
 * Estimates duration in seconds for CBR MP3 (defaults to 48kbps mono used by TTS adapters).
 */
export function estimateMp3DurationSeconds(byteLength: number, bitrateKbps = 48): number {
  if (byteLength <= 0 || bitrateKbps <= 0) return 0
  const bytesPerSecond = (bitrateKbps * 1000) / 8
  return Math.max(1, Math.round(byteLength / bytesPerSecond))
}

/**
 * Builds a small valid silent MPEG-1 Layer III frame sequence for local/mock testing.
 */
export function createSilentMockMp3(frameCount = 24): Buffer {
  // Valid MPEG2 Layer III 24kHz 48kbps mono frame header: 0xFF 0xF3 0x64 0xC4 (144 bytes/frame)
  const frameSize = 144
  const frame = Buffer.alloc(frameSize, 0)
  frame[0] = 0xff
  frame[1] = 0xf3
  frame[2] = 0x64
  frame[3] = 0xc4
  return Buffer.concat(Array.from({ length: Math.max(1, frameCount) }, () => frame))
}
