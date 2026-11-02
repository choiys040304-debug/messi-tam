import type { StatItem } from '@/lib/types'
import { SectionTitle } from './section-title'

export function StatsGrid({ stats }: { stats: StatItem[] }) {
  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 shadow-soft sm:p-6">
      <SectionTitle emoji="📋" title="기본 분석" description="모든 관계에 공통으로 적용되는 메시지 특징이에요." />
      <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.key} className="flex flex-col gap-1 rounded-2xl bg-background p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <span aria-hidden>{s.emoji}</span>
              {s.label}
            </dt>
            <dd className="text-sm font-bold">{s.value}</dd>
            <dd className="text-[11px] leading-snug text-muted-foreground">{s.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
