import { createHash } from 'node:crypto'

type LexicalNode = {
  type?: string
  text?: string
  children?: LexicalNode[]
  fields?: Record<string, unknown>
}

export interface PronunciationRuleInput {
  term: string
  replacement: string
  isActive?: boolean | null
  providerScope?: string | null
}

/**
 * Strips markup/blocks from Payload Lexical rich-text JSON and returns NFC plain text.
 */
export function extractLexicalPlainText(content: unknown): string {
  if (!content) return ''
  if (typeof content === 'string') return content.normalize('NFC').replace(/\s+/g, ' ').trim()

  const root =
    typeof content === 'object' && content !== null && 'root' in content
      ? (content as { root?: LexicalNode }).root
      : (content as LexicalNode)

  if (!root) return ''

  const parts: string[] = []

  const walk = (node: LexicalNode | undefined): void => {
    if (!node) return

    if (node.type === 'text' && typeof node.text === 'string') {
      parts.push(node.text)
      return
    }

    if (node.type === 'linebreak') {
      parts.push('\n')
      return
    }

    if (node.type === 'block' && node.fields) {
      const blockType = node.fields.blockType
      // Skip video embeds during spoken-text extraction; read pull quotes & callouts
      if (blockType === 'pullQuote' && typeof node.fields.quote === 'string') {
        parts.push('\n', node.fields.quote, '\n')
      } else if (blockType === 'callout') {
        if (typeof node.fields.title === 'string') parts.push('\n', node.fields.title, '. ')
        if (typeof node.fields.body === 'string') parts.push(node.fields.body, '\n')
      }
      return
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        walk(child)
      }
      if (
        node.type === 'paragraph' ||
        node.type === 'heading' ||
        node.type === 'listitem' ||
        node.type === 'quote'
      ) {
        parts.push('\n')
      }
    }
  }

  walk(root)

  return parts
    .join('')
    .normalize('NFC')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')
}

/**
 * Estimates reading time for Tamil/English prose (~140 Tamil words/min).
 */
export function computeReadingTimeMinutes(text: string): number {
  const cleaned = text.trim()
  if (!cleaned) return 1
  const wordCount = cleaned.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(wordCount / 140))
}

/**
 * Applies active pronunciation replacement rules safely (longest term first).
 */
export function applyPronunciationRules(
  text: string,
  rules: PronunciationRuleInput[],
  provider?: string,
): string {
  const active = rules
    .filter((r) => {
      if (r.isActive === false) return false
      if (!r.term?.trim()) return false
      if (!r.providerScope || r.providerScope === 'all') return true
      return r.providerScope === provider
    })
    .sort((a, b) => b.term.length - a.term.length)

  let output = text.normalize('NFC')
  for (const rule of active) {
    const term = rule.term.normalize('NFC')
    const replacement = (rule.replacement ?? '').normalize('NFC')
    output = output.split(term).join(replacement)
  }
  return output
}

/**
 * Builds canonical spoken article text from headline + subheadline + plain body text.
 */
export function buildSpokenArticleText(input: {
  headline: string
  subheadline?: string | null
  bodyText: string
}): string {
  const sections = [
    input.headline.normalize('NFC').trim(),
    input.subheadline ? input.subheadline.normalize('NFC').trim() : '',
    input.bodyText.normalize('NFC').trim(),
  ].filter(Boolean)

  return sections
    .map((s) => (/[.!?।…]$/.test(s) ? s : `${s}.`))
    .join('\n\n')
}

/**
 * Computes deterministic SHA-256 hash used to detect stale audio when text changes.
 */
export function computeAudioSourceHash(input: {
  headline: string
  subheadline?: string | null
  bodyText: string
}): string {
  const canonical = buildSpokenArticleText(input)
  return createHash('sha256').update(canonical, 'utf8').digest('hex')
}
