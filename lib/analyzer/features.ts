import type { ChatMessage, MessageType } from '../types'

export const PATTERNS = {
  emoji: /\p{Extended_Pictographic}/gu,
  emoticon: /(\^\^|\^_\^|:\)|:D|;\)|ㅠㅠ|ㅜㅜ|♥|♡)/g,
  laugh: /(ㅋ{2,}|ㅎ{2,}|하하+|크크+|lol|😂|🤣)/gi,
  questionWord: /(뭐|뭘|언제|어디|왜|누구|어떻게|몇|어때|어떤|혹시)/,
  questionEnding: /(니|냐|나요|까|까요|가요|래|래요|을까|할까|건가|는지|죠|지|어|아|됨|임|요)$/,
  request:
    /(해\s?줘|해\s?줄래|해\s?주세요|해\s?주시|해\s?줄\s?수|해\s?주면|부탁|주세요|주실|보내\s?(줘|주)|제출|바랍니다|하세요|챙겨|사\s?와|가져와|확인\s?(해|부탁|바랍)|검토|처리|요청|주라|공유\s?(해|부탁))/g,
  schedule:
    /(오늘|내일|모레|이번\s?주|다음\s?주|주말|평일|[월화수목금토일]요일|\d{1,2}\s?시|\d{1,2}:\d{2}|오전|오후|저녁|점심|아침|언제|시간\s?(괜찮|돼|되|있)|약속|만나|보자|볼까|뵙|일정|미팅|회의|스케줄|몇\s?시)/g,
  confirm:
    /^(응+|웅+|ㅇㅇ+|ㅇㅋ|오키|오케이|ok|okay|네+|넵+|넹|예|알겠|알았|좋아|좋습니다|그래|그럼요|당연|확인했|콜|굿|인정|맞아|ㄱㄱ|고고)/i,
  info: /(공지|안내|알림|참고|공유|전달|변경|입니다|예정|됐어|됐습니다|올렸|업로드|첨부|있어요|있습니다)/g,
  continue:
    /(너는|넌|너도|당신은|그쪽은|님은|그래서|근데|아\s?맞다|있잖아|대박|헐|진짜\?|그치|뭐해|뭐\s해|어땠어|어땠|요즘)/g,
  formal: /(요|니다|니까|세요|시죠|십시오|죠|습니다|합니다|드립니다|입니다)[\s.!?~^]*$/,
  formalAnywhere: /(습니다|합니다|드립니다|입니다|세요|해요|이에요|예요|나요|까요)/,
  casual: /(야|해|어|아|지|냐|니|래|자|게|음|임|함|ㅇㅇ|ㅋ+|ㅎ+|ㄱㄱ|ㅇㅋ)[\s.!?~^]*$/,
  warm: /(보고\s?싶|같이|우리|잘\s?자|좋아|귀여|예쁘|♥|❤|💕|😊|🥰|☺️|챙겨|조심|뭐해|궁금|생각나|기다려)/g,
  aboutMe: /(너는|넌|너도|뭐해|어땠|어때|괜찮아|좋아해|궁금)/,
}

const DAY =
  /(오늘|내일|모레|글피|이번\s?주(\s?[월화수목금토일]요일)?|다음\s?주(\s?[월화수목금토일]요일)?|주말|[월화수목금토일]요일)/g
const TIME = /((오전|오후|아침|점심|저녁|밤)\s?)?\d{1,2}\s?시(\s?\d{1,2}\s?분|\s?반)?|\d{1,2}:\d{2}/g
const PLACE =
  /[가-힣A-Za-z0-9]{1,10}(역(\s?\d{1,2}번\s?출구)?|정문|후문|도서관|강의실|연구실|사무실|회의실|편의점|카페|스타벅스)/g
const PRICE = /\d[\d,]*\s?(만\s?원|천\s?원|원)|\d+(\.\d)?\s?만(?!나)/g
const DEADLINE =
  /((오늘|내일|모레|이번\s?주|다음\s?주|[월화수목금토일]요일|\d{1,2}\s?일|자정|정오)(\s?(오전|오후)?\s?\d{1,2}\s?시|\s?자정)?)\s?까지/

export function matches(text: string, pattern: RegExp): string[] {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  const found = text.match(new RegExp(pattern.source, flags)) ?? []
  return [...new Set(found.map((f) => f.trim()).filter(Boolean))]
}

