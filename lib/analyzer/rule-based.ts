import type {
  AnalysisInput,
  AnalysisResult,
  Clue,
  MessageType,
  RelationId,
  ReportItem,
  RomanceAnalysis,
  RomanceMetric,
  StatItem,
} from '../types'
import { countMatches, extractFeatures, isQuestion, matches, PATTERNS, type Features } from './features'
import { buildReplyStyles, describeTone, replySpeechOf, type Tone } from './replies'

const SPEECH_LABEL = { formal: '존댓말', casual: '반말', mixed: '존댓말·반말 혼용', none: '판단 어려움' } as const

function toneOf(f: Features) {
  const speech = SPEECH_LABEL[f.speech]
  let mood = '담백함'
  if (f.laughCount > 0 && f.emojiCount > 0) mood = '밝고 친근함'
  else if (f.laughCount > 0) mood = '가볍고 유쾌함'
  else if (f.emojiCount > 0 || f.tildeCount > 0) mood = '부드럽고 다정함'
  else if (f.exclamCount >= 2) mood = '활기참'
  else if (f.speech === 'formal') mood = '정중하고 차분함'
  else if (f.avgLen > 0 && f.avgLen < 8) mood = '간결함'
  return { speech, mood }
}

function buildStats(f: Features): StatItem[] {
  const { speech, mood } = toneOf(f)
  const lengthLabel = f.avgLen < 8 ? '짧은 편' : f.avgLen < 25 ? '보통' : '긴 편'
  const intents = [
    f.hasRequest ? '요청' : null,
    f.hasQuestion ? '질문' : null,
    f.hasInfo ? '정보 전달' : null,
  ].filter(Boolean)

  let continuity = { value: '보통', detail: '상대방 메시지로 대화가 끝났어요. 답장할 차례예요.' }
  if (f.endsWithQuestion) continuity = { value: '높음', detail: '질문으로 끝나서 답장을 기다리는 흐름이에요.' }
  else if (f.lastSender === 'me') continuity = { value: '대기 중', detail: '내 메시지로 끝났어요. 상대방의 답을 기다리는 상태예요.' }
  else if (f.messageType === '확인·동의') continuity = { value: '낮음', detail: '확인·동의로 마무리돼 대화가 일단락된 느낌이에요.' }

  let punctDetail = '문장부호 사용이 적어 담담한 인상이에요.'
  if (f.exclamCount >= 2) punctDetail = '느낌표가 많아 텐션이 높아 보여요.'
  else if (f.questionMarkCount >= 2) punctDetail = '물음표가 여러 번 쓰여 궁금한 점이 많아 보여요.'
  else if (f.exclamCount + f.questionMarkCount > 0) punctDetail = '적당한 문장부호로 감정을 표현하고 있어요.'

  return [
    { key: 'tone', emoji: '🗣️', label: '말투', value: speech, detail: `분위기: ${mood}` },
    { key: 'length', emoji: '📏', label: '메시지 길이', value: lengthLabel, detail: `평균 ${f.avgLen}자 · ${f.baseTexts.length}개 메시지` },
    {
      key: 'question',
      emoji: '❓',
      label: '질문 여부',
      value: f.questionCount ? `있음 (${f.questionCount}개)` : '없음',
      detail: f.questionCount ? '답을 기다리는 질문이 포함되어 있어요.' : '직접적인 질문은 발견되지 않았어요.',
    },
    {
      key: 'laugh',
      emoji: '😆',
      label: '웃음 표현',
      value: f.laughCount ? `${f.laughCount}회` : '없음',
      detail: f.laughCount ? 'ㅋㅋ, ㅎㅎ 같은 웃음 표현이 있어요.' : '웃음 표현은 사용하지 않았어요.',
    },
    {
      key: 'emoji',
      emoji: '✨',
      label: '이모지',
      value: f.emojiCount ? `${f.emojiCount}개` : '없음',
      detail: f.emojis.length ? `발견: ${f.emojis.slice(0, 4).join(' ')}` : f.emojiCount ? '^^, ㅠㅠ 같은 이모티콘이 있어요.' : '이모지 없이 텍스트로만 표현했어요.',
    },
    { key: 'punct', emoji: '❗', label: '느낌표/물음표', value: `! ${f.exclamCount} · ? ${f.questionMarkCount}`, detail: punctDetail },
    { key: 'continuity', emoji: '🔄', label: '대화 지속성', value: continuity.value, detail: continuity.detail },
    {
      key: 'intent',
      emoji: '🧭',
      label: '요청/질문/정보',
      value: intents.length ? intents.join(' · ') : '가벼운 대화',
      detail: intents.length ? `${intents.join(', ')} 요소가 포함되어 있어요.` : '특별한 요청이나 질문 없이 대화를 나누고 있어요.',
    },
  ]
}

