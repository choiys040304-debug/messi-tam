import type { MessageType, RelationId, ReplyStyle } from '../types'
import type { Emotion, Entities } from './features'

type Group = 'schedule' | 'request' | 'question' | 'info' | 'confirm' | 'talk'

interface Ctx {
  when: string
  place: string
  price: string
  deadline: string
}

function topic(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  if (code < 0 || code > 11171) return '은'
  return code % 28 === 0 ? '는' : '은'
}

function ifJosa(word: string) {
  return topic(word) === '은' ? '이면' : '면'
}

/** '내일' + '에' 처럼 어색한 조사를 피한다 */
/** 시각까지 정해졌는지 (정해졌으면 '몇 시?'를 다시 묻지 않는다) */
const hasClock = (word: string) => /\d\s*(시|:)|정오|자정/.test(word)

function whenAt(word: string) {
  return /(오늘|내일|모레|어제|이따|나중)$/.test(word) ? word : `${word}에`
}

type Templates = (c: Ctx) => Record<Group, string[]>

interface StyleDef {
  id: string
  emoji: string
  label: string
  t: Templates
}

/* ───────────── 스타일별 답장 템플릿 ─────────────
 * 같은 관계 안에서도 스타일마다 말투·내용이 확실히 달라야 한다.
 * c.when / c.place / c.price / c.deadline 은 대화에서 못 찾으면 빈 문자열이다.
 */

const romanceFlutter: Templates = (c) => ({
  schedule: [
    c.when ? `${c.when}${ifJosa(c.when)} 완전 좋아! 벌써 기다려진다` : '좋아! 너 보는 날이면 언제든 좋아',
    c.place ? `${c.place}에서 보는 거지? 가는 길부터 설렐 것 같아` : '어디서 볼까? 너 보러 가는 길부터 설렐 것 같아',
    '좋아 좋아, 그날은 다른 약속 다 비워둘게 ㅎㅎ',
  ],
  request: [
    `너 부탁인데 당연히 해주지. ${c.deadline ? `${c.deadline}까지 꼭 해둘게` : '금방 해둘게'}`,
    '알겠어, 대신 다 하면 칭찬해줘야 돼 ㅎㅎ',
    '응! 네 일이면 내 일이기도 하지',
  ],
  question: [
    '음 그건 만나서 얘기해주고 싶은데? ㅎㅎ',
    '너는 어떻게 생각하는지 먼저 궁금한데?',
    '좋은 질문이다. 잠깐 생각해보고 제대로 답해줄게',
  ],
  info: ['알려줘서 고마워, 이런 거 챙겨주는 거 좋다', '오 그렇구나! 덕분에 알았어', '역시 너밖에 없다 ㅎㅎ'],
  confirm: ['좋아! 그럼 그렇게 하자 ㅎㅎ', '너랑 생각이 같아서 좋다', '그럼 정한 거다? 이제 기대만 하면 되겠네'],
  talk: ['너 얘기 듣는 거 좋아. 더 해줘', '그 얘기하는 너 표정 상상된다 ㅎㅎ', '그래서 오늘 하루는 어땠어?'],
})

const romanceNatural: Templates = (c) => ({
  schedule: [
    `응 ${c.when ? `${c.when}${ifJosa(c.when)} 괜찮아` : '나 그때 괜찮아'}. ${c.place ? `${c.place}에서 보자` : '어디서 볼지만 정하자'}`,
    `좋아, 그럼 ${c.when ? whenAt(c.when) : '그때'} 보자`,
    hasClock(c.when) ? '나도 그때 시간 돼. 늦지 않게 갈게' : '나도 그때 시간 돼. 몇 시쯤이 편해?',
  ],
  request: [
    `응 알겠어, ${c.deadline ? `${c.deadline}까지 해둘게` : '내가 해둘게'}`,
    '그래, 끝나면 말해줄게',
    '알겠어. 혹시 더 필요한 거 있으면 말해',
  ],
  question: ['음 나는 괜찮을 것 같은데, 너는 어때?', '그거 잠깐 확인해보고 알려줄게', '글쎄, 같이 정해보자'],
  info: ['아 그렇구나, 알려줘서 고마워', '응 확인했어', '알겠어, 기억해둘게'],
  confirm: ['응 그렇게 하자', '좋아, 그럼 그걸로 정하자', '알겠어, 그렇게 할게'],
  talk: ['헐 진짜? 그래서 어떻게 됐어?', '아 그랬구나', '아 그거 나도 궁금했는데'],
})

const romancePlayful: Templates = (c) => ({
  schedule: [
    `${c.when ? `${c.when}? 오케이` : '오케이'}, 대신 늦으면 벌칙이다 ㅋㅋ`,
    c.place ? `${c.place}? 좋아, 거기서 길 잃으면 데리러 와줘야 돼 ㅋㅋ` : '좋아, 장소는 네가 골라줘. 군말 없이 따라갈게 ㅋㅋ',
    '콜! 그날 맛있는 거 먹는 거지?',
  ],
  request: ['알겠어~ 근데 그럼 나 뭐 해줄 건데? ㅋㅋ', '시키신 거 바로 대령하겠습니다 ㅋㅋ', '오케이! 이 정도는 껌이지'],
  question: ['그거 맞히면 상 주는 거야? ㅋㅋ', '음... 정답 공개는 만나서 할게', '어려운 거 물어보네 ㅋㅋ 잠깐만 생각 좀'],
  info: ['오 정보 감사합니다 ㅋㅋ 메모해둠', '역시 정보통이네 ㅋㅋ', '알려준 값으로 다음에 밥 사줄게 ㅋㅋ'],
  confirm: ['오케이 계약 성립 ㅋㅋ', '좋아, 이제 물리기 없기다', '그럼 그렇게 하는 걸로! 땅땅'],
  talk: ['ㅋㅋㅋ 아 너무 웃기다', '그 얘기 나만 들은 거지? ㅋㅋ', '아니 그게 말이 돼? ㅋㅋ'],
})

const friendNatural: Templates = (c) => ({
  schedule: [
    `좋아, ${c.when ? `${c.when}${ifJosa(c.when)} 괜찮아` : '나 시간 돼'}. ${c.place ? `${c.place}에서 보자` : '어디서 볼까?'}`,
    `오케이, ${c.when ? whenAt(c.when) : '그때'} 보자`,
    hasClock(c.when) ? '그때 괜찮아. 시간 맞춰 갈게' : '그때 괜찮아. 몇 시쯤 볼래?',
  ],
  request: [
    `응 해줄게. ${c.deadline ? `${c.deadline}까지면 되지?` : '언제까지 하면 돼?'}`,
    '알겠어, 하고 연락할게',
    '오케이 맡겨',
  ],
  question: ['음 나는 괜찮은 것 같은데, 넌 어때?', '잠깐만, 확인해보고 말해줄게', '글쎄 ㅋㅋ 같이 정하자'],
  info: ['오 그래? 알려줘서 고마워', '오케이 확인', '아 그렇구나, 알겠어'],
  confirm: ['ㅇㅋ 그렇게 하자', '좋아 그걸로 가자', '콜'],
  talk: ['헐 진짜? 그래서?', '아 그랬구나', '아 그거 완전 공감'],
})