export function countMatches(text: string, pattern: RegExp): number {
  const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`
  return (text.match(new RegExp(pattern.source, flags)) ?? []).length
}

function stripTrailing(text: string) {
  return text
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/[\s.!~^ㅋㅎㅠㅜ]+$/u, '')
    .trim()
}

export function isQuestion(text: string): boolean {
  if (/[?？]/.test(text)) return true
  const core = stripTrailing(text)
  if (!core) return false
  const hasWord = PATTERNS.questionWord.test(core)
  const ending = /(니|냐|나요|까|까요|가요|을래|할래|래요|는지|건가)$/.test(core)
  return ending || (hasWord && /(야|어|아|지|요|임|음)$/.test(core))
}

function speechLevel(texts: string[]): 'formal' | 'casual' | 'mixed' | 'none' {
  let formal = 0
  let casual = 0
  for (const t of texts) {
    const core = t.replace(/\p{Extended_Pictographic}/gu, '').trim()
    if (PATTERNS.formal.test(core) || PATTERNS.formalAnywhere.test(core)) formal++
    else if (PATTERNS.casual.test(core) || /^(응|ㅇㅇ|웅|그래|야)/.test(core)) casual++
  }
  if (formal === 0 && casual === 0) return 'none'
  if (formal > 0 && casual > 0) return 'mixed'
  return formal > 0 ? 'formal' : 'casual'
}

export interface Entities {
  when: string
  place: string
  price: string
  deadline: string
}

function latest(texts: string[], pattern: RegExp): string {
  for (let i = texts.length - 1; i >= 0; i--) {
    const found = matches(texts[i], pattern)
    if (found.length) return found[found.length - 1]
  }
  return ''
}

function extractWhen(texts: string[]): string {
  for (let i = texts.length - 1; i >= 0; i--) {
    const day = matches(texts[i], DAY).at(-1) ?? ''
    const time = matches(texts[i], TIME).at(-1) ?? ''
    if (!day && !time) continue
    let backfilledDay = day
    for (let j = i - 1; j >= Math.max(0, i - 3) && !backfilledDay && time; j--) {
      backfilledDay = matches(texts[j], DAY).at(-1) ?? ''
    }
    return [backfilledDay, time].filter(Boolean).join(' ')
  }
  return ''
}

function extractEntities(texts: string[]): Entities {
  let deadline = ''
  for (let i = texts.length - 1; i >= 0 && !deadline; i--) {
    const m = texts[i].match(DEADLINE)
    if (m) deadline = m[1].replace(/\s+/g, ' ').trim()
  }
  return {
    when: extractWhen(texts),
    place: latest(texts, PLACE),
    price: latest(texts, PRICE).replace(/\s/g, ''),
    deadline,
  }
}

export type Emotion = 'sorry' | 'upset' | 'thanks' | 'sad' | 'excited' | 'none'

const EMOTIONS: [Exclude<Emotion, 'none'>, RegExp][] = [
  ['sorry', /(미안|죄송|ㅈㅅ|늦어서|깜빡했)/],
  ['upset', /(서운|섭섭|실망|읽씹|왜\s?(답|연락)\s?안|너무하)/],
  ['thanks', /(고마|감사|ㄱㅅ|땡큐|thx|thank)/i],
  ['sad', /(ㅠ|ㅜ|힘들|피곤|우울|속상|슬퍼|슬프|아파|아프|지쳐|지친|짜증|망했|스트레스)/],
  ['excited', /(대박|최고|신나|짱|미쳤|합격|성공|드디어|!{2,})/],
]

function detectEmotion(texts: string[]): Emotion {
  for (const text of texts.slice(-2).reverse()) {
    const hit = EMOTIONS.find(([, pattern]) => pattern.test(text))
    if (hit) return hit[0]
  }
  return 'none'
}

// 자음·모음만 마구 친 메시지(ㅁㄴㅇㄹ)나 한글 없는 알 수 없는 문자열이면 답장을 추천하지 않는다.
// ㅋㅋ·ㅠㅠ 같은 감정 표현과 ㅇㅇ·ㅇㅋ 같은 줄임말은 정상 메시지로 본다.
const OK_JAMO = /(ㅋ+|ㅎ+|ㅠ+|ㅜ+|ㅇㅇ|ㅇㅋ|ㄱㄱ|ㄴㄴ|ㅈㅅ|ㄱㅅ|ㅊㅋ|ㄷㄷ|ㅂㅂ|ㅃㅃ|ㅇㅈ|ㄹㅇ)/g
const OK_LATIN = /^(ok|okay|lol|thx|thanks|thank you|hi|hello|bye|yes|no|good|nice|sorry)$/i

export function isUnclear(text: string): boolean {
  const core = text
    .replace(PATTERNS.emoji, '')
    .replace(OK_JAMO, '')
    .replace(/[\s\d.,!?~^*:;()'"\-_/♥♡]/g, '')
  if (!core) return false
  const jamo = (core.match(/[ㄱ-ㅣ]/g) ?? []).length
  const hangul = (core.match(/[가-힣]/g) ?? []).length
  if (jamo >= 2 && jamo >= hangul) return true
  if (hangul === 0 && /[A-Za-z]/.test(core)) return !OK_LATIN.test(text.trim().replace(/[.!?~]+$/, ''))
  return hangul === 0
}

const TYPE_PRIORITY: MessageType[] = ['일정 조율', '요청', '질문', '대화 이어가기', '확인·동의', '정보 전달']

function scoreTypes(focus: string, earlier: string[]) {
  const scores: Record<MessageType, number> = {
    '정보 전달': 0.5,
    질문: 0,
    요청: 0,
    '일정 조율': 0,
    '대화 이어가기': 0,
    '확인·동의': 0,
  }
  const evidence: Record<MessageType, string[]> = {
    '정보 전달': [],
    질문: [],
    요청: [],
    '일정 조율': [],
    '대화 이어가기': [],
    '확인·동의': [],
  }

  const apply = (text: string, weight: number) => {
    const sched = matches(text, PATTERNS.schedule)
    scores['일정 조율'] += sched.length * 2 * weight
    evidence['일정 조율'].push(...sched)

    const req = matches(text, PATTERNS.request)
    scores['요청'] += req.length * 2.5 * weight
    evidence['요청'].push(...req)

    if (isQuestion(text)) {
      scores['질문'] += 2 * weight
      evidence['질문'].push('물음표/의문형 어미')
    }

    const confirm = text.trim().match(PATTERNS.confirm)
    if (confirm) {
      scores['확인·동의'] += (text.length <= 15 ? 3.5 : 2) * weight
      evidence['확인·동의'].push(confirm[0])
    }

    const cont = matches(text, PATTERNS.continue)
    const laughs = countMatches(text, PATTERNS.laugh)
    scores['대화 이어가기'] += (cont.length * 1.5 + Math.min(laughs, 2) * 0.5) * weight
    evidence['대화 이어가기'].push(...cont)
    if (isQuestion(text) && PATTERNS.aboutMe.test(text)) scores['대화 이어가기'] += 1 * weight

    const info = matches(text, PATTERNS.info)
    scores['정보 전달'] += info.length * 1.5 * weight
    evidence['정보 전달'].push(...info)
    if (text.length > 30 && !isQuestion(text)) scores['정보 전달'] += 1 * weight
  }

  apply(focus, 1)
  earlier.slice(-3).forEach((t) => apply(t, 0.35))

  let best: MessageType = '정보 전달'
  for (const type of TYPE_PRIORITY) {
    if (scores[type] > scores[best] + 0.01) best = type
  }
  return { type: best, evidence: [...new Set(evidence[best])].slice(0, 3) }
}

export function extractFeatures(messages: ChatMessage[]) {
  const cleaned = messages.map((m) => ({ ...m, text: m.text.trim() })).filter((m) => m.text)
  const themMsgs = cleaned.filter((m) => m.sender === 'them')
  const onlyMine = themMsgs.length === 0
  const base = onlyMine ? cleaned : themMsgs
  const baseTexts = base.map((m) => m.text)
  const meTexts = cleaned.filter((m) => m.sender === 'me').map((m) => m.text)
  const focus = baseTexts[baseTexts.length - 1] ?? ''
  const joined = baseTexts.join('\n')

  let maxConsecutive = 0
  let run = 0
  for (const m of cleaned) {
    run = m.sender === 'them' ? run + 1 : 0
    maxConsecutive = Math.max(maxConsecutive, run)
  }

  const questionCount = baseTexts.filter(isQuestion).length
  const lastSender = cleaned[cleaned.length - 1]?.sender ?? 'them'
  const typeInfo = scoreTypes(focus, baseTexts.slice(0, -1))

  return {
    messages: cleaned,
    baseTexts,
    meTexts,
    focus,
    onlyMine,
    total: cleaned.length,
    themCount: themMsgs.length,
    meCount: meTexts.length,
    avgLen: baseTexts.length
      ? Math.round(baseTexts.reduce((s, t) => s + t.length, 0) / baseTexts.length)
      : 0,
    questionCount,
    laughCount: countMatches(joined, PATTERNS.laugh),
    emojis: [...new Set(joined.match(PATTERNS.emoji) ?? [])],
    emojiCount: (joined.match(PATTERNS.emoji) ?? []).length + countMatches(joined, PATTERNS.emoticon),
    exclamCount: (joined.match(/[!！]/g) ?? []).length,
    questionMarkCount: (joined.match(/[?？]/g) ?? []).length,
    tildeCount: (joined.match(/~/g) ?? []).length,
    speech: speechLevel(baseTexts),
    emotion: detectEmotion(baseTexts),
    unclear: isUnclear(focus),
    mySpeech: speechLevel(meTexts),
    lastSender,
    endsWithQuestion: lastSender === 'them' && isQuestion(focus),
    maxConsecutive,
    hasRequest: matches(joined, PATTERNS.request).length > 0,
    hasQuestion: questionCount > 0,
    hasInfo: matches(joined, PATTERNS.info).length > 0 || baseTexts.some((t) => t.length > 25 && !isQuestion(t)),
    entities: extractEntities(cleaned.map((m) => m.text)),
    messageType: typeInfo.type,
    typeEvidence: typeInfo.evidence,
  }
}

export type Features = ReturnType<typeof extractFeatures>
