import type { ChatMessage, MessageType } from '../types'

export const PATTERNS = {
  emoji: /\p{Extended_Pictographic}/gu,
  emoticon: /(\^\^|\^_\^|:\)|:D|;\)|ㅠㅠ|ㅜㅜ|♥|♡)/g,
  laugh: /(ㅋ{2,}|ㅎ{2,}|하하+|크크+|lol|😂|🤣)/gi,
  questionWord: /(뭐|뭘|언제|어디|왜|누구|어떻게|몇|어때|어떤|혹시)/,
  questionEnding: /(니|냐|나요|까|까요|가요|래|래요|을까|할까|건가|는지|죠|지|어|아|됨|임|요)$/,
  request:
    /(해\s?줘|해\s?줄래|해\s?주세요|해\s?주시|해\s?줄\s?수|해\s?주면|부탁|주세요|주실|보내\s?(줘|주)|(빌려|도와|알려|가르쳐|사다|가져다)\s?(줘|줄래|줄\s?수|주면|주라)|제출|바랍니다|(?<!안녕)하세요|챙겨|사\s?와|가져와|확인\s?(해|부탁|바랍)|검토|처리|요청|주라|공유\s?(해|부탁))/g,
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

export function speechLevel(texts: string[]): 'formal' | 'casual' | 'mixed' | 'none' {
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
  /** 요청이 무엇을 해달라는 건지: 다시 보내기 / 제출 / 알려주기 / 그 밖 */
  action: 'resend' | 'submit' | 'tell' | ''
}