const friendPlayful: Templates = (c) => ({
  schedule: [
    `${c.when ? `${c.when} 콜!` : '콜!'} 늦는 사람이 커피 사기다 ㅋㅋ`,
    c.place ? `${c.place}? 좋아, 대신 맛집은 네가 찾아와 ㅋㅋ` : '좋아, 장소는 네가 정해. 난 몸만 간다 ㅋㅋ',
    '드디어 얼굴 보네 ㅋㅋ 기대된다',
  ],
  request: ['해줄게~ 대신 밥 한 번 사라 ㅋㅋ', '이번 한 번만이다 ㅋㅋ', '오케이 이 몸이 처리해주지'],
  question: ['그걸 왜 나한테 물어 ㅋㅋ 일단 생각해볼게', '음... 답 알려주면 뭐 해줄 건데?', '고민 좀 해볼게 ㅋㅋ 잠깐만'],
  info: ['오 정보 땡큐 ㅋㅋ', '역시 정보통 ㅋㅋ', '알려준 값은 나중에 커피로 갚을게'],
  confirm: ['ㅇㅋ 이제 번복 없기다 ㅋㅋ', '콜! 땅땅', '좋아 그렇게 하는 걸로 박제 ㅋㅋ'],
  talk: ['ㅋㅋㅋㅋ 미쳤다', '아니 그게 말이 됨? ㅋㅋ', '와 그건 진짜 레전드다 ㅋㅋ'],
})

const friendReact: Templates = (c) => ({
  schedule: [
    `와 드디어 보는 거야?! ${c.when ? `${c.when} 완전 좋아!!` : '완전 좋아!!'}`,
    c.place ? `${c.place} 좋다!! 거기 가보고 싶었어` : '좋아 좋아!! 어디든 갈게',
    '대박 벌써 신난다!!',
  ],
  request: ['당연하지!! 바로 해줄게', '그런 건 언제든 말해!!', '오케이!! 나만 믿어'],
  question: ['오 좋은 질문!! 잠깐만 생각해볼게', '와 그거 나도 궁금했어!!', '헐 그거 완전 고민되는데?!'],
  info: ['헐 진짜?! 몰랐어!!', '대박 알려줘서 고마워!!', '와 그거 완전 꿀정보다!!'],
  confirm: ['좋아!! 완전 좋아!!', '오예!! 그렇게 하자', '최고다 진짜!!'],
  talk: ['헐 대박!! 그래서 어떻게 됐어?!', '와 진짜?!! 미쳤다', 'ㅋㅋㅋ 아 너무 웃겨!!'],
})

const bossConfirm: Templates = (c) => ({
  schedule: [
    `네, ${c.when ? `${c.when} 일정` : '말씀하신 일정'} 확인했습니다.`,
    `네, 알겠습니다. ${c.when ? `${whenAt(c.when)} 뵙겠습니다.` : '시간 맞춰 가겠습니다.'}`,
    '네, 일정 비워두겠습니다.',
  ],
  request: [
    `네, 알겠습니다. ${c.deadline ? `${c.deadline}까지 처리하겠습니다.` : '바로 처리하겠습니다.'}`,
    '네, 바로 진행하겠습니다.',
    '확인했습니다. 처리 후 보고드리겠습니다.',
  ],
  question: ['네, 확인해보고 바로 말씀드리겠습니다.', '잠시만요, 확인 후 답변드리겠습니다.', '네, 정확히 확인해서 곧 회신드리겠습니다.'],
  info: ['네, 확인했습니다.', '네, 알겠습니다. 공유 감사합니다.', '확인했습니다. 참고하겠습니다.'],
  confirm: ['네, 알겠습니다.', '네, 그렇게 진행하겠습니다.', '확인했습니다. 감사합니다.'],
  talk: ['네, 알겠습니다.', '네, 말씀 감사합니다.', '네, 잘 알겠습니다.'],
})

const bossProgress: Templates = (c) => ({
  schedule: [
    `네, ${c.when ? `${c.when} 전까지` : '그 전까지'} 지금 진행 중인 내용 정리해서 가져가겠습니다.`,
    '확인했습니다. 그때 현재 진행 상황도 함께 보고드리겠습니다.',
    '네, 미팅 전에 진행 현황을 먼저 메일로 공유드리겠습니다.',
  ],
  request: [
    '네, 바로 착수하겠습니다. 중간 진행 상황도 공유드리겠습니다.',
    c.deadline
      ? `알겠습니다. ${c.deadline}까지 마무리하고, 중간에 한 번 진행 상황 말씀드리겠습니다.`
      : '알겠습니다. 오늘 중으로 진행 상황 먼저 공유드리겠습니다.',
    '네, 하던 업무와 우선순위 조정해서 진행하고 공유드리겠습니다.',
  ],
  question: [
    '현재 상황을 정리해서 바로 공유드리겠습니다.',
    '관련 자료 확인 후 진행 현황과 함께 답변드리겠습니다.',
    '지금까지 진행된 부분 기준으로 정리해서 말씀드리겠습니다.',
  ],
  info: [
    '확인했습니다. 반영해서 진행하고 결과 공유드리겠습니다.',
    '네, 해당 내용 반영 후 변경된 부분 따로 정리해드리겠습니다.',
    '감사합니다. 반영 진행 상황은 다시 보고드리겠습니다.',
  ],
  confirm: [
    '네, 그대로 진행하고 완료되면 보고드리겠습니다.',
    '알겠습니다. 진행하면서 중간에 한 번 공유드리겠습니다.',
    '네, 진행 후 결과 정리해서 말씀드리겠습니다.',
  ],
  talk: [
    '네, 관련 진행 상황 정리되는 대로 말씀드리겠습니다.',
    '알겠습니다. 업무에 참고해서 진행하겠습니다.',
    '네, 진행하면서 필요한 부분 생기면 보고드리겠습니다.',
  ],
})

