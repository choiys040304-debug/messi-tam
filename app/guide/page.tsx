import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { AnalyzeCta, Breadcrumbs, GuideShell } from '@/components/guide/guide-shell'
import { GUIDES } from '@/lib/guides'
import { SITE_NAME, SITE_URL, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '상황별 답장 가이드 – 카톡·문자 답장 방법과 예시',
  description:
    '썸남·썸녀 답장, 직장 상사 카톡, 교수님께 문자 보내는 법, 읽씹 대처법까지. 상황별로 답장하는 요령과 바로 쓸 수 있는 예시를 모았어요.',
  path: '/guide',
})

const breadcrumbJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: '답장 가이드', item: `${SITE_URL}/guide` },
  ],
}

export default function GuideIndexPage() {
  return (
    <GuideShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <Breadcrumbs items={[{ href: '/', label: '홈' }, { label: '답장 가이드' }]} />

      <header className="mb-8">
        <span className="font-mono text-xs font-bold tracking-widest text-primary">REPLY GUIDE</span>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">상황별 답장 가이드</h1>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
          답장이 고민되는 상황마다 어떻게 답하면 좋을지, 바로 쓸 수 있는 예시와 함께 정리했어요.
        </p>
      </header>

      <section aria-labelledby="guide-list" className="mb-10">
        <h2 id="guide-list" className="sr-only">
          가이드 목록
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <Link
                href={`/guide/${guide.slug}`}
                className="press group flex h-full flex-col rounded-3xl border border-border bg-card p-5 shadow-soft hover:border-primary/30"
              >
                <span className="mb-3 flex size-10 items-center justify-center rounded-2xl bg-secondary text-xl" aria-hidden>
                  {guide.emoji}
                </span>
                <h3 className="font-bold text-balance">{guide.h1}</h3>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">{guide.summary}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                  읽어보기
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <AnalyzeCta />
    </GuideShell>
  )
}
