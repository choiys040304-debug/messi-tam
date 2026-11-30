import { ChevronUp, ExternalLink } from 'lucide-react'
import Link from 'next/link'

const footerLinks = [
  { href: '/', label: '홈' },
  { href: '/guide', label: '답장 가이드' },
  { href: '/words', label: '줄임말 사전' },
  { href: '/privacy', label: '개인정보처리방침' },
  { href: '/rss.xml', label: 'RSS' },
  { href: '/sitemap.xml', label: '사이트맵' },
]

/** 같은 수업에서 만든 사이트들. 접혀 있어도 HTML에 남아 있도록 <details> 안의 일반 a 태그로 둔다. */
const familySites = [
  { href: 'https://oneclickai.co.kr', label: '원클릭에이아이' },
  { href: 'https://internetmuseum.kr', label: '사라진 인터넷 박물관' },
  { href: 'https://detourai.co.kr', label: 'detourai.co.kr' },
  { href: 'https://itcert-study.kr', label: 'itcert-study.kr' },
  { href: 'https://refrirecipe.kr', label: 'refrirecipe.kr' },
  { href: 'https://mustock.kr', label: 'mustock.kr' },
  { href: 'https://meowbow.co.kr', label: 'meowbow.co.kr' },
  { href: 'https://zombisurvival.com', label: 'zombisurvival.com' },
  { href: 'https://pianote.kr', label: 'pianote.kr' },
  { href: 'https://msgcase.kr', label: 'msgcase.kr' },
  { href: 'https://giftfinder.kr', label: 'giftfinder.kr' },
  { href: 'https://capsulepop.co.kr', label: 'capsulepop.co.kr' },
  { href: 'https://whereto.co.kr', label: 'whereto.co.kr' },
  { href: 'https://www.salarytinythief.com/', label: 'salarytinythief.com' },
  { href: 'https://www.seeunext.co.kr/', label: 'seeunext.co.kr' },
  { href: 'https://bcourse.co.kr', label: 'bcourse.co.kr' },
  { href: 'https://www.goblin-suriver.kr/', label: 'goblin-suriver.kr' },
  { href: 'https://tripdart.kr', label: 'tripdart.kr' },
  { href: 'https://lasttrain.kr', label: 'lasttrain.kr' },
  { href: 'https://nutrivida.kr', label: 'nutrivida.kr' },
  { href: 'https://1q2w3e4r5t.com', label: '1q2w3e4r5t.com' },
  { href: 'https://www.carryaout.co.kr/', label: 'carryaout.co.kr' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-lg font-bold tracking-tight text-foreground">메시지 탐정</p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              관계 속 메시지의 의미를 읽고, 더 자연스러운 답장을 찾는 도구입니다.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">2026 웹페이지 만들기 수업</p>
            <p className="mt-1 text-sm text-muted-foreground">© 2026 메시지 탐정. All rights reserved.</p>
            <p className="mt-1 text-sm text-muted-foreground">문의: choiys04@dongyang.ac.kr</p>
          </div>

          <div className="flex flex-col gap-4 md:items-end">
            <details className="group relative w-full md:w-56">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 [&::-webkit-details-marker]:hidden">
                FAMILY SITE
                <ChevronUp className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ul className="absolute top-full left-0 z-20 mt-2 max-h-72 w-full overflow-y-auto overscroll-contain rounded-xl border border-border bg-white py-1 shadow-lift">
                {familySites.map((site) => (
                  <li key={site.href}>
                    <a
                      href={site.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      {site.label}
                      <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </details>

            <nav aria-label="하단 네비게이션" className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {footerLinks.map((link) => (
                <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  )
}