const bossAdjust: Templates = (c) => ({
  schedule: [
    `죄송하지만 ${c.when ? `${c.when}에는` : '그 시간에는'} 제가 다른 일정이 있어서요, 혹시 조금 조정이 가능할까요?`,
    `혹시 ${c.when ? `${c.when} 말고` : '다른'} 시간으로 조정이 가능할까요? 가능한 시간 말씀드리겠습니다.`,
    '네, 가능합니다. 다만 30분 정도 늦게 시작해도 괜찮을지 여쭤봅니다.',
  ],
  request: [
    `네, 진행하겠습니다. 다만 ${c.deadline ? `${c.deadline}까지는` : '오늘 중으로는'} 조금 빠듯해서, 하루 정도 여유를 주실 수 있을까요?`,
    '알겠습니다. 지금 진행 중인 업무가 있어서 우선순위를 여쭤봐도 될까요?',
    '네, 다만 다른 일정과 겹쳐서 마감을 조금 조정할 수 있을지 여쭙고 싶습니다.',
  ],
  question: [
    '확인에 시간이 조금 필요해서, 내일 오전까지 답변드려도 괜찮을까요?',
    '정확히 확인하려면 시간이 좀 걸릴 것 같은데, 오늘 오후까지 말씀드려도 될까요?',
    '검토 후 답변드리겠습니다. 언제까지 필요하신지 여쭤봐도 될까요?',
  ],
  info: [
    '확인했습니다. 반영하려면 일정 조정이 필요할 수 있어서, 확인 후 다시 말씀드리겠습니다.',
    '네, 반영하면 기존 일정이 바뀔 수 있을 것 같은데 잠시 상의드려도 될까요?',
    '알겠습니다. 반영 일정은 따로 조율해서 말씀드리겠습니다.',
  ],
  confirm: [
    '네, 진행하겠습니다. 일정상 어려운 부분이 생기면 미리 말씀드리겠습니다.',
    '알겠습니다. 다만 일정이 빠듯해지면 다시 조율 요청드리겠습니다.',
    '네, 그렇게 하겠습니다. 세부 일정은 따로 정리해서 공유드리겠습니다.',
  ],
  talk: [
    '네, 알겠습니다. 혹시 관련해서 따로 시간 잡아주실 수 있을까요?',
    '말씀 감사합니다. 편하실 때 잠깐 이야기 나눌 시간이 있을까요?',
    '네, 관련 일정은 다시 조율해서 말씀드리겠습니다.',
  ],
})

const coworkerCasual: Templates = (c) => ({
  schedule: [
    `좋아요! ${c.when ? `${c.when}${ifJosa(c.when)} 저도 괜찮아요.` : '저도 괜찮아요.'}`,
    c.place ? `${c.place}에서 봬요!` : '그럼 그때 봬요!',
    '넵넵, 그때 봬요 ㅎㅎ',
  ],
  request: ['네 제가 할게요!', '아 그거요? 금방 해드릴게요', `넵 ${c.deadline ? `${c.deadline}까지 해둘게요` : '바로 해둘게요'}`],
  question: ['음 저도 확실하진 않은데 한번 알아볼게요', '아 그거 저도 궁금했어요. 확인해볼게요', '제 생각엔 괜찮을 것 같은데, 같이 한번 볼까요?'],
  info: ['오 알려주셔서 감사해요!', '아 그렇군요, 몰랐어요', '넵 확인했어요!'],
  confirm: ['넵 좋아요!', '오 좋네요, 그렇게 해요', '넵넵 알겠어요'],
  talk: ['그러게요 ㅎㅎ', '아 진짜요? 몰랐어요', '오 그건 좀 재밌네요'],
})

const coworkerClean: Templates = (c) => ({
  schedule: [
    `네, ${c.when || '말씀하신 시간'} 가능합니다.`,
    `확인했습니다. ${c.place ? `${c.place}에서 뵙겠습니다.` : '일정 등록해둘게요.'}`,
    '네, 그 시간으로 확정할게요.',
  ],
  request: [`네, ${c.deadline ? `${c.deadline}까지` : '오늘 중으로'} 처리하겠습니다.`, '확인했습니다. 완료되면 공유드릴게요.', '네, 진행하겠습니다.'],
  question: ['확인 후 답변드리겠습니다.', '관련 내용 확인해서 정리해드릴게요.', '네, 확인해보고 말씀드릴게요.'],
  info: ['확인했습니다. 감사합니다.', '네, 반영하겠습니다.', '공유 감사합니다. 참고할게요.'],
  confirm: ['네, 그렇게 진행하겠습니다.', '확인했습니다.', '네, 알겠습니다.'],
  talk: ['네, 확인했습니다.', '알겠습니다. 참고할게요.', '네, 감사합니다.'],
})

const coworkerCollab: Templates = (c) => ({
  schedule: [
    '좋아요. 그때 각자 진행한 거 같이 맞춰보면 좋겠어요.',
    `${c.when || '그때'} 괜찮아요. 미리 안건 정리해서 공유해둘게요.`,
    '좋습니다. 회의 전에 필요한 자료는 제가 정리해갈게요.',
  ],
  request: [
    '네, 제가 할게요. 혹시 일부는 나눠서 해도 괜찮을까요?',
    '좋아요. 제 쪽 먼저 하고 나머지는 같이 맞춰봐요.',
    '네, 진행하다 막히는 부분은 같이 보면 좋을 것 같아요.',
  ],
  question: [
    '저도 확실하지 않아서, 같이 한번 확인해볼까요?',
    '잠깐 시간 내서 같이 얘기해보면 금방 정리될 것 같아요.',
    '제가 아는 부분 정리해서 공유드릴 테니 같이 맞춰봐요.',
  ],
  info: [
    '공유 감사해요. 제 쪽 작업에도 같이 반영해둘게요.',
    '좋은 정보네요. 팀 문서에도 정리해두면 좋겠어요.',
    '감사합니다. 관련해서 제가 도울 부분 있으면 말씀해주세요.',
  ],
  confirm: ['좋아요. 그럼 역할만 나눠서 바로 시작해요.', '네, 그렇게 하죠. 진행하면서 계속 공유해요.', '좋습니다. 필요한 부분은 제가 같이 챙길게요.'],
  talk: ['좋은 생각이에요. 같이 해보면 좋겠네요.', '그거 저도 관심 있었는데, 같이 해볼까요?', '오 그럼 다음에 같이 얘기 좀 나눠봐요.'],
})

