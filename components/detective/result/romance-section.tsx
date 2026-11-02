import { Info } from 'lucide-react'
import type { RomanceAnalysis } from '@/lib/types'
import { SectionTitle } from './section-title'

function Gauge({ score }: { score: number | null }) {
  if (score === null) {
    return <span className="text-xs font-semibold text-muted-foreground">판단 보류</span>
  }
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1" role="img" aria-label={`5단계 중 ${score}단계`}>
        {Array.from({ length: 5 }, (_, i) => (
          <span
            key={i}
            className={i < score ? 'h-2 w-5 rounded-full bg-gradient-to-r from-primary to-primary/70' : 'h-2 w-5 rounded-full bg-muted'}
          />
        ))}
      </div>
      <span className="text-xs font-bold text-primary tabular-nums">{score}/5</span>
    </div>
  )
}

export function RomanceSection({ romance }: { romance: RomanceAnalysis }) {
  return (
    <section className="rounded-[2rem] border border-highlight/60 bg-gradient-to-br from-card to-highlight-soft p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <SectionTitle emoji="💗" title="연애 분석" description="썸/연인 관계에서만 제공되는 대화 특징 분석이에요." />
        <span className="rounded-full bg-highlight px-2.5 py-1 text-[10px] font-bold text-primary">썸/연인 전용</span>
      </div>

      <div className="mt-4 flex gap-2.5 rounded-2xl border border-highlight/60 bg-card/80 p-3.5 text-xs leading-relaxed">
        <Info className="mt-0.5 size-4 shrink-0 text-highlight-foreground" aria-hidden />
        <p>
          <span className="font-bold">{'게이지는 실제 감정을 측정한 값이 아니에요. '}</span>
          {'메시지에서 발견되는 대화 특징(질문, 말투, 이모지, 길이 등)을 표현한 참고 지표예요.'}
        </p>
      </div>

      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {romance.metrics.map((m) => (
          <li key={m.key} className="rounded-2xl bg-card p-4 shadow-soft">
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <span aria-hidden>{m.emoji}</span>
              {m.label}
            </p>
            <div className="mt-2">
              <Gauge score={m.score} />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{m.note}</p>
          </li>
        ))}
      </ul>

      <ul className="mt-4 space-y-1.5 rounded-2xl bg-card p-4 text-sm">
        {romance.summary.map((s) => (
          <li key={s} className="flex gap-2">
            <span className="text-highlight-foreground" aria-hidden>
              {'•'}
            </span>
            {s}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center text-xs font-semibold text-muted-foreground">{romance.disclaimer}</p>
    </section>
  )
}
