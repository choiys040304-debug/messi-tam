import { Breadcrumbs, GuideShell } from '@/components/guide/guide-shell'
import { SITE_NAME, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: '개인정보처리방침',
  description: `${SITE_NAME}가 방문 기록과 쿠키를 어떻게 다루는지 안내합니다.`,
  path: '/privacy',
})

const UPDATED = '2026-11-30'

export default function PrivacyPage() {
  return (
    <GuideShell>
      <Breadcrumbs items={[{ href: '/', label: '홈' }, { label: '개인정보처리방침' }]} />

      <header className="mb-8">
        <span className="font-mono text-xs font-bold tracking-widest text-primary">PRIVACY</span>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">개인정보처리방침</h1>
        <p className="mt-3 text-sm text-muted-foreground">시행일: {UPDATED}</p>
      </header>

      <div className="space-y-8 rounded-3xl border border-border bg-card p-6 text-sm leading-relaxed shadow-soft sm:p-8 sm:text-base">
        <section>
          <h2 className="mb-2 text-lg font-bold">1. 입력한 대화</h2>
          <p>
            {SITE_NAME}는 회원가입 없이 이용할 수 있으며, 이름·연락처 같은 개인정보를 따로 받지 않습니다. 직접 입력했거나
            카카오톡 대화 내보내기 파일로 불러온 대화는 이용자의 브라우저 안에서만 분석되고 서버로 전송되거나 저장되지
            않습니다. 새로고침해도 입력 내용이 남도록 현재 탭의 브라우저 저장소(sessionStorage)에 임시로 보관하며, 탭을
            닫으면 지워집니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-bold">2. Google 애널리틱스</h2>
          <p>
            Google 애널리틱스로 방문 기록을 모읍니다. 사이트 이용 현황을 파악하고 서비스를 개선하기 위해 Google 태그
            관리자와 Google 애널리틱스를 사용하며, 이 과정에서 쿠키를 통해 방문한 페이지, 방문 시간, 브라우저·기기 종류,
            대략적인 지역 같은 정보가 Google에 수집됩니다. 이 정보로 개인을 직접 식별하지 않습니다.
          </p>
          <p className="mt-2">
            Google이 데이터를 사용하는 방식은{' '}
            <a
              href="https://policies.google.com/technologies/partner-sites?hl=ko"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-2"
            >
              Google 파트너 사이트 데이터 사용 안내
            </a>
            에서 확인할 수 있고,{' '}
            <a
              href="https://tools.google.com/dlpage/gaoptout?hl=ko"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-2"
            >
              Google 애널리틱스 차단 브라우저 부가기능
            </a>
            으로 수집을 거부할 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-bold">3. Google 애드센스 광고</h2>
          <p>
            이 사이트는 Google 애드센스 광고를 게재합니다. Google을 포함한 제3자 광고 사업자는 쿠키를 사용해 이용자의 이
            사이트 및 다른 사이트 방문 기록을 바탕으로 광고를 보여줄 수 있습니다. 맞춤 광고는{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-2"
            >
              Google 광고 설정
            </a>
            에서 끌 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-bold">4. 방문 통계(Vercel Analytics)</h2>
          <p>
            사이트를 호스팅하는 Vercel의 방문 통계 도구로 페이지 조회 수를 집계합니다. 이 도구는 쿠키를 사용하지 않으며 개인을
            식별할 수 있는 정보를 저장하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-bold">5. 쿠키 거부 방법</h2>
          <p>
            브라우저 설정에서 쿠키 저장을 거부하거나 삭제할 수 있습니다. 쿠키를 거부해도 메시지 분석 기능은 그대로 이용할 수
            있습니다.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-bold">6. 방침 변경</h2>
          <p>이 방침이 바뀌면 이 페이지에 시행일과 함께 알립니다.</p>
        </section>
      </div>
    </GuideShell>
  )
}