function clueFrom(emoji: string, label: string, texts: string, pattern: RegExp, yes: (w: string[]) => string, no: string): Clue {
  const found = matches(texts, pattern)
  return { emoji, label, found: found.length > 0, detail: found.length ? yes(found.slice(0, 3)) : no }
}

const quote = (w: string[]) => w.map((x) => `'${x}'`).join(', ')

const WORK = /(업무|자료|보고서|기획|문서|처리|진행|작성|정리|검토|프로젝트|발표|회의록|메일)/g
const DEADLINE_WORDS = /(까지|마감|기한|오늘\s?중|ASAP|asap|급하|빨리|EOD)/g
const SHARE = /(공유|전달|참고|알려|안내|변경)/g
const CHECK = /(확인|회신|답변|답장|체크|봤|보셨|알려)/g

function buildClues(relation: RelationId, f: Features): { title: string; clues: Clue[] } {
  const t = f.baseTexts.join('\n')
  const { speech, mood } = toneOf(f)
  const continuityClue: Clue = {
    emoji: '🔄',
    label: '대화 지속성',
    found: f.endsWithQuestion || f.lastSender === 'them',
    detail: f.endsWithQuestion
      ? '질문으로 끝나 대화를 이어가려는 흐름이에요.'
      : f.lastSender === 'them'
        ? '상대방 메시지로 끝났어요. 가볍게 이어가기 좋아요.'
        : '내 메시지로 끝나 상대방의 답을 기다리는 상태예요.',
  }
  const questionClue: Clue = {
    emoji: '❓',
    label: '질문',
    found: f.questionCount > 0,
    detail: f.questionCount ? `질문이 ${f.questionCount}개 있어요. 빠짐없이 답해주세요.` : '질문은 없어요. 리액션 위주로 답해도 괜찮아요.',
  }
  const requestClue = (label = '요청 사항') =>
    clueFrom('📝', label, t, PATTERNS.request, (w) => `${quote(w)} 표현이 있어요. 수락 여부를 분명히 밝히세요.`, '명확한 요청은 발견되지 않았어요.')
  const scheduleClue = clueFrom('📅', '일정', t, PATTERNS.schedule, (w) => `${quote(w)} 등 일정 관련 표현이 있어요.`, '일정 관련 언급은 없어요.')

  switch (relation) {
    case 'professor': {
      const myCasual = f.mySpeech === 'casual' || f.mySpeech === 'mixed'
      const deadlineFound = matches(t, /(제출|마감|기한|까지|업로드|레포트|리포트|과제|발표)/g)
      return {
        title: '교수님 메시지 단서',
        clues: [
          clueFrom('📢', '공지 여부', t, /(공지|안내|알림|변경|휴강|보강|공고|참고)/g, (w) => `${quote(w)} 표현이 있어 공지성 메시지로 보여요.`, '공지 성격의 표현은 없어요.'),
          requestClue(),
          {
            emoji: '📅',
            label: '제출 일정',
            found: deadlineFound.length > 0 || !!f.entities.deadline,
            detail: f.entities.deadline
              ? `'${f.entities.deadline}까지' 기한이 언급됐어요. 캘린더에 꼭 기록하세요.`
              : deadlineFound.length
                ? `${quote(deadlineFound.slice(0, 3))} 관련 내용이 있어요.`
                : '제출 일정 언급은 없어요.',
          },
          clueFrom('✅', '확인 여부', t, CHECK, () => '확인/회신을 요청하고 있어요. 빠르게 답하는 게 좋아요.', '회신 요청은 없지만 확인 답장을 보내면 좋아요.'),
          {
            emoji: '🙇',
            label: '존댓말',
            found: !myCasual,
            detail: myCasual ? '내 메시지에 반말이 섞여 있어요. 존댓말로 답장하세요.' : '존댓말로 공손한 답장을 보내는 게 좋아요.',
          },
        ],
      }
    }
    case 'boss':
      return {
        title: '상사 메시지 단서',
        clues: [
          clueFrom('💼', '업무 요청', t, new RegExp(`${PATTERNS.request.source}|${WORK.source}`, 'g'), (w) => `${quote(w)} 관련 업무가 언급됐어요.`, '구체적인 업무 요청은 없어요.'),
          scheduleClue,
          {
            emoji: '⏰',
            label: '마감',
            found: !!f.entities.deadline || matches(t, DEADLINE_WORDS).length > 0,
            detail: f.entities.deadline ? `'${f.entities.deadline}까지' 마감이 있어요. 우선순위를 높이세요.` : matches(t, DEADLINE_WORDS).length ? '마감 관련 표현이 있어요.' : '명시된 마감은 없어요. 필요하면 기한을 여쭤보세요.',
          },
          clueFrom('📨', '전달사항', t, SHARE, (w) => `${quote(w)} 표현이 있어요. 내용을 꼼꼼히 확인하세요.`, '별도 전달사항은 없어요.'),
          clueFrom('✅', '확인 여부', t, CHECK, () => '확인을 요청하고 있어요. "확인했습니다"로 먼저 답하세요.', '확인 요청은 없지만 수신 확인 답장이 좋아요.'),
        ],
      }
    case 'coworker':
      return {
        title: '동료 메시지 단서',
        clues: [
          clueFrom('💼', '업무', t, new RegExp(`${PATTERNS.request.source}|${WORK.source}`, 'g'), (w) => `${quote(w)} 관련 업무 이야기예요.`, '업무 관련 언급은 적어요.'),
          scheduleClue,
          clueFrom('🤝', '협업', t, /(같이|함께|우리|도와|나눠|분담|맞춰|협업|부탁)/g, (w) => `${quote(w)} 표현으로 협업을 원하는 것 같아요.`, '협업 요청 표현은 없어요.'),
          { emoji: '💬', label: '말투', found: true, detail: `${speech} · ${mood}. 너무 딱딱하지 않게 답해도 괜찮아요.` },
        ],
      }
    case 'friend':
      return {
        title: '친구 메시지 단서',
        clues: [
          {
            emoji: '😊',
            label: '친근함',
            found: f.speech !== 'formal' && (f.laughCount + f.emojiCount > 0 || f.speech === 'casual'),
            detail: `${speech} · ${mood}${f.laughCount + f.emojiCount > 0 ? '. 웃음/이모지로 편한 분위기예요.' : '.'}`,
          },
          questionClue,
          continuityClue,
          clueFrom('😜', '장난스러운 표현', t, /(ㅋㅋ+|ㅎㅎ+|미친|헐|대박|ㄹㅇ|레전드|ㅇㅈ|킹|뭐임|에바|ㅠㅠ)/g, (w) => `${quote(w)} 같은 표현으로 장난스러운 톤이에요.`, '장난스러운 표현은 적어요.'),
        ],
      }
    case 'family':
      return {
        title: '가족 메시지 단서',
        clues: [
          requestClue('부탁'),
          scheduleClue,
          clueFrom('🍚', '일상 대화', t, /(밥|먹었|먹어|잘\s?자|집|들어와|피곤|날씨|추워|더워|감기|아파|잘\s?지내|어디야)/g, (w) => `${quote(w)} 같은 일상 안부가 담겨 있어요.`, '일상 안부 표현은 적어요.'),
          clueFrom('✅', '확인사항', t, /(확인|챙겼|챙겨|했어\?|했니|잊지|까먹|연락)/g, (w) => `${quote(w)} 확인이 필요한 내용이 있어요.`, '따로 확인할 사항은 없어요.'),
        ],
      }
    case 'trade': {
      const e = f.entities
      return {
        title: '중고거래 단서',
        clues: [
          { emoji: '💰', label: '가격', found: !!e.price || /(가격|네고|에누리|깎|할인)/.test(t), detail: e.price ? `'${e.price}' 가격이 언급됐어요.` : /(가격|네고|깎|할인)/.test(t) ? '가격 조율 의사가 보여요.' : '가격 언급은 없어요.' },
          { emoji: '⏰', label: '시간', found: !!e.when, detail: e.when ? `'${e.when}' 시간이 제안됐어요.` : '거래 시간이 아직 정해지지 않았어요.' },
          { emoji: '📍', label: '장소', found: !!e.place || /(장소|어디서|직거래|택배)/.test(t), detail: e.place ? `'${e.place}'에서 만나는 걸 제안했어요.` : /(택배)/.test(t) ? '택배 거래가 언급됐어요.' : '거래 장소가 아직 정해지지 않았어요.' },
          clueFrom('📦', '거래 가능 여부', t, /(가능|판매|남아|팔렸|구매|거래|예약)/g, (w) => `${quote(w)} 표현으로 거래 의사를 확인 중이에요.`, '거래 가능 여부 문의는 없어요.'),
          {
            emoji: '🤝',
            label: '약속 확정',
            found: !!(e.when && e.place),
            detail: e.when && e.place ? '시간과 장소가 모두 나왔어요. 확정 답장을 보내세요.' : '시간·장소 중 정해지지 않은 게 있어요. 확정이 필요해요.',
          },
        ],
      }
    }
    case 'stranger':
      return {
        title: '첫 연락 단서',
        clues: [
          clueFrom('🙇', '예의', t, /(안녕하세요|감사|실례|죄송|처음|반갑|잘\s?부탁)/g, (w) => `${quote(w)} 표현으로 예의를 갖췄어요.`, '인사 표현이 적어요. 내가 먼저 정중하게 답해보세요.'),
          clueFrom('🌿', '부담 없는 표현', t, /(혹시|편하실\s?때|괜찮으시면|시간\s?되실\s?때|부담|천천히)/g, (w) => `${quote(w)} 표현으로 배려하고 있어요.`, '부담을 덜어주는 표현은 없어요.'),
          continuityClue,
          { emoji: '💬', label: '말투', found: f.speech === 'formal', detail: `${speech} · ${mood}` },
        ],
      }
    case 'romance': {
      const warm = matches(t, PATTERNS.warm)
      return {
        title: '대화 단서',
        clues: [
          { emoji: '😊', label: '친근함', found: f.laughCount + f.emojiCount > 0 || f.speech === 'casual', detail: `${speech} · ${mood}` },
          questionClue,
          continuityClue,
          { emoji: '💕', label: '다정한 표현', found: warm.length > 0, detail: warm.length ? `${quote(warm.slice(0, 3))} 같은 표현이 있어요.` : '두드러진 다정한 표현은 없어요.' },
        ],
      }
    }
    default:
      return { title: '관계 단서', clues: [questionClue, requestClue(), scheduleClue, continuityClue] }
  }
}

