import { cn } from '@/lib/utils'

/** 네이비 원형 배지 위에 돋보기. 헤더·결과 카드 등 작은 자리에 쓰는 탐정 엠블럼. */
export function CaseEmblem({ className }: { className?: string }) {
  return (
    <span className={cn('relative inline-block shrink-0', className)}>
      <svg viewBox="0 0 64 64" className="size-full" aria-hidden>
        <circle cx="32" cy="32" r="32" fill="var(--primary)" />
        <circle cx="32" cy="32" r="27" fill="none" stroke="var(--highlight)" strokeWidth="1.2" strokeDasharray="2 3" opacity="0.7" />
        <circle cx="28" cy="28" r="11.5" fill="var(--primary-foreground)" fillOpacity="0.14" stroke="var(--primary-foreground)" strokeWidth="4" />
        <path d="M22.5 25.5a6.5 6.5 0 0 1 5-4.8" stroke="var(--primary-foreground)" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
        <path d="M36.5 36.5 46 46" stroke="var(--highlight)" strokeWidth="6" strokeLinecap="round" />
      </svg>
    </span>
  )
}
