'use client'

import { Home, RotateCcw, Users } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { AnalysisResult, ChatMessage, PersonAnalysis, SpeechPref } from '@/lib/types'
import { cn } from '@/lib/utils'
import { CaseHeader } from './case-header'
import { CluesCard } from './clues-card'
import { ReplySection } from './reply-section'
import { ReportCard } from './report-card'
import { RomanceSection } from './romance-section'
import { SectionTitle } from './section-title'
import { SlangCard } from './slang-card'
import { StatsGrid } from './stats-grid'
import { VerdictCard } from './verdict-card'

interface Props {
  result: AnalysisResult
  messages: ChatMessage[]
  onReanalyze: () => void
  /** 답장 말투(자동/존댓말/반말)를 바꾸면 답장만 다시 만든다 */
  onSpeechChange: (pref: SpeechPref) => void
  onHome: () => void
}

/** 수사 보고서부터 판정까지. 1:1이면 전체 결과로, 단톡방이면 사람마다 보여준다. */
function AnalysisDetails({ result }: { result: AnalysisResult }) {
  const showRomance = result.relation.id === 'romance' && result.romance !== undefined
  return (
    <>
      <ReportCard items={result.report ?? []} />
      <StatsGrid stats={result.stats} />
      <CluesCard title={result.cluesTitle} clues={result.clues} />
      {showRomance && result.romance && <RomanceSection romance={result.romance} />}
      <VerdictCard verdict={result.verdict} />
    </>
  )
}

function PeopleSection({ people }: { people: PersonAnalysis[] }) {
  const [activeName, setActiveName] = useState(people[0]?.name)
  const active = people.find((p) => p.name === activeName) ?? people[0]
  if (!active) return null

  return (
    <>
      <section className="rounded-[2rem] border border-border bg-card p-5 shadow-soft sm:p-6">
        <SectionTitle emoji="👥" title="사람별 분석" description="나와 그 사람이 주고받은 대화만 골라서 따로 분석했어요." />

        <div role="tablist" aria-label="분석할 사람" className="mt-4 flex flex-wrap gap-1.5">
          {people.map((p) => (
            <button
              key={p.name}
              type="button"
              role="tab"
              aria-selected={p.name === active.name}
              onClick={() => setActiveName(p.name)}
              className={cn(
                'press rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors',
                p.name === active.name
                  ? 'border-primary bg-primary text-primary-foreground shadow-soft'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground',
              )}
            >
              {p.name}
              <span className="ml-1 text-xs tabular-nums opacity-70">{p.messageCount}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-background p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{active.result.messageType}</span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              {`${active.name}님 메시지 ${active.messageCount}개`}
            </span>
          </div>
          <p className="mt-3 text-pretty font-extrabold leading-snug">{active.result.core}</p>
          <p className="mt-2 text-sm text-muted-foreground">{`“${active.result.focusMessage}”`}</p>
        </div>
      </section>

      {/* 탭을 바꾸면 카드 안의 상태(펼침 등)도 새로 시작한다 */}
      <div key={active.name} className="flex flex-col gap-5">
        <AnalysisDetails result={active.result} />
      </div>
    </>
  )
}

export function ResultScreen({ result, messages, onReanalyze, onSpeechChange, onHome }: Props) {
  const people = result.people?.length ? result.people : null
  const shouldShowRomanceAnalysis = !people && result.relation.id === 'romance' && result.romance !== undefined

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <CaseHeader result={result} />

      {people && (
        <p className="flex items-start gap-2 rounded-2xl border border-primary/20 bg-accent px-4 py-3 text-sm text-accent-foreground">
          <Users className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>
            <b className="font-extrabold">{`단톡방 · 상대 ${people.length}명`}</b>
            {' — 추천 답장은 모두와 나눈 대화 흐름을 보고 골랐고, 아래에서 사람별 분석을 볼 수 있어요.'}
          </span>
        </p>
      )}

      {/* 사람들이 가장 먼저 찾는 건 답장이라 맨 위에 둔다 */}
      <ReplySection
        styles={result.replyStyles}
        note={result.replyNote}
        isRomance={shouldShowRomanceAnalysis}
        speech={result.replySpeech}
        onSpeechChange={onSpeechChange}
      />

      <SlangCard messages={messages} />

      {people ? <PeopleSection people={people} /> : <AnalysisDetails result={result} />}

      <div className="grid gap-3 sm:grid-cols-3">
        <Button size="xl" onClick={onReanalyze} className="press h-14 shadow-lift hover:bg-primary/90 sm:col-span-2">
          <RotateCcw className="size-4" aria-hidden />
          다시 분석
        </Button>
        <Button variant="outline" size="xl" onClick={onHome} className="press bg-card shadow-soft">
          <Home className="size-4" aria-hidden />
          처음으로
        </Button>
      </div>
    </div>
  )
}
