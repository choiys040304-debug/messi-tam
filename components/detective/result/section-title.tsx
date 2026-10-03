export function SectionTitle({ emoji, title, description }: { emoji: string; title: string; description?: string }) {
  return (
    <div>
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        <span aria-hidden>{emoji}</span>
        {title}
      </h2>
      {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
    </div>
  )
}
