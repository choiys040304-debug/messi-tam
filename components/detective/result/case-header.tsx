import { formatCaseDate } from '@/lib/format'
import type { AnalysisResult } from '@/lib/types'
import { Mascot } from '../mascot'

export function CaseHeader({ result }: { result: AnalysisResult }) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-border bg-card shadow-lift">
      <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-primary to-primary/70 px-5 py-3 text-primary-foreground sm:px-6">
        <span className="font-mono text-sm font-bold tracking-widest">CASE #{result.caseNumber}</span>
        <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold">{formatCaseDate(result.createdAt)}</span>
      </div>

      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
        <Mascot className="hidden size-24 bg-secondary sm:block" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold">
              <span aria-hidden>{result.relation.emoji}</span>
              관계: {result.relation.label}
            </span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{result.messageType}</span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              메시지 {result.messageCount}개
            </span>
          </div>

          <h1 className="sr-only">분석 결과</h1>
          <p className="mt-4 text-xs font-bold text-muted-foreground">{'🔎 메시지 핵심'}</p>
          <p className="mt-1 text-pretty text-lg leading-snug font-extrabold sm:text-xl">{result.core}</p>

          <blockquote className="mt-4 rounded-2xl rounded-bl-sm border border-border bg-background px-4 py-3 text-sm leading-relaxed">
            <span className="mb-1 block text-[11px] font-semibold text-muted-foreground">
              {result.onlyMine ? '분석한 내 메시지' : '분석 대상 메시지'}
            </span>
            {`“${result.focusMessage}”`}
          </blockquote>

          <p className="mt-3 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{'📂 유형 판단 근거: '}</span>
            {result.typeReason}
          </p>
        </div>
      </div>
    </section>
  )
}