function detectAction(text: string): Entities['action'] {
  if (/(다시\s?(보내|제출|올려)|재전송|재제출|열리지\s?않|안\s?열려|파일이\s?(깨|안\s?열))/.test(text)) return 'resend'
  if (/(제출|업로드|레포트|리포트|과제)/.test(text)) return 'submit'
  if (/(알려\s?(주|줘)|말해\s?(주|줘)|회신|답변\s?(주|부탁))/.test(text)) return 'tell'
  return ''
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

function extractEntities(texts: string[]): Omit<Entities, 'action'> {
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
  ['sad', /(ㅠ|ㅜ|힘들|피곤|우울|속상|슬퍼|슬프|아파|아프|지쳐|지친|짜증|망했|망함|망쳤|떨어졌|최악|스트레스)/],
  ['excited', /(대박|최고|신나|짱|미쳤|합격|성공|드디어|!{2,})/],
]

/**
 * 자주 오는 일상 메시지. 유형(질문/일정 등)만으로는 어색한 답장이 나와서
 * 이런 메시지는 상황에 딱 맞는 답장을 따로 쓴다.
 */
export type Intent =
  | 'decline' // 상대가 거절·불가를 알림 ("미안 그날 안 될 것 같아")
  | 'goodnight' // "잘 자"
  | 'awake' // "자?"
  | 'arrive' // "거의 다 왔어", "출발했어"
  | 'meal' // "밥 먹었어?"
  | 'whatDoing' // "뭐 해?"
  | 'howDay' // "오늘 어땠어?"
  | 'whatEat' // "뭐 먹을래?"
  | 'greeting' // "안녕"
  | 'nervous' // "내일 면접이라 떨려" — 응원이 필요함
  | 'praise' // "오늘 수고 많았어요", "고생했어"
  | 'nego' // 중고거래 "네고 가능할까요?"
  | 'invite' // "점심 같이 드실래요?" (날짜·시간 없는 제안)
  | 'doing' // "집에서 넷플 보는 중" — 지금 하는 일을 알려줌
  | 'attend' // "오늘 회식 참석 가능해요?", "모임 올 수 있어?"
  | 'askWhen' // "언제 시간 돼?", "면담 가능한 시간 알려주세요" — 내 시간을 물어봄
  | 'wellbeing' // "감기 걸렸다며 괜찮아?" — 내 몸 상태를 걱정함
  | 'offer' // "그거 제가 마무리할게요" — 상대가 대신 해주겠다고 함
  | 'contact' // "공고 보고 연락드렸어요" — 처음 연락하며 용건을 꺼냄
  | 'recommend' // "이 노래 들어봤어?" — 무언가를 아는지 물어보며 추천함
  | 'share' // "ㅋㅋㅋ 이거 봐 완전 웃김" — 웃긴 걸 보내줌
  | 'news' // "나 오늘 머리 잘랐다" — 자기 소식을 알려줌
  | 'borrow' // "돈 좀 빌려줄 수 있어? 3만원만"
  | 'condition' // 중고거래 "상태는 어떤가요?"
  | 'delivery' // 중고거래 "택배 거래도 되나요?"
  | 'yesno' // 그 밖의 예/아니오 질문
  | 'followup' // 내가 마지막으로 보냈고 상대 답이 없음

const NEGATIVE =
  /(안\s?될\s?(것|거)\s?같|안\s?돼|안\s?되겠|못\s?(가|갈|할|하겠|만나|볼|뵐)|어려울\s?(것|거)\s?같|어렵겠|힘들\s?(것|거)\s?같|선약|일이\s?생겨|다음에\s?(보자|하자|봐|해|만나)|취소해야|패스)/

const INTENT_PATTERNS: [Exclude<Intent, 'decline' | 'yesno' | 'followup' | 'news'>, RegExp][] = [
  [
    'nervous',
    // "내일 발표 자료 제가 마무리할게요"처럼 일정만 말한 건 긴장이 아니다. "내일 시험이라", "내일 면접 봐"처럼 본인이 치르는 일일 때만 본다.
    /(떨려|떨린|떨리|긴장\s?(돼|된|되|이|해)|걱정\s?(돼|된|되|이야|임|이에요)|자신\s?(이\s?)?없|무서워|(내일|모레|곧|이따|오늘)\s?.{0,6}(면접|시험|발표|시합|대회|오디션|수술)\s?(이라|이야|이에요|이거든|있어|있어요|있거든|봐|봐요|본다|보러|날))/,
  ],
  ['praise', /(수고\s?(했|하셨|많았|많으셨|많아)|고생\s?(했|하셨|많았|많으셨|많아)|애썼|잘\s?했(어|다|네|어요|습니다))/],
  ['nego', /(네고|에누리|에눌|깎아\s?(주|줄|드)|할인\s?(가능|되|돼))/],
  ['condition', /(상태\s?(는|가|어떤|어때|괜찮|좋)|사용감|하자\s?(있|없|는)|기스|흠집|스크래치|찍힘|정품\s?(인가|맞|이에)|구성품|배터리\s?(효율|성능))/],
  ['delivery', /(택배|배송|반값\s?택배|편의점\s?택배)\s?.{0,6}(거래|가능|되나|돼요|되요|되죠|될까|해\s?주|보내)/],
  ['borrow', /(돈|\d+\s?만?\s?원|만원).{0,10}(빌려|꿔)|(빌려|꿔)\s?.{0,10}(돈|\d+\s?만?\s?원|만원)/],
  ['attend', /((참석|참여)\s?(가능|하실|할\s?수|해\s?주|하나|할래|해\s?[?？]|하시|하세요|할\s?거)|올\s?수\s?있|오실\s?수\s?있|올\s?거야|오실\s?건가|와\s?줄\s?수)/],
  [
    'askWhen',
    /(언제\s?(시간|돼|되|괜찮|가능|볼|만날|봐|편해|좋아)|몇\s?시(가|에|쯤)?\s?(괜찮|편해|편하|좋아|좋으|돼|되|가능)|(가능한|편한|되는|괜찮은|비는)\s?(시간|날|요일|날짜)|시간\s?(언제|되실\s?때))/,
  ],
  ['wellbeing', /(몸은?\s?(좀\s?)?(괜찮|어때|어떠)|아프다(며|면서|더니)|아팠다(며|면서)|감기.{0,6}(괜찮|어때|걸렸|는\s?좀)|다쳤다(며|면서)|좀\s?나았|나아졌|컨디션\s?(은|좀|어때|괜찮))/],
  [
    'invite',
    /(같이|한잔|한\s?잔).{0,12}(할래|갈래|먹을래|볼래|하실래|가실래|드실래|보실래|하실|가실|드실|어때|어떠세요|어떠신가요|할까|갈까|먹을까)/,
  ],
  ['goodnight', /(잘\s?자|굿\s?나잇|굿\s?밤|좋은\s?꿈|잘\s?주무|안녕히\s?주무|편히\s?쉬세요)/],
  ['awake', /^(혹시\s?)?(자|자니|자나|안\s?자|자고\s?있어|주무세요|주무시나요)\s*[?？]*$/],
  ['arrive', /(거의\s?다\s?(왔|와)|도착(했|함|해)|출발(했|함)|가는\s?중|가고\s?있어|곧\s?도착|조금\s?늦을)/],
  ['meal', /(밥\s?(은|먹었|먹음|먹었어|드셨)|식사\s?(는|하셨|했)|(점심|저녁|아침)\s?(은|먹었|드셨))/],
  ['whatDoing', /((뭐|머|모)\s?해\s*[?？~!.ㅎㅋ]*$|뭐\s?하고\s?있|뭐\s?하는\s?중|뭐\s?하세요|뭐\s?하고\s?계)/],
  ['howDay', /((오늘|하루)\s?(하루\s?)?(어땠|어때|어떠셨|잘\s?보냈)|(오늘|주말에?|어제)\s?뭐\s?했)/],
  ['whatEat', /(뭐\s?(먹을래|먹고\s?싶|먹지|먹을까|드실래|드시고\s?싶))/],
  ['contact', /(보고\s?연락|연락\s?(드렸|드려요|드립니다|했어요|했습니다)|문의\s?(드려|드립|드렸|하려고)|여쭤\s?보려고|여쭤\s?볼\s?게|궁금한\s?(게|점이)\s?있어)/],
  ['greeting', /^(안녕|안뇽|하이|ㅎㅇ|hi|hello|안녕하세요|좋은\s?아침)[\s!~.ㅎㅋ^]*$/i],
  [
    'recommend',
    /((노래|곡|앨범|영화|드라마|예능|유튜브|영상|웹툰|책|게임|넷플).{0,12}(들어\s?봤|봤어|봤니|본\s?적|알아|아니|해\s?봤)|들어\s?봤어|본\s?적\s?있어)/,
  ],
  ['share', /((이거|이것|요거|얘|이\s?영상|이\s?짤)\s?(봐|봐봐|보셈|좀\s?봐).*|(웃기|웃김|웃겨|개웃|ㅋㅋㅋ).*(이거|영상|짤|봐)|(이거|영상|짤|봐).*(웃기|웃김|웃겨|개웃|ㅋㅋㅋ))/],
  ['offer', /(제가|내가)\s?.{0,15}(할게|할께|해둘게|해\s?놓을게|맡을게|처리할게|마무리할게|보낼게|정리할게|챙길게|살게|쏠게|낼게|갈게요|해\s?드릴게)/],
  [
    'doing',
    /^(?!.*[?？]).*((하|보|먹|자|쉬|놀|씻|듣|읽|걷)는\s?중|중이야|중이에요|중임|중\s*[ㅋㅎ~!.]*$|(하|보|쉬|놀|듣|읽)고\s?있(어|음|어요|었어)\s*[ㅋㅎ~!.]*$)/,
  ],
]

/** 자기 소식: 과거형으로 끝나는 말 ("머리 잘랐다", "제주도 다녀왔어", "새 폰 샀음") */
const NEWS = /(었|았|였|했|됐|왔|갔|샀|봤|줬|랐|렸|났|겼|꿨)(어|다|음|지|네|어요|습니다)?[\s!~.ㅋㅎ^]*$|(했|샀|왔|갔|봤)\s?ㅋ+$/
/** 공지·변경 안내는 소식이 아니다 ("모임 7시로 바뀌었어") */
const NOTICE = /(바뀌|바꼈|변경|취소|연기|공지|안내|올렸|보냈|확인해|으로\s?(정해|됐|바))/
const WH_WORD = /(뭐|뭘|언제|어디|왜|누구|어떻게|몇|어때|어떤)/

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

// 일정 조율 판단: 약속을 잡는 말(볼래, 시간 돼?, 3시 등)은 강하게, 날짜만 나온 경우(오늘, 내일, 회의)는 약하게 본다.
const SCHEDULE_STRONG =
  /(만나|보자|볼래|볼까|봐요|뵙|뵐|약속|몇\s?시|언제\s?(시간|돼|되|괜찮|가능|볼|만날)|시간\s?(괜찮|돼|되|있|나|가능)|(가능한|편한|되는|비는)\s?(시간|날|요일)|면담|한\s?잔|갈래|먹을래|ㄱ\s*[?？]|\d{1,2}\s?시|\d{1,2}:\d{2}|스케줄)/g
const SCHEDULE_WEAK =
  /(오늘|내일|모레|이번\s?주|다음\s?주|주말|평일|[월화수목금토일]요일|오전|오후|저녁|점심|아침|일정|미팅|회의)/g

const TYPE_PRIORITY: MessageType[] = ['일정 조율', '요청', '질문', '대화 이어가기', '확인·동의', '정보 전달']

function scoreTypes(turn: string[], earlier: string[]) {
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
    const strong = matches(text, SCHEDULE_STRONG)
    const weak = matches(text, SCHEDULE_WEAK)
    scores['일정 조율'] += (strong.length * 2 + (strong.length ? weak.length * 0.75 : weak.length * 0.5)) * weight
    // "내일 오전에 미팅 가능할까요?"처럼 날짜와 함께 되는지 묻는 말은 예/아니오 질문이 아니라 일정 조율이다.
    if (!strong.length && weak.length && isQuestion(text) && /(가능|괜찮|되세요|되시나|될까|되나|돼\?|어때|어떠)/.test(text)) {
      scores['일정 조율'] += 2.5 * weight
    }
    evidence['일정 조율'].push(...strong, ...weak)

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

  // 상대가 연달아 보낸 메시지(마지막 턴)를 모두 보고, 그 전 대화는 약하게 반영한다.
  turn.forEach((t, i) => apply(t, i === turn.length - 1 ? 1 : 0.75))
  earlier.slice(-3).forEach((t) => apply(t, 0.3))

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

  // 마지막 턴: 내가 마지막으로 보낸 메시지 이후 상대가 연달아 보낸 메시지들
  const lastMeIndex = cleaned.map((m) => m.sender).lastIndexOf('me')
  const lastThemIndex = cleaned.map((m) => m.sender).lastIndexOf('them')
  let turnStart = lastThemIndex
  while (turnStart > 0 && cleaned[turnStart - 1].sender === 'them') turnStart--
  const turn = onlyMine
    ? baseTexts.slice(-1)
    : lastThemIndex >= 0
      ? cleaned.slice(turnStart, lastThemIndex + 1).map((m) => m.text)
      : []
  const earlierTexts = onlyMine
    ? baseTexts.slice(0, -1)
    : cleaned
        .slice(0, Math.max(0, turnStart))
        .filter((m) => m.sender === 'them')
        .map((m) => m.text)
  // 상대 턴 바로 앞에 내가 보낸 메시지 (상대 메시지가 이것에 대한 대답일 수 있다)
  const myPrev = !onlyMine && turnStart > 0 && cleaned[turnStart - 1].sender === 'me' ? cleaned[turnStart - 1].text : ''
  const waiting = !onlyMine && lastSender === 'me' && lastMeIndex > lastThemIndex

  const typeInfo = scoreTypes(turn.length ? turn : [focus], earlierTexts)
  const turnRecent = [...turn].reverse()
  // 감정은 지금 답해야 하는 마지막 턴에서만 본다 (예전 메시지의 '고마워'에 다시 반응하지 않도록)
  const emotion: Emotion = waiting ? 'none' : detectEmotion(turn.length ? turn : baseTexts)

  let intent: Intent | null = null
  if (waiting) intent = 'followup'
  else {
    const declined = turnRecent.slice(0, 2).some((t) => NEGATIVE.test(t) && !isQuestion(t))
    if (declined && (myPrev ? isQuestion(myPrev) || matches(myPrev, PATTERNS.schedule).length > 0 || matches(myPrev, PATTERNS.request).length > 0 : true)) {
      intent = 'decline'
    } else {
      for (const t of turnRecent) {
        // 날짜·시간이 들어간 제안("토요일에 같이 볼래?")은 날짜를 살려 답하는 일정 조율 답장이 더 자연스럽다.
        const hasWhen = matches(t, DAY).length > 0 || matches(t, TIME).length > 0
        // "시험 망함"처럼 이미 끝난 일은 응원(nervous)이 아니라 위로가 필요하다.
        const alreadyOver = /(망했|망함|망쳤|끝났|끝남|떨어졌|붙었|합격|봤어|봤다|봤음)/.test(t)
        // 시각까지 정해서 물은 거면("7시 괜찮아?") 내 시간을 묻는 게 아니라 그 시간이 되는지 묻는 것이다.
        const hasClockTime = matches(t, TIME).length > 0
        const hit = INTENT_PATTERNS.find(
          ([name, re]) =>
            re.test(t.trim()) &&
            !(name === 'invite' && hasWhen) &&
            !(name === 'askWhen' && hasClockTime) &&
            !(name === 'nervous' && alreadyOver),
        )
        if (hit) {
          intent = hit[0]
          break
        }
      }
    }
    // "나 오늘 머리 잘랐다"처럼 감정 없이 자기 소식을 알려주면 공지("알려줘서 고마워")가 아니라 리액션이 필요하다.
    if (!intent && emotion === 'none' && (typeInfo.type === '정보 전달' || typeInfo.type === '대화 이어가기')) {
      const news = turnRecent.find((t) => !isQuestion(t) && NEWS.test(t.trim()) && !NOTICE.test(t))
      if (news) intent = 'news'
    }
    // '혹시'는 예/아니오 질문에도 붙으므로("혹시 ○○님 맞으신가요?") 의문사로 보지 않는다.
    if (!intent && typeInfo.type === '질문' && !WH_WORD.test(focus)) intent = 'yesno'
  }
  // 내가 물어본 것에 상대가 "응/좋아"로 답했다면 확인·동의 흐름
  const answeredMyQuestion = !!myPrev && isQuestion(myPrev) && turn.every((t) => !isQuestion(t))
  const messageType: MessageType =
    answeredMyQuestion && turn.some((t) => PATTERNS.confirm.test(t.trim())) ? '확인·동의' : typeInfo.type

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
    emotion,
    unclear: isUnclear(focus),
    mySpeech: speechLevel(meTexts),
    /** 내가 가장 최근에 보낸, 말투를 알 수 있는 메시지의 말투 */
    myLastSpeech: lastSpeech(meTexts),
    lastSender,
    endsWithQuestion: lastSender === 'them' && isQuestion(focus),
    maxConsecutive,
    hasRequest: matches(joined, PATTERNS.request).length > 0,
    hasQuestion: questionCount > 0,
    hasInfo: matches(joined, PATTERNS.info).length > 0 || baseTexts.some((t) => t.length > 25 && !isQuestion(t)),
    entities: { ...extractEntities(cleaned.map((m) => m.text)), action: detectAction(turn.join(' ')) } as Entities,
    messageType,
    turn,
    myPrev,
    waiting,
    intent,
    typeEvidence: typeInfo.evidence,
  }
}

export type Features = ReturnType<typeof extractFeatures>

/** 가장 최근 메시지부터 거슬러 올라가며 말투(존댓말/반말)를 알 수 있는 첫 메시지의 말투 */
export function lastSpeech(texts: string[]): 'formal' | 'casual' | 'none' {
  for (let i = texts.length - 1; i >= 0; i--) {
    const level = speechLevel([texts[i]])
    if (level === 'formal' || level === 'casual') return level
  }
  return 'none'
}
