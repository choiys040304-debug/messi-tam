'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { copyText } from '@/lib/clipboard'
import type { ReplySpeech, ReplyStyle, SpeechPref } from '@/lib/types'
import { cn } from '@/lib/utils'
import { SectionTitle } from './section-title'

const MINE_LABEL: Record<ReplySpeech['mine'], string> = { casual: '반말', formal: '존댓말', none: '' }

/** 답장 말투 고르기: 자동(내 말투 따라가기) / 존댓말 / 반말 */
function SpeechPicker({ speech, onChange }: { speech: ReplySpeech; onChange: (pref: SpeechPref) => void }) {
  const autoLabel = speech.mine !== 'none' ? `자동 · 내 말투(${MINE_LABEL[speech.mine]})` : '자동'
  const options: { pref: SpeechPref; label: string; disabled?: boolean }[] = [
    { pref: 'auto', label: autoLabel },
    { pref: 'polite', label: '존댓말' },
    { pref: 'casual', label: '반말', disabled: speech.politeOnly },
  ]

  return (
    <div className="mt-4">
      <div role="radiogroup" aria-label="답장 말투" className="inline-flex flex-wrap rounded-3xl bg-muted p-1">
        {options.map((o) => (
          <button
            key={o.pref}
            type="button"
            role="radio"
            aria-checked={speech.pref === o.pref}
            disabled={o.disabled}
            onClick={() => onChange(o.pref)}
            className={cn(
              'press rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40',
              speech.pref === o.pref ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {speech.politeOnly && (
        <p className="mt-1.5 text-[11px] text-muted-foreground">{'직장 상사·교수님께는 존댓말 답장만 추천해요.'}</p>
      )}
    </div>
  )
}

export function ReplySection({
  styles,
  note,
  isRomance,
  speech,
  onSpeechChange,
}: {
  styles: ReplyStyle[]
  note?: string
  isRomance: boolean
  speech?: ReplySpeech
  onSpeechChange?: (pref: SpeechPref) => void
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

      {speech && onSpeechChange && <SpeechPicker speech={speech} onChange={onSpeechChange} />}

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
        {active.replies.slice(0, 3).map((reply, i) => {
          const key = `${active.id}-${i}`
          const copied = copiedKey === key
          return (
            <li key={key} className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3 pl-4">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
                {i + 1}
              </span>
              <p className="flex-1 text-sm leading-relaxed">{reply}</p>
              <button
                type="button"
                onClick={() => copy(reply, key)}
                className={cn(
                  'press flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold',
                  copied ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground shadow-soft hover:bg-secondary',
                )}
                aria-label={`${i + 1}번 답장 복사`}
              >
                {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                <span className="hidden sm:inline">{copied ? '복사됨' : '📋 복사'}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
