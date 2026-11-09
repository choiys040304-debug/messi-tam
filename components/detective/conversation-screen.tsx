'use client'

import { ImageUp, LoaderCircle, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { EXAMPLE_CONVERSATIONS } from '@/lib/relations'
import type { ChatMessage, Sender, SelectedRelation } from '@/lib/types'
import { cn } from '@/lib/utils'
import { parseChatScreenshot } from '@/lib/chat-ocr'
import { Mascot } from './mascot'
import { MessageBubble } from './message-bubble'
import { ScreenHeading } from './screen-heading'

export const MAX_MESSAGES = 30
export const MAX_LENGTH = 500

const newId = () => Math.random().toString(36).slice(2, 10)

interface Props {
  relation: SelectedRelation
  messages: ChatMessage[]
  onChange: (messages: ChatMessage[]) => void
  onChangeRelation: () => void
  onAnalyze: (messages: ChatMessage[]) => void
}

export function ConversationScreen({ relation, messages, onChange, onChangeRelation, onAnalyze }: Props) {
  const [sender, setSender] = useState<Sender>('them')
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [isOcrLoading, setIsOcrLoading] = useState(false)
  const [ocrStatus, setOcrStatus] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length])

  const add = () => {
    const text = draft.trim()
    if (!text) {
      setError('메시지 내용을 입력해주세요.')
      inputRef.current?.focus()
      return
    }
    if (messages.length >= MAX_MESSAGES) {
      setError(`메시지는 최대 ${MAX_MESSAGES}개까지 추가할 수 있어요.`)
      return
    }
    onChange([...messages, { id: newId(), sender, text }])
    setDraft('')
    setError('')
    setSender((s) => (s === 'them' ? 'me' : 'them'))
    inputRef.current?.focus()
  }

  const update = (id: string, patch: Partial<ChatMessage>) =>
    onChange(messages.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  const remove = (id: string) => {
    onChange(messages.filter((m) => m.id !== id))
    toast('메시지를 삭제했어요.')
  }

  const loadExample = () => {
    const example = EXAMPLE_CONVERSATIONS[relation.id] ?? EXAMPLE_CONVERSATIONS.default
    onChange(example.map((m) => ({ ...m, id: newId() })))
    setError('')
  }

  const clearAll = () => {
    if (!messages.length) return
    if (window.confirm('입력한 메시지를 모두 지울까요?')) onChange([])
  }

  /** 캡처본 여러 장을 순서대로 읽어 대화에 이어 붙인다 */
  const importScreenshots = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith('image/'))
    if (!images.length) {
      toast.error('이미지 파일만 첨부할 수 있어요.')
      return
    }
    if (messages.length >= MAX_MESSAGES) {
      setError(`메시지는 최대 ${MAX_MESSAGES}개까지 추가할 수 있어요.`)
      return
    }

    setIsOcrLoading(true)
    setError('')
    let collected = [...messages]
    let added = 0

    try {
      for (const [i, file] of images.entries()) {
        const prefix = images.length > 1 ? `캡처 ${i + 1}/${images.length} · ` : ''
        setOcrStatus(`${prefix}말풍선 찾는 중…`)
        const parsed = await parseChatScreenshot(file, (done, total) =>
          setOcrStatus(`${prefix}말풍선 ${Math.min(done + 1, total)}/${total} 읽는 중…`),
        )
        const limit = Math.max(0, MAX_MESSAGES - collected.length)
        const next: ChatMessage[] = parsed.slice(0, limit).map((m) => ({ id: newId(), sender: m.sender, text: m.text }))
        collected = [...collected, ...next]
        added += next.length
        onChange(collected)
        if (collected.length >= MAX_MESSAGES) break
      }

      if (!added) {
        throw new Error('캡처본에서 말풍선 대화를 찾지 못했어요. 대화 부분이 잘 보이게 다시 캡처해보세요.')
      }
      const lastSender = collected[collected.length - 1]?.sender
      if (lastSender) setSender(lastSender === 'them' ? 'me' : 'them')
      toast.success(`캡처본에서 ${added}개의 메시지를 불러왔어요. 글자나 보낸 사람이 틀리면 말풍선 옆 버튼으로 고쳐주세요.`)
      if (collected.length >= MAX_MESSAGES) setError(`메시지는 최대 ${MAX_MESSAGES}개까지라 일부만 불러왔어요.`)
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : '캡처본을 읽는 중 문제가 발생했어요.'
      setError(message)
    } finally {
      setIsOcrLoading(false)
      setOcrStatus('')
    }
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length) void importScreenshots(files)
  }

  // 캡처한 이미지를 Ctrl+V(붙여넣기)로 바로 넣을 수 있게 한다
  const importRef = useRef(importScreenshots)
  useEffect(() => {
    importRef.current = importScreenshots
  })
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith('image/'))
      if (!files.length) return
      e.preventDefault()
      void importRef.current(files)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])

  const startAnalysis = () => {
    let final = messages
    const pending = draft.trim()
    if (pending && messages.length < MAX_MESSAGES) {
      final = [...messages, { id: newId(), sender, text: pending }]
      setDraft('')
    }
    if (!final.some((m) => m.text.trim())) {
      setError('메시지를 하나 이상 입력해주세요.')
      inputRef.current?.focus()
      return
    }
    setError('')
    onAnalyze(final)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <ScreenHeading step="STEP 2" title="대화를 입력해주세요" description="상대방과 나눈 메시지를 순서대로 추가하면 탐정이 분석해드려요." />

      <section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-lift">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-lg" aria-hidden>
              {relation.emoji}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-muted-foreground">관계</p>
              <p className="truncate text-sm font-bold">{relation.label}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={onChangeRelation} className="press text-xs text-primary">
              관계 변경
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              disabled={!messages.length}
              className="press text-xs text-muted-foreground"
            >
              <Trash2 aria-hidden />
              전체 삭제
            </Button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="bg-dots h-[min(52vh,440px)] min-h-72 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5"
          aria-label="입력한 대화"
          role="log"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <Mascot className="size-20 bg-secondary opacity-90" />
              <p className="text-sm font-semibold">아직 입력된 메시지가 없어요</p>
              <p className="text-xs text-muted-foreground">아래에서 보낸 사람을 고르고 메시지를 추가해보세요.</p>
              <Button variant="outline" size="sm" onClick={loadExample} className="press mt-1 rounded-full px-3">
                <Sparkles aria-hidden />
                예시 대화 불러오기
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  onSave={(text) => update(m.id, { text })}
                  onToggleSender={() => update(m.id, { sender: m.sender === 'them' ? 'me' : 'them' })}
                  onDelete={() => remove(m.id)}
                />
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-border bg-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div role="radiogroup" aria-label="보낸 사람" className="inline-flex rounded-full bg-muted p-1">
              {(['them', 'me'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={sender === s}
                  onClick={() => setSender(s)}
                  className={cn(
                    'press rounded-full px-4 py-1.5 text-xs font-bold transition-colors',
                    sender === s
                      ? s === 'them'
                        ? 'bg-card text-foreground shadow-soft'
                        : 'bg-primary text-primary-foreground shadow-soft'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {s === 'them' ? '상대방' : '나'}
                </button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {messages.length}/{MAX_MESSAGES}개
            </span>
          </div>

          <div className="flex items-end gap-2">
            <label htmlFor="message-draft" className="sr-only">
              {sender === 'them' ? '상대방 메시지' : '내 메시지'}
            </label>
            <textarea
              id="message-draft"
              ref={inputRef}
              value={draft}
              rows={1}
              maxLength={MAX_LENGTH}
              onChange={(e) => {
                setDraft(e.target.value)
                if (error) setError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                  e.preventDefault()
                  add()
                }
              }}
              placeholder={sender === 'them' ? '상대방이 보낸 메시지를 입력하세요' : '내가 보낸 메시지를 입력하세요'}
              className="field-sizing-content max-h-32 min-h-12 flex-1 resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-ring/30"
            />
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                onClick={() => fileInputRef.current?.click()}
                disabled={isOcrLoading}
                aria-label="캡처본 첨부"
                className="press size-12 rounded-2xl border-dashed shadow-soft"
              >
                {isOcrLoading ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <ImageUp className="size-5" aria-hidden />}
              </Button>
              <Button
                size="icon-lg"
                onClick={add}
                aria-label="메시지 추가"
                className="press size-12 rounded-2xl shadow-soft hover:bg-primary/90"
              >
                <Plus className="size-5" aria-hidden />
              </Button>
            </div>
          </div>
          {isOcrLoading ? (
            <p role="status" className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-primary">
              <LoaderCircle className="size-3 animate-spin" aria-hidden />
              {ocrStatus || '캡처본 읽는 중…'}
              <span className="font-normal text-muted-foreground">{'· 처음엔 인식 데이터를 받느라 조금 걸려요'}</span>
            </p>
          ) : (
            <p className="mt-2 text-[11px] text-muted-foreground">
              {'Enter로 추가 · Shift+Enter로 줄바꿈 · 캡처본을 올리거나 붙여넣으면(Ctrl+V) 말풍선 대화만 읽어서 상대/나를 구분해 추가해줘요 (여러 장 가능)'}
            </p>
          )}
        </div>
      </section>

      {error && (
        <p role="alert" className="animate-in fade-in rounded-2xl bg-destructive/10 px-4 py-3 text-center text-sm font-semibold text-destructive">
          {error}
        </p>
      )}

      <Button size="xl" onClick={startAnalysis} className="press h-14 text-lg shadow-lift hover:bg-primary/90">
        {'🔎 분석 시작'}
      </Button>
    </div>
  )
}
