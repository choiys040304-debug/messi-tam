'use client'

import { Home, RotateCcw, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isGroupChat } from '@/lib/group-chat'
import type { AnalysisResult, ChatMessage } from '@/lib/types'
import { CaseHeader } from './case-header'
import { CluesCard } from './clues-card'
import { ReplySection } from './reply-section'
import { ReportCard } from './report-card'
import { RomanceSection } from './romance-section'
import { SlangCard } from './slang-card'
import { StatsGrid } from './stats-grid'
import { VerdictCard } from './verdict-card'

interface Props {
  result: AnalysisResult
  messages: ChatMessage[]
  /** 단톡방에서 답장할 사람 */
  target?: string | null
  onReanalyze: () => void
  onHome: () => void
}

export function ResultScreen({ result, messages, target, onReanalyze, onHome }: Props) {
  const isRomanceRelation = result.relation.id === 'romance'
  const shouldShowRomanceAnalysis = isRomanceRelation && result.romance !== undefined
  const groupTarget = target && isGroupChat(messages) ? target : null

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <CaseHeader result={result} />

      {groupTarget && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/20 bg-accent px-4 py-3 text-accent-foreground">
          <p className="flex items-center gap-2 text-sm">
            <Users className="size-4 shrink-0 text-primary" aria-hidden />
            <span>
              단톡방에서 <b className="font-extrabold">{groupTarget}</b>님과 나눈 대화만 분석했어요
            </span>
          </p>
          <Button variant="ghost" size="sm" onClick={onReanalyze} className="press text-xs text-primary">
            다른 사람으로 분석
          </Button>
        </div>
      )}

      {/* 사람들이 가장 먼저 찾는 건 답장이라 맨 위에 둔다 */}
      <ReplySection styles={result.replyStyles} note={result.replyNote} isRomance={shouldShowRomanceAnalysis} />

      <SlangCard messages={messages} />

      <ReportCard items={result.report ?? []} />

      <StatsGrid stats={result.stats} />

      <CluesCard title={result.cluesTitle} clues={result.clues} />

      {shouldShowRomanceAnalysis && result.romance && <RomanceSection romance={result.romance} />}

      <VerdictCard verdict={result.verdict} />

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
