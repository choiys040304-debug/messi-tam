export interface ParsedKakaoMessage {
  sender: string
  text: string
}

/**
 * 모바일(안드로이드·iOS) "대화 내보내기" 줄.
 * 예) 2024년 1월 1일 오후 3:15, 홍길동 : 안녕
 *     2024. 1. 1. 오후 3:15, 홍길동 : 안녕
 *     2024. 1. 1. 15:15, 홍길동 : 안녕   (24시간제)
 */
const MOBILE_LINE_RE =
  /^\d{4}\s*[.\-/년]\s*\d{1,2}\s*[.\-/월]\s*\d{1,2}\s*[.일]?\s*,?\s*(?:(?:오전|오후|AM|PM)\s*)?\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?\s*,\s*([\s\S]*)$/i

/**
 * PC(Windows·Mac) "대화 내보내기" 줄.
 * 예) [홍길동] [오후 3:15] 안녕
 */
const PC_LINE_RE = /^\[([^\]]+)\]\s*\[(?:(?:오전|오후|AM|PM)\s*)?\d{1,2}:\d{2}(?:\s*(?:AM|PM))?\]\s?([\s\S]*)$/i

/** 날짜만 있는 구분 줄. 예) 2024년 1월 1일 월요일 / 2024. 1. 1. 월요일 */
const DATE_ONLY_RE = /^\d{4}\s*[.\-/년]\s*\d{1,2}\s*[.\-/월]\s*\d{1,2}\s*[.일]?\s*(?:[월화수목금토일]요일)?$/

/** PC 내보내기에서 날짜·시간 없이 따로 찍히는 입장/퇴장 같은 시스템 메시지 */
const SYSTEM_RE = /님[이을]\s.*(들어왔습니다|나갔습니다|초대했습니다|내보냈습니다)\.?$/

/** 들어옴/나감/초대 같은 시스템 메시지와 구분자·헤더 줄을 걸러내고, 줄바꿈된 메시지는 이전 메시지에 이어붙인다. */
export function parseKakaoExport(raw: string): ParsedKakaoMessage[] {
  const lines = raw.replace(/^﻿/, '').split(/\r\n|\r|\n/)
  const result: ParsedKakaoMessage[] = []
  // 시스템 메시지 뒤에 오는 줄이 앞 메시지에 잘못 붙지 않도록, 이어붙여도 되는 상태인지 기억한다.
  let canAppend = false

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()
    if (!line.trim()) continue
    if (/^-{3,}/.test(line)) {
      canAppend = false
      continue
    }
    if (/^(저장한 날짜|카카오톡 대화|.+ 님과 카카오톡 대화$)/.test(line)) continue
    if (DATE_ONLY_RE.test(line.trim())) {
      canAppend = false
      continue
    }

    const pc = PC_LINE_RE.exec(line)
    if (pc) {
      const sender = pc[1].trim()
      const text = pc[2].trim()
      if (sender && text) {
        result.push({ sender, text })
        canAppend = true
      } else {
        canAppend = false
      }
      continue
    }

    const mobile = MOBILE_LINE_RE.exec(line)
    if (mobile) {
      const rest = mobile[1]
      const sepIndex = rest.indexOf(' : ')
      if (sepIndex === -1) {
        // "홍길동님이 들어왔습니다." 같은 시스템 메시지
        canAppend = false
        continue
      }
      const sender = rest.slice(0, sepIndex).trim()
      const text = rest.slice(sepIndex + 3).trim()
      if (sender && text) {
        result.push({ sender, text })
        canAppend = true
      } else {
        canAppend = false
      }
      continue
    }

    if (SYSTEM_RE.test(line)) {
      canAppend = false
      continue
    }

    if (canAppend && result.length) {
      result[result.length - 1].text += `\n${line}`
    }
  }

  return result
}

/** 직접 적거나 복사한 "이름 : 내용" / "이름: 내용" 줄 */
const NAME_LINE_RE = /^([^:\[\]\n]{1,20}?)\s*:\s+(.+)$/

/**
 * 붙여넣은 대화를 메시지로 나눈다.
 * 1) 카톡에서 복사한 형식([이름] [오후 3:15] 내용)이나 내보내기 형식이면 그대로 읽고,
 * 2) 아니면 "이름 : 내용" 줄을 읽는다. 이름 없는 줄은 앞 메시지에 이어붙인다.
 * 두 명 이상이 나눈 대화로 보이지 않으면 빈 배열을 돌려준다 (그냥 글을 붙여넣은 경우).
 */
export function parseChatPaste(raw: string): ParsedKakaoMessage[] {
  const twoOrMore = (list: ParsedKakaoMessage[]) => list.length >= 2 && new Set(list.map((e) => e.sender)).size >= 2

  const exported = parseKakaoExport(raw)
  if (twoOrMore(exported)) return exported

  const result: ParsedKakaoMessage[] = []
  for (const rawLine of raw.replace(/^﻿/, '').split(/\r\n|\r|\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const m = NAME_LINE_RE.exec(line)
    // "오후 3:15" 같은 시간은 이름으로 보지 않는다
    if (m && !/\d$/.test(m[1])) {
      result.push({ sender: m[1].trim(), text: m[2].trim() })
    } else if (result.length) {
      result[result.length - 1].text += `\n${line}`
    }
  }
  return twoOrMore(result) ? result : []
}
