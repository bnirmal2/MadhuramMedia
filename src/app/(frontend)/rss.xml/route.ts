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
  const articles = await getAllPublishedArticlesForFeeds(40)

  const items = articles
    .map(
      (a) => `<item>
  <title>${escapeXml(a.headline)}</title>
  <link>${escapeXml(`${siteUrl}/article/${a.slug}`)}</link>
  <guid isPermaLink="true">${escapeXml(`${siteUrl}/article/${a.slug}`)}</guid>
  <description>${escapeXml(a.subheadline || '')}</description>
  <category>${escapeXml(a.category.name)}</category>
  <author>${escapeXml(a.author.name)}</author>
  <pubDate>${new Date(a.publishedAt || Date.now()).toUTCString()}</pubDate>
</item>`,
    )
    .join('\n')

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>மதுரம் மீடியா</title>
  <link>${escapeXml(siteUrl)}</link>
  <description>அமைதியான, நம்பகமான தமிழ் டிஜிட்டல் இதழ்</description>
  <language>ta</language>
  <atom:link href="${escapeXml(`${siteUrl}/rss.xml`)}" rel="self" type="application/rss+xml"/>
${items}
</channel>
</rss>`

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
    },
  })
}
