import { ArrowRight, BookOpenText, FileSearch, MessageCircleHeart } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ruleBasedAnalyze } from '@/lib/analyzer/rule-based'
import { GUIDES } from '@/lib/guides'
import { EXAMPLE_CONVERSATIONS } from '@/lib/relations'
import type { ChatMessage, SelectedRelation } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Mascot } from './mascot'
import { PrivacyBadge } from './privacy-badge'

const FEATURES = [
  { icon: FileSearch, title: '관계별 맞춤 분석', text: '교수님부터 중고거래까지, 관계에 맞는 기준으로 살펴봐요.' },
  { icon: MessageCircleHeart, title: '답장 3가지 추천', text: '상황에 맞는 말투로 바로 복사할 수 있는 답장을 드려요.' },
  { icon: BookOpenText, title: '줄임말 사전', text: '모르는 줄임말이나 신조어도 뜻과 예문으로 바로 찾아볼 수 있어요.' },
]

function buildPreview(relation: SelectedRelation) {
  const messages: ChatMessage[] = EXAMPLE_CONVERSATIONS[relation.id].map((m, i) => ({ ...m, id: `preview-${relation.id}-${i}` }))
  return { relation, messages, result: ruleBasedAnalyze({ relation, messages }) }
}

const PREVIEWS = [
  buildPreview({ id: 'romance', emoji: '💗', label: '썸/연인' }),
  buildPreview({ id: 'professor', emoji: '👨‍🏫', label: '교수님/선생님' }),
]

export function LandingScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-12 py-4 md:gap-16">
      <section className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        <div className="order-2 flex flex-col items-center text-center md:order-1 md:items-start md:text-left">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card px-3 py-1.5 text-xs font-semibold text-primary shadow-soft">
            <span className="size-1.5 rounded-full bg-highlight" aria-hidden />
            {'오늘의 사건을 접수합니다'}
          </span>
          <h1 className="text-balance text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl md:text-[3.4rem]">
            {'이 메시지, '}
            <span className="block bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">{'대체 무슨 뜻일까?'}</span>
          </h1>
          <p className="mt-4 text-pretty text-base text-muted-foreground sm:text-lg">
            카톡 문자 답장이 고민될 때, 받은 메시지를 분석하고 관계에 맞는 답장을 추천해드려요.
          </p>
          <Button size="xl" onClick={onStart} className="press mt-8 h-14 px-8 text-lg shadow-lift hover:bg-primary/90">
            메시지 분석하기
            <ArrowRight className="size-5" aria-hidden />
          </Button>
          <PrivacyBadge variant="hero" className="mt-5" />
        </div>

        <div className="order-1 flex justify-center md:order-2">
          <div className="relative">
            <div className="absolute inset-4 rotate-6 rounded-[2.5rem] bg-highlight-soft" aria-hidden />
            <div className="relative flex w-64 flex-col items-center rounded-[2.5rem] border border-border bg-card p-6 pt-8 shadow-lift sm:w-72">
              <span className="absolute -top-3 left-6 rounded-md bg-primary px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider text-primary-foreground">
                CASE FILE
              </span>
              <Mascot priority alt="돋보기를 든 메시지 탐정 캐릭터" className="size-44 animate-float-soft bg-secondary sm:size-52" />
              <div className="mt-5 w-full space-y-2" aria-hidden>
                <div className="h-2 w-3/4 rounded-full bg-muted" />
                <div className="h-2 w-1/2 rounded-full bg-muted" />
              </div>
            </div>

            <div
              aria-hidden
              className="absolute top-6 -left-14 rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-sm font-medium shadow-soft sm:-left-20"
            >
              {'내일 시간 괜찮아?'}
            </div>
            <div
              aria-hidden
              className="absolute top-28 -right-10 rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground shadow-soft sm:-right-16"
            >
              {'응 괜찮아!'}
            </div>
            <div
              aria-hidden
              className="absolute -bottom-4 -left-8 flex items-center gap-1.5 rounded-2xl border border-border bg-card px-3 py-2 text-xs font-semibold shadow-soft sm:-left-12"
            >
              <span className="text-base">{'🔎'}</span>
              {'일정 조율 감지!'}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="preview-heading" className="rounded-[2rem] border border-border bg-card p-5 shadow-soft sm:p-7">
        <div className="mb-5">
          <span className="font-mono text-xs font-bold tracking-widest text-primary">PREVIEW</span>
          <h2 id="preview-heading" className="mt-1 text-xl font-extrabold tracking-tight">
            이런 대화를 넣으면, 이런 답장을 추천해드려요
          </h2>
        </div>
        <div className="flex flex-col gap-6">
          {PREVIEWS.map(({ relation, messages, result }) => (
            <div key={relation.id} className="grid gap-5 md:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold text-muted-foreground">
                  입력한 대화 (예시: {relation.emoji} {relation.label})
                </p>
                <ul className="bg-dots flex flex-col gap-2 rounded-2xl p-3.5">
                  {messages.map((m) => (
                    <li key={m.id} className={cn('flex', m.sender === 'me' ? 'justify-end' : 'justify-start')}>
                      <p
                        className={cn(
                          'max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-soft',
                          m.sender === 'me' ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md border border-border bg-card',
                        )}
                      >
                        {m.text}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-muted-foreground">탐정의 답장 추천</p>
                <div className="flex flex-col gap-2">
                  {result.replyStyles.map((style) => (
                    <div key={style.id} className="rounded-2xl border border-border bg-card p-3.5 shadow-soft">
                      <p className="mb-1 text-xs font-bold text-primary">
                        {style.emoji} {style.label}
                      </p>
                      <p className="text-sm leading-relaxed">{style.replies[0]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button onClick={onStart} className="press mt-5 h-12 w-full rounded-2xl text-base shadow-lift hover:bg-primary/90 sm:w-auto sm:px-6">
          나도 바로 분석해보기
          <ArrowRight className="size-4" aria-hidden />
        </Button>
      </section>

      <section aria-label="주요 기능" className="grid gap-3 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
            <span className="mb-3 flex size-10 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <h2 className="font-bold">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="guide-heading">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 id="guide-heading" className="text-xl font-extrabold tracking-tight">
            상황별 답장 가이드
          </h2>
          <Link href="/guide" className="shrink-0 text-xs font-bold text-primary hover:underline">
            전체 보기
          </Link>
        </div>
        <ul className="flex flex-wrap gap-2">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <Link
                href={`/guide/${guide.slug}`}
                className="press inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-semibold shadow-soft hover:border-primary/30"
              >
                <span aria-hidden>{guide.emoji}</span>
                {guide.h1}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
