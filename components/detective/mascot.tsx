import Image from 'next/image'
import { cn } from '@/lib/utils'

/**
 * alt 를 주지 않으면 장식용 이미지(옆에 '메시지 탐정' 글자가 있는 로고 등)로 보고 빈 alt 를 쓴다.
 * 이미지 자체가 의미를 가질 때만 alt 를 넘긴다.
 */
export function Mascot({ className, priority = false, alt = '' }: { className?: string; priority?: boolean; alt?: string }) {
  return (
    <span className={cn('relative inline-block shrink-0 overflow-hidden rounded-full bg-white', className)}>
      <Image
        src="/images/detective.png"
        alt={alt}
        fill
        priority={priority}
        sizes="(min-width: 768px) 320px, 200px"
        className="scale-[1.35] object-cover object-[50%_55%]"
      />
    </span>
  )
}
