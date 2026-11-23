import Link from 'next/link'

const footerLinks = [
  { href: '/', label: '홈' },
  { href: '/guide', label: '답장 가이드' },
  { href: '/rss.xml', label: 'RSS' },
  { href: '/sitemap.xml', label: '사이트맵' },
  { href: '/privacy', label: '개인정보처리방침' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-lg font-bold tracking-tight text-foreground">메시지 탐정</p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              관계 속 메시지의 의미를 읽고, 더 자연스러운 답장을 찾는 도구입니다.
            </p>
          </div>

          <nav aria-label="하단 네비게이션" className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-border/80 pt-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 메시지 탐정. All rights reserved.</p>
          <p>관계 메시지 분석 · 답장 추천</p>
        </div>
      </div>
    </footer>
  )
}
