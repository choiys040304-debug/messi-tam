'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { analyzeConversation } from '@/lib/analyzer'
import { RELATIONS } from '@/lib/relations'
import type { AnalysisResult, ChatMessage, SelectedRelation } from '@/lib/types'
import { AppHeader, type Step } from './app-header'
import { LandingScreen } from './landing-screen'
import { RelationScreen } from './relation-screen'
import { ConversationScreen } from './conversation-screen'
import { AnalyzingScreen } from './analyzing-screen'
import { ResultScreen } from './result/result-screen'

const MIN_ANALYZING_MS = 1800

export function DetectiveApp() {
  const [step, setStep] = useState<Step>('landing')
  const [relation, setRelation] = useState<SelectedRelation | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [result, setResult] = useState<AnalysisResult | null>(null)

  // 가이드 페이지의 '/?relation=boss' 같은 링크로 들어오면 관계를 미리 선택하고 대화 입력부터 시작한다.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('relation')
    const option = RELATIONS.find((r) => r.id === id && r.id !== 'custom')
    if (!option) return
    setRelation({ id: option.id, emoji: option.emoji, label: option.label })
    setStep('conversation')
    window.history.replaceState(null, '', window.location.pathname)
  }, [])

  const go = (next: Step) => {
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reset = () => {
    setRelation(null)
    setMessages([])
    setResult(null)
    go('landing')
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
      const [analysis] = await Promise.all([
        analyzeConversation({ relation, messages: finalMessages }),
        new Promise((resolve) => setTimeout(resolve, MIN_ANALYZING_MS)),
      ])
      setResult(analysis)
      go('result')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '분석 중 문제가 발생했어요. 다시 시도해주세요.')
      go('conversation')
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
            <ResultScreen result={result} onReanalyze={() => go('conversation')} onHome={reset} />
          )}
        </div>
      </main>

      <footer className="relative z-10 pb-8 text-center text-xs text-muted-foreground">
        {'메시지 탐정은 대화의 특징을 분석한 참고용 서비스예요. 입력한 대화는 서버로 전송되지 않아요.'}
      </footer>
    </div>
  )
}