function buildCore(f: Features, relation: RelationId): string {
  const e = f.entities
  const who = f.onlyMine ? '내 메시지는' : '상대방이'
  switch (f.messageType) {
    case '일정 조율':
      return `${who} ${e.when ? `'${e.when}'${e.place ? ` '${e.place}'에서` : ''} ` : ''}일정을 정하려고 ${f.onlyMine ? '해요.' : '해요.'}`
    case '요청':
      return `${who} ${e.deadline ? `'${e.deadline}까지' ` : ''}무언가를 ${relation === 'professor' || relation === 'boss' ? '요청' : '부탁'}하고 있어요.`
    case '질문':
      return relation === 'trade' && e.price
        ? `${who} '${e.price}' 가격으로 거래가 가능한지 묻고 있어요.`
        : `${who} 답을 기다리는 질문을 했어요.`
    case '대화 이어가기':
      return `${who} 대화를 계속 이어가려는 흐름으로 보여요.`
    case '확인·동의':
      return `${who} 내용을 확인하고 동의를 표현했어요.`
    default:
      return `${who} 알려줄 내용을 전달하고 있어요.`
  }
}

const VERDICT_SUBJECT: Record<RelationId, string> = {
  romance: '그 사람의',
  friend: '친구의',
  boss: '상사의',
  coworker: '동료의',
  professor: '교수님의',
  family: '가족의',
  trade: '거래 상대의',
  stranger: '처음 연락한 분의',
  custom: '상대방의',
}

