import { SlangItem, SlangSearch } from '@/components/slang/slang-search'
import { findSlangInTexts } from '@/lib/slang'
import type { ChatMessage } from '@/lib/types'
import { SectionTitle } from './section-title'

/** 대화 속 줄임말·신조어를 자동으로 찾아 뜻을 보여주고, 다른 단어도 찾아볼 수 있게 한다. */
export function SlangCard({ messages }: { messages: ChatMessage[] }) {
  const found = findSlangInTexts(messages.map((m) => m.text))

  return (
    <section className="rounded-[2rem] border border-border bg-card p-5 shadow-soft sm:p-6">
      <SectionTitle
        emoji="📖"
        title="대화 속 모르는 말"
        description={
          found.length
            ? `대화에서 줄임말·신조어 ${found.length}개를 찾았어요.`
            : '대화에서 사전에 있는 줄임말·신조어는 찾지 못했어요.'
        }
      />
      {found.length > 0 && (
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {found.map((entry) => (
            <li key={entry.word}>
              <SlangItem entry={entry} />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5">
        <p className="mb-2 text-sm font-bold">다른 단어 찾아보기</p>
        <SlangSearch />
      </div>
    </section>
  )
}