const professorPolite: Templates = (c) => ({
  schedule: [
    `교수님, ${c.when ? `${c.when} 일정` : '말씀하신 일정'} 확인했습니다. 시간 맞춰 찾아뵙겠습니다.`,
    `네, 교수님. ${c.place ? `${c.place}로 ` : ''}찾아뵙겠습니다. 감사합니다.`,
    '교수님, 시간 내주셔서 감사합니다. 그때 뵙겠습니다.',
  ],
  request: [
    `네, 교수님. ${c.deadline ? `${c.deadline}까지` : '기한 내에'} 준비해서 제출하겠습니다.`,
    '교수님, 말씀하신 내용 잘 알겠습니다. 성실히 준비하겠습니다.',
    '알려주셔서 감사합니다, 교수님. 꼼꼼히 준비하겠습니다.',
  ],
  question: [
    '교수님, 질문 주셔서 감사합니다. 확인 후 정리해서 말씀드리겠습니다.',
    '네, 교수님. 정확히 확인한 뒤 답변드리겠습니다.',
    '교수님, 관련 내용 다시 살펴보고 말씀드리겠습니다.',
  ],
  info: ['교수님, 안내해주셔서 감사합니다.', '네, 교수님. 잘 확인했습니다. 감사합니다.', '교수님, 말씀해주신 내용 잘 숙지하겠습니다.'],
  confirm: ['네, 교수님. 감사합니다.', '교수님, 확인해주셔서 감사합니다.', '네, 말씀하신 대로 진행하겠습니다. 감사합니다.'],
  talk: ['교수님, 좋은 말씀 감사합니다.', '네, 교수님. 말씀 새겨듣겠습니다.', '교수님, 신경 써주셔서 감사합니다.'],
})

const professorBrief: Templates = (c) => ({
  schedule: [`네, 교수님. ${c.when ? `${whenAt(c.when)} 뵙겠습니다.` : '그때 뵙겠습니다.'}`, '확인했습니다, 교수님.', '네, 알겠습니다.'],
  request: [`네, 교수님. ${c.deadline ? `${c.deadline}까지 제출하겠습니다.` : '준비해서 제출하겠습니다.'}`, '알겠습니다, 교수님.', '네, 준비하겠습니다.'],
  question: ['네, 확인 후 답변드리겠습니다.', '확인해서 말씀드리겠습니다.', '네, 교수님. 곧 회신드리겠습니다.'],
  info: ['확인했습니다. 감사합니다.', '네, 교수님. 감사합니다.', '네, 알겠습니다.'],
  confirm: ['네, 감사합니다.', '알겠습니다, 교수님.', '네, 확인했습니다.'],
  talk: ['네, 감사합니다.', '알겠습니다.', '네, 교수님.'],
})

const professorAsk: Templates = (c) => ({
  schedule: [
    '교수님, 확인했습니다. 혹시 준비해 가야 할 자료가 있을까요?',
    `네, 교수님. 혹시 ${c.place ? `${c.place}로 바로 가면` : '연구실로 찾아뵈면'} 될까요?`,
    '감사합니다. 혹시 시간이 조금 늦어질 경우 미리 연락드려도 괜찮을까요?',
  ],
  request: [
    '네, 교수님. 혹시 제출 형식이나 분량이 정해져 있을까요?',
    `알겠습니다. ${c.deadline ? `${c.deadline}까지 제출하면 될까요?` : '혹시 제출 기한을 여쭤봐도 될까요?'}`,
    '네, 준비하겠습니다. 혹시 참고할 만한 자료가 있을까요?',
  ],
  question: [
    '교수님, 제가 질문을 정확히 이해했는지 여쭤봐도 될까요?',
    '네, 교수님. 혹시 어느 부분을 중심으로 답변드리면 될까요?',
    '확인해보겠습니다. 혹시 관련해서 참고할 자료가 있을까요?',
  ],
  info: [
    '안내 감사합니다. 혹시 추가로 준비해야 할 부분이 있을까요?',
    '확인했습니다. 혹시 변경된 사항이 공지에도 올라오나요?',
    '감사합니다, 교수님. 궁금한 점이 하나 있는데 여쭤봐도 될까요?',
  ],
  confirm: [
    '감사합니다. 진행하면서 궁금한 점이 생기면 여쭤봐도 될까요?',
    '네, 교수님. 그럼 이 방향으로 진행하면 될까요?',
    '확인했습니다. 혹시 다음 단계도 미리 여쭤봐도 될까요?',
  ],
  talk: [
    '감사합니다, 교수님. 혹시 관련해서 면담 시간을 잡을 수 있을까요?',
    '좋은 말씀 감사합니다. 혹시 추천해주실 자료가 있을까요?',
    '네, 교수님. 더 여쭤보고 싶은 게 있는데 괜찮으실까요?',
  ],
})

const familyWarm: Templates = (c) => ({
  schedule: [
    `응 ${c.when ? `${c.when}${ifJosa(c.when)} 좋아!` : '좋아!'} 오랜만에 보니까 너무 좋다`,
    `${c.place ? `${c.place}로 갈게!` : '시간 맞춰 갈게!'} 맛있는 거 먹자`,
    '알겠어~ 그날 조심히 와',
  ],
  request: ['응 내가 해둘게, 걱정하지 마', `알겠어~ ${c.deadline ? `${c.deadline}까지 꼭 챙길게` : '잊지 않고 챙길게'}`, '당연하지, 그런 건 언제든 말해'],
  question: ['음 그건 같이 얘기해보자. 전화할까?', '글쎄, 어떻게 하면 좋을지 같이 생각해보자', '좋은 생각 나면 바로 말해줄게'],
  info: ['알려줘서 고마워~', '응 알겠어, 덕분에 알았네', '그렇구나, 신경 써줘서 고마워'],
  confirm: ['응 그렇게 하자~', '좋아, 고마워', '알겠어, 그럼 그렇게 해'],
  talk: ['그랬구나~ 오늘 하루는 괜찮았어?', '듣기만 해도 좋다 ㅎㅎ', '밥은 잘 챙겨 먹고 있지?'],
})

const familySimple: Templates = (c) => ({
  schedule: [c.when ? `응 ${c.when}${ifJosa(c.when)} 돼` : '응 돼', '알겠어, 갈게', 'ㅇㅋ'],
  request: ['응 할게', '알겠어', c.deadline ? `${c.deadline}까지 할게` : '이따 할게'],
  question: ['잠깐만, 확인하고 말해줄게', '음 잘 모르겠어. 알아볼게', '나중에 얘기해줄게'],
  info: ['응 알겠어', 'ㅇㅋ', '확인'],
  confirm: ['응', '좋아', 'ㅇㅇ 그렇게 해'],
  talk: ['응응', '그랬구나', '알겠어'],
})

