import { Mascot } from '../mascot'

export function VerdictCard({ verdict }: { verdict: string }) {
  return (
    <section className="flex items-center gap-4 rounded-[2rem] bg-foreground p-5 text-background shadow-lift sm:p-6">
      <Mascot className="size-16 shrink-0 bg-secondary ring-2 ring-white/30" />
      <div>
        <h2 className="text-xs font-bold tracking-wide text-pink-soft">{'🕵️ 탐정의 한마디'}</h2>
        <p className="mt-1 text-pretty text-base leading-snug font-bold sm:text-lg">{verdict}</p>
      </div>
    </section>
  )
}