const VERDICT_TIP: Record<RelationId, Partial<Record<MessageType, string>> & { default: string }> = {
  romance: {
    '일정 조율': '약속에 긍정적으로 답하면서 기대감을 살짝 표현해보세요.',
    질문: '질문에 답한 뒤 나도 하나 되물어 대화를 이어가 보세요.',
    '대화 이어가기': '리액션과 함께 질문을 던지면 자연스럽게 이어갈 수 있어요.',
    default: '부담 없이 진심을 담아 답하면 충분해요.',
  },
  friend: { '일정 조율': '시간과 장소를 확실히 정해두면 사건 종결이에요.', default: '편하게 리액션하며 대화를 이어가 보세요.' },
  boss: {
    요청: '"확인했습니다"와 함께 처리 기한을 명확히 답하는 게 좋겠어요.',
    '일정 조율': '일정 확인 답장을 먼저 보내고 준비 사항을 챙기세요.',
    default: '신속하고 명확하게 확인 답장을 보내는 게 좋겠어요.',
  },
  coworker: { 요청: '처리 시점을 알려주며 친근하게 답하면 좋아요.', default: '너무 딱딱하지 않게 깔끔하게 답해보세요.' },
  professor: {
    요청: '정중한 존댓말로 확인했다는 회신을 보내는 게 좋겠어요.',
    '정보 전달': '공지 내용을 확인했다는 공손한 회신을 남기면 좋아요.',
    default: '공손한 존댓말로 간결하게 답하는 게 좋겠어요.',
  },
  family: { 요청: '부탁을 들어줄지 바로 답하고 잊지 않게 챙기세요.', default: '따뜻하게 짧은 안부를 함께 전해보세요.' },
  trade: {
    질문: '가격·시간·장소 중 정해지지 않은 부분을 분명히 답해 약속을 확정하세요.',
    '일정 조율': '시간과 장소를 다시 확인하며 약속을 확정하세요.',
    default: '거래 조건을 명확히 정리해 답하는 게 좋겠어요.',
  },
  stranger: { default: '정중하지만 부담 없는 말투로 답하면 좋은 첫인상을 줄 수 있어요.' },
  custom: { default: '관계에 맞는 말투로 핵심에 먼저 답해보세요.' },
}

