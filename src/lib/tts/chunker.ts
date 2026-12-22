/**
 * Splits normalized Tamil/English prose at natural sentence boundaries while respecting
 * both character and UTF-8 byte limits (Tamil characters are 3 bytes each in UTF-8).
 */

export interface ChunkLimits {
  maxChars: number
  maxBytes: number
}

function byteLen(text: string): number {
  return Buffer.byteLength(text, 'utf8')
}

function splitLongUnit(unit: string, limits: ChunkLimits): string[] {
  const words = unit.split(/\s+/).filter(Boolean)
  const chunks: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= limits.maxChars && byteLen(candidate) <= limits.maxBytes) {
      current = candidate
      continue
    }

    if (current) {
      chunks.push(current)
      current = ''
    }

    // Fallback for a single abnormally long token
    if (word.length > limits.maxChars || byteLen(word) > limits.maxBytes) {
      let piece = ''
      for (const ch of Array.from(word)) {
        const next = piece + ch
        if (next.length > limits.maxChars || byteLen(next) > limits.maxBytes) {
          if (piece) chunks.push(piece)
          piece = ch
        } else {
          piece = next
        }
      }
      current = piece
    } else {
      current = word
    }
  }

  if (current) chunks.push(current)
  return chunks
}

export function splitTextIntoTtsChunks(rawText: string, limits: ChunkLimits): string[] {
  const normalized = rawText.normalize('NFC').replace(/\r\n/g, '\n').trim()
  if (!normalized) return []

  if (normalized.length <= limits.maxChars && byteLen(normalized) <= limits.maxBytes) {
    return [normalized]
  }

  // Split by paragraphs first, then sentence terminators (., !, ?, ।, …)
  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  const sentences: string[] = []
  for (const para of paragraphs) {
    const parts = para.match(/[^.!?।…]+[.!?।…]*["'”’)\]]*/g) ?? [para]
    for (const part of parts) {
      const trimmed = part.trim()
      if (trimmed) sentences.push(trimmed)
    }
  }

  const chunks: string[] = []
  let current = ''

  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}` : sentence
    if (candidate.length <= limits.maxChars && byteLen(candidate) <= limits.maxBytes) {
      current = candidate
      continue
    }

    if (current) {
      chunks.push(current)
      current = ''
    }

    if (sentence.length <= limits.maxChars && byteLen(sentence) <= limits.maxBytes) {
      current = sentence
    } else {
      // Split long sentence by clause punctuation first, then words
      const clauses = sentence
        .split(/(?<=[,;:])\s+/)
        .map((c) => c.trim())
        .filter(Boolean)

      for (const clause of clauses) {
        const clauseCandidate = current ? `${current} ${clause}` : clause
        if (
          clauseCandidate.length <= limits.maxChars &&
          byteLen(clauseCandidate) <= limits.maxBytes
        ) {
          current = clauseCandidate
        } else {
          if (current) {
            chunks.push(current)
            current = ''
          }
          if (clause.length <= limits.maxChars && byteLen(clause) <= limits.maxBytes) {
            current = clause
          } else {
            const sub = splitLongUnit(clause, limits)
            if (sub.length > 0) {
              chunks.push(...sub.slice(0, -1))
              current = sub[sub.length - 1] ?? ''
            }
          }
        }
      }
    }
  }

  if (current) chunks.push(current)
  return chunks
}
