import type { Metadata } from 'next'
import React from 'react'
import { StaticPageContent } from '@/components/editorial/StaticPageView'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  return { title: getDictionary(locale).nav.grievance }
}

export default function GrievancePage() {
  return <StaticPageContent slug="grievance" />
}