function buildVerdict(relation: RelationId, f: Features) {
  const tip = VERDICT_TIP[relation][f.messageType] ?? VERDICT_TIP[relation].default
  return `${VERDICT_SUBJECT[relation]} 메시지는 '${f.messageType}'에 가까우니, ${tip}`
}

function buildCaseType(relation: RelationId, f: Features): string {
  const e = f.entities
  if (f.unclear) return '판독 불가 메시지'
  switch (f.messageType) {
    case '일정 조율':
      if (e.when && e.place) return '약속 확정 단계'
      if (f.endsWithQuestion) return '단순 일정 확인'
      return e.when ? '일정 제안' : '일정 조율 시도'
    case '요청':
      return e.deadline ? '기한 있는 요청' : relation === 'boss' || relation === 'professor' ? '업무·과제 요청' : '부탁'
    case '질문':
      return relation === 'trade' && e.price ? '가격·거래 문의' : '답변 대기 중인 질문'
    case '대화 이어가기':
      return '일상 대화'
    case '확인·동의':
      return '단순 확인·동의'
    default:
      return '정보 전달·공지'
  }
}

const INTENT_BY_TYPE: Record<MessageType, { value: string; detail: string }> = {
  '일정 조율': { value: '약속 가능 여부 확인', detail: '시간을 맞춰보려는 것으로 보여요.' },
  요청: { value: '도움·처리 기대', detail: '내가 해주길 바라는 일이 있는 것으로 보여요.' },
  질문: { value: '답변 듣기', detail: '궁금한 점에 대한 답을 기다리는 것으로 보여요.' },
  '대화 이어가기': { value: '대화 이어가기', detail: '이야기를 계속 나누고 싶은 마음일 수 있어요.' },
  '확인·동의': { value: '내용 정리·마무리', detail: '얘기한 내용을 확인하고 정리하려는 것으로 보여요.' },
  '정보 전달': { value: '내용 공유', detail: '알려야 할 내용을 전하려는 것으로 보여요.' },
}

const INTENT_BY_EMOTION: Partial<Record<Features['emotion'], { value: string; detail: string }>> = {
  sorry: { value: '미안함 전하기', detail: '사과하고 이해를 구하려는 것으로 보여요.' },
  upset: { value: '서운함 알리기', detail: '서운한 마음을 알아줬으면 하는 것일 수 있어요.' },
  thanks: { value: '고마움 표현', detail: '고마운 마음을 전하려는 것으로 보여요.' },
  sad: { value: '공감 바라기', detail: '힘든 상황을 털어놓고 공감이나 위로를 바랄 수 있어요.' },
  excited: { value: '기쁨 나누기', detail: '좋은 일을 함께 나누고 싶은 것으로 보여요.' },
}

const COLD = /(알아서\s?해|됐어|됐다|그만|마음대로|맘대로|상관\s?없|몰라)/g
const SHORT_REPLY = /^(ㅇㅇ|응|어|네|넵|ㅇㅋ|알겠어|그래|ㅇ)[.\s]*$/

function moodSignals(f: Features) {
  const t = f.baseTexts.join('\n')
  const negative: string[] = []
  if (f.emotion === 'upset') negative.push('서운함을 드러내는 표현')
  const cold = matches(t, COLD)
  if (cold.length) negative.push(`${quote(cold.slice(0, 2))} 같은 거리를 두는 표현`)
  if (/\.{2,}|…/.test(f.focus)) negative.push('말줄임표(...)')
  const earlierLong = f.baseTexts.slice(0, -1).some((x) => x.length >= 10)
  if (f.themCount >= 2 && earlierLong && SHORT_REPLY.test(f.focus)) negative.push('이전보다 눈에 띄게 짧아진 답')

  const positive: string[] = []
  if (f.laughCount) positive.push('웃음 표현')
  if (f.emojis.length) positive.push('이모지')
  if (f.emotion === 'thanks' || f.emotion === 'excited') positive.push(f.emotion === 'thanks' ? '고마움 표현' : '들뜬 표현')
  if (matches(t, PATTERNS.warm).length) positive.push('다정한 표현')
  if (f.exclamCount && f.emotion !== 'upset') positive.push('느낌표')
  return { negative, positive }
}

function buildConfidence(f: Features) {
  if (f.unclear) return { value: '낮음', detail: '메시지 내용을 알아보기 어려워 단서를 찾지 못했어요.' }
  const points = Math.min(f.themCount, 3) + (f.avgLen >= 10 ? 1 : 0) + Math.min(f.typeEvidence.length, 2)
  const base = `메시지 ${f.baseTexts.length}개 · 유형 단서 ${f.typeEvidence.length}개를 바탕으로 판단했어요.`
  if (points >= 5) return { value: '높음', detail: base }
  if (points >= 3) return { value: '보통', detail: `${base} 앞뒤 대화를 더 넣으면 더 정확해져요.` }
  return { value: '낮음', detail: `${base} 메시지가 짧거나 적어서 단서가 부족해요.` }
}

