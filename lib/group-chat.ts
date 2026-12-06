import type { ChatMessage } from './types'

/** 상대 메시지에 붙은 보낸 사람 이름들 (처음 등장한 순서) */
export function otherNames(messages: ChatMessage[]): string[] {
  const names: string[] = []
  for (const m of messages) {
    if (m.sender === 'them' && m.name && !names.includes(m.name)) names.push(m.name)
  }
  return names
}

/** 상대가 두 명 이상이면 단톡방으로 본다 */
export function isGroupChat(messages: ChatMessage[]): boolean {
  return otherNames(messages).length >= 2
}

/**
 * 단톡방이면 '나'와 답장할 사람(target)이 주고받은 메시지만 남긴다.
 * 분석기는 나 ↔ 상대 두 사람 기준이라, 이렇게 걸러서 넘기면 사람별로 분석된다.
 */
export function messagesForAnalysis(messages: ChatMessage[], target: string | null): ChatMessage[] {
  if (!target || !isGroupChat(messages)) return messages
  return messages.filter((m) => m.sender === 'me' || !m.name || m.name === target)
}

/** 마지막으로 말한 상대 (답장할 사람 기본값) */
export function lastOtherName(messages: ChatMessage[]): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]
    if (m.sender === 'them' && m.name) return m.name
  }
  return null
}
