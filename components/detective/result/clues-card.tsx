import { Check, Minus } from 'lucide-react'
import type { Clue } from '@/lib/types'
import { cn } from '@/lib/utils'
import { SectionTitle } from './section-title'

export function CluesCard({ title, clues }: { title: string; clues: Clue[] }) {
  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 shadow-soft sm:p-6">
      <SectionTitle emoji="🗂️" title={title} description="선택한 관계에 맞춰 중요한 단서를 찾아봤어요." />
      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {clues.map((c) => (
          <li
            key={c.label}
            className={cn(
              'flex gap-3 rounded-2xl border p-3.5',
              c.found ? 'border-primary/20 bg-secondary/60' : 'border-border bg-background',
            )}
          >
            <span className="text-xl" aria-hidden>
              {c.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold">{c.label}</p>
                <span
                  className={cn(
                    'flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                    c.found ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {c.found ? <Check className="size-3" aria-hidden /> : <Minus className="size-3" aria-hidden />}
                  {c.found ? '발견' : '없음'}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{c.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