function buildReport(relation: RelationId, f: Features): ReportItem[] {
  const { speech, mood } = toneOf(f)
  const e = f.entities
  const mentioned = [
    e.when && `시간 '${e.when}'`,
    e.place && `장소 '${e.place}'`,
    e.deadline && `기한 '${e.deadline}까지'`,
    e.price && `가격 '${e.price}'`,
  ].filter(Boolean)
  const caseDetail = f.unclear
    ? '의미를 알 수 있는 단어가 발견되지 않았어요.'
    : mentioned.length
      ? `언급된 정보: ${mentioned.join(' · ')}`
      : f.typeEvidence.length
        ? `${quote(f.typeEvidence)} 단서로 분류했어요.`
        : '뚜렷한 요청·질문·일정 단서가 없어요.'

  const { negative, positive } = moodSignals(f)
  const plainType = f.messageType === '정보 전달' || f.messageType === '대화 이어가기'

  const intent = f.onlyMine
    ? { value: '판단 보류', detail: '내 메시지만 입력해서 상대방의 의도는 추측하지 않았어요.' }
    : f.unclear
      ? { value: '판단 보류', detail: '메시지를 알아보기 어려워 의도를 추측하지 않았어요.' }
      : (INTENT_BY_EMOTION[f.emotion] ??
        (negative.length && plainType
          ? { value: '불편한 마음 표현', detail: '거리를 두는 표현이라 기분이 상했을 수도 있어요. 다만 그냥 말버릇일 수도 있어요.' }
          : INTENT_BY_TYPE[f.messageType]))

  const toneEvidence = [
    f.laughCount ? `웃음 ${f.laughCount}회` : '',
    f.emojiCount ? `이모지 ${f.emojiCount}개` : '',
    f.exclamCount ? `느낌표 ${f.exclamCount}개` : '',
    `평균 ${f.avgLen}자`,
  ].filter(Boolean)
  const direct = f.hasRequest || f.endsWithQuestion || f.avgLen < 12
  const toneValue = f.unclear
    ? '판단 보류'
    : [f.speech !== 'none' ? speech : '', mood, direct ? '직접적' : ''].filter(Boolean).join(' · ')

  let atmosphere = { value: '차분함·중립', detail: '감정이 크게 드러나는 표현은 없어요.' }
  if (f.unclear) atmosphere = { value: '판단 보류', detail: '메시지를 알아보기 어려워 분위기를 판단하지 않았어요.' }
  else if (negative.length && positive.length) atmosphere = { value: '복합적', detail: `좋은 단서(${positive.join(', ')})와 살펴볼 단서(${negative.join(', ')})가 함께 있어요.` }
  else if (negative.length) atmosphere = { value: '조심스러움', detail: `살펴볼 단서: ${negative.join(', ')}` }
  else if (f.emotion === 'sad') atmosphere = { value: '조금 지친 분위기', detail: '힘들거나 피곤하다는 표현이 있어요.' }
  else if (positive.length) atmosphere = { value: '긍정적', detail: `발견된 단서: ${positive.join(', ')}` }

  let judgment = { value: '특별한 부정적 신호는 발견되지 않음', detail: '메시지에서 불편함이나 거리를 두는 단서는 찾지 못했어요.' }
  if (f.unclear) judgment = { value: '판단 보류', detail: '메시지를 다시 확인한 뒤 분석해보세요.' }
  else if (negative.length) judgment = { value: '살펴볼 신호가 있음', detail: `${negative[0]} 단서가 있지만, 바쁘거나 습관일 수도 있어요. 단정하지 말고 가볍게 상황을 물어보세요.` }
  else if (f.emotion === 'sad') judgment = { value: '나에 대한 부정적 신호는 아님', detail: '지친 기색은 상대방의 상황 때문일 가능성이 커요. 공감 한마디가 도움이 될 수 있어요.' }

  return [
    { key: 'case', emoji: '📁', label: '사건 유형', value: buildCaseType(relation, f), detail: caseDetail, kind: 'clue' },
    { key: 'intent', emoji: '🎯', label: '숨은 의도', value: intent.value, detail: intent.detail, kind: 'guess' },
    { key: 'tone', emoji: '🗣️', label: '말투 분석', value: toneValue, detail: toneEvidence.join(' · '), kind: 'clue' },
    { key: 'mood', emoji: '🌤️', label: '대화 분위기', value: atmosphere.value, detail: atmosphere.detail, kind: 'clue' },
    { key: 'judgment', emoji: '🕵️', label: '탐정의 판단', value: judgment.value, detail: judgment.detail, kind: 'guess' },
    { key: 'confidence', emoji: '📊', label: '분석 신뢰도', kind: 'meta', ...buildConfidence(f) },
  ]
}

