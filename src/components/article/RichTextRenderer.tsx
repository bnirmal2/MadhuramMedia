import React from 'react'
import { sanitizeEmbedUrl } from '@/lib/security/embed-sanitizer'

interface LexicalNode {
  type?: string
  tag?: string
  text?: string
  format?: number
  listType?: 'bullet' | 'number'
  fields?: Record<string, unknown>
  value?: Record<string, unknown>
  children?: LexicalNode[]
}

function renderFormattedText(node: LexicalNode, key: string | number) {
  let content: React.ReactNode = node.text ?? ''
  const format = node.format ?? 0
  if (format & 1) content = <strong key={`b-${key}`}>{content}</strong>
  if (format & 2) content = <em key={`i-${key}`}>{content}</em>
  if (format & 8) content = <u key={`u-${key}`}>{content}</u>
  if (format & 16) content = <code key={`c-${key}`}>{content}</code>
  return <React.Fragment key={key}>{content}</React.Fragment>
}

function renderNode(node: LexicalNode, key: string | number): React.ReactNode {
  if (node.type === 'text') return renderFormattedText(node, key)
  if (node.type === 'linebreak') return <br key={key} />

  if (node.type === 'link' || node.type === 'autolink') {
    const rawUrl = String(node.fields?.url ?? '#')
    const safeUrl =
      rawUrl.startsWith('https://') || rawUrl.startsWith('http://') || rawUrl.startsWith('/')
        ? rawUrl
        : '#'
    const newTab = Boolean(node.fields?.newTab)
    return (
      <a
        key={key}
        href={safeUrl}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener noreferrer' : undefined}
      >
        {node.children?.map((child, idx) => renderNode(child, `${key}-${idx}`))}
      </a>
    )
  }

  if (node.type === 'upload' && node.value) {
    const imgUrl = typeof node.value.url === 'string' ? node.value.url : null
    if (!imgUrl) return null
    const alt = typeof node.value.alt === 'string' ? node.value.alt : ''
    const caption = typeof node.value.caption === 'string' ? node.value.caption : null
    const credit = typeof node.value.credit === 'string' ? node.value.credit : null
    return (
      <figure key={key} className="my-8">
        <img src={imgUrl} alt={alt} loading="lazy" className="w-full rounded-sm object-cover" />
        {(caption || credit) && (
          <figcaption className="mt-2 text-sm text-[var(--mm-ink-muted)]">
            {caption}
            {caption && credit ? ' — ' : ''}
            {credit}
          </figcaption>
        )}
      </figure>
    )
  }

  if (node.type === 'block' && node.fields) {
    const blockType = node.fields.blockType
    if (blockType === 'videoEmbed') {
      const safe = sanitizeEmbedUrl(typeof node.fields.url === 'string' ? node.fields.url : null)
      if (!safe) return null
      const caption = typeof node.fields.caption === 'string' ? node.fields.caption : null
      if (safe.provider === 'x') {
        return (
          <figure key={key} className="my-8 rounded-md border border-[var(--mm-rule)] bg-[var(--mm-surface)] p-4">
            <a
              href={safe.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--mm-primary)] underline underline-offset-4"
            >
              {safe.originalUrl}
            </a>
            {caption && (
              <figcaption className="mt-2 text-sm text-[var(--mm-ink-muted)]">{caption}</figcaption>
            )}
          </figure>
        )
      }
      return (
        <figure key={key} className="my-8">
          <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-black">
            <iframe
              src={safe.embedUrl}
              title={caption || 'Embedded video'}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-presentation"
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
          {caption && (
            <figcaption className="mt-2 text-sm text-[var(--mm-ink-muted)]">{caption}</figcaption>
          )}
        </figure>
      )
    }

    if (blockType === 'pullQuote') {
      return (
        <blockquote key={key} className="my-9 border-l-4 border-[var(--mm-accent)] pl-5">
          <p className="font-headline text-xl leading-relaxed text-[var(--mm-ink)]">
            {String(node.fields.quote ?? '')}
          </p>
          {typeof node.fields.attribution === 'string' && node.fields.attribution && (
            <cite className="mt-2 block text-sm not-italic text-[var(--mm-ink-muted)]">
              — {node.fields.attribution}
            </cite>
          )}
        </blockquote>
      )
    }

    if (blockType === 'callout') {
      return (
        <aside
          key={key}
          className="my-8 rounded-md border border-[var(--mm-rule)] border-l-4 border-l-[var(--mm-primary)] bg-[var(--mm-surface-muted)]/60 p-5"
        >
          {typeof node.fields.title === 'string' && node.fields.title && (
            <h3 className="font-headline mt-0 mb-2 text-lg font-bold text-[var(--mm-primary)]">
              {node.fields.title}
            </h3>
          )}
          <p className="mb-0 text-[17px] leading-relaxed text-[var(--mm-ink)]">
            {String(node.fields.body ?? '')}
          </p>
        </aside>
      )
    }
    return null
  }

  const children = node.children?.map((child, idx) => renderNode(child, `${key}-${idx}`))

  switch (node.type) {
    case 'paragraph':
      return <p key={key}>{children}</p>
    case 'heading':
      if (node.tag === 'h3' || node.tag === 'h4') return <h3 key={key}>{children}</h3>
      return <h2 key={key}>{children}</h2>
    case 'quote':
      return <blockquote key={key}>{children}</blockquote>
    case 'list':
      return node.listType === 'number' ? <ol key={key}>{children}</ol> : <ul key={key}>{children}</ul>
    case 'listitem':
      return <li key={key}>{children}</li>
    default:
      return <React.Fragment key={key}>{children}</React.Fragment>
  }
}

export function RichTextRenderer({ content }: { content: unknown }) {
  if (!content) return null
  const root =
    typeof content === 'object' && content !== null && 'root' in content
      ? (content as { root?: LexicalNode }).root
      : null

  if (!root?.children?.length) return null

  return (
    <div className="article-prose">
      {root.children.map((node, idx) => renderNode(node, idx))}
    </div>
  )
}
