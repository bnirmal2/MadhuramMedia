import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

interface SectionHeadingProps {
  title: string
  href?: string
  linkLabel?: string
}

export function SectionHeading({ title, href, linkLabel }: SectionHeadingProps) {
  return (
    <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[var(--mm-rule)] pb-2.5">
      <h2 className="font-headline border-b-2 border-[var(--mm-primary)] pb-2 -mb-[11px] text-xl font-bold text-[var(--mm-ink)] sm:text-2xl">
        {title}
      </h2>
      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[var(--mm-primary)] hover:underline"
        >
          {linkLabel}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
