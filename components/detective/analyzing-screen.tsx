'use client'

import { Check, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { Mascot } from './mascot'

const STEPS = [
  { emoji: '🔎', text: '메시지를 살펴보는 중...' },
  { emoji: '💬', text: '말투를 분석하는 중...' },
  { emoji: '📋', text: '대화 흐름을 확인하는 중...' },
  { emoji: '🕵️', text: '답장 방법을 찾는 중...' },
]

const STEP_MS = 420

export function AnalyzingScreen() {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setCurrent((c) => Math.min(c + 1, STEPS.length - 1)), STEP_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="flex flex-1 items-center justify-center py-8" role="status" aria-live="polite">
      <div className="w-full max-w-md rounded-[2rem] border border-border bg-card p-8 text-center shadow-lift">
        <div className="relative mx-auto mb-6 flex size-44 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/10 [animation-duration:2s]" aria-hidden />
          <Mascot className="size-40 bg-secondary" />
          <span
            className="animate-search-sweep absolute -bottom-1 flex size-14 items-center justify-center rounded-full border-4 border-card bg-highlight text-primary shadow-lift"
            aria-hidden
          >
            <Search className="size-6" strokeWidth={3} />
          </span>
        </div>

        <p className="font-mono text-xs font-bold tracking-widest text-primary">INVESTIGATING</p>
        <h1 className="mt-1 text-xl font-extrabold">
          {STEPS[current].emoji} {STEPS[current].text}
        </h1>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500 ease-out"
            style={{ width: `${((current + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <ul className="mt-6 space-y-2 text-left">
          {STEPS.map((s, i) => (
            <li
              key={s.text}
              className={cn(
                'flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition-all duration-300',
                i < current && 'text-muted-foreground',
                i === current && 'bg-secondary font-semibold text-secondary-foreground',
                i > current && 'text-muted-foreground/50',
              )}
            >
              <span
                className={cn(
                  'flex size-5 items-center justify-center rounded-full text-[10px]',
                  i < current ? 'bg-primary text-primary-foreground' : 'border border-current',
                )}
                aria-hidden
              >
                {i < current ? <Check className="size-3" strokeWidth={3} /> : null}
              </span>
              <span aria-hidden>{s.emoji}</span>
              {s.text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
