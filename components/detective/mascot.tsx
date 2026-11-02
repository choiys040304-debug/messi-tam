import Image from 'next/image'
import { cn } from '@/lib/utils'

export function Mascot({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <span className={cn('relative inline-block shrink-0 overflow-hidden rounded-full bg-white', className)}>
      <Image
        src="/images/detective.png"
        alt=""
        fill
        priority={priority}
        sizes="(min-width: 768px) 320px, 200px"
        className="scale-[1.35] object-cover object-[50%_55%]"
      />
    </span>
  )
}
