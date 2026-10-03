import { Home } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Mascot } from './mascot'

export type Step = 'landing' | 'relation' | 'conversation' | 'analyzing' | 'result'

const STEPS: { id: Step; label: string }[] = [
  { id: 'relation', label: '관계 선택' },
  { id: 'conversation', label: '대화 입력' },
  { id: 'result', label: '분석 결과' },
]

function stepIndex(step: Step) {
  if (step === 'analyzing') return 2
  return STEPS.findIndex((s) => s.id === step)
}

export function AppHeader({ step, onHome }: { step: Step; onHome: () => void }) {
  const current = stepIndex(step)

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={onHome}
          className="press flex items-center gap-2 rounded-full pr-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          aria-label="메시지 탐정 처음 화면으로"
        >
          <Mascot className="size-9 ring-2 ring-white shadow-soft" />
          <span className="text-base font-extrabold tracking-tight">
            메시지 <span className="text-primary">탐정</span>
          </span>
        </button>

        {step !== 'landing' && (
          <nav aria-label="진행 단계" className="hidden items-center gap-1 sm:flex">
            <ol className="flex items-center gap-1">
              {STEPS.map((s, i) => (
                <li key={s.id} className="flex items-center gap-1">
                  <span
                    aria-current={i === current ? 'step' : undefined}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                      i === current && 'bg-primary text-primary-foreground shadow-soft',
                      i < current && 'bg-secondary text-secondary-foreground',
                      i > current && 'text-muted-foreground',
                    )}
                  >
                    <span className="tabular-nums">{i + 1}</span>
                    {s.label}
                  </span>
                  {i < STEPS.length - 1 && <span aria-hidden className="h-px w-4 bg-border" />}
                </li>
              ))}
            </ol>
          </nav>
        )}

        {step !== 'landing' ? (
          <button
            type="button"
            onClick={onHome}
            className="press flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground shadow-soft hover:text-foreground"
          >
            <Home className="size-3.5" aria-hidden />
            처음으로
          </button>
        ) : (
          <span className="rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground">
            {'🔒 대화는 기기에서만 분석돼요'}
          </span>
        )}
      </div>
    </header>
  )
}