const clamp = (n: number) => Math.max(1, Math.min(5, Math.round(n)))

function buildRomance(f: Features): RomanceAnalysis {
  const t = f.baseTexts.join('\n')
  const warm = matches(t, PATTERNS.warm).length
  const asksAboutMe = f.baseTexts.some((x) => isQuestion(x) && PATTERNS.aboutMe.test(x))

  const affection = clamp(
    1 + (f.emojiCount > 0 ? 1 : 0) + (f.laughCount > 0 ? 0.5 : 0) + (f.questionCount > 0 ? 1 : 0) + Math.min(warm, 2) * 0.75 + (f.avgLen >= 12 ? 0.5 : 0) + (f.tildeCount > 0 ? 0.25 : 0),
  )
  const interest = clamp(1 + Math.min(f.questionCount, 2) + (asksAboutMe ? 1 : 0) + (f.avgLen >= 15 ? 1 : f.avgLen >= 8 ? 0.5 : 0))
  const continuity = clamp((f.endsWithQuestion ? 4.5 : f.lastSender === 'them' ? 3 : 2) + (f.themCount >= 3 ? 0.5 : 0))
  const qRatio = f.themCount ? f.questionCount / f.themCount : 0
  const questionFreq = clamp(1 + qRatio * 4)
  const intimacy = clamp(1.5 + (f.speech === 'casual' ? 1.5 : f.speech === 'mixed' ? 0.75 : 0) + (f.laughCount > 0 ? 1 : 0) + (f.emojiCount > 0 ? 1 : 0) + (f.tildeCount > 0 ? 0.5 : 0) - (f.speech === 'formal' ? 0.5 : 0))

  let pattern = { score: 3, note: '서로 비슷한 비중으로 메시지를 주고받고 있어요.' }
  if (f.maxConsecutive >= 2) pattern = { score: 4, note: `상대방이 연속으로 ${f.maxConsecutive}개의 메시지를 보낸 구간이 있어요. 적극적인 대화 특징으로 볼 수 있어요.` }
  else if (f.meCount > f.themCount + 1) pattern = { score: 2, note: '내 메시지 비중이 더 높아요. 상대방의 상황에 따라 달라질 수 있어요.' }
  pattern.note += ' (메시지 순서 기준이며 실제 답장 시간은 반영되지 않아요)'

  let change: RomanceMetric = { key: 'change', emoji: '✨', label: '이전 메시지와 비교한 변화', score: null, note: '비교할 이전 메시지가 부족해요. 상대방 메시지를 2개 이상 입력하면 변화를 볼 수 있어요.' }
  if (f.themCount >= 2) {
    const signal = (x: string) => x.length / 10 + (x.match(PATTERNS.emoji) ?? []).length + countMatches(x, PATTERNS.laugh) + (isQuestion(x) ? 1 : 0)
    const half = Math.floor(f.baseTexts.length / 2)
    const avg = (arr: string[]) => arr.reduce((s, x) => s + signal(x), 0) / Math.max(arr.length, 1)
    const diff = avg(f.baseTexts.slice(half)) - avg(f.baseTexts.slice(0, half))
    change =
      diff > 0.5
        ? { ...change, score: diff > 1.5 ? 5 : 4, note: '최근 메시지에서 표현(길이·이모지·질문)이 더 풍부해졌어요.' }
        : diff < -0.5
          ? { ...change, score: 2, note: '최근 메시지가 이전보다 간결해졌어요. 바쁜 상황일 수도 있어요.' }
          : { ...change, score: 3, note: '이전과 비슷한 톤이 유지되고 있어요.' }
  }

  const metrics: RomanceMetric[] = [
    {
      key: 'affection',
      emoji: '💕',
      label: '호감 신호 가능성',
      score: affection,
      note: affection >= 4 ? '호감 신호로 해석할 가능성이 있는 요소가 여러 개 있습니다.' : affection === 3 ? '호감 신호로 해석할 수 있는 요소가 일부 있습니다.' : '뚜렷한 호감 신호 요소는 아직 적어요. 대화가 쌓이면 달라질 수 있어요.',
    },
    {
      key: 'interest',
      emoji: '💬',
      label: '대화 관심도',
      score: interest,
      note: asksAboutMe ? '나에 대해 묻는 질문이 포함되어 있어요.' : interest >= 3 ? '대화에 성의 있게 참여하는 특징이 보여요.' : '짧은 응답 위주라 관심도를 판단하기엔 정보가 적어요.',
    },
    {
      key: 'continuity',
      emoji: '🔄',
      label: '대화 지속성',
      score: continuity,
      note: f.endsWithQuestion ? '대화를 이어가려는 질문이 포함되어 있습니다.' : f.lastSender === 'them' ? '상대방 메시지로 끝나 이어가기 좋은 상태예요.' : '내 메시지로 끝나 상대방의 답을 기다리는 중이에요.',
    },
    { key: 'questions', emoji: '❓', label: '질문 빈도', score: questionFreq, note: f.questionCount ? `상대방 메시지 ${f.themCount}개 중 ${f.questionCount}개가 질문이에요.` : '질문이 없어요. 내가 먼저 질문을 던져보는 것도 좋아요.' },
    { key: 'intimacy', emoji: '😊', label: '말투 친밀도', score: intimacy, note: `${SPEECH_LABEL[f.speech]} · ${toneOf(f).mood}` },
    { key: 'pattern', emoji: '⏱️', label: '답장 패턴', score: pattern.score, note: pattern.note },
    change,
  ]

  const summary = [
    affection >= 3 ? '호감 신호로 해석할 가능성이 있는 요소가 있습니다.' : '아직은 일상적인 대화 특징이 더 많이 보입니다.',
    f.questionCount > 0 ? '대화를 이어가려는 질문이 포함되어 있습니다.' : '질문보다는 리액션 위주의 대화예요.',
    '현재 메시지만으로 상대방의 실제 감정을 확정할 수는 없습니다.',
  ]

  return {
    metrics,
    summary,
    disclaimer: '이 점수는 실제 감정을 측정한 것이 아니라, 메시지에서 발견되는 대화 특징(질문·이모지·말투·길이 등)을 시각화한 참고 자료입니다.',
  }
}

