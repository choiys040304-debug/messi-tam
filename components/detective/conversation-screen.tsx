'use client'

import { ClipboardPaste, FileUp, Plus, ShieldCheck, Sparkles, Trash2, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { lastOtherName, otherNames } from '@/lib/group-chat'
import { parseChatPaste, parseKakaoExport } from '@/lib/kakao-import'
import { EXAMPLE_CONVERSATIONS } from '@/lib/relations'
import type { ChatMessage, Sender, SelectedRelation } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Mascot } from './mascot'
import { MessageBubble } from './message-bubble'
import { PrivacyBadge } from './privacy-badge'
import { ScreenHeading } from './screen-heading'

export const MAX_MESSAGES = 100
export const MAX_LENGTH = 500

const newId = () => Math.random().toString(36).slice(2, 10)

interface Props {
  relation: SelectedRelation
  messages: ChatMessage[]
  onChange: (messages: ChatMessage[]) => void
  onChangeRelation: () => void
  onAnalyze: (messages: ChatMessage[]) => void
}

interface PendingImport {
  senders: string[]
  entries: { sender: string; text: string }[]
}

export function ConversationScreen({ relation, messages, onChange, onChangeRelation, onAnalyze }: Props) {
  const [sender, setSender] = useState<Sender>('them')
  /** 단톡방에서 직접 입력할 때 고른 상대 이름 */
  const [themPick, setThemPick] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null)

  // 단톡방이면 상대가 여러 명이다. 직접 입력할 상대를 안 골랐으면 마지막으로 말한 사람으로 둔다.
  const names = otherNames(messages)
  const group = names.length >= 2
  /** 상대 메시지를 새로 만들 때 붙일 이름 */
  const themName = group
    ? themPick && names.includes(themPick)
      ? themPick
      : (lastOtherName(messages) ?? undefined)
    : names.length === 1
      ? names[0]
      : undefined
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const txtInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length])

  const newMessage = (s: Sender, text: string): ChatMessage =>
    s === 'them' && themName ? { id: newId(), sender: s, text, name: themName } : { id: newId(), sender: s, text }

  const toggleSender = (m: ChatMessage) =>
    onChange(
      messages.map((x): ChatMessage => {
        if (x.id !== m.id) return x
        if (x.sender === 'them') return { id: x.id, sender: 'me' as const, text: x.text }
        return themName ? { ...x, sender: 'them' as const, name: themName } : { ...x, sender: 'them' as const }
      }),
    )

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
    onChange([...messages, newMessage(sender, text)])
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

  const handleTxtFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const raw = await file.text()
    const entries = parseKakaoExport(raw)
    if (!entries.length) {
      toast.error('대화 내용을 찾지 못했어요. 카톡 "대화 내보내기"로 저장한 txt 파일이 맞는지 확인해주세요.')
      return
    }
    const senders = Array.from(new Set(entries.map((e) => e.sender)))
    if (senders.length < 2) {
      toast.error('대화 상대를 찾지 못했어요. 두 명 이상이 나눈 대화를 불러와주세요.')
      return
    }
    setPendingImport({ senders, entries })
  }

  /**
   * 카톡 대화를 복사해서 입력창에 붙여넣으면 메시지로 나눠서 불러온다.
   * 대화 형식이 아니면(그냥 문장을 붙여넣으면) 평소처럼 입력창에 들어간다.
   */
  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const raw = event.clipboardData.getData('text')
    if (!raw.includes('\n')) return
    const entries = parseChatPaste(raw)
    if (!entries.length) return

    event.preventDefault()
    const senders = Array.from(new Set(entries.map((e) => e.sender)))
    // 이름이 '나'인 사람이 있으면 묻지 않고 바로 불러온다
    if (senders.includes('나')) {
      confirmImport('나', { senders, entries })
      return
    }
    setPendingImport({ senders, entries })
  }

  const confirmImport = (meName: string, source: PendingImport | null = pendingImport) => {
    if (!source) return
    if (messages.length && !window.confirm('기존에 입력한 대화는 지워지고 불러온 대화로 바뀌어요. 계속할까요?')) return

    const recent = source.entries.slice(-MAX_MESSAGES)
    const imported = recent.map((e): ChatMessage =>
      e.sender === meName
        ? { id: newId(), sender: 'me', text: e.text.slice(0, MAX_LENGTH) }
        : { id: newId(), sender: 'them', text: e.text.slice(0, MAX_LENGTH), name: e.sender },
    )
    onChange(imported)
    setThemPick(null)
    const lastSender = imported[imported.length - 1]?.sender
    if (lastSender) setSender(lastSender === 'them' ? 'me' : 'them')
    setPendingImport(null)
    setError('')
    toast.success(`최근 ${imported.length}개의 메시지를 불러왔어요.`)
  }

  const startAnalysis = () => {
    let final = messages
    const pending = draft.trim()
    if (pending && messages.length < MAX_MESSAGES) {
      final = [...messages, newMessage(sender, pending)]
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
            <Button variant="ghost" size="sm" onClick={() => txtInputRef.current?.click()} className="press text-xs text-muted-foreground">
              <FileUp aria-hidden />
              txt 불러오기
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

        <input ref={txtInputRef} type="file" accept=".txt,text/plain" className="hidden" onChange={handleTxtFile} />

        {pendingImport && (
          <div className="border-b border-border bg-secondary/40 px-5 py-3.5">
            <p className="text-sm font-semibold">
              {pendingImport.senders.length > 2 && `단톡방이에요(${pendingImport.senders.length}명). `}
              {pendingImport.entries.length}개의 메시지를 찾았어요. 이 중에서 <b>나</b>는 누구인가요?
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {pendingImport.senders.map((name) => (
                <Button key={name} size="sm" onClick={() => confirmImport(name)} className="press rounded-full px-4">
                  {name}
                </Button>
              ))}
              <Button variant="ghost" size="sm" onClick={() => setPendingImport(null)} className="press rounded-full px-3 text-muted-foreground">
                취소
              </Button>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-primary">
              <ShieldCheck className="size-3.5" aria-hidden />
              {'대화는 이 기기 안에서만 읽었고, 어디에도 전송되지 않았어요'}
            </p>
          </div>
        )}

        {group && !pendingImport && (
          <p className="flex items-start gap-1.5 border-b border-border bg-accent/60 px-5 py-3 text-xs text-accent-foreground">
            <Users className="mt-px size-3.5 shrink-0 text-primary" aria-hidden />
            <span>
              <b className="font-extrabold">{`단톡방 · 상대 ${names.length}명`}</b>
              {' — 사람마다 따로 분석하고, 답장은 모두와 나눈 대화 흐름을 보고 추천해요'}
            </span>
          </p>
        )}

        <div
          ref={scrollRef}
          className="bg-dots h-[min(52vh,440px)] min-h-72 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5"
          aria-label="입력한 대화"
          role="log"
        >
          {messages.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center gap-3 text-center">
              <Mascot className="size-14 bg-secondary opacity-90" />
              <p className="text-sm font-semibold">아직 입력된 메시지가 없어요</p>

              {/* 붙여넣기는 눈에 안 보이는 기능이라 방법을 직접 보여준다 */}
              <div className="w-full max-w-sm rounded-2xl border border-primary/20 bg-card p-3.5 text-left shadow-soft">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-primary">
                  <ClipboardPaste className="size-3.5" aria-hidden />
                  {'카톡 대화를 그대로 붙여넣을 수 있어요'}
                </p>
                <ol className="mt-2 space-y-1 text-xs text-muted-foreground">
                  <li>{'① 카톡에서 메시지를 길게 눌러 여러 개 선택'}</li>
                  <li>{'② 복사'}</li>
                  <li>
                    {'③ 아래 '}
                    <b className="text-foreground">{'입력창에 붙여넣기'}</b>
                    {' → 메시지가 하나씩 나눠져요'}
                  </li>
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button variant="outline" size="sm" onClick={loadExample} className="press rounded-full px-3">
                  <Sparkles aria-hidden />
                  예시 대화 불러오기
                </Button>
                <Button variant="outline" size="sm" onClick={() => txtInputRef.current?.click()} className="press rounded-full px-3">
                  <FileUp aria-hidden />
                  카톡 txt 불러오기
                </Button>
              </div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <ShieldCheck className="size-3.5" aria-hidden />
                {'붙여넣은 대화와 불러온 파일은 이 기기 안에서만 읽어요'}
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  onSave={(text) => update(m.id, { text })}
                  onToggleSender={() => toggleSender(m)}
                  onDelete={() => remove(m.id)}                />
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-border bg-card p-4 sm:p-5">
          <PrivacyBadge detail="입력한 대화와 txt 파일은 서버로 전송되지 않아요" className="mb-3" />
          <div className="mb-3 flex items-center justify-between gap-2">
            <div role="radiogroup" aria-label="보낸 사람" className="inline-flex flex-wrap rounded-3xl bg-muted p-1">
              {/* 단톡방이면 상대 이름마다 버튼을 둔다 */}
              {[
                ...(group ? names : [null]).map((name) => ({ key: `them:${name ?? ''}`, isMe: false, name })),
                { key: 'me', isMe: true, name: null },
              ].map(({ key, isMe, name: option }) => {
                const checked = isMe ? sender === 'me' : sender === 'them' && (!group || option === themName)
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => {
                      if (isMe) {
                        setSender('me')
                      } else {
                        setSender('them')
                        if (option) setThemPick(option)
                      }
                    }}
                    className={cn(
                      'press rounded-full px-4 py-1.5 text-xs font-bold transition-colors',
                      checked
                        ? isMe
                          ? 'bg-primary text-primary-foreground shadow-soft'
                          : 'bg-card text-foreground shadow-soft'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {isMe ? '나' : (option ?? '상대방')}
                  </button>
                )
              })}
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
              onPaste={handlePaste}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                  e.preventDefault()
                  add()
                }
              }}
              placeholder={
                messages.length === 0
                  ? '메시지를 입력하거나, 카톡 대화를 복사해서 붙여넣으세요'
                  : sender === 'them'
                    ? '상대방이 보낸 메시지를 입력하세요'
                    : '내가 보낸 메시지를 입력하세요'
              }
              className="field-sizing-content max-h-32 min-h-12 flex-1 resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-ring/30"
            />
            <Button
              size="icon-lg"
              onClick={add}
              aria-label="메시지 추가"
              className="press size-12 rounded-2xl shadow-soft hover:bg-primary/90"
            >
              <Plus className="size-5" aria-hidden />
            </Button>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {'Enter로 추가 · Shift+Enter로 줄바꿈 · 카톡 대화를 복사해서 붙여넣거나 "대화 내보내기" txt를 불러오면 최근 100개까지 자동으로 채워져요'}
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
