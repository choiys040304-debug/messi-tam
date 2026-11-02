'use client'

import { ImageUp, LoaderCircle, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { EXAMPLE_CONVERSATIONS } from '@/lib/relations'
import type { ChatMessage, Sender, SelectedRelation } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Mascot } from './mascot'
import { MessageBubble } from './message-bubble'
import { ScreenHeading } from './screen-heading'

async function loadTesseract() {
  const globalWithTesseract = globalThis as typeof globalThis & {
    Tesseract?: {
      recognize: (file: Blob | File, lang: string, options?: Record<string, unknown>) => Promise<{ data: { text: string } }>
    }
  }

  if (globalWithTesseract.Tesseract) {
    return globalWithTesseract.Tesseract
  }

  const existingScript = document.querySelector<HTMLScriptElement>('script[data-ocr-loader="tesseract"]')
  if (existingScript) {
    if (existingScript.dataset.loaded === 'true' || globalWithTesseract.Tesseract) {
      if (!globalWithTesseract.Tesseract) {
        throw new Error('OCR 라이브러리를 초기화하지 못했어요.')
      }
      return globalWithTesseract.Tesseract
    }

    await new Promise<void>((resolve, reject) => {
      existingScript.addEventListener('load', () => resolve(), { once: true })
      existingScript.addEventListener('error', () => reject(new Error('OCR 라이브러리 로딩에 실패했어요.')), { once: true })
    })
  } else {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
      script.async = true
      script.dataset.ocrLoader = 'tesseract'
      script.onload = () => {
        script.dataset.loaded = 'true'
        resolve()
      }
      script.onerror = () => reject(new Error('OCR 라이브러리 로딩에 실패했어요.'))
      document.head.appendChild(script)
    })
  }

  if (!globalWithTesseract.Tesseract) {
    throw new Error('OCR 라이브러리를 초기화하지 못했어요.')
  }

  return globalWithTesseract.Tesseract
}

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

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('이미지 파일만 첨부할 수 있어요.')
      event.target.value = ''
      return
    }

    if (messages.length >= MAX_MESSAGES) {
      setError(`메시지는 최대 ${MAX_MESSAGES}개까지 추가할 수 있어요.`)
      event.target.value = ''
      return
    }

    setIsOcrLoading(true)
    setError('')

    try {
      const TesseractLib = await loadTesseract()
      const result = await TesseractLib.recognize(file, 'kor+eng')
      const lines = result.data.text
        .replace(/\r/g, '')
        .split(/\n+/)
        .map((line) => line.replace(/\s+/g, ' ').trim())
        .filter(Boolean)

      if (!lines.length) {
        throw new Error('이미지에서 읽을 수 있는 텍스트가 없어요. 다른 캡처본을 넣어보세요.')
      }

      const limit = Math.max(0, MAX_MESSAGES - messages.length)
      const selected = lines.slice(0, limit)
      const nextMessages = selected.map((line, index) => ({
        id: newId(),
        sender: index % 2 === 0 ? sender : sender === 'them' ? 'me' : 'them',
        text: line,
      }))

      onChange([...messages, ...nextMessages])
      setSender((s) => (s === 'them' ? 'me' : 'them'))
      toast.success(`캡처본에서 ${nextMessages.length}개의 문장을 불러왔어요.`)
      inputRef.current?.focus()
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : '캡처본을 읽는 중 문제가 발생했어요.'
      setError(message)
    } finally {
      setIsOcrLoading(false)
      event.target.value = ''
    }
  }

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
          <p className="mt-2 text-[11px] text-muted-foreground">
            {'Enter로 추가 · Shift+Enter로 줄바꿈 · 캡처본을 올리면 OCR로 텍스트를 읽어 추가해줘요'}
          </p>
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