export function ruleBasedAnalyze({ relation, messages, speechPref = 'auto' }: AnalysisInput): AnalysisResult {
  const f = extractFeatures(messages)
  const stats = buildStats(f)
  const { title, clues } = buildClues(relation.id, f)
  const romance = relation.id === 'romance' ? buildRomance(f) : undefined
  const pick = (key: string) => stats.find((s) => s.key === key)?.value ?? ''
  const tone: Tone = {
    speech: f.speech,
    emotion: f.emotion,
    laugh: f.laughCount > 0,
    emoji: f.emojis.length > 0,
    tilde: f.tildeCount > 0,
    short: f.avgLen > 0 && f.avgLen <= 6,
    mySpeech: f.myLastSpeech,
    pref: speechPref,
  }

  const highlights = [
    { label: '말투', value: pick('tone') },
    { label: '질문', value: pick('question') },
    { label: '대화 지속성', value: pick('continuity') },
  ]
  if (romance) {
    const a = romance.metrics[0].score ?? 0
    highlights.push({ label: '호감 신호 요소', value: `${'★'.repeat(a)}${'☆'.repeat(5 - a)}` })
  } else {
    highlights.push({ label: '요청/질문/정보', value: pick('intent') })
  }

  return {
    caseNumber: String(Math.floor(1000 + Math.random() * 9000)),
    createdAt: new Date().toISOString(),
    relation,
    messageCount: f.total,
    focusMessage: f.focus,
    onlyMine: f.onlyMine,
    core: buildCore(f, relation.id),
    messageType: f.messageType,
    typeReason: f.typeEvidence.length
      ? `${f.typeEvidence.map((w) => `'${w}'`).join(', ')} 단서가 발견됐어요.`
      : '뚜렷한 요청·질문·일정 단서가 없어 정보 전달로 분류했어요.',
    stats,
    cluesTitle: title,
    clues,
    report: buildReport(relation.id, f),
    replyStyles: f.unclear ? [] : buildReplyStyles(relation.id, f.messageType, f.entities, tone, f.intent),
    replyNote: f.unclear ? '' : describeTone(relation.id, tone),
    replySpeech: f.unclear ? undefined : replySpeechOf(relation.id, tone),
    replyVersions: f.unclear ? undefined : replyVersionsOf(relation.id, f, tone),
    romance,
    verdict: buildVerdict(relation.id, f),
    highlights,
  }
}

/** 같은 답장의 반말·존댓말 버전. 직장 상사·교수님은 존댓말만 추천하므로 만들지 않는다. */
function replyVersionsOf(relation: RelationId, f: Features, tone: Tone) {
  if (replySpeechOf(relation, tone).politeOnly) return undefined
  return {
    casual: buildReplyStyles(relation, f.messageType, f.entities, { ...tone, pref: 'casual' }, f.intent),
    polite: buildReplyStyles(relation, f.messageType, f.entities, { ...tone, pref: 'polite' }, f.intent),
  }
}
