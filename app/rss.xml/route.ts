const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.msgcase.kr'

export async function GET() {
  const now = new Date().toUTCString()
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>메시지 탐정</title>
    <link>${siteUrl}</link>
    <description>관계를 선택하고 메시지를 분석해보세요. 말투, 메시지 유형, 대화 흐름을 분석하고 관계에 맞는 답장을 추천해드려요.</description>
    <language>ko-kr</language>
    <lastBuildDate>${now}</lastBuildDate>
    <item>
      <title>메시지 탐정</title>
      <link>${siteUrl}/</link>
      <description>메시지의 의미를 분석하고, 관계에 맞는 답장을 추천받아보세요.</description>
      <pubDate>${now}</pubDate>
    </item>
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  })
}