const familyResponsible: Templates = (c) => ({
  schedule: [
    `알겠어, ${c.when || '그날'} 일정 비워둘게. ${c.place ? `${c.place}로 늦지 않게 갈게.` : '늦지 않게 갈게.'}`,
    '응, 필요한 거 있으면 내가 미리 챙겨갈게.',
    '알겠어. 혹시 변동 생기면 내가 먼저 연락할게.',
  ],
  request: [
    `응, 그건 내가 책임지고 할게. ${c.deadline ? `${c.deadline}까지 꼭 해둘게.` : ''}`,
    '알겠어, 끝나면 바로 말해줄게.',
    '걱정 마, 내가 확실히 처리할게.',
  ],
  question: ['그건 내가 알아보고 정리해서 알려줄게.', '응, 내가 확인해보고 바로 말해줄게.', '그 부분은 내가 맡아서 알아볼게.'],
  info: ['알겠어, 내가 잘 기억해둘게.', '응, 그거 내가 챙길게.', '알려줘서 고마워, 신경 써서 할게.'],
  confirm: ['응, 그럼 그건 내가 맡을게.', '좋아, 정한 대로 내가 챙길게.', '알겠어, 빠진 거 없는지 내가 다시 볼게.'],
  talk: ['응, 무슨 일 있으면 바로 말해줘.', '알겠어, 내가 더 신경 쓸게.', '그랬구나. 필요한 거 있으면 나한테 말해.'],
})

const tradeConfirm: Templates = (c) => ({
  schedule: [
    `네, ${c.when ? whenAt(c.when) : '그 시간에'} 거래하는 걸로 할게요.`,
    `좋아요. ${c.place ? `${c.place}에서 뵙겠습니다.` : '장소만 알려주시면 그쪽으로 갈게요.'}`,
    '네, 그럼 그때 뵐게요. 도착하면 연락드리겠습니다.',
  ],
  request: ['네, 그렇게 해드릴게요.', `가능합니다. ${c.price ? `${c.price}에 ` : '그 조건으로 '}진행할게요.`, '네, 요청하신 대로 준비해둘게요.'],
  question: ['네, 거래 가능합니다.', '아직 판매 중이에요. 바로 거래 가능해요.', '네, 말씀하신 조건이면 거래할게요.'],
  info: ['확인했습니다. 그럼 그렇게 거래할게요.', '네, 알겠습니다. 진행할게요.', '알려주셔서 감사합니다. 거래 확정할게요.'],
  confirm: ['네, 그럼 확정할게요!', '좋습니다. 그때 뵙겠습니다.', '네, 거래 확정입니다. 감사합니다.'],
  talk: ['네, 그럼 거래 진행할게요.', '좋아요, 바로 진행해요.', '감사합니다. 그렇게 할게요.'],
})

const tradePrice: Templates = (c) => ({
  schedule: [
    '네, 시간은 괜찮아요. 혹시 가격 조정은 조금 가능할까요?',
    `그때 가능해요. 혹시 ${c.price ? `${c.price}에서` : '가격'} 조금만 맞춰주실 수 있을까요?`,
    '시간 좋아요. 직거래면 조금 깎아주실 수 있나요?',
  ],
  request: [
    `가능해요. 다만 ${c.price ? `${c.price}에서` : '가격을'} 조금만 조정해주실 수 있을까요?`,
    '네, 그런데 혹시 택배비 포함 가격인가요?',
    '알겠습니다. 최종 가격만 다시 확인 부탁드려요.',
  ],
  question: [`${c.price ? `${c.price}에서` : '가격'} 조금 네고 가능할까요?`, '혹시 가격 조금 조정 가능할까요?', '제시하신 가격이 최종인지 여쭤봐도 될까요?'],
  info: ['확인했습니다. 혹시 가격은 조정 가능할까요?', '안내 감사해요. 혹시 묶음으로 사면 할인되나요?', '네, 그럼 최종 가격은 얼마로 생각하시나요?'],
  confirm: [`좋아요. 그럼 ${c.price ? `${c.price}로` : '그 가격으로'} 확정할게요.`, '네, 혹시 택배비는 따로인가요?', '알겠습니다. 입금은 어디로 하면 될까요?'],
  talk: ['혹시 가격은 어느 정도 생각하세요?', '가격 조금만 조정해주시면 바로 살게요.', '네, 가격만 맞으면 거래하고 싶어요.'],
})

const tradeArrange: Templates = (c) => ({
  schedule: [
    `${c.when ? `${c.when}${ifJosa(c.when)} 좋아요.` : '시간 괜찮아요.'} ${c.place ? `${c.place}에서 뵐까요?` : '어디서 뵈면 될까요?'}`,
    `혹시 ${c.when ? `${c.when}보다` : '조금'} 일찍도 가능하실까요?`,
    '네, 도착하시면 문자 주세요. 저도 미리 가 있을게요.',
  ],
  request: ['네, 가능해요. 언제 어디서 뵈면 될까요?', `좋아요. ${c.place ? `${c.place} 근처면` : '역 근처면'} 편하실까요?`, '알겠습니다. 편하신 시간 알려주시면 맞춰볼게요.'],
  question: ['네, 가능해요. 혹시 어느 동네에서 거래 가능하세요?', '직거래 원하시면 시간이랑 장소 맞춰봐요.', '네, 주말에도 거래 가능해요. 언제가 편하세요?'],
  info: ['확인했습니다. 그럼 시간이랑 장소만 정하면 되겠네요.', '알겠습니다. 언제 뵈면 될까요?', '네, 그럼 장소는 어디가 편하세요?'],
  confirm: [
    `좋아요. ${c.when ? whenAt(c.when) : '그때'} ${c.place ? `${c.place}에서` : '거기서'} 뵐게요.`,
    '네, 그럼 도착하면 연락드릴게요.',
    '좋습니다. 혹시 늦어지면 미리 연락드릴게요.',
  ],
  talk: ['네, 그럼 시간 맞춰볼까요?', '편하신 장소 알려주시면 그쪽으로 갈게요.', '언제 거래 가능하신지 알려주세요.'],
})

const strangerPolite: Templates = (c) => ({
  schedule: [
    `네, ${c.when || '말씀하신 시간'} 괜찮습니다. 그때 뵙겠습니다.`,
    `좋습니다. ${c.place ? `${c.place}에서 뵙겠습니다.` : '장소 알려주시면 맞춰 가겠습니다.'}`,
    '시간 맞춰주셔서 감사합니다.',
  ],
  request: ['네, 확인했습니다. 가능한 범위에서 도와드릴게요.', '알겠습니다. 확인해보고 말씀드리겠습니다.', '네, 그렇게 해드릴게요.'],
  question: ['질문 감사합니다. 확인 후 답변드릴게요.', '네, 그 부분은 잠시 확인해보고 말씀드리겠습니다.', '제가 아는 선에서 답변드리겠습니다.'],
  info: ['알려주셔서 감사합니다.', '네, 확인했습니다. 감사합니다.', '좋은 정보 감사드립니다.'],
  confirm: ['네, 그렇게 하겠습니다.', '확인했습니다. 감사합니다.', '네, 좋습니다.'],
  talk: ['말씀 감사합니다.', '네, 반갑습니다.', '그렇군요. 말씀 잘 들었습니다.'],
})

