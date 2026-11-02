import type { ChatMessage, RelationOption } from './types'

export const RELATIONS: RelationOption[] = [
  { id: 'romance', emoji: '💗', label: '썸/연인', description: '설렘 신호와 대화 흐름' },
  { id: 'friend', emoji: '👭', label: '친구', description: '친근함과 대화 지속성' },
  { id: 'boss', emoji: '🏢', label: '직장 상사', description: '업무 요청과 마감' },
  { id: 'coworker', emoji: '👔', label: '직장 동료', description: '협업과 일정' },
  { id: 'professor', emoji: '👨‍🏫', label: '교수님/선생님', description: '공지와 제출 일정' },
  { id: 'family', emoji: '👨‍👩‍👧', label: '가족', description: '부탁과 일상 대화' },
  { id: 'trade', emoji: '📦', label: '중고거래 상대', description: '가격·시간·장소' },
  { id: 'stranger', emoji: '🤝', label: '처음 연락하는 사람', description: '예의와 부담 없는 표현' },
  { id: 'custom', emoji: '✏️', label: '직접 입력', description: '관계 이름을 직접 정해요' },
]

export const EXAMPLE_CONVERSATIONS: Record<string, Omit<ChatMessage, 'id'>[]> = {
  romance: [
    { sender: 'them', text: '오늘 하루 어땠어? ㅎㅎ' },
    { sender: 'me', text: '좀 바빴어 ㅠㅠ 너는?' },
    { sender: 'them', text: '나도! 근데 너 생각나서 연락했지 😊 내일 시간 괜찮아?' },
    { sender: 'me', text: '응 괜찮아!' },
    { sender: 'them', text: '그럼 5시에 강남역에서 보자~ 맛있는 거 먹자!' },
  ],
  professor: [
    { sender: 'them', text: '안녕하세요. 기말 레포트 제출 기한이 금요일 자정까지로 변경되었습니다.' },
    { sender: 'them', text: '확인 후 회신 부탁드립니다.' },
  ],
  boss: [
    { sender: 'them', text: '어제 회의 자료 정리해서 오늘 오후 3시까지 공유 부탁해요.' },
    { sender: 'me', text: '네 알겠습니다.' },
    { sender: 'them', text: '그리고 다음 주 월요일 미팅 시간 확인해주세요.' },
  ],
  trade: [
    { sender: 'them', text: '안녕하세요 에어팟 아직 판매 중인가요?' },
    { sender: 'me', text: '네 판매 중입니다!' },
    { sender: 'them', text: '혹시 5만원에 가능할까요? 내일 저녁 7시 신촌역 2번 출구 어떠세요?' },
  ],
  default: [
    { sender: 'them', text: '내일 시간 괜찮아?' },
    { sender: 'me', text: '응 괜찮아!' },
    { sender: 'them', text: '그럼 5시에 보자.' },
  ],
}
