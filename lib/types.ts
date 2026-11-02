export type Sender = 'them' | 'me'

export interface ChatMessage {
  id: string
  sender: Sender
  text: string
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
  replyStyles: ReplyStyle[]
  /** 상대 말투에 맞춰 답장을 어떻게 다듬었는지. 비어 있으면 기본 안내를 보여준다. */
  replyNote?: string
  romance?: RomanceAnalysis
  verdict: string
  highlights: { label: string; value: string }[]
}