const strangerLight: Templates = (c) => ({
  schedule: [`좋아요~ ${c.when || '그때'} 편하게 봬요.`, '괜찮아요! 혹시 일정 바뀌면 편하게 말씀 주세요.', '네네, 천천히 오셔도 돼요.'],
  request: ['네 그럼요, 편하게 말씀하세요.', '그 정도는 괜찮아요!', '네, 부담 갖지 마세요.'],
  question: ['음 잘은 모르지만 제가 아는 대로 말씀드려볼게요.', '아 그거요? 편하게 물어보셔도 돼요.', '저도 궁금했는데, 한번 같이 알아봐요.'],
  info: ['오 그렇군요, 알려주셔서 감사해요!', '아 몰랐어요, 감사해요.', '네 확인했어요~'],
  confirm: ['좋아요!', '네, 편하게 하세요.', '그럼 그렇게 해요~'],
  talk: ['그렇군요 ㅎㅎ', '아 재밌네요', '오 그런 일이 있었군요'],
})

const strangerContinue: Templates = (c) => ({
  schedule: [`${c.when || '그때'} 좋아요! 혹시 그 근처 자주 가세요?`, '괜찮습니다. 그날 다른 일정도 있으세요?', '좋아요. 그날 뵙고 이야기 더 나눠요.'],
  request: ['네, 가능해요. 혹시 어떤 용도로 필요하세요?', '알겠습니다. 혹시 더 필요한 건 없으세요?', '네, 해드릴게요. 혹시 어떻게 알고 연락 주셨어요?'],
  question: ['좋은 질문이네요. 혹시 어떤 점이 궁금하셨어요?', '음, 저는 이렇게 생각하는데 그쪽은 어떠세요?', '그거 저도 관심 있는 부분이에요. 혹시 관련 일 하세요?'],
  info: ['오 그렇군요. 그건 어떻게 알게 되셨어요?', '알려주셔서 감사해요. 혹시 더 아시는 거 있으세요?', '흥미롭네요. 조금 더 자세히 들을 수 있을까요?'],
  confirm: ['좋아요. 혹시 그 외에 더 궁금한 건 없으세요?', '네, 그렇게 해요. 다음에 또 이야기 나눠요.', '좋습니다. 혹시 다른 것도 같이 이야기해볼까요?'],
  talk: ['오 그래요? 그 다음엔 어떻게 됐어요?', '재밌네요! 평소에도 그런 거 좋아하세요?', '그렇군요. 요즘은 어떻게 지내세요?'],
})

const customNatural: Templates = (c) => ({
  schedule: [
    c.when ? `네, ${c.when}${ifJosa(c.when)} 괜찮아요.` : '네, 괜찮아요.',
    `좋아요, ${c.when ? whenAt(c.when) : '그때'} 봬요.`,
    c.place ? `${c.place}에서 봬요!` : '어디서 볼까요?',
  ],
  request: ['네, 해둘게요.', '알겠어요, 끝나면 말씀드릴게요.', c.deadline ? `${c.deadline}까지 해둘게요.` : '금방 해둘게요.'],
  question: ['음, 잠깐 확인해보고 말씀드릴게요.', '저는 괜찮을 것 같은데, 어떠세요?', '글쎄요, 같이 정해봐요.'],
  info: ['아 그렇군요, 알려줘서 고마워요.', '네, 확인했어요.', '알겠어요, 기억해둘게요.'],
  confirm: ['네, 그렇게 해요.', '좋아요, 그걸로 해요.', '알겠어요.'],
  talk: ['아 진짜요? 그래서 어떻게 됐어요?', '그랬군요 ㅎㅎ', '오 그거 재밌네요.'],
})

const STYLES: Record<RelationId, StyleDef[]> = {
  romance: [
    { id: 'flutter', emoji: '💕', label: '살짝 설레게', t: romanceFlutter },
    { id: 'natural', emoji: '😊', label: '자연스럽게', t: romanceNatural },
    { id: 'playful', emoji: '😂', label: '장난스럽게', t: romancePlayful },
  ],
  friend: [
    { id: 'natural', emoji: '😊', label: '자연스럽게', t: friendNatural },
    { id: 'playful', emoji: '😂', label: '장난스럽게', t: friendPlayful },
    { id: 'react', emoji: '🎉', label: '리액션 크게', t: friendReact },
  ],
  boss: [
    { id: 'confirm', emoji: '✅', label: '바로 확인', t: bossConfirm },
    { id: 'progress', emoji: '📊', label: '진행 상황 공유', t: bossProgress },
    { id: 'adjust', emoji: '🗓️', label: '일정 조율 요청', t: bossAdjust },
  ],
  coworker: [
    { id: 'casual', emoji: '😊', label: '편하게', t: coworkerCasual },
    { id: 'clean', emoji: '✅', label: '깔끔하게', t: coworkerClean },
    { id: 'collab', emoji: '🤝', label: '협업 제안', t: coworkerCollab },
  ],
  professor: [
    { id: 'polite', emoji: '🙇', label: '정중하게', t: professorPolite },
    { id: 'brief', emoji: '📝', label: '간결하게', t: professorBrief },
    { id: 'ask', emoji: '🙋', label: '추가 문의하며', t: professorAsk },
  ],
  family: [
    { id: 'warm', emoji: '💛', label: '다정하게', t: familyWarm },
    { id: 'simple', emoji: '✅', label: '간단하게', t: familySimple },
    { id: 'responsible', emoji: '🙏', label: '책임감 있게', t: familyResponsible },
  ],
  trade: [
    { id: 'confirm', emoji: '🤝', label: '거래 확정', t: tradeConfirm },
    { id: 'price', emoji: '💰', label: '가격 문의', t: tradePrice },
    { id: 'arrange', emoji: '🕐', label: '일정·장소 조율', t: tradeArrange },
  ],
  stranger: [
    { id: 'polite', emoji: '🙂', label: '정중하게', t: strangerPolite },
    { id: 'light', emoji: '🌿', label: '부담 없이', t: strangerLight },
    { id: 'continue', emoji: '💬', label: '대화 이어가기', t: strangerContinue },
  ],
  custom: [
    { id: 'polite', emoji: '🙂', label: '정중하게', t: strangerPolite },
    { id: 'natural', emoji: '😊', label: '자연스럽게', t: customNatural },
    { id: 'brief', emoji: '✅', label: '간결하게', t: coworkerClean },
  ],
}

