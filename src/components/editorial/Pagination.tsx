import Link from 'next/link'
import React from 'react'
import type { UIText } from '@/i18n'

interface PaginationProps {
  basePath: string
  page: number
  totalPages: number
  dict: UIText
}

export function Pagination({ basePath, page, totalPages, dict }: PaginationProps) {
  if (totalPages <= 1) return null

  const pageHref = (p: number) => (p === 1 ? basePath : `${basePath}?page=${p}`)

  return (
    <nav
      aria-label={dict.category.paginationAria}
      className="mt-12 flex items-center justify-between border-t border-[var(--mm-rule)] pt-6 text-sm"
    >
      <div>
        {page > 1 ? (
          <Link
            href={pageHref(page - 1)}
            className="rounded-md border border-[var(--mm-rule)] px-4 py-2 font-medium text-[var(--mm-ink)] hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
          >
            {dict.category.previousPage}
          </Link>
        ) : (
          <span className="inline-block rounded-md border border-[var(--mm-rule)]/50 px-4 py-2 text-[var(--mm-ink-muted)]/60">
            {dict.category.previousPage}
          </span>
        )}
      </div>

      <span className="text-[var(--mm-ink-muted)]">
        {dict.category.pageOf} {page} / {totalPages}
      </span>

      <div>
        {page < totalPages ? (
          <Link
            href={pageHref(page + 1)}
            className="rounded-md border border-[var(--mm-rule)] px-4 py-2 font-medium text-[var(--mm-ink)] hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
          >
            {dict.category.nextPage}
          </Link>
        ) : (
          <span className="inline-block rounded-md border border-[var(--mm-rule)]/50 px-4 py-2 text-[var(--mm-ink-muted)]/60">
            {dict.category.nextPage}
          </span>
        )}
      </div>
    </nav>
  )
}
