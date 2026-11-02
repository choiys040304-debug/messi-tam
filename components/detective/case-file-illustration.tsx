import { cn } from '@/lib/utils'

/** 첫 화면용 사건 파일 일러스트: 마닐라 폴더, 보고서, 증거 사진(메시지), 돋보기, 메모, 기밀 도장. */
export function CaseFileIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 360" className={cn('h-auto w-full', className)} role="img" aria-label="돋보기로 살펴보는 메시지 사건 파일">
      {/* 폴더 */}
      <g transform="rotate(-3 210 180)">
        <path d="M40 58h96l14 16h220a8 8 0 0 1 8 8v236a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8z" fill="oklch(0.78 0.07 80)" />
        <path d="M40 58h96l14 16H40z" fill="oklch(0.72 0.07 78)" />
        <text x="54" y="70" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700" fill="oklch(0.36 0.05 70)" letterSpacing="1">CASE #0482</text>
      </g>

      {/* 보고서 */}
      <g transform="rotate(-1.5 200 190)">
        <rect x="70" y="92" width="250" height="236" rx="3" fill="var(--card)" stroke="oklch(0.86 0.03 85)" />
        <text x="90" y="124" fontFamily="var(--font-serif)" fontSize="15" fontWeight="900" fill="var(--primary)">사건 보고서</text>
        <rect x="90" y="132" width="210" height="2" fill="var(--primary)" />
        <rect x="90" y="150" width="150" height="3" rx="1.5" fill="oklch(0.84 0.02 260)" />
        <rect x="90" y="164" width="190" height="3" rx="1.5" fill="oklch(0.84 0.02 260)" />
        <rect x="90" y="178" width="120" height="3" rx="1.5" fill="oklch(0.84 0.02 260)" />
        <rect x="88" y="186" width="96" height="9" fill="var(--highlight)" opacity="0.75" />
        <rect x="90" y="190" width="90" height="3" rx="1.5" fill="oklch(0.6 0.03 260)" />
        <rect x="90" y="206" width="170" height="3" rx="1.5" fill="oklch(0.84 0.02 260)" />
        {/* 집게 */}
        <rect x="186" y="82" width="26" height="14" rx="2" fill="var(--primary)" />
        <path d="M192 82v-10a7 7 0 0 1 14 0v10" fill="none" stroke="oklch(0.7 0.01 260)" strokeWidth="2.5" />
      </g>

      {/* 기밀 도장 */}
      <g transform="rotate(-14 300 112)" opacity="0.88">
        <rect x="252" y="94" width="96" height="36" rx="3" fill="none" stroke="var(--stamp)" strokeWidth="3.5" />
        <text x="300" y="120" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="20" fontWeight="900" fill="var(--stamp)" letterSpacing="6">기밀</text>
      </g>

      {/* 증거 사진: 메시지 */}
      <g transform="rotate(5 300 230)">
        <rect x="236" y="168" width="134" height="140" rx="2" fill="#fff" stroke="oklch(0.88 0.01 260)" />
        <rect x="246" y="178" width="114" height="96" fill="var(--primary)" />
        <rect x="252" y="194" width="98" height="24" rx="12" fill="var(--primary-foreground)" />
        <text x="301" y="210" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700" fill="var(--primary)">내일 시간 괜찮아?</text>
        <rect x="282" y="230" width="68" height="22" rx="11" fill="var(--highlight)" />
        <text x="316" y="245" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700" fill="var(--primary)">응 괜찮아</text>
        <text x="248" y="294" fontFamily="var(--font-mono)" fontSize="9" fontWeight="700" fill="oklch(0.45 0.03 260)">EVIDENCE #A</text>
        <path d="M352 160v22a5 5 0 0 1-10 0v-18" fill="none" stroke="oklch(0.72 0.01 260)" strokeWidth="2" />
      </g>

      {/* 메모지 */}
      <g transform="rotate(-6 110 300)">
        <rect x="40" y="262" width="118" height="78" fill="oklch(0.92 0.12 95)" />
        <text x="52" y="286" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700" fill="var(--primary)">일정 조율 감지</text>
        <rect x="52" y="296" width="90" height="2" fill="var(--stamp)" opacity="0.8" />
        <rect x="52" y="310" width="70" height="2" fill="oklch(0.7 0.08 85)" />
        <rect x="52" y="322" width="84" height="2" fill="oklch(0.7 0.08 85)" />
      </g>

      {/* 돋보기 */}
      <g className="animate-float-soft" style={{ transformOrigin: '196px 220px', transformBox: 'view-box' }}>
        <path d="M222 252 262 306" stroke="oklch(0.3 0.04 50)" strokeWidth="13" strokeLinecap="round" />
        <path d="M222 252 230 263" stroke="var(--primary)" strokeWidth="15" strokeLinecap="round" />
        <circle cx="196" cy="220" r="44" fill="oklch(0.85 0.03 240)" fillOpacity="0.45" stroke="var(--primary)" strokeWidth="8" />
        <path d="M168 206a30 30 0 0 1 22-20" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      </g>
    </svg>
  )
}
