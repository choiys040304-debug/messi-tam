export type Sender = 'them' | 'me'

export interface ChatMessage {
  id: string
  sender: Sender
  text: string
  /** 단톡방에서 불러온 상대 메시지의 보낸 사람 이름 (1:1 대화나 직접 입력이면 없음) */
  name?: string
}

export type RelationId =
  | 'romance'
  | 'friend'
  | 'boss'
  | 'coworker'
  | 'professor'
  | 'family'
  | 'trade'
  | 'stranger'
  | 'custom'

export interface RelationOption {
  id: RelationId
  emoji: string
  label: string
  description: string
}

export interface SelectedRelation {
  id: RelationId
  emoji: string
  label: string
}

export type MessageType =
  | '정보 전달'
  | '질문'
  | '요청'
  | '일정 조율'
  | '대화 이어가기'
  | '확인·동의'

export interface StatItem {
  key: string
  emoji: string
  label: string
  value: string
  detail: string
}

export interface Clue {
  emoji: string
  label: string
  found: boolean
  detail: string
}

export interface ReplyStyle {
  id: string
  emoji: string
  label: string
  replies: string[]
}

export interface ReportItem {
  key: string
  emoji: string
  label: string
  value: string
  detail: string
  /** clue: 메시지에 실제로 있는 근거 · guess: 근거로 짐작한 해석 · meta: 분석 자체에 대한 정보 */
  kind: 'clue' | 'guess' | 'meta'
}

export interface RomanceMetric {
  key: string
  emoji: string
  label: string
  score: number | null
  note: string
}

export interface RomanceAnalysis {
  metrics: RomanceMetric[]
  summary: string[]
  disclaimer: string
}

/** 답장 말투 선택. auto면 내가 최근에 쓴 말투를 따라가고, 모르면 관계·상대 말투로 정한다. */
export type SpeechPref = 'auto' | 'polite' | 'casual'

export interface AnalysisInput {
  relation: SelectedRelation
  messages: ChatMessage[]
  speechPref?: SpeechPref
}

export interface ReplySpeech {
  pref: SpeechPref
  /** 내가 최근에 쓴 말투 */
  mine: 'formal' | 'casual' | 'none'
  /** 실제로 추천한 답장의 말투 */
  used: 'polite' | 'casual'
  /** 직장 상사·교수님처럼 반말을 고를 수 없는 관계 */
  politeOnly: boolean
}

export interface AnalysisResult {
  caseNumber: string
  createdAt: string
  relation: SelectedRelation
  messageCount: number
  focusMessage: string
  onlyMine: boolean
  core: string
  messageType: MessageType
  typeReason: string
  stats: StatItem[]
  cluesTitle: string
  clues: Clue[]
  /** 탐정 수사 보고서. 메시지에서 확인한 단서(clue)와 단서로 짐작한 추측(guess)을 구분한다. */
  report: ReportItem[]
  replyStyles: ReplyStyle[]
  /** 상대 말투에 맞춰 답장을 어떻게 다듬었는지. 비어 있으면 기본 안내를 보여준다. */
  replyNote?: string
  /** 답장 말투(존댓말/반말)를 어떻게 정했는지 */
  replySpeech?: ReplySpeech
  /** 같은 답장의 반말·존댓말 버전 (직장 상사·교수님은 없음) */
  replyVersions?: { casual: ReplyStyle[]; polite: ReplyStyle[] }
  romance?: RomanceAnalysis
  verdict: string
  highlights: { label: string; value: string }[]
  /** 단톡방이면 상대마다 나와 주고받은 대화만으로 따로 분석한 결과. 추천 답장은 위의 전체 대화 결과를 쓴다. */
  people?: PersonAnalysis[]
}

export interface PersonAnalysis {
  name: string
  /** 이 사람이 보낸 메시지 수 */
  messageCount: number
  result: AnalysisResult
}
