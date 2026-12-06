'use client'

import { ArrowLeftRight, Check, Pencil, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import type { ChatMessage } from '@/lib/types'
import { cn } from '@/lib/utils'

interface Props {
  message: ChatMessage
  onSave: (text: string) => void
  onToggleSender: () => void
  onDelete: () => void
  /** 단톡방에서 답장할 사람이 아니라 분석에서 빠지는 메시지 */
  excluded?: boolean
}

function IconAction({ label, onClick, children, danger }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        'press flex size-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-soft hover:text-foreground',
        danger && 'hover:border-destructive/30 hover:text-destructive',
      )}
    >
      {children}
    </button>
  )
}

export function MessageBubble({ message, onSave, onToggleSender, onDelete, excluded }: Props) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(message.text)
  const mine = message.sender === 'me'

  const save = () => {
    const text = value.trim()
    if (!text) return
    onSave(text)
    setEditing(false)
  }

  const cancel = () => {
    setValue(message.text)
    setEditing(false)
  }

  return (
    <li className={cn('group flex animate-in fade-in slide-in-from-bottom-1 flex-col gap-1 duration-300', mine ? 'items-end' : 'items-start', excluded && 'opacity-50')}>
      <span className="px-1 text-[11px] font-semibold text-muted-foreground">{mine ? '나' : (message.name ?? '상대방')}
        {excluded && <span className="ml-1 font-medium">{'· 분석 제외'}</span>}
      </span>

      {editing ? (
        <div className="w-full max-w-[85%] rounded-2xl border border-primary bg-card p-2 shadow-soft">
          <label htmlFor={`edit-${message.id}`} className="sr-only">
            메시지 수정
          </label>
          <textarea
            id={`edit-${message.id}`}
            autoFocus
            value={value}
            maxLength={500}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                save()
              }
              if (e.key === 'Escape') cancel()
            }}
            className="field-sizing-content min-h-10 w-full resize-none bg-transparent px-2 py-1 text-sm outline-none"
          />
          <div className="mt-1 flex justify-end gap-1">
            <button type="button" onClick={cancel} className="press flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-muted-foreground hover:bg-muted">
              <X className="size-3" aria-hidden />
              취소
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!value.trim()}
              className="press flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground disabled:opacity-50"
            >
              <Check className="size-3" aria-hidden />
              저장
            </button>
          </div>
        </div>
      ) : (
        <div className={cn('flex max-w-[85%] items-center gap-2', mine && 'flex-row-reverse')}>
          <p
            className={cn(
              'rounded-2xl px-4 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap shadow-soft',
              mine ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md border border-border bg-card',
            )}
          >
            {message.text}
          </p>
          <div className="flex shrink-0 gap-1 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <IconAction label="메시지 수정" onClick={() => setEditing(true)}>
              <Pencil className="size-3" />
            </IconAction>
            <IconAction label="보낸 사람 바꾸기" onClick={onToggleSender}>
              <ArrowLeftRight className="size-3" />
            </IconAction>
            <IconAction label="메시지 삭제" onClick={onDelete} danger>
              <Trash2 className="size-3" />
            </IconAction>
          </div>
        </div>
      )}
    </li>
  )
}
