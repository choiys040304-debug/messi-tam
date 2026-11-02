'use client'

import { toPng } from 'html-to-image'
import { Copy, Download, Loader2, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { copyText } from '@/lib/clipboard'
import { formatCaseDate } from '@/lib/format'
import type { AnalysisResult } from '@/lib/types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  result: AnalysisResult
}

function summaryText(result: AnalysisResult) {
  return [
    `🕵️ 메시지 탐정 CASE #${result.caseNumber}`,
    `관계: ${result.relation.emoji} ${result.relation.label}`,
    `메시지 유형: ${result.messageType}`,
    ...result.highlights.map((h) => `${h.label}: ${h.value}`),
    `탐정의 한마디: ${result.verdict}`,
  ].join('\n')
}

export function ShareCardDialog({ open, onOpenChange, result }: Props) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)

  const renderPng = async () => {
    if (!cardRef.current) throw new Error('card not ready')
    return toPng(cardRef.current, { pixelRatio: 2, cacheBust: true, backgroundColor: '#ffffff' })
  }

  const download = async () => {
    setBusy(true)
    try {
      const url = await renderPng()
      const a = document.createElement('a')
      a.href = url
      a.download = `message-detective-case-${result.caseNumber}.png`
      a.click()
      toast.success('결과 카드를 저장했어요!')
    } catch {
      toast.error('이미지 생성에 실패했어요. 화면을 캡처해서 공유해주세요.')
    } finally {
      setBusy(false)
    }
  }

  const share = async () => {
    setBusy(true)
    try {
      const url = await renderPng()
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], `case-${result.caseNumber}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `메시지 탐정 CASE #${result.caseNumber}`, text: result.verdict })
      } else {
        const ok = await copyText(summaryText(result))
        if (ok) toast.success('공유를 지원하지 않아 결과 텍스트를 복사했어요!')
        else toast.error('공유를 지원하지 않는 환경이에요. 이미지를 저장해주세요.')
      }
    } catch (error) {
      if ((error as Error)?.name !== 'AbortError') toast.error('공유에 실패했어요. 이미지 저장을 이용해주세요.')
    } finally {
      setBusy(false)
    }
  }

  const copySummary = async () => {
    const ok = await copyText(summaryText(result))
    if (ok) toast.success('결과 요약이 복사되었습니다!')
    else toast.error('복사에 실패했어요.')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] gap-4 overflow-y-auto rounded-[2rem] p-5 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-extrabold">{'📸 결과 카드'}</DialogTitle>
          <DialogDescription>이미지로 저장하거나 친구에게 공유해보세요.</DialogDescription>
        </DialogHeader>

        <div className="flex justify-center">
          <div
            ref={cardRef}
            className="w-full max-w-[360px] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#efe7fd] via-white to-[#fde4f0] p-5"
          >
            <div className="rounded-[22px] bg-white p-5 shadow-[0_10px_30px_-10px_rgba(110,60,200,0.3)]">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-primary px-2 py-1 font-mono text-[11px] font-bold tracking-wider text-white">
                  CASE #{result.caseNumber}
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground">{formatCaseDate(result.createdAt)}</span>
              </div>

              <div className="mt-4 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> renders reliably in html-to-image */}
                <img
                  src="/images/detective.png"
                  alt=""
                  className="size-16 rounded-full bg-secondary object-cover object-[50%_55%]"
                  crossOrigin="anonymous"
                />
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {result.relation.emoji} {result.relation.label}
                  </p>
                  <p className="text-xl font-extrabold text-primary">{result.messageType}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-snug font-bold text-foreground">{result.core}</p>

              <dl className="mt-4 space-y-1.5 rounded-2xl bg-background p-3.5">
                {result.highlights.map((h) => (
                  <div key={h.label} className="flex items-center justify-between gap-3 text-xs">
                    <dt className="text-muted-foreground">{h.label}</dt>
                    <dd className="text-right font-bold text-foreground">{h.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 rounded-2xl bg-foreground p-3.5 text-white">
                <p className="text-[10px] font-bold text-pink-soft">{'🕵️ 탐정의 한마디'}</p>
                <p className="mt-1 text-sm leading-snug font-bold">{result.verdict}</p>
              </div>

              <p className="mt-4 text-center text-[10px] font-semibold tracking-wide text-muted-foreground">
                {'메시지 탐정 · 대화 특징 기반 참고용 분석'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button size="xl" onClick={download} disabled={busy} className="press shadow-soft hover:bg-primary/90">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
            이미지 저장
          </Button>
          <Button size="xl" variant="outline" onClick={share} disabled={busy} className="press">
            <Share2 className="size-4" aria-hidden />
            공유하기
          </Button>
          <Button variant="ghost" onClick={copySummary} className="press col-span-2 text-muted-foreground">
            <Copy className="size-4" aria-hidden />
            결과 텍스트 복사
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
