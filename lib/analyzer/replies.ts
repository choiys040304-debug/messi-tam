import type { MessageType, RelationId, ReplyStyle } from '../types'
import type { Entities } from './features'

type Group = 'schedule' | 'request' | 'question' | 'info' | 'confirm' | 'talk'

interface Ctx {
  at: string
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

type Templates = Partial<Record<Group, (c: Ctx) => string[]>>

interface StyleDef {
  id: string
  emoji: string
  label: string
  t: Templates
}

const STYLES: Record<RelationId, StyleDef[]> = {
  romance: [
    { id: 'flutter', emoji: '💕', label: '살짝 설레게', t: {} },
    { id: 'natural', emoji: '😊', label: '자연스럽게', t: {} },
    { id: 'playful', emoji: '😂', label: '장난스럽게', t: {} },
  ],
  friend: [
    { id: 'natural', emoji: '😊', label: '자연스럽게', t: {} },
    { id: 'playful', emoji: '😂', label: '장난스럽게', t: {} },
    { id: 'react', emoji: '🎉', label: '리액션 크게', t: {} },
  ],
  boss: [
    { id: 'confirm', emoji: '✅', label: '바로 확인', t: {} },
    { id: 'progress', emoji: '📊', label: '진행 상황 공유', t: {} },
    { id: 'adjust', emoji: '🗓️', label: '일정 조율 요청', t: {} },
  ],
  coworker: [
    { id: 'casual', emoji: '😊', label: '편하게', t: {} },
    { id: 'clean', emoji: '✅', label: '깔끔하게', t: {} },
    { id: 'collab', emoji: '🤝', label: '협업 제안', t: {} },
  ],
  professor: [
    { id: 'polite', emoji: '🙇', label: '정중하게', t: {} },
    { id: 'brief', emoji: '📝', label: '간결하게', t: {} },
    { id: 'ask', emoji: '🙋', label: '추가 문의하며', t: {} },
  ],
  family: [
    { id: 'warm', emoji: '💛', label: '다정하게', t: {} },
    { id: 'simple', emoji: '✅', label: '간단하게', t: {} },
    { id: 'responsible', emoji: '🙏', label: '책임감 있게', t: {} },
  ],
  trade: [
    { id: 'confirm', emoji: '🤝', label: '거래 확정', t: {} },
    { id: 'price', emoji: '💰', label: '가격 문의', t: {} },
    { id: 'arrange', emoji: '🕐', label: '일정·장소 조율', t: {} },
  ],
  stranger: [
    { id: 'polite', emoji: '🙂', label: '정중하게', t: {} },
    { id: 'light', emoji: '🌿', label: '부담 없이', t: {} },
    { id: 'continue', emoji: '💬', label: '대화 이어가기', t: {} },
  ],
  custom: [
    { id: 'polite', emoji: '🙂', label: '정중하게', t: {} },
    { id: 'natural', emoji: '😊', label: '자연스럽게', t: {} },
    { id: 'brief', emoji: '✅', label: '간결하게', t: {} },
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

function buildContextReplies(relation: RelationId, group: Group, ctx: Ctx, styleLabel: string): string[] {
  const when = ctx.when || '그때'
  const price = ctx.price || '가격'
  const deadline = ctx.deadline || '마감 시점'

  const naturalByRelation: Record<RelationId, Partial<Record<Group, string[]>>> = {
    romance: {
      schedule: [
        `좋아! ${when}면 괜찮아. ${ctx.place ? `${ctx.place}에서 보자.` : '장소만 정하면 되고, 그때 만나자.'}`,
        `${when} 약속 잡는 거 좋다. ${ctx.place ? `${ctx.place}에서 뵈면 더 좋겠어.` : '어디서 만날지 정해보자.'}`,
        `응, ${when} 괜찮아. 기대돼서 더 설레네 😊`,
      ],
      request: [
        `응, 그렇게 해줄게. ${deadline}까지는 바로 준비해둘게.`,
        `괜찮아. 내가 도와줄 수 있는 건 다 해볼게.`,
        `좋아, ${deadline}까지 맞춰서 진행해보자.`,
      ],
      question: [
        `그건 나한테도 조금 새로워서, 서로 편한 쪽으로 정해보면 좋겠어.`,
        `내 생각엔 우선 ${ctx.place ? `${ctx.place} 기준으로` : '상황을'} 정리해보는 게 좋을 것 같아.`,
        `좋은 생각인데, 지금은 서로 편한 흐름으로 정리해가면 돼.`,
      ],
      info: [
        `알겠어, 참고해서 반영할게. 좋은 정보 고마워.`,
        `확인했고, 내용에 맞춰서 생각해볼게.`,
        `좋은 안내 감사해. 같이 정리해보면 좋겠어.`,
      ],
      confirm: [
        `응, 그렇게 하자. 그럼 기대해도 좋아.`,
        `좋아, 그 방향으로 진행하면 되겠어.`,
        `확인했어. 괜찮은 결정인 것 같아.`,
      ],
      talk: [
        `그렇구나, 그래서 더 이해가 돼. 네 말에 공감돼.`,
        `오, 그런 흐름이었구나. 그 부분은 더 이야기해보고 싶네.`,
        `재밌는 이야기네. 내가 듣고 보니 더 궁금해졌어.`,
      ],
    },
    friend: {
      schedule: [
        `좋아! ${when} 그때 보자. ${ctx.place ? `${ctx.place}에서 만나자.` : '어디서 볼지 정해보자.'}`,
        `${when} 괜찮아. ${ctx.place ? `${ctx.place}에서 보자.` : '그때 편한 장소로 정해볼까?'}`,
        `오케이, ${when}에 보자. 늦지 않게 딱 맞춰서 와야지 ㅋㅋ`,
      ],
      request: [
        `응, 내가 할 수 있는 거는 해줄게. ${deadline}까지는 가능해.`,
        `좋아, 바로 확인해보고 필요한 거 정리해둘게.`,
        `그럼 내가 해볼게. 시간 되면 하고 연락할게.`,
      ],
      question: [
        `그거 나도 괜찮아 보이는데, 일단 ${ctx.place ? `${ctx.place} 기준으로` : '상황을'} 정리하면 좋겠어.`,
        `나한테는 그렇게 가는 게 가장 현실적이야.`,
        `음, 초반에 조건만 맞춰두면 되겠네.`,
      ],
      info: [
        `오 좋다, 참고할게. 정리해두면 편하겠네.`,
        `확인했어. 이런 식으로 가면 좋겠고, 나중에 다시 얘기하자.`,
        `알겠어, 반영해볼게. 고마워!`,
      ],
      confirm: [
        `좋아, 그럼 그렇게 가자.`,
        `응, 괜찮아. 바로 진행해볼게.`,
        `확인했어. 나쁘지 않은 선택이네.`,
      ],
      talk: [
        `오, 그거 재밌네. 그래서 어떻게 됐어?`,
        `그렇구나, 나도 비슷한 생각했어.`,
        `ㅋㅋ 그거 진짜 공감돼. 좀 더 얘기해줘.`,
      ],
    },
    boss: {
      schedule: [
        `네, ${when} 일정 확인했습니다. ${ctx.place ? `${ctx.place}에서` : '필요한 경우'} 준비해두겠습니다.`,
        `확인했습니다. ${when} 일정에 맞춰 준비하겠습니다.`,
        `네, 일정 반영해두겠습니다. 추가로 필요한 사항 있으면 말씀 부탁드립니다.`,
      ],
      request: [
        `확인했습니다. ${deadline}까지 처리해두겠습니다.`,
        `네, 바로 진행하겠습니다. 진행 상황은 이후 공유드리겠습니다.`,
        `알겠습니다. 우선순위 맞춰서 ${deadline ? `${deadline}까지` : '빠르게'} 진행하겠습니다.`,
      ],
      question: [
        `확인했습니다. 우선 기준을 정리하고 필요한 부분을 다시 말씀드리겠습니다.`,
        `관련 내용을 정리해본 뒤 바로 회신드릴게요.`,
        `네, 조건을 다시 확인한 뒤 진행 가능 여부를 말씀드리겠습니다.`,
      ],
      info: [
        `확인했습니다. 내용 반영해 진행하겠습니다.`,
        `안내해주신 내용 참고해 바로 진행하겠습니다.`,
        `감사합니다. 관련 사항 확인 후 실무에 반영하겠습니다.`,
      ],
      confirm: [
        `네, 확인했습니다. 그대로 진행하겠습니다.`,
        `좋습니다. 진행 방향에 맞춰 바로 진행하겠습니다.`,
        `확인했습니다. 예정대로 진행하겠습니다.`,
      ],
      talk: [
        `확인했습니다. 관련 내용 정리해서 다시 말씀드리겠습니다.`,
        `안내 감사합니다. 참고해 진행하겠습니다.`,
        `네, 말씀해주신 내용 기준으로 작업하겠습니다.`,
      ],
    },
    coworker: {
      schedule: [
        `좋아요. ${when}에 맞춰서 진행하면 좋겠어요. ${ctx.place ? `${ctx.place}에서 뵙는 게 편하겠네요.` : '장소는 나중에 정해도 괜찮아요.'}`,
        `네, ${when} 괜찮습니다. 그때 함께 정리해보면 좋겠어요.`,
        `좋아요. ${when} 일정을 확인해두겠습니다.`,
      ],
      request: [
        `네, 제가 맡아서 진행해둘게요. ${deadline ? `${deadline}까지` : '빠르게'} 정리해드릴게요.`,
        `좋아요. 우선 제가 쪽을 정리하고 공유드릴게요.`,
        `확인했습니다. 필요한 부분은 같이 체크해보면 좋겠어요.`,
      ],
      question: [
        `그럼 제가 우선 기준을 잡고, 이어서 다시 맞춰보면 좋겠어요.`,
        `한 번 정리해보고 바로 답드릴게요.`,
        `조건을 확인한 뒤 가장 현실적인 방향으로 정리해볼게요.`,
      ],
      info: [
        `좋습니다. 내용 확인했고 반영해두겠습니다.`,
        `공유 감사합니다. 바로 참고해서 진행할게요.`,
        `알겠습니다. 기준에 맞춰 정리해볼게요.`,
      ],
      confirm: [
        `좋아요. 그렇게 진행해도 괜찮습니다.`,
        `네, 확인했습니다. 그대로 진행하겠습니다.`,
        `좋습니다. 그 방향으로 진행하겠습니다.`,
      ],
      talk: [
        `좋은 의견이네요. 같이 정리해보면 좋겠어요.`,
        `그 부분은 제가 도와드릴 수 있을 것 같아요.`,
        `확인했습니다. 다음 단계도 함께 정리해봐요.`,
      ],
    },
    professor: {
      schedule: [
        `교수님, 안내 감사합니다. ${when} 일정에 맞춰 준비하겠습니다.`,
        `네, 교수님. 말씀해주신 일정 확인했습니다. 감사합니다.`,
        `교수님, 확인했습니다. ${when}에 맞춰 준비하겠습니다.`,
      ],
      request: [
        `교수님, 확인했습니다. ${deadline ? `${deadline}까지` : '기한 내에'} 제출하겠습니다.`,
        `네, 교수님. 말씀하신 내용 확인했고 성실히 준비하겠습니다.`,
        `안내해주셔서 감사합니다. 기한 내에 준비해서 제출하겠습니다.`,
      ],
      question: [
        `교수님, 확인했습니다. 관련 내용 정리해서 다시 여쭤보겠습니다.`,
        `네, 교수님. 기준을 확인한 뒤 바로 진행하겠습니다.`,
        `말씀해주신 내용을 숙지한 뒤 필요한 부분을 다시 정리해보겠습니다.`,
      ],
      info: [
        `교수님, 안내 감사합니다. 내용 확인했습니다.`,
        `네, 교수님. 말씀하신 내용을 확인하고 반영하겠습니다.`,
        `확인했습니다. 참고해 바로 진행하겠습니다.`,
      ],
      confirm: [
        `네, 교수님. 확인했습니다. 그대로 진행하겠습니다.`,
        `확인했습니다. 안내해주신 내용 기준으로 진행하겠습니다.`,
        `네, 감사합니다. 말씀하신 내용에 맞춰 진행하겠습니다.`,
      ],
      talk: [
        `교수님, 안내해주셔서 감사합니다. 잘 확인했습니다.`,
        `네, 교수님. 말씀하신 내용 숙지하겠습니다.`,
        `감사합니다. 관련해서 추가로 궁금한 점이 생기면 다시 여쭤보겠습니다.`,
      ],
    },
    family: {
      schedule: [
        `좋아, ${when}에 갈게. ${ctx.place ? `${ctx.place}에서 만나면 좋겠다.` : '시간 맞춰서 갈게.'}`,
        `응, ${when} 괜찮아. 약속 시간 맞춰서 갈게.`,
        `알겠어. ${when}에 뵐게. 혹시 필요한 거 있으면 말해줘.`,
      ],
      request: [
        `응, 내가 챙길게. ${deadline ? `${deadline}까지는` : '바로'} 해둘게.`,
        `알겠어. 필요한 건 바로 해둘게.`,
        `그래, 내가 기억해두고 바로 처리할게.`,
      ],
      question: [
        `그거는 먼저 상황부터 정리해보고 결정하는 게 좋겠어.`,
        `내 생각엔 차근차근 정리해보면 돼.`,
        `괜찮아. 같이 생각해보면 좋겠네.`,
      ],
      info: [
        `응, 확인했어. 나중에 다시 얘기해보자.`,
        `알겠어. 잘 챙겨둘게.`,
        `그렇구나, 참고해서 준비할게.`,
      ],
      confirm: [
        `좋아, 그대로 진행하자.`,
        `응, 괜찮아. 내가 맡을게.`,
        `확인했고, 그 방향으로 가면 되겠어.`,
      ],
      talk: [
        `응, 그랬구나. 그거 잘 챙겨야겠네.`,
        `괜찮아, 같이 이야기해보자.`,
        `고마워. 그런 얘기 들으니까 더 마음이 놓여.`,
      ],
    },
    trade: {
      schedule: [
        `네, ${when} 시간 괜찮습니다. ${ctx.place ? `${ctx.place}에서` : '장소는'} 맞춰서 뵙겠습니다.`,
        `좋아요. ${when}에 뵙는 걸로 정리할게요.`,
        `${when} 괜찮습니다. ${ctx.place ? `${ctx.place}에서` : '편하신 장소에서'} 뵙겠습니다.`,
      ],
      request: [
        `네, ${price} 기준으로는 가능합니다. ${deadline ? `${deadline}까지` : '빠르게'} 정리해드릴게요.`,
        `좋아요. 거래 조건은 확인해보고 안내드릴게요.`,
        `확인했습니다. ${ctx.place ? `${ctx.place} 기준으로` : '조건을'} 맞춰서 진행하겠습니다.`,
      ],
      question: [
        `가격과 시간만 정하면 거래는 바로 진행할 수 있어요.`,
        `먼저 ${ctx.place ? `${ctx.place} 기준으로` : '조건'} 정리해보면 좋겠어요.`,
        `거래 가능 여부는 조건 확인 후 바로 답드릴게요.`,
      ],
      info: [
        `확인했습니다. 조건에 맞춰 진행해보겠습니다.`,
        `안내 감사해요. 참고해서 정리해둘게요.`,
        `좋아요. 지금 기준으로 진행 가능할 것 같아요.`,
      ],
      confirm: [
        `네, 그 조건으로 진행하겠습니다.`,
        `좋아요. 시간과 장소 확인 후 바로 진행하겠습니다.`,
        `확인했습니다. 그대로 진행하겠습니다.`,
      ],
      talk: [
        `네, 확인했습니다. 시간과 장소를 정리해보면 좋겠어요.`,
        `좋습니다. 조건이 명확해서 진행하기 편하네요.`,
        `알겠습니다. 거래 가능 여부와 장소만 정리하면 되겠어요.`,
      ],
    },
    stranger: {
      schedule: [
        `좋아요. ${when}에 맞춰서 뵙겠습니다. ${ctx.place ? `${ctx.place}에서` : '편하신 장소에서'} 뵙는 것도 좋겠어요.`,
        `네, 괜찮습니다. 말씀해주신 시간에 맞춰 연락드리겠습니다.`,
        `좋습니다. 시간 맞춰서 뵙겠습니다. 감사합니다.`,
      ],
      request: [
        `네, 확인했습니다. 조금 더 구체적으로 말씀해주시면 바로 확인해볼게요.`,
        `좋아요. 내용 확인해보고 다시 안내드릴게요.`,
        `네, 가능합니다. 천천히 확인해보겠습니다.`,
      ],
      question: [
        `좋아요. 먼저 궁금한 부분을 정리해서 답드릴게요.`,
        `그 부분은 더 자세히 알려주시면 바로 확인해보겠습니다.`,
        `네, 확인해보겠습니다. 상황에 맞춰 정리해서 말씀드릴게요.`,
      ],
      info: [
        `안녕하세요, 확인했습니다. 감사합니다.`,
        `좋은 정보 감사합니다. 참고해서 정리해보겠습니다.`,
        `확인했고, 내용 반영해보겠습니다.`,
      ],
      confirm: [
        `네, 좋습니다. 그 방향으로 진행하겠습니다.`,
        `확인했습니다. 괜찮은 것 같아요.`,
        `좋아요. 그대로 진행해보겠습니다.`,
      ],
      talk: [
        `반갑습니다. 자세히 말씀해주셔서 감사합니다.`,
        `좋은 인연이네요. 더 이야기 나눠봐도 좋겠어요.`,
        `오, 그렇군요. 그 부분에 대해서 더 듣고 싶어요.`,
      ],
    },
    custom: {
      schedule: [
        `좋아요. ${when}에 맞춰서 진행하겠습니다.`,
        `네, 괜찮습니다. 일정 맞춰 준비해둘게요.`,
        `좋아요. 그때 다시 확인하고 진행하겠습니다.`,
      ],
      request: [
        `네, 확인했습니다. 바로 진행해볼게요.`,
        `좋아요. 필요한 부분은 정리해서 말씀드릴게요.`,
        `알겠습니다. 바로 처리해두겠습니다.`,
      ],
      question: [
        `그 부분은 먼저 기준을 정리하고 답드릴게요.`,
        `좋은 질문이네요. 우선 조건을 확인해본 뒤 답변드리겠습니다.`,
        `한 번 정리해보면 더 명확해질 것 같아요.`,
      ],
      info: [
        `확인했습니다. 참고해서 진행하겠습니다.`,
        `좋은 정보 감사해요. 바로 반영해둘게요.`,
        `알겠습니다. 내용에 맞춰 진행하겠습니다.`,
      ],
      confirm: [
        `네, 확인했습니다. 그대로 진행하겠습니다.`,
        `좋아요. 그 방향으로 진행하면 되겠어요.`,
        `확인했습니다. 잘 정리해두겠습니다.`,
      ],
      talk: [
        `그렇군요, 이해됐어요. 더 이야기해볼까요?`,
        `좋은 포인트네요. 같이 정리해보면 좋겠어요.`,
        `확인했습니다. 이어서 얘기해보면 좋겠네요.`,
      ],
    },
  }

  const styleSpecificFallback: Record<string, string[]> = {
    natural: [
      `좋아, ${when}에 맞춰서 진행하면 되겠어.`,
      `${ctx.place ? `${ctx.place}에서` : '그때'} 정리해도 괜찮아.`,
      `그럼 지금 흐름대로 가는 게 가장 자연스러워.`,
    ],
    polite: [
      `확인했습니다. ${when}에 맞춰 준비하겠습니다.`,
      `감사합니다. 내용 확인했고 바로 진행하겠습니다.`,
      `좋습니다. 안내해주신 기준에 맞춰 진행하겠습니다.`,
    ],
    playful: [
      `좋아, ${when} 그때 보자. 딱 맞춰서 가면 되겠다 ㅋㅋ`,
      `${ctx.place ? `${ctx.place}에서` : '그때'} 보자. 약속은 꼭 지키는 편이 좋겠어 ㅋㅋ`,
      `오케이, 그럼 이쯤에서 정리해도 좋겠네.`,
    ],
    direct: [
      `좋아. ${when}가 가장 무난해 보여.`,
      `${ctx.place ? `${ctx.place}에서` : '그때'} 하면 충분히 잘 진행될 것 같아.`,
      `그럼 지금 기준으로 진행하는 게 가장 깔끔해.`,
    ],
  }

  const byGroup = naturalByRelation[relation]?.[group] ?? naturalByRelation[relation]?.talk ?? []
  const tuned = byGroup.length ? byGroup : styleSpecificFallback[styleLabel] ?? styleSpecificFallback.natural ?? []
  return tuned.map(tidy)
}

export function buildReplyStyles(relation: RelationId, type: MessageType, entities: Entities): ReplyStyle[] {
  const ctx: Ctx = {
    at: entities.when ? `${entities.when}에 ` : '그때 ',
    when: entities.when || '그때',
    place: entities.place,
    price: entities.price,
    deadline: entities.deadline,
  }
  const group = groupOf(type)

  return STYLES[relation].map((style) => {
    const cached = style.t[group] ?? style.t.talk ?? style.t.schedule ?? style.t.request
    const explicitReplies = typeof cached === 'function' ? cached(ctx).map(tidy) : []
    const contextualReplies = buildContextReplies(relation, group, ctx, style.id)
    const finalReplies = contextualReplies.length ? contextualReplies : explicitReplies

    return {
      id: style.id,
      emoji: style.emoji,
      label: style.label,
      replies: finalReplies,
    }
  })
}
