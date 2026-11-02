import { ArrowRight, FileSearch, MessageCircleHeart, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CaseFileIllustration } from './case-file-illustration'

const FEATURES = [
  { icon: FileSearch, title: '관계별 맞춤 분석', text: '교수님부터 중고거래까지, 관계에 맞는 기준으로 살펴봐요.' },
  { icon: MessageCircleHeart, title: '답장 3가지 추천', text: '상황에 맞는 말투로 바로 복사할 수 있는 답장을 드려요.' },
  { icon: Share2, title: '사건 결과 카드', text: '분석 결과를 예쁜 카드로 만들어 친구에게 공유해요.' },
]

export function LandingScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-12 py-4 md:gap-16">
      <section className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        <div className="order-2 flex flex-col items-center text-center md:order-1 md:items-start md:text-left">
          <span className="mb-5 inline-flex items-center gap-2 border-y border-primary/40 px-1 py-1 font-mono text-xs font-bold tracking-[0.2em] text-primary">
            <span className="size-1.5 rounded-full bg-stamp" aria-hidden />
            {'오늘의 사건을 접수합니다'}
          </span>
          <h1 className="text-balance font-serif text-4xl leading-tight font-black tracking-tight sm:text-5xl md:text-[3.4rem]">
            {'이 메시지, '}
            <span className="block">
              <span className="marker">{'대체 무슨 뜻'}</span>
              {'일까?'}
            </span>
          </h1>
          <p className="mt-4 text-pretty text-base text-muted-foreground sm:text-lg">
            관계를 선택하고 메시지를 분석해보세요.
          </p>
          <Button size="xl" onClick={onStart} className="press mt-8 h-14 px-8 text-lg shadow-lift hover:bg-primary/90">
            메시지 분석하기
            <ArrowRight className="size-5" aria-hidden />
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">{'회원가입 없이 바로 · 무료'}</p>
        </div>

        <div className="order-1 flex justify-center md:order-2">
          <div className="w-full max-w-sm rounded-xl bg-primary p-4 shadow-lift sm:max-w-md sm:p-6">
            <CaseFileIllustration />
          </div>
        </div>
      </section>

      <section aria-label="주요 기능" className="grid gap-3 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border border-border border-t-4 border-t-primary bg-card p-5 shadow-soft">
            <span className="mb-3 flex size-10 items-center justify-center rounded-lg bg-highlight text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <h2 className="font-bold">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
