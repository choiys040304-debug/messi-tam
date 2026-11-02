'use client'

import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { RELATIONS } from '@/lib/relations'
import type { RelationId, SelectedRelation } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ScreenHeading } from './screen-heading'

const MAX_CUSTOM = 15

interface Props {
  initial: SelectedRelation | null
  onBack: () => void
  onNext: (relation: SelectedRelation) => void
}

export function RelationScreen({ initial, onBack, onNext }: Props) {
  const [selected, setSelected] = useState<RelationId | null>(initial?.id ?? null)
  const [customName, setCustomName] = useState(initial?.id === 'custom' ? initial.label : '')
  const [error, setError] = useState('')

  const submit = () => {
    if (!selected) {
      setError('관계를 선택해주세요.')
      return
    }
    const option = RELATIONS.find((r) => r.id === selected)!
    if (selected === 'custom') {
      const name = customName.trim()
      if (!name) {
        setError('관계 이름을 입력해주세요.')
        return
      }
      onNext({ id: 'custom', emoji: option.emoji, label: name })
      return
    }
    onNext({ id: option.id, emoji: option.emoji, label: option.label })
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <ScreenHeading step="STEP 1" title="상대방과 어떤 관계인가요?" description="관계에 따라 분석 기준과 답장 스타일이 달라져요." />

      <div role="radiogroup" aria-label="관계 선택" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {RELATIONS.map((r) => {
          const active = selected === r.id
          return (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setSelected(r.id)
                setError('')
              }}
              className={cn(
                'press group relative flex flex-col items-start gap-2 rounded-3xl border bg-card p-4 text-left shadow-soft hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:p-5',
                active ? 'border-primary ring-2 ring-primary/20' : 'border-border',
                r.id === 'romance' && !active && 'bg-gradient-to-br from-card to-highlight-soft/60',
              )}
            >
              <span
                className={cn(
                  'flex size-11 items-center justify-center rounded-2xl text-2xl transition-colors',
                  active ? 'bg-primary/10' : 'bg-muted',
                )}
                aria-hidden
              >
                {r.emoji}
              </span>
              <span className="text-sm font-bold sm:text-base">{r.label}</span>
              <span className="text-xs leading-snug text-muted-foreground">{r.description}</span>
              {r.id === 'romance' && (
                <span className="absolute top-3 right-3 rounded-full bg-highlight px-2 py-0.5 text-[10px] font-bold text-primary">
                  연애 분석
                </span>
              )}
              {active && r.id !== 'romance' && (
                <span className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3.5" aria-hidden />
                </span>
              )}
            </button>
          )
        })}
      </div>

      {selected === 'custom' && (
        <div className="animate-in fade-in slide-in-from-top-2 rounded-3xl border border-border bg-card p-5 shadow-soft duration-300">
          <label htmlFor="custom-relation" className="text-sm font-bold">
            {'✏️ 관계 이름'}
          </label>
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-input bg-background px-4 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/30">
            <input
              id="custom-relation"
              autoFocus
              value={customName}
              maxLength={MAX_CUSTOM}
              onChange={(e) => {
                setCustomName(e.target.value)
                setError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) submit()
              }}
              placeholder="예: 동아리 선배, 룸메이트, 과외 학생"
              className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <span className="text-xs text-muted-foreground tabular-nums">
              {customName.length}/{MAX_CUSTOM}
            </span>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-center text-sm font-semibold text-destructive">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="xl" onClick={onBack} className="press px-4 text-muted-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          이전
        </Button>
        <Button size="xl" onClick={submit} className="press flex-1 shadow-lift hover:bg-primary/90 sm:flex-none sm:px-10">
          대화 입력하기
          <ArrowRight className="size-4" aria-hidden />
        </Button>
      </div>
    </div>
  )
}
