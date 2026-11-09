import type { GuideExample } from '@/lib/guides'

/** 받은 메시지(왼쪽 말풍선)와 추천 답장(오른쪽 말풍선)을 채팅처럼 보여준다. */
export function ExampleCard({ example }: { example: GuideExample }) {
  const isFirstMessage = example.received.startsWith('(')

  return (
    <figure className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-5">
      <figcaption className="mb-3 text-sm font-bold">{example.situation}</figcaption>

      <div className="bg-dots space-y-3 rounded-2xl p-3 sm:p-4">
        {isFirstMessage ? (
          <p className="text-center text-xs font-semibold text-muted-foreground">{example.received}</p>
        ) : (
          <div className="flex flex-col items-start">
            <span className="mb-1 text-[11px] font-semibold text-muted-foreground">받은 메시지</span>
            <p className="max-w-[85%] rounded-2xl rounded-tl-sm border border-border bg-card px-3.5 py-2 text-sm break-keep">
              {example.received}
            </p>
          </div>
        )}

        {example.replies.map((reply) => (
          <div key={reply.label} className="flex flex-col items-end">
            <span className="mb-1 text-[11px] font-semibold text-muted-foreground">{reply.label}</span>
            <p className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground break-keep">
              {reply.text}
            </p>
          </div>
        ))}
      </div>

      {example.note && (
        <p className="mt-3 rounded-2xl bg-highlight-soft px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
          {`💡 ${example.note}`}
        </p>
      )}
    </figure>
  )
}
