'use client'

import { Camera, Home, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { AnalysisResult } from '@/lib/types'
import { CaseHeader } from './case-header'
import { CluesCard } from './clues-card'
import { ReplySection } from './reply-section'
import { ReportCard } from './report-card'
import { RomanceSection } from './romance-section'
import { ShareCardDialog } from './share-card-dialog'
import { StatsGrid } from './stats-grid'
import { VerdictCard } from './verdict-card'

interface Props {
  result: AnalysisResult
  onReanalyze: () => void
  onHome: () => void
}

export function ResultScreen({ result, onReanalyze, onHome }: Props) {
  const [shareOpen, setShareOpen] = useState(false)
  const isRomanceRelation = result.relation.id === 'romance'
  const shouldShowRomanceAnalysis = isRomanceRelation && result.romance !== undefined

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <CaseHeader result={result} />

      <ReportCard items={result.report ?? []} />

      <StatsGrid stats={result.stats} />

      <CluesCard title={result.cluesTitle} clues={result.clues} />

      {shouldShowRomanceAnalysis && result.romance && <RomanceSection romance={result.romance} />}

      <ReplySection styles={result.replyStyles} note={result.replyNote} isRomance={shouldShowRomanceAnalysis} />

      <VerdictCard verdict={result.verdict} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Button
          size="xl"
          onClick={() => setShareOpen(true)}
          className="press h-14 bg-gradient-to-r from-primary to-primary/70 shadow-lift hover:opacity-95 sm:col-span-3"
        >
          <Camera className="size-5" aria-hidden />
          {'📸 결과 카드 만들기'}
        </Button>
        <Button variant="outline" size="xl" onClick={onReanalyze} className="press bg-card shadow-soft sm:col-span-2">
          <RotateCcw className="size-4" aria-hidden />
          다시 분석
        </Button>
        <Button variant="outline" size="xl" onClick={onHome} className="press bg-card shadow-soft">
          <Home className="size-4" aria-hidden />
          처음으로
        </Button>
      </div>

      <ShareCardDialog open={shareOpen} onOpenChange={setShareOpen} result={result} />
    </div>
  )
}
