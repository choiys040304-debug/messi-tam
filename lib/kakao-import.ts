export interface ParsedKakaoMessage {
  sender: string
  text: string
}

/** 카카오톡 "대화 내보내기" txt의 날짜/시간 접두부. PC(점 구분)와 모바일(년월일) 포맷을 모두 인식한다. */
const LINE_RE =
  /^(\d{4})[.\s]*년?\s*(\d{1,2})[.\s]*월?\s*(\d{1,2})[.\s]*일?\s*,?\s*(오전|오후)\s*(\d{1,2}):(\d{2})\s*,\s*([\s\S]*)$/

/** 들어옴/나감/초대 같은 시스템 메시지와 구분자·헤더 줄을 걸러내고, 줄바꿈된 메시지는 이전 메시지에 이어붙인다. */
export function parseKakaoExport(raw: string): ParsedKakaoMessage[] {
  const lines = raw.split(/\r\n|\r|\n/)
  const result: ParsedKakaoMessage[] = []

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()
    if (!line.trim()) continue
    if (/^-{3,}/.test(line)) continue
    if (/^(저장한 날짜|카카오톡 대화)/.test(line)) continue

    const m = LINE_RE.exec(line)
    if (m) {
      const rest = m[7]
      const sepIndex = rest.indexOf(' : ')
      if (sepIndex === -1) continue
      const sender = rest.slice(0, sepIndex).trim()
      const text = rest.slice(sepIndex + 3).trim()
      if (sender && text) result.push({ sender, text })
      continue
    }

    if (result.length) {
      result[result.length - 1].text += `\n${line}`
    }
  }

  return result
}