function groupOf(type: MessageType): Group {
  if (type === '일정 조율') return 'schedule'
  if (type === '요청') return 'request'
  if (type === '질문') return 'question'
  if (type === '정보 전달') return 'info'
  if (type === '확인·동의') return 'confirm'
  return 'talk'
}

function tidy(text: string) {
  return text.replace(/\s{2,}/g, ' ').replace(/\s([!?.,~])/g, '$1').trim()
}

export interface Tone {
  speech: 'formal' | 'casual' | 'mixed' | 'none'
  emotion: Emotion
  laugh: boolean
  emoji: boolean
  tilde: boolean
  short: boolean
}

type Register = 'casual' | 'polite' | 'formal'

const CASUAL_RELATIONS: RelationId[] = ['romance', 'friend', 'family']

function registerOf(relation: RelationId, speech: Tone['speech']): Register {
  if (relation === 'boss' || relation === 'professor') return 'formal'
  if (CASUAL_RELATIONS.includes(relation)) return speech === 'formal' ? 'polite' : 'casual'
  return 'polite'
}

// 상대 메시지의 감정에 먼저 반응하는 첫마디.
// 스타일마다 다른 첫마디가 나오도록 9개씩 두고, 스타일 순서(0·1·2)별로 3개씩 나눠 쓴다.
const OPENERS: Record<Exclude<Emotion, 'none'>, Record<Register, string[]>> = {
  sorry: {
    casual: [
      '괜찮아! 신경 쓰지 마.', '에이 괜찮아~', '전혀 괜찮아, 미안해하지 마.',
      '괜찮아 괜찮아, 그럴 수 있지.', '아냐 진짜 괜찮아!', '미안할 거 하나도 없어.',
      '에이 그걸로 뭘 미안해 ㅋㅋ', '괜찮다니까~ 마음 쓰지 마.', '됐어 됐어, 벌써 다 잊었어.',
    ],
    polite: [
      '괜찮아요! 신경 쓰지 마세요.', '아니에요, 전혀 괜찮아요.', '괜찮습니다, 마음 쓰지 마세요.',
      '그럴 수 있죠, 괜찮아요.', '전혀요! 신경 안 쓰셔도 돼요.', '괜찮아요, 미안해하지 않으셔도 돼요.',
      '아유 괜찮아요~', '정말 괜찮으니까 걱정 마세요.', '아니에요, 오히려 제가 감사하죠.',
    ],
    formal: [
      '괜찮습니다.', '아닙니다, 괜찮습니다.', '전혀 괜찮습니다.',
      '신경 쓰지 않으셔도 됩니다.', '괜찮습니다. 마음 쓰지 마십시오.', '아닙니다, 문제없습니다.',
      '전혀 문제 되지 않습니다.', '괜찮습니다. 걱정하지 않으셔도 됩니다.', '아닙니다. 충분히 그럴 수 있습니다.',
    ],
  },
  upset: {
    casual: [
      '미안해, 내가 신경을 못 썼어.', '서운했겠다, 미안해.', '내가 잘못했어, 미안해.',
      '진짜 미안해, 다음엔 안 그럴게.', '그렇게 느끼게 해서 미안해.', '내 생각이 짧았어, 미안.',
      '미안해, 기분 풀어줘.', '내가 너무 무심했다, 미안해.', '미안해, 앞으로 더 신경 쓸게.',
    ],
    polite: [
      '죄송해요, 제가 신경을 못 썼네요.', '서운하셨을 것 같아요, 죄송해요.', '제가 부족했어요, 죄송합니다.',
      '불편하게 해드려서 죄송해요.', '제가 생각이 짧았어요, 죄송해요.', '앞으로 더 신경 쓸게요, 죄송해요.',
      '기분 상하셨다면 정말 죄송해요.', '제 실수예요, 죄송합니다.', '다음엔 이런 일 없도록 할게요, 죄송해요.',
    ],
    formal: [
      '죄송합니다. 제가 미처 신경 쓰지 못했습니다.', '불편을 드려 죄송합니다.', '죄송합니다. 더 주의하겠습니다.',
      '제 불찰입니다. 죄송합니다.', '심려를 끼쳐드려 죄송합니다.', '죄송합니다. 다시는 이런 일 없도록 하겠습니다.',
      '제가 부족했습니다. 죄송합니다.', '번거롭게 해드려 죄송합니다.', '죄송합니다. 바로 바로잡겠습니다.',
    ],
  },
  thanks: {
    casual: [
      '에이 뭘~', '고맙긴! 당연하지.', '별거 아니야 ㅎㅎ',
      '뭘 이런 걸로 고마워해~', '언제든지! 또 말해.', '도움 됐다니 다행이다!',
      '이 정도야 뭐 ㅋㅋ', '고맙다니까 내가 더 좋다.', '천만에! 다음엔 네가 도와줘 ㅋㅋ',
    ],
    polite: [
      '아니에요, 별말씀을요.', '도움이 됐다니 다행이에요.', '천만에요!',
      '언제든 말씀하세요!', '별거 아닌걸요 ㅎㅎ', '그렇게 말씀해주시니 제가 더 감사하죠.',
      '아니에요, 당연히 해야죠.', '도움 되셨다니 기뻐요.', '다음에도 필요하면 편하게 말씀하세요.',
    ],
    formal: [
      '별말씀을요.', '도움이 되었다니 다행입니다.', '아닙니다. 당연히 해야 할 일입니다.',
      '오히려 제가 감사합니다.', '언제든 말씀해주십시오.', '도움이 되어 기쁩니다.',
      '아닙니다. 필요하시면 언제든 말씀해주세요.', '천만에요. 더 필요한 부분 있으면 말씀 부탁드립니다.', '과찬이십니다.',
    ],
  },
  sad: {
    casual: [
      '헐, 많이 힘들었겠다ㅠ', '에고, 고생 많았어.', '괜찮아? 무리하지 마.',
      '토닥토닥, 오늘 진짜 고생했어.', '많이 지쳤겠다ㅠ 푹 쉬어.', '힘들면 언제든 얘기해.',
      '아이고ㅠ 맛있는 거라도 먹자.', '너무 애썼다, 진짜.', '내가 옆에 있어줄게.',
    ],
    polite: [
      '아이고, 많이 힘드셨겠어요.', '고생 많으셨어요.', '괜찮으세요? 무리하지 마세요.',
      '오늘 정말 애쓰셨어요.', '푹 쉬셨으면 좋겠어요.', '많이 지치셨겠어요ㅠ',
      '힘드시면 언제든 얘기해주세요.', '마음이 쓰이네요, 괜찮으세요?', '너무 무리하지 마시고 쉬세요.',
    ],
    formal: [
      '많이 고생하셨습니다.', '고생 많으셨습니다.', '무리하지 마시길 바랍니다.',
      '많이 힘드셨겠습니다.', '편히 쉬시길 바랍니다.', '건강 잘 챙기시기 바랍니다.',
      '마음 많이 쓰셨겠습니다.', '애 많이 쓰셨습니다.', '부디 무리하지 마십시오.',
    ],
  },
  excited: {
    casual: [
      '오 대박!', '와 진짜 좋다!', '오 완전 좋은데?',
      '헐 축하해!!', '와 미쳤다 대박이다!', '진짜 잘됐다!!',
      '나까지 신난다!', '오 이거 축하할 일이네!', '와 부럽다 진짜 ㅋㅋ',
    ],
    polite: [
      '와, 정말 좋네요!', '오, 대박이에요!', '정말 잘됐네요!',
      '축하드려요!', '저까지 기분 좋아지네요!', '와 진짜 멋져요!',
      '좋은 소식이네요!', '너무 잘됐어요!', '와, 축하할 일이네요!',
    ],
    formal: [
      '좋은 소식이네요.', '정말 잘되었습니다.', '반가운 소식입니다.',
      '축하드립니다.', '정말 기쁜 소식입니다.', '진심으로 축하드립니다.',
      '좋은 결과 축하드립니다.', '듣기만 해도 기분 좋은 소식입니다.', '정말 다행이고 잘되었습니다.',
    ],
  },
}

