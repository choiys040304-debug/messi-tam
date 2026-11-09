import { GUIDES } from '@/lib/guides'
import { HOME_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/seo'

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

export async function GET() {
  const items = GUIDES.map(
    (guide) => `    <item>
      <title>${escapeXml(guide.h1)}</title>
      <link>${SITE_URL}/guide/${guide.slug}</link>
      <guid>${SITE_URL}/guide/${guide.slug}</guid>
      <description>${escapeXml(guide.description)}</description>
      <pubDate>${new Date(guide.updated).toUTCString()}</pubDate>
    </item>`,
  ).join('\n')

  const lastBuild = GUIDES.map((g) => g.updated).sort().at(-1) ?? '2026-11-09'
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(HOME_DESCRIPTION)}</description>
    <language>ko-kr</language>
    <lastBuildDate>${new Date(lastBuild).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  })
}
