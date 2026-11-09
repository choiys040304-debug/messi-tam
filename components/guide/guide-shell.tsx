import { ArrowRight, BookOpen } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Mascot } from '@/components/detective/mascot'
import { cn } from '@/lib/utils'

/** 가이드 페이지 공통 레이아웃: 메시지 탐정 앱과 같은 배경·헤더 톤을 유지한다. */
export function GuideShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 size-96 rounded-full bg-highlight/20 blur-3xl" />
        <div className="absolute top-1/3 -right-32 size-96 rounded-full bg-highlight/15 blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="press flex min-w-0 items-center gap-2 rounded-full pr-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Mascot className="size-9 ring-2 ring-white shadow-soft" />
            <span className="truncate text-base font-extrabold tracking-tight">
              메시지 <span className="text-primary">탐정</span>
            </span>
          </Link>
          <nav aria-label="가이드 메뉴" className="flex shrink-0 items-center gap-1.5">
            <Link
              href="/guide"
              className="press hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground sm:flex"
            >
              <BookOpen className="size-3.5" aria-hidden />
              답장 가이드
            </Link>
            <Link
              href="/"
              className="press flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-soft hover:bg-primary/90"
            >
              메시지 분석하기
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-16 sm:px-6 md:pt-10">{children}</main>
    </div>
  )
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="현재 위치" className="mb-4 text-xs text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-foreground">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-foreground">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** 메시지 탐정으로 연결하는 블록. 실제로 있는 기능만 소개한다. */
export function AnalyzeCta({ relation, relationLabel }: { relation?: string; relationLabel?: string }) {
  const href = relation ? `/?relation=${relation}` : '/'
  return (
    <section
      aria-labelledby="analyze-cta"
      className="overflow-hidden rounded-[2rem] border border-border bg-card p-6 shadow-lift sm:p-8"
    >
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
        <Mascot alt="돋보기를 든 메시지 탐정 캐릭터" className="size-20 shrink-0 bg-secondary" />
        <div className="min-w-0">
          <h2 id="analyze-cta" className="text-xl font-extrabold tracking-tight">
            내 대화로 직접 확인해 보세요
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            받은 메시지를 입력하거나 대화 캡처를 올리면, 메시지 탐정이 메시지 유형과 말투를 분석하고 관계에 맞는 답장을
            스타일별로 추천해 드려요.
          </p>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            <li>{'✔ 썸·친구·직장 상사·교수님 등 관계별 분석'}</li>
            <li>{'✔ 대화 캡처본에서 말풍선 대화 불러오기'}</li>
            <li>{'✔ 회원가입 없이 무료, 대화는 기기에서만 분석'}</li>
          </ul>
          <Link
            href={href}
            className={cn(buttonVariants({ size: 'xl' }), 'press mt-5 h-12 w-full shadow-lift hover:bg-primary/90 sm:w-auto')}
          >
            {relationLabel ? `'${relationLabel}' 관계로 분석 시작` : '메시지 분석 시작하기'}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  )
}
