import type { ReportItem } from '@/lib/types'
import { cn } from '@/lib/utils'
import { SectionTitle } from './section-title'

const KIND_BADGE: Record<ReportItem['kind'], { label: string; className: string }> = {
  clue: { label: '🔍 단서', className: 'bg-primary/10 text-primary' },
  guess: { label: '💭 추측', className: 'bg-highlight/35 text-highlight-foreground' },
  meta: { label: '📊 참고', className: 'bg-muted text-muted-foreground' },
}

export function ReportCard({ items }: { items: ReportItem[] }) {
  if (!items.length) return null

  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 shadow-soft sm:p-6">
      <SectionTitle emoji="🗂️" title="수사 보고서" description="메시지에서 찾은 단서와, 단서로 짐작한 추측을 나눠서 정리했어요." />

      <dl className="mt-4 divide-y divide-dashed divide-border rounded-2xl border border-border bg-background">
        {items.map((item) => {
          const badge = KIND_BADGE[item.kind]
          return (
            <div key={item.key} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-start sm:gap-4">
              <dt className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-muted-foreground sm:w-28 sm:pt-0.5">
                <span aria-hidden>{item.emoji}</span>
                {item.label}
              </dt>
              <dd className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold">{item.value}</span>
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', badge.className)}>{badge.label}</span>
                </div>
                {item.detail && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>}
              </dd>
            </div>
          )
        })}
      </dl>

      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        {'💭 추측은 메시지에 드러난 단서로 짐작한 것일 뿐, 상대방의 실제 속마음을 알아낸 것은 아니에요.'}
      </p>
    </section>
  )
}
