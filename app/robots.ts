import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

// 네이버(Yeti), 구글 등 모든 검색로봇의 수집을 허용한다.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
