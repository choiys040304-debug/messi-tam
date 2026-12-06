'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { analyzeConversation } from '@/lib/analyzer'
import { analyzeGroupPeople } from '@/lib/group-chat'
import { RELATIONS } from '@/lib/relations'
import type { AnalysisResult, ChatMessage, SelectedRelation, SpeechPref } from '@/lib/types'
import { AppHeader, type Step } from './app-header'
import { LandingScreen } from './landing-screen'
import { RelationScreen } from './relation-screen'
import { ConversationScreen } from './conversation-screen'
import { AnalyzingScreen } from './analyzing-screen'
import { ResultScreen } from './result/result-screen'

const MIN_ANALYZING_MS = 1800
const DRAFT_KEY = 'msgcase:draft'

interface Draft {
  relation: SelectedRelation | null
  messages: ChatMessage[]
}

/** 새로고침해도 입력한 대화가 남도록 이 탭에만(sessionStorage) 저장한다. 서버로는 보내지 않는다. */
function loadDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch {
    return null
  }
}

function saveDraft(draft: Draft) {
  try {
    if (!draft.relation && !draft.messages.length) sessionStorage.removeItem(DRAFT_KEY)
    else sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // 저장 공간을 쓸 수 없는 환경(사생활 보호 모드 등)에서는 저장하지 않는다
  }
}

export function DetectiveApp() {
  const [step, setStep] = useState<Step>('landing')
  const [relation, setRelation] = useState<SelectedRelation | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [result, setResult] = useState<AnalysisResult | null>(null)
  /** 답장 말투 선택 (자동/존댓말/반말) */
  const [speechPref, setSpeechPref] = useState<SpeechPref>('auto')

  const [restored, setRestored] = useState(false)

  useEffect(() => {
    // 가이드 페이지의 '/?relation=boss' 같은 링크로 들어오면 관계를 미리 선택하고 대화 입력부터 시작한다.
    const id = new URLSearchParams(window.location.search).get('relation')
    const option = RELATIONS.find((r) => r.id === id && r.id !== 'custom')
    let initial: Step = 'landing'
    if (option) {
      setRelation({ id: option.id, emoji: option.emoji, label: option.label })
      initial = 'conversation'
    } else {
      // 새로고침 전에 입력하던 대화가 있으면 이어서 보여준다
      const draft = loadDraft()
      if (draft?.relation) {
        setRelation(draft.relation)
        setMessages(draft.messages ?? [])
        initial = 'conversation'
      }
    }
    setStep(initial)
    window.history.replaceState({ step: initial }, '', window.location.pathname)
    setRestored(true)
  }, [])

  useEffect(() => {
    if (restored) saveDraft({ relation, messages })
  }, [restored, relation, messages])

  // 브라우저·휴대폰의 뒤로 가기로 이전 단계로 돌아간다 (사이트를 벗어나 입력이 사라지지 않도록)
  const stateRef = useRef({ relation, result })
  useEffect(() => {
    stateRef.current = { relation, result }
  })
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const wanted = (e.state?.step as Step | undefined) ?? 'landing'
      const { relation: r, result: res } = stateRef.current
      let next: Step = wanted
      if (wanted === 'analyzing') next = 'conversation'
      if (next === 'result' && !res) next = 'conversation'
      if ((next === 'conversation' || next === 'result') && !r) next = 'relation'
      setStep(next)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const go = (next: Step, { replace = false } = {}) => {
    setStep(next)
    if (replace) window.history.replaceState({ step: next }, '')
    else window.history.pushState({ step: next }, '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reset = () => {
    setRelation(null)
    setMessages([])
    setResult(null)
    setSpeechPref('auto')
    go('landing')
  }

  /** 답장 말투를 바꾸면 결과 화면에 머문 채 답장만 다시 만든다 (사건 번호·사람별 분석은 그대로) */
  const changeSpeech = async (pref: SpeechPref) => {
    if (!relation || !result) return
    setSpeechPref(pref)
    try {
      const analysis = await analyzeConversation({ relation, messages, speechPref: pref })
      setResult((prev) =>
        prev
          ? { ...prev, replyStyles: analysis.replyStyles, replyNote: analysis.replyNote, replySpeech: analysis.replySpeech }
          : prev,
      )
    } catch {
      toast.error('답장을 다시 만들지 못했어요. 다시 시도해주세요.')
    }
  }

  const runAnalysis = async (finalMessages: ChatMessage[]) => {
    if (!relation) {
      toast.error('관계를 먼저 선택해주세요.')
      go('relation')
      return
    }
    setMessages(finalMessages)
    go('analyzing')
    try {
      const [analysis, people] = await Promise.all([
        analyzeConversation({ relation, messages: finalMessages, speechPref }),
        analyzeGroupPeople(relation, finalMessages),
        new Promise((resolve) => setTimeout(resolve, MIN_ANALYZING_MS)),
      ])
      setResult(people ? { ...analysis, people } : analysis)
      // 분석 중 화면은 기록에 남기지 않는다 (뒤로 가기 시 대화 입력으로)
      go('result', { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '분석 중 문제가 발생했어요. 다시 시도해주세요.')
      go('conversation', { replace: true })
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 size-96 rounded-full bg-highlight/20 blur-3xl" />
        <div className="absolute top-1/3 -right-32 size-96 rounded-full bg-highlight/15 blur-3xl" />
      </div>

      <AppHeader step={step} onHome={reset} />

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-4 pb-16 sm:px-6 md:pt-8">
        <div key={step} className="flex flex-1 flex-col animate-in fade-in slide-in-from-bottom-3 duration-500">
          {step === 'landing' && <LandingScreen onStart={() => go('relation')} />}
          {step === 'relation' && (
            <RelationScreen
              initial={relation}
              onBack={() => go('landing')}
              onNext={(r) => {
                setRelation(r)
                go('conversation')
              }}
            />
          )}
          {step === 'conversation' && relation && (
            <ConversationScreen
              relation={relation}
              messages={messages}
              onChange={setMessages}
              onChangeRelation={() => go('relation')}
              onAnalyze={runAnalysis}
            />
          )}
          {step === 'analyzing' && <AnalyzingScreen />}
          {step === 'result' && result && (
            <ResultScreen
              result={result}
              messages={messages}
              onReanalyze={() => go('conversation')}
              onSpeechChange={changeSpeech}
              onHome={reset}
            />
          )}
        </div>
      </main>

      <footer className="relative z-10 pb-8 text-center text-xs text-muted-foreground">
        {'메시지 탐정은 대화의 특징을 분석한 참고용 서비스예요. 입력한 대화는 서버로 전송되지 않아요.'}
      </footer>
    </div>
  )
}
