import { analyzeConversation } from './analyzer'
import type { ChatMessage, PersonAnalysis, SelectedRelation } from './types'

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
 * '나'와 한 사람(name)이 주고받은 메시지만 남긴다.
 * 분석기는 나 ↔ 상대 두 사람 기준이라, 이렇게 걸러서 넘기면 사람별로 분석된다.
 */
export function messagesWith(messages: ChatMessage[], name: string): ChatMessage[] {
  return messages.filter((m) => m.sender === 'me' || !m.name || m.name === name)
}

/**
 * 단톡방이면 상대마다 따로 분석한다. 단톡방이 아니면 undefined.
 * (추천 답장은 모두와 나눈 전체 대화를 분석한 결과를 쓰고, 여기서는 사람별 보고서만 쓴다.)
 */
export async function analyzeGroupPeople(relation: SelectedRelation, messages: ChatMessage[]): Promise<PersonAnalysis[] | undefined> {
  const names = otherNames(messages)
  if (names.length < 2) return undefined
  return Promise.all(
    names.map(async (name) => ({
      name,
      messageCount: messages.filter((m) => m.sender === 'them' && m.name === name).length,
      result: await analyzeConversation({ relation, messages: messagesWith(messages, name) }),
    })),
  )
}

/** 마지막으로 말한 상대 (답장할 사람 기본값) */
export function lastOtherName(messages: ChatMessage[]): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]
    if (m.sender === 'them' && m.name) return m.name
  }
  return null
}
