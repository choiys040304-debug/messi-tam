import { DetectiveApp } from '@/components/detective/detective-app'
import { HOME_DESCRIPTION, HOME_TITLE, OG_IMAGE, SEARCH_SITE_NAME, SITE_NAME, SITE_URL } from '@/lib/seo'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  // 홈은 사이트 이름이 이미 들어간 전체 제목을 그대로 쓴다
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: SEARCH_SITE_NAME,
    url: '/',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [OG_IMAGE],
  },
}

const jsonLd = [
  // 검색 결과에 표시될 사이트 이름 (네이버·구글 모두 WebSite 의 name 을 참고한다)
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SEARCH_SITE_NAME,
    alternateName: [SITE_NAME, '메시지탐정', 'msgcase'],
    url: `${SITE_URL}/`,
    inLanguage: 'ko-KR',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description: HOME_DESCRIPTION,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    inLanguage: 'ko-KR',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
  },
]

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <DetectiveApp />
    </>
  )
}