const EMOTION_EMOJI: Record<Emotion, string> = {
  sorry: '🙂',
  upset: '',
  thanks: '😊',
  sad: '🫂',
  excited: '🎉',
  none: '😊',
}

const POLITE_WORDS: [RegExp, string][] = [
  [/^응(?=[,!.\s])/, '네'],
  [/^그래(?=[,!.\s])/, '네'],
  [/^오케이(?=[,!.\s])/, '좋아요'],
  [/좋다,/g, '좋네요,'],
  [/(^|\s)나도/g, '$1저도'],
  [/(^|\s)내가/g, '$1제가'],
  [/(^|\s)나한테/g, '$1저한테'],
  [/(^|\s)내 /g, '$1제 '],
  [/(^|\s)네 말/g, '$1그 말'],
]

const POLITE_ENDINGS: [RegExp, string][] = [
  [/해보자$/, '해봐요'],
  [/보자$/, '봐요'],
  [/하자$/, '해요'],
  [/가자$/, '가요'],
  [/만나자$/, '만나요'],
  [/겠다$/, '겠어요'],
  [/좋다$/, '좋아요'],
  [/구나$/, '군요'],
  [/줘$/, '주세요'],
  [/지$/, '죠'],
  [/거야$/, '거예요'],
  [/이야$/, '이에요'],
  [/(어|아|여|워|와|게|네|돼|해|봐|까)$/, '$1요'],
]

function politeWord(word: string) {
  if (/(요|니다)$/.test(word)) return word
  const rule = POLITE_ENDINGS.find(([p]) => p.test(word))
  return rule ? word.replace(rule[0], rule[1]) : word
}

// 반말 템플릿을 해요체로 바꾼다. 친구·연인·가족인데 상대가 존댓말을 쓰는 경우에 쓴다.
function toPolite(text: string) {
  let out = text.replace(/^[가-힣]+(?=,)/, politeWord)
  for (const [p, r] of POLITE_WORDS) out = out.replace(p, r)
  return out.replace(/[가-힣]+(?=\s*(?:[.!?~]|ㅋ|\p{Extended_Pictographic}|$))/gu, politeWord)
}

function firstSentence(text: string) {
  return text.match(/^.*?[.!?~](?=\s|$)/)?.[0] ?? text
}

const HAS_EXPRESSION = /(ㅋ|ㅎㅎ|ㅠ|~|\p{Extended_Pictographic})/u

function applyTone(text: string, index: number, styleIndex: number, relation: RelationId, group: Group, tone: Tone) {
  const register = registerOf(relation, tone.speech)
  let body = register === 'polite' && CASUAL_RELATIONS.includes(relation) ? toPolite(text) : text
  if (tone.short && register !== 'formal') body = firstSentence(body)

  const opener = tone.emotion === 'none' ? '' : OPENERS[tone.emotion][register][(styleIndex % 3) * 3 + (index % 3)]
  // 용건 없이 감정만 전한 메시지(고마워, 힘들다 등)에는 감정에 반응하는 말만 한다.
  const emotionOnly = opener && (group === 'info' || group === 'talk')
  let out = emotionOnly ? opener : opener ? `${opener} ${body}` : body
  if (register === 'formal' || HAS_EXPRESSION.test(out.slice(-4))) return out

  const gloomy = tone.emotion === 'sad' || tone.emotion === 'upset'
  if (tone.laugh && !gloomy) out = `${out.replace(/\.$/, '')} ${register === 'casual' ? 'ㅋㅋ' : 'ㅎㅎ'}`
  else if (tone.emoji && EMOTION_EMOJI[tone.emotion]) out = `${out} ${EMOTION_EMOJI[tone.emotion]}`
  else if (tone.tilde) out = out.replace(/\.$/, '~')
  return out
}

const EMOTION_LABEL: Record<Exclude<Emotion, 'none'>, string> = {
  sorry: '미안해하는 마음',
  upset: '서운한 기색',
  thanks: '고마운 마음',
  sad: '힘든 기색',
  excited: '신난 분위기',
}

export function describeTone(relation: RelationId, tone: Tone): string {
  const register = registerOf(relation, tone.speech)
  const parts = [
    tone.emotion !== 'none' ? EMOTION_LABEL[tone.emotion] : '',
    register === 'polite' && CASUAL_RELATIONS.includes(relation) ? '존댓말' : '',
    register !== 'formal' && tone.laugh ? '웃음 표현' : '',
    register !== 'formal' && tone.emoji ? '이모지' : '',
    register !== 'formal' && tone.tilde ? '물결(~)' : '',
    register !== 'formal' && tone.short ? '짧은 말투' : '',
  ].filter(Boolean)
  return parts.length ? `상대방의 ${parts.join('·')}에 맞춰 답장을 다듬었어요.` : ''
}

export function buildReplyStyles(relation: RelationId, type: MessageType, entities: Entities, tone: Tone): ReplyStyle[] {
  const ctx: Ctx = {
    when: entities.when,
    place: entities.place,
    price: entities.price,
    deadline: entities.deadline,
  }
  const group = groupOf(type)

  return STYLES[relation].map((style, styleIndex) => ({
    id: style.id,
    emoji: style.emoji,
    label: style.label,
    replies: style.t(ctx)[group].map((reply, i) => tidy(applyTone(tidy(reply), i, styleIndex, relation, group, tone))),
  }))
}
