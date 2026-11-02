import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Nanum_Gothic_Coding, Noto_Sans_KR, Noto_Serif_KR } from 'next/font/google'
import { Toaster } from 'sonner'
import { SiteFooter } from '@/components/site-footer'
import './globals.css'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.msgcase.kr'

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--font-noto-sans-kr',
  display: 'swap',
})

const notoSerifKr = Noto_Serif_KR({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--font-noto-serif-kr',
  display: 'swap',
})

const nanumCoding = Nanum_Gothic_Coding({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-nanum-coding',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: '메시지 탐정 — 이 메시지, 대체 무슨 뜻일까?',
  description: '관계를 선택하고 메시지를 분석해보세요. 말투, 메시지 유형, 대화 흐름을 분석하고 관계에 맞는 답장을 추천해드려요.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f5efe0',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} ${notoSerifKr.variable} ${nanumCoding.variable}`}>
      <head>
        <meta name="naver-site-verification" content="5e7827dc11634efe10dde48f24ad6d2090a57ad6" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6836920470000399"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-sans antialiased">
        <div className="min-h-screen">
          {children}
        </div>
        <SiteFooter />
        <Toaster
          position="top-center"
          toastOptions={{
            classNames: {
              toast: '!rounded-2xl !border-border !shadow-lift !font-sans',
            },
          }}
        />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
