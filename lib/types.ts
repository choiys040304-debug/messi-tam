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

export interface AnalysisInput {
  relation: SelectedRelation
  messages: ChatMessage[]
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
  romance?: RomanceAnalysis
  verdict: string
  highlights: { label: string; value: string }[]
}
