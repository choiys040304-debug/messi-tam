import type { Metadata } from 'next'

/** 운영 도메인. msgcase.kr → www.msgcase.kr 로 리다이렉트되므로 www 주소를 대표 주소로 쓴다. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.msgcase.kr').replace(/\/$/, '')
export const SITE_NAME = '메시지 탐정'
/** 검색 결과·SNS 공유에 표시될 사이트 이름 (og:site_name, WebSite 구조화 데이터) */
export const SEARCH_SITE_NAME = '메시지 탐정 - 카톡 답장 추천'

export const HOME_TITLE = '카톡 답장 추천 · 문자 답장 고민 해결 | 메시지 탐정'
export const HOME_DESCRIPTION =
  '카톡 답장 뭐라고 보낼지 고민될 때, 받은 메시지를 분석하고 상황에 맞는 답장을 추천합니다. 썸, 연애, 친구, 직장 상사, 교수님 등 다양한 관계에 맞는 메시지 분석 서비스를 이용해 보세요.'

export const OG_IMAGE = {
  url: '/images/detective.png',
  width: 1408,
  height: 768,
  alt: '돋보기를 든 메시지 탐정 캐릭터',
}

interface PageMetaInput {
  /** 브라우저 탭/검색 결과 제목 (사이트 이름은 붙이지 않음 — 템플릿이 붙인다) */
  title: string
  description: string
  /** '/' 로 시작하는 경로 */
  path: string
  type?: 'website' | 'article'
}

/**
 * 페이지별 메타데이터. openGraph/twitter 는 하위 페이지에서 정의하면 상위 값을 통째로 덮어쓰므로
 * 페이지마다 이 함수로 전부 채운다.
 */
export function pageMetadata({ title, description, path, type = 'website' }: PageMetaInput): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: 'ko_KR',
      siteName: SEARCH_SITE_NAME,
      url: path,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  }
}
