'use client'

import { ExternalLink, Search } from 'lucide-react'
import { useState } from 'react'
import { naverDictUrl, searchSlang, type SlangEntry } from '@/lib/slang'

/** 사전 한 항목: 뜻 · 예문 · 답장 팁 */
export function SlangItem({ entry }: { entry: SlangEntry }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <p className="text-base font-extrabold">
        {entry.word}
        {entry.aliases?.length ? (
          <span className="ml-2 text-xs font-medium text-muted-foreground">{entry.aliases.join(' · ')}</span>
        ) : null}
      </p>
      <p className="mt-1 text-sm font-semibold text-foreground">{entry.meaning}</p>
      <p className="mt-2 text-xs text-muted-foreground">예) {entry.example}</p>
      {entry.tip && <p className="mt-2 rounded-xl bg-secondary/70 px-3 py-2 text-xs leading-relaxed">💡 {entry.tip}</p>}
    </div>
  )
}

/** 단어 찾기 칸. 사전에 없으면 네이버 국어사전으로 연결한다. */
export function SlangSearch() {
  const [query, setQuery] = useState('')
  const trimmed = query.trim()
  const results = searchSlang(query)

  return (
    <div>
      <label htmlFor="slang-search" className="sr-only">
        모르는 단어 찾기
      </label>
      <div className="relative">
        <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          id="slang-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="모르는 단어를 입력하세요 (예: ㄹㅇ, 갑분싸)"
          autoComplete="off"
          className="h-12 w-full rounded-2xl border border-border bg-background pr-4 pl-11 text-base outline-none focus-visible:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/30"
        />
      </div>

      {trimmed && (
        <div className="mt-3 space-y-2.5" aria-live="polite">
          {results.length > 0 ? (
            results.map((entry) => <SlangItem key={entry.word} entry={entry} />)
          ) : (
            <p className="rounded-2xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
              메시지 탐정 사전에 &lsquo;{trimmed}&rsquo;이(가) 아직 없어요.
            </p>
          )}
          <a
            href={naverDictUrl(trimmed)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-2 hover:underline"
          >
            네이버 국어사전에서 &lsquo;{trimmed}&rsquo; 찾기
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>
      )}
    </div>
  )
}
