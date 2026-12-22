import { getAllPublishedArticlesForFeeds } from '@/lib/queries/cms'
import { getSiteUrl } from '@/lib/seo/jsonld'

export const revalidate = 300

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export async function GET() {
  const siteUrl = getSiteUrl()
  const cutoff = Date.now() - 48 * 60 * 60 * 1000
  const articles = await getAllPublishedArticlesForFeeds(100)
  const recent = articles.filter((a) => {
    if (!a.publishedAt) return false
    return new Date(a.publishedAt).getTime() >= cutoff
  })

  const items = recent
    .map(
      (a) => `<url>
  <loc>${escapeXml(`${siteUrl}/article/${a.slug}`)}</loc>
  <news:news>
    <news:publication>
      <news:name>மதுரம் மீடியா</news:name>
      <news:language>ta</news:language>
    </news:publication>
    <news:publication_date>${escapeXml(a.publishedAt || new Date().toISOString())}</news:publication_date>
    <news:title>${escapeXml(a.headline)}</news:title>
  </news:news>
</url>`,
    )
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${items}
</urlset>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
    },
  })
}
