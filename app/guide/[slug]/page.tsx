import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExampleCard } from '@/components/guide/example-card'
import { AnalyzeCta, Breadcrumbs, GuideShell } from '@/components/guide/guide-shell'
import { GUIDES, getGuide } from '@/lib/guides'
import { RELATIONS } from '@/lib/relations'
import { OG_IMAGE, SITE_NAME, SITE_URL, pageMetadata } from '@/lib/seo'

interface Props {
  params: Promise<{ slug: string }>
}

// 정의된 가이드만 정적으로 생성하고, 그 외 주소는 404
export const dynamicParams = false

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) return {}
  return pageMetadata({ title: guide.title, description: guide.description, path: `/guide/${guide.slug}`, type: 'article' })
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) notFound()

  const url = `${SITE_URL}/guide/${guide.slug}`
  const relationLabel = RELATIONS.find((r) => r.id === guide.relation)?.label
  const related = guide.related.map(getGuide).filter((g) => g !== undefined)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.h1,
      description: guide.description,
      datePublished: guide.updated,
      dateModified: guide.updated,
      inLanguage: 'ko-KR',
      mainEntityOfPage: url,
      image: `${SITE_URL}${OG_IMAGE.url}`,
      author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: '답장 가이드', item: `${SITE_URL}/guide` },
        { '@type': 'ListItem', position: 3, name: guide.h1, item: url },
      ],
    },
  ]

  return (
    <GuideShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Breadcrumbs items={[{ href: '/', label: '홈' }, { href: '/guide', label: '답장 가이드' }, { label: guide.h1 }]} />

      <article>
        <header className="mb-8">
          <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-secondary text-2xl" aria-hidden>
            {guide.emoji}
          </span>
          <h1 className="text-balance text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{guide.h1}</h1>
          <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground">{guide.lead}</p>
          <p className="mt-3 text-xs text-muted-foreground">
            최종 수정 <time dateTime={guide.updated}>{guide.updated.replaceAll('-', '. ')}.</time>
          </p>
        </header>

        <div className="space-y-10">
          {guide.sections.map((section, i) => (
            <section key={section.heading} aria-labelledby={`section-${i}`}>
              <h2 id={`section-${i}`} className="mb-3 text-xl font-extrabold tracking-tight sm:text-2xl">
                {section.heading}
              </h2>
              {section.paragraphs?.map((p) => (
                <p key={p} className="mb-3 leading-relaxed text-foreground/90">
                  {p}
                </p>
              ))}
              {section.tips && (
                <ul className="mb-4 space-y-2 rounded-3xl border border-border bg-card p-5 shadow-soft">
                  {section.tips.map((tip) => (
                    <li key={tip} className="flex gap-2.5 text-sm leading-relaxed">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-highlight" aria-hidden />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
              {section.examples && (
                <div className="space-y-4">
                  {section.examples.map((example) => (
                    <ExampleCard key={example.situation} example={example} />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </article>

      <div className="mt-12">
        <AnalyzeCta relation={guide.relation} relationLabel={relationLabel} />
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-guides" className="mt-12">
          <h2 id="related-guides" className="mb-3 text-lg font-extrabold tracking-tight">
            함께 보면 좋은 가이드
          </h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {related.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/guide/${g.slug}`}
                  className="press flex h-full flex-col rounded-3xl border border-border bg-card p-4 shadow-soft hover:border-primary/30"
                >
                  <span className="text-xl" aria-hidden>
                    {g.emoji}
                  </span>
                  <span className="mt-2 text-sm font-bold text-balance">{g.h1}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary">
                    읽어보기
                    <ArrowRight className="size-3.5" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </GuideShell>
  )
}
