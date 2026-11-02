export function ScreenHeading({ step, title, description }: { step: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <span className="font-mono text-xs font-bold tracking-widest text-primary">{step}</span>
      <h1 className="mt-2 text-balance font-serif text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-2 text-pretty text-sm text-muted-foreground sm:text-base">{description}</p>
    </div>
  )
}
