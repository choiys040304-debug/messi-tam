import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * '대화는 기기에서만 분석돼요' 신뢰 문구.
 * - hero: 첫 화면 CTA 바로 아래, 크게
 * - inline: 대화 입력 단계의 입력창/txt 불러오기 옆
 */
export function PrivacyBadge({
  variant = 'inline',
  detail,
  className,
}: {
  variant?: 'hero' | 'inline'
  detail?: string
  className?: string
}) {
  if (variant === 'hero') {
    return (
      <div
        className={cn(
          'flex items-center gap-3 rounded-2xl border border-primary/20 bg-accent px-4 py-3 text-left text-accent-foreground shadow-soft',
          className,
        )}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-soft">
          <ShieldCheck className="size-5" aria-hidden />
        </span>
        <div>
          <p className="text-base font-extrabold sm:text-lg">{'대화는 기기에서만 분석돼요'}</p>
          <p className="text-xs font-medium opacity-80 sm:text-sm">
            {detail ?? '입력한 대화는 서버로 전송되지 않아요 · 회원가입 없이 무료'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-xl border border-primary/20 bg-accent px-3 py-2 text-accent-foreground',
        className,
      )}
    >
      <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
      <p className="text-xs leading-snug sm:text-sm">
        <b className="font-extrabold">{'대화는 기기에서만 분석돼요'}</b>
        {detail && <span className="opacity-80">{` · ${detail}`}</span>}
      </p>
    </div>
  )
}
