'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { copyText } from '@/lib/clipboard'
import type { ReplySpeech, ReplyStyle } from '@/lib/types'
import { cn } from '@/lib/utils'
import { SectionTitle } from './section-title'

type Versions = { casual: ReplyStyle[]; polite: ReplyStyle[] }

interface Line {
  key: string
  /** 반말/존댓말 표시. 버전이 하나뿐이면 없음 */
  label?: string
  mine?: boolean
  text: string
}

/** 한 답장의 줄들: 반말·존댓말 버전이 있으면 내 말투에 맞는 버전을 먼저 둔다 */
function linesFor(active: ReplyStyle, i: number, versions: Versions | undefined, speech: ReplySpeech | undefined): Line[] {
  const base = `${active.id}-${i}`
  const casual = versions?.casual.find((s) => s.id === active.id)?.replies[i]
  const polite = versions?.polite.find((s) => s.id === active.id)?.replies[i]
  if (!casual || !polite || casual === polite) return [{ key: base, text: active.replies[i] }]

  const lines: Line[] = [
    { key: `${base}-casual`, label: '반말', mine: speech?.mine === 'casual', text: casual },
    { key: `${base}-polite`, label: '존댓말', mine: speech?.mine === 'formal', text: polite },
  ]
  return speech?.used === 'polite' ? lines.reverse() : lines
}

export function ReplySection({
  styles,
  note,
  isRomance,
  speech,
  versions,
}: {
  styles: ReplyStyle[]
  note?: string
  isRomance: boolean
  speech?: ReplySpeech
  versions?: Versions
}) {
  const [activeId, setActiveId] = useState(styles[0]?.id)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const active = styles.find((s) => s.id === activeId) ?? styles[0]

  if (!active) {
    return (
      <section className="rounded-[2rem] border border-border bg-card p-5 shadow-soft sm:p-6">
        <SectionTitle emoji="💬" title="이렇게 답해보세요" description="메시지 내용을 알아보기 어려워요." />
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-background p-5 text-center">
          <p className="text-2xl" aria-hidden>🤔</p>
          <p className="mt-2 text-sm font-semibold">메시지가 이상해서 추천할 답장이 없어요.</p>
          <p className="mt-1 text-xs text-muted-foreground">오타나 의미 없는 글자가 없는지 확인하고 다시 분석해주세요.</p>
        </div>
      </section>
    )
  }

  const copy = async (text: string, key: string) => {
    const ok = await copyText(text)
    if (ok) {
      toast.success('답장이 복사되었습니다!')
      setCopiedKey(key)
      setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1500)
    } else {
      toast.error('복사에 실패했어요. 길게 눌러 직접 복사해주세요.')
    }
  }

  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 shadow-soft sm:p-6">
      <SectionTitle
        emoji="💬"
        title="이렇게 답해보세요"
        description={note || (isRomance ? '분위기에 맞는 스타일을 골라보세요.' : '관계에 어울리는 말투로 준비했어요.')}
      />
      {versions ? (
        <p className="mt-1 text-xs text-muted-foreground">{'답장마다 반말·존댓말 버전을 함께 보여드려요. 내 말투에 맞는 버전이 위에 있어요.'}</p>
      ) : (
        speech?.politeOnly && <p className="mt-1 text-xs text-muted-foreground">{'직장 상사·교수님께는 존댓말 답장만 추천해요.'}</p>
      )}

      <div role="tablist" aria-label="답장 스타일" className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {styles.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === active.id}
            onClick={() => setActiveId(s.id)}
            className={cn(
              'press shrink-0 rounded-full border px-4 py-2 text-sm font-semibold',
              s.id === active.id
                ? 'border-primary bg-primary text-primary-foreground shadow-soft'
                : 'border-border bg-background text-muted-foreground hover:text-foreground',
            )}
          >
            <span aria-hidden>{s.emoji}</span> {s.label}
          </button>
        ))}
      </div>

      <ol key={active.id} role="tabpanel" className="mt-4 space-y-2.5 animate-in fade-in duration-300">
        {active.replies.slice(0, 3).map((_, i) => (
          <li key={`${active.id}-${i}`} className="flex gap-3 rounded-2xl border border-border bg-background p-3 pl-4">
            <span className="mt-1.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
              {i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col divide-y divide-dashed divide-border">
              {linesFor(active, i, versions, speech).map((line) => {
                const copied = copiedKey === line.key
                return (
                  <div key={line.key} className="flex items-center gap-3 py-1.5 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      {line.label && (
                        <span
                          className={cn(
                            'mb-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold',
                            line.mine ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
                          )}
                        >
                          {line.label}
                          {line.mine && ' · 내 말투'}
                        </span>
                      )}
                      <p className="text-sm leading-relaxed">{line.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copy(line.text, line.key)}
                      className={cn(
                        'press flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold',
                        copied ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground shadow-soft hover:bg-secondary',
                      )}
                      aria-label={`${i + 1}번 답장${line.label ? ` ${line.label}` : ''} 복사`}
                    >
                      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                      <span className="hidden sm:inline">{copied ? '복사됨' : '📋 복사'}</span>
                    </button>
                  </div>
                )
              })}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
