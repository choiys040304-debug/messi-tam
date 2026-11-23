import { AnalyzeCta, Breadcrumbs, GuideShell } from '@/components/guide/guide-shell'
import { SlangSearch } from '@/components/slang/slang-search'
import { SLANG } from '@/lib/slang'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '카톡 줄임말·신조어 사전 – ㄹㅇ, 갑분싸, 읽씹 뜻',
  description:
    'ㅇㅋ, ㄱㅊ, ㄹㅇ 같은 초성 줄임말부터 갑분싸, 킹받네, 알잘딱깔센까지. 카톡에서 자주 보이는 줄임말과 신조어의 뜻, 예문, 답장 팁을 정리했어요.',
  path: '/words',
})

export default function WordsPage() {
  return (
    <GuideShell>
      <Breadcrumbs items={[{ href: '/', label: '홈' }, { label: '줄임말 사전' }]} />

      <header className="mb-6">
        <span className="font-mono text-xs font-bold tracking-widest text-primary">WORDS</span>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">카톡 줄임말·신조어 사전</h1>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
          받은 메시지에 모르는 말이 있나요? 단어를 입력하면 뜻과 예문, 어떻게 답하면 좋을지 알려 드려요. 사전에 없는 말은
          네이버 국어사전으로 바로 찾아볼 수 있어요.
        </p>
      </header>

      <section aria-label="단어 찾기" className="mb-10 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6">
        <SlangSearch />
      </section>

      <section aria-labelledby="all-words" className="mb-10">
        <h2 id="all-words" className="mb-3 text-lg font-extrabold">
          전체 단어 {SLANG.length}개
        </h2>
        <dl className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
          {SLANG.map((entry) => (
            <div key={entry.word} className="flex flex-col gap-0.5 px-5 py-3 sm:flex-row sm:gap-4">
              <dt className="shrink-0 font-bold sm:w-32">{entry.word}</dt>
              <dd className="text-sm text-muted-foreground">{entry.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <AnalyzeCta />
    </GuideShell>
  )
}
