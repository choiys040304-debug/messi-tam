import { detectBubbles, prepareBubbleCrop, type RGBAImage } from './chat-bubbles'
import type { Sender } from './types'

/**
 * 채팅 캡처본에서 "말풍선 안의 대화"만 뽑아내고, 말풍선 위치/색으로 보낸 사람을 구분한다.
 *
 * 기본 방식 (parseByBubbles):
 *   말풍선을 색으로 먼저 찾고(chat-bubbles.ts), 말풍선마다 잘라서 흰 바탕 검은 글자로 정리한 뒤 하나씩 OCR 한다.
 *   보낸 사람은 말풍선 위치·색으로 정해지고, 말풍선 밖 글자(시간·읽음 숫자·이름)는 아예 읽지 않는다.
 *
 * 말풍선을 못 찾았을 때의 대체 방식 (화면 전체 OCR):
 * 1. Tesseract로 단어 단위 OCR (bbox 포함)
 * 2. 캔버스 픽셀로 채팅 배경색을 구하고, 각 단어 주변 색이 배경과 다르면 말풍선 안 글자로 판단
 *    → 보낸 시간, 읽음 숫자, 이름, 날짜 구분선 등 배경 위에 떠 있는 글자는 버린다.
 * 3. 줄마다 말풍선의 좌우 끝을 찾아 왼쪽 말풍선=상대, 오른쪽 말풍선=나
 * 4. 같은 말풍선 색이 이어지는 줄끼리 하나의 메시지로 합친다.
 */

type RGB = [number, number, number]

interface BBox {
  x0: number
  y0: number
  x1: number
  y1: number
}

interface OcrWord {
  text: string
  bbox: BBox
  confidence: number
}

interface OcrLine {
  text: string
  bbox: BBox
  words: OcrWord[]
}

interface TesseractData {
  text: string
  lines?: OcrLine[] | null
  blocks?: Array<{ paragraphs?: Array<{ lines?: OcrLine[] }> }> | null
}

interface TesseractWorker {
  setParameters: (params: Record<string, string>) => Promise<unknown>
  recognize: (image: HTMLCanvasElement) => Promise<{ data: { text: string; confidence: number } }>
  terminate: () => Promise<unknown>
}

interface TesseractLib {
  recognize: (image: Blob | File | HTMLCanvasElement, lang: string, options?: Record<string, unknown>) => Promise<{ data: TesseractData }>
  createWorker: (langs: string, oem?: number, options?: Record<string, unknown>) => Promise<TesseractWorker>
}

export interface ParsedChatMessage {
  sender: Sender
  text: string
}

const COLOR_TOLERANCE = 22

async function loadTesseract(): Promise<TesseractLib> {
  const g = globalThis as typeof globalThis & { Tesseract?: TesseractLib }
  if (g.Tesseract) return g.Tesseract

  const existing = document.querySelector<HTMLScriptElement>('script[data-ocr-loader="tesseract"]')
  if (existing) {
    if (existing.dataset.loaded !== 'true') {
      await new Promise<void>((resolve, reject) => {
        existing.addEventListener('load', () => resolve(), { once: true })
        existing.addEventListener('error', () => reject(new Error('OCR 라이브러리 로딩에 실패했어요.')), { once: true })
      })
    }
  } else {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'
      script.async = true
      script.dataset.ocrLoader = 'tesseract'
      script.onload = () => {
        script.dataset.loaded = 'true'
        resolve()
      }
      script.onerror = () => reject(new Error('OCR 라이브러리 로딩에 실패했어요.'))
      document.head.appendChild(script)
    })
  }

  if (!g.Tesseract) throw new Error('OCR 라이브러리를 초기화하지 못했어요.')
  return g.Tesseract
}

/* ───────────── 픽셀 유틸 ───────────── */

class Pixels {
  constructor(private readonly img: ImageData) {}

  get width() {
    return this.img.width
  }

  get height() {
    return this.img.height
  }

  at(x: number, y: number): RGB {
    const cx = Math.min(this.width - 1, Math.max(0, Math.round(x)))
    const cy = Math.min(this.height - 1, Math.max(0, Math.round(y)))
    const i = (cy * this.width + cx) * 4
    const d = this.img.data
    return [d[i], d[i + 1], d[i + 2]]
  }
}

const dist = (a: RGB, b: RGB) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** 가장 많이 나온 색(양자화 후)과 그 비율 */
function dominantColor(samples: RGB[]): { color: RGB; ratio: number } {
  const bins = new Map<number, { n: number; sum: [number, number, number] }>()
  for (const c of samples) {
    const key = ((c[0] >> 4) << 8) | ((c[1] >> 4) << 4) | (c[2] >> 4)
    const bin = bins.get(key) ?? { n: 0, sum: [0, 0, 0] }
    bin.n++
    bin.sum[0] += c[0]
    bin.sum[1] += c[1]
    bin.sum[2] += c[2]
    bins.set(key, bin)
  }
  let best: { n: number; sum: [number, number, number] } | null = null
  for (const bin of bins.values()) if (!best || bin.n > best.n) best = bin
  if (!best) return { color: [255, 255, 255], ratio: 0 }
  const color: RGB = [best.sum[0] / best.n, best.sum[1] / best.n, best.sum[2] / best.n]
  const near = samples.filter((c) => dist(c, color) <= COLOR_TOLERANCE).length
  return { color, ratio: near / samples.length }
}

function backgroundColor(px: Pixels): RGB {
  const samples: RGB[] = []
  const step = Math.max(2, Math.floor(Math.min(px.width, px.height) / 160))
  for (let y = 0; y < px.height; y += step) {
    for (let x = 0; x < px.width; x += step) samples.push(px.at(x, y))
  }
  return dominantColor(samples).color
}

/** 글자 박스 바깥 테두리 색 = 글자가 올라가 있는 바탕(말풍선 or 배경) 색 */
function surroundingColor(px: Pixels, b: BBox) {
  const h = b.y1 - b.y0
  const pad = Math.min(10, Math.max(2, Math.round(h * 0.2)))
  const samples: RGB[] = []
  const xStep = Math.max(1, Math.floor((b.x1 - b.x0) / 24))
  for (let x = b.x0 - pad; x <= b.x1 + pad; x += xStep) {
    samples.push(px.at(x, b.y0 - pad), px.at(x, b.y1 + pad))
  }
  const yStep = Math.max(1, Math.floor(h / 8))
  for (let y = b.y0; y <= b.y1; y += yStep) {
    samples.push(px.at(b.x0 - pad, y), px.at(b.x1 + pad, y))
  }
  return dominantColor(samples)
}

/** 같은 색이 끝나는 지점까지 가로로 스캔해서 말풍선 좌우 끝을 찾는다 */
function scanEdge(px: Pixels, startX: number, y: number, color: RGB, dir: -1 | 1) {
  let x = startX
  let misses = 0
  let lastGood = startX
  while (x > 0 && x < px.width - 1) {
    x += dir
    if (dist(px.at(x, y), color) <= COLOR_TOLERANCE) {
      lastGood = x
      misses = 0
    } else if (++misses >= 4) {
      break
    }
  }
  return lastGood
}

/** 두 줄 사이 세로 구간이 전부 같은 말풍선 색이면 같은 말풍선 */
function sameBubbleBetween(px: Pixels, x: number, yFrom: number, yTo: number, color: RGB) {
  if (yTo <= yFrom) return true
  let misses = 0
  for (let y = Math.round(yFrom); y <= Math.round(yTo); y++) {
    if (dist(px.at(x, y), color) > COLOR_TOLERANCE) misses++
    if (misses > 1) return false
  }
  return true
}

/* ───────────── 텍스트 필터 ───────────── */

const TIME_RE = /(?:(?:오전|오후)\s*\d{1,2}\s*[:：]\s*\d{2})|(?:\d{1,2}\s*[:：]\s*\d{2}\s*(?:AM|PM|am|pm)?)/
const NOISE_LINE_RES = [
  new RegExp(`^(?:${TIME_RE.source})$`),
  /^(?:오전|오후)$/,
  /^\d{1,3}$/, // 읽음 숫자
  /^\d{4}\s*[년.\-/]\s*\d{1,2}\s*[월.\-/]\s*\d{1,2}\s*일?/, // 날짜 구분선
  /^\d{1,2}\s*월\s*\d{1,2}\s*일/,
  /^[월화수목금토일]요일$/,
  /^(?:오늘|어제|Today|Yesterday)$/i,
  /^(?:읽음|안\s*읽음|Read|Delivered|전송됨|전송\s*실패)$/i,
  /메[시세]지\s*입력|메[시세]지를\s*입력|^iMessage$|^문자\s*메[시세]지$/,
  /^(?:LTE|5G|4G|3G|Wi-?Fi)\b/i,
  /^[\d\s:.%]+$/,
  /님이\s*(?:들어왔습니다|나갔습니다|초대)/,
]

function cleanText(text: string) {
  return text
    .replace(/\s+/g, ' ')
    .replace(new RegExp(`^(?:${TIME_RE.source})\\s*`), '')
    .replace(new RegExp(`\\s*(?:${TIME_RE.source})$`), '')
    .trim()
}

const isNoiseText = (text: string) => !text || NOISE_LINE_RES.some((re) => re.test(text)) || !/[가-힣a-zA-Z0-9ㄱ-ㅎㅏ-ㅣ?!]/.test(text)

const isMeaningfulWord = (w: OcrWord) => {
  const t = w.text.trim()
  if (!t) return false
  if (w.confidence < 25) return false
  if (!/[가-힣a-zA-Z0-9ㄱ-ㅎㅏ-ㅣ]/.test(t) && w.confidence < 60) return false
  return true
}

/* ───────────── 메인 ───────────── */

interface BubbleLine {
  text: string
  bbox: BBox
  color: RGB
  left: number
  right: number
  sender: Sender
}

function extractLines(data: TesseractData): OcrLine[] {
  if (data.lines?.length) return data.lines
  const lines: OcrLine[] = []
  for (const block of data.blocks ?? []) {
    for (const p of block.paragraphs ?? []) lines.push(...(p.lines ?? []))
  }
  return lines
}

function unionBox(words: OcrWord[]): BBox {
  return {
    x0: Math.min(...words.map((w) => w.bbox.x0)),
    y0: Math.min(...words.map((w) => w.bbox.y0)),
    x1: Math.max(...words.map((w) => w.bbox.x1)),
    y1: Math.max(...words.map((w) => w.bbox.y1)),
  }
}

/** 원본 해상도 픽셀과, 말풍선 탐지용으로 줄인 픽셀 */
async function loadImage(file: Blob) {
  const bitmap = await createImageBitmap(file)
  const draw = (w: number, h: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('이미지를 처리하지 못했어요.')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, w, h)
    return ctx.getImageData(0, 0, w, h)
  }
  try {
    const full = draw(bitmap.width, bitmap.height)
    const ratio = Math.min(1, DETECT_WIDTH / bitmap.width)
    const small = ratio < 1 ? draw(Math.round(bitmap.width * ratio), Math.round(bitmap.height * ratio)) : full
    return { full, small, ratio }
  } finally {
    bitmap.close()
  }
}

const DETECT_WIDTH = 540

function toCanvas(img: RGBAImage) {
  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('이미지를 처리하지 못했어요.')
  ctx.putImageData(new ImageData(new Uint8ClampedArray(img.data), img.width, img.height), 0, 0)
  return canvas
}

/** OCR 결과 다듬기: 줄바꿈 합치기, 가장자리 잡음 제거, 한 글자씩 띄어 읽힌 한글 붙이기 */
export function cleanBubbleText(raw: string) {
  let text = raw
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    // 한 줄짜리 말풍선이 '토\n요일'처럼 잘려 읽히면 띄어쓰기 없이 붙인다
    .reduce((acc, line) => (!acc ? line : /(^|\s)[가-힣]$/.test(acc) ? acc + line : `${acc} ${line}`), '')
    .replace(/[|¦‖_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-—=·.,'"`:;]+|[\s\-—=·,'"`:;]+$/g, '')
    .trim()
  const tokens = text.split(' ')
  const single = tokens.filter((t) => /^[가-힣]$/.test(t)).length
  if (tokens.length >= 3 && single / tokens.length >= 0.5) text = text.replace(/(?<=[가-힣]) (?=[가-힣])/g, '')
  return text
}

async function parseByBubbles(
  Tesseract: TesseractLib,
  full: ImageData,
  small: ImageData,
  ratio: number,
  onProgress?: OcrProgress,
): Promise<ParsedChatMessage[]> {
  const bubbles = detectBubbles(small)
  if (!bubbles.length) return []
  onProgress?.(0, bubbles.length)

  // 한국어 전용 모델이 한글 말풍선을 가장 정확하게 읽는다. 한글이 없는 말풍선(ok, lol 등)만 영어로 다시 읽는다.
  const worker = await Tesseract.createWorker('kor')
  let engWorker: TesseractWorker | null = null
  try {
    // 6 = 글자 덩어리 하나로 읽기 (말풍선 하나만 잘라 넣으므로 레이아웃 분석이 필요 없다)
    const params = { tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' }
    await worker.setParameters(params)
    // 1080px 폭 캡처 기준 2배 확대가 가장 잘 읽혔다. 작은 캡처는 더 키운다.
    const scale = Math.min(3, Math.max(1.5, 2160 / full.width))
    const messages: ParsedChatMessage[] = []
    for (const [index, b] of bubbles.entries()) {
      if (index > 0) onProgress?.(index, bubbles.length)
      const rect = { x0: b.x0 / ratio, y0: b.y0 / ratio, x1: (b.x1 + 1) / ratio - 1, y1: (b.y1 + 1) / ratio - 1 }
      const canvas = toCanvas(prepareBubbleCrop(full, rect, b.color, scale))
      let { data } = await worker.recognize(canvas)
      const korText = data.text.trim()
      // 한글이 없거나, 짧은데 확신이 낮으면 영어 말풍선일 수 있다 (ok, lol 등이 '이', '아'로 읽히는 경우)
      const maybeEnglish =
        !!korText && ((!/[가-힣ㄱ-ㅣ]/.test(korText) && data.confidence < 70) || (korText.length <= 3 && data.confidence < 75))
      if (maybeEnglish) {
        if (!engWorker) {
          engWorker = await Tesseract.createWorker('eng')
          await engWorker.setParameters(params)
        }
        const eng = (await engWorker.recognize(canvas)).data
        if (eng.text.trim() && eng.confidence > data.confidence) data = eng
      }
      if (data.confidence < 20) continue // 프로필 사진처럼 글자가 없는 영역
      const text = cleanText(cleanBubbleText(data.text))
      if (isNoiseText(text)) continue
      messages.push({ sender: b.sender, text })
    }
    return messages
  } finally {
    await worker.terminate()
    await engWorker?.terminate()
  }
}

function sideOf(left: number, right: number, width: number): Sender {
  const leftGap = left
  const rightGap = width - right
  return leftGap <= rightGap ? 'them' : 'me'
}

/** 말풍선 색이 두 종류로 갈리면(예: 흰색=상대, 노란색=나) 색 기준으로 보낸 사람을 보정 */
function harmonizeByColor(lines: BubbleLine[]) {
  const groups: { color: RGB; items: BubbleLine[] }[] = []
  for (const line of lines) {
    const g = groups.find((gr) => dist(gr.color, line.color) <= COLOR_TOLERANCE * 1.5)
    if (g) g.items.push(line)
    else groups.push({ color: line.color, items: [line] })
  }
  if (groups.length < 2) return
  for (const g of groups) {
    if (g.items.length < 2) continue
    const me = g.items.filter((l) => l.sender === 'me').length
    const ratio = me / g.items.length
    if (ratio >= 0.7) g.items.forEach((l) => (l.sender = 'me'))
    else if (ratio <= 0.3) g.items.forEach((l) => (l.sender = 'them'))
  }
}

function detectBubbleLines(px: Pixels, ocrLines: OcrLine[]): BubbleLine[] {
  const bg = backgroundColor(px)
  const result: BubbleLine[] = []

  for (const line of ocrLines) {
    // 말풍선 안에 있는 단어만 남긴다 (시간·읽음 숫자는 말풍선 밖 배경 위에 있음)
    const inBubble: { word: OcrWord; color: RGB }[] = []
    for (const word of line.words ?? []) {
      if (!isMeaningfulWord(word)) continue
      const { color, ratio } = surroundingColor(px, word.bbox)
      if (ratio < 0.45) continue // 사진/이모티콘 등 복잡한 배경
      if (dist(color, bg) <= COLOR_TOLERANCE) continue // 배경 위 글자
      inBubble.push({ word, color })
    }
    if (!inBubble.length) continue

    // 줄의 대표 말풍선 색 = 가장 많이 나온 색, 그 색과 맞는 단어만 사용
    const color = dominantColor(inBubble.map((w) => w.color)).color
    const words = inBubble.filter((w) => dist(w.color, color) <= COLOR_TOLERANCE * 1.5).map((w) => w.word)
    if (!words.length) continue

    const bbox = unionBox(words)
    const h = bbox.y1 - bbox.y0
    const pad = Math.min(10, Math.max(2, Math.round(h * 0.2)))
    const midY = (bbox.y0 + bbox.y1) / 2
    const left = scanEdge(px, bbox.x0 - pad, midY, color, -1)
    const right = scanEdge(px, bbox.x1 + pad, midY, color, 1)

    // 헤더/입력창처럼 화면 전체 폭을 차지하는 띠는 말풍선이 아님
    if (left <= px.width * 0.02 && right >= px.width * 0.98) continue

    // 화면 가운데 정렬된 안내 문구(날짜, 입장 알림 등)는 제외
    const leftGap = left
    const rightGap = px.width - right
    if (Math.abs(leftGap - rightGap) < px.width * 0.04 && right - left < px.width * 0.75) continue

    const text = cleanText(words.map((w) => w.text).join(' '))
    if (isNoiseText(text)) continue

    result.push({ text, bbox, color, left, right, sender: sideOf(left, right, px.width) })
  }

  harmonizeByColor(result)
  return result
}

function mergeBubbleLines(px: Pixels, lines: BubbleLine[]): ParsedChatMessage[] {
  const sorted = [...lines].sort((a, b) => a.bbox.y0 - b.bbox.y0)
  const messages: ParsedChatMessage[] = []
  let prev: BubbleLine | null = null

  for (const line of sorted) {
    const last = messages[messages.length - 1]
    if (prev && last && prev.sender === line.sender && dist(prev.color, line.color) <= COLOR_TOLERANCE * 1.5) {
      const lineH = Math.max(prev.bbox.y1 - prev.bbox.y0, line.bbox.y1 - line.bbox.y0)
      const gap = line.bbox.y0 - prev.bbox.y1
      // 말풍선 안쪽 여백 위치에서 두 줄 사이를 세로로 확인
      const probeX = Math.max(prev.left, line.left) + Math.max(2, Math.round(lineH * 0.15))
      const probeX2 = (Math.max(prev.bbox.x0, line.bbox.x0) + Math.min(prev.bbox.x1, line.bbox.x1)) / 2
      const connected =
        gap < lineH * 1.5 &&
        sameBubbleBetween(px, probeX, prev.bbox.y1 + 1, line.bbox.y0 - 1, line.color) &&
        sameBubbleBetween(px, probeX2, prev.bbox.y1 + 1, line.bbox.y0 - 1, line.color)
      if (connected) {
        last.text = `${last.text} ${line.text}`
        prev = line
        continue
      }
    }
    messages.push({ sender: line.sender, text: line.text })
    prev = line
  }
  return messages
}

/** 말풍선을 찾지 못했을 때: 글자 위치만으로 대략 구분 */
function fallbackParse(width: number, ocrLines: OcrLine[]): ParsedChatMessage[] {
  const heights = ocrLines.map((l) => l.bbox.y1 - l.bbox.y0).sort((a, b) => a - b)
  const median = heights[Math.floor(heights.length / 2)] ?? 0
  const messages: ParsedChatMessage[] = []
  let prev: { sender: Sender; bbox: BBox } | null = null

  for (const line of [...ocrLines].sort((a, b) => a.bbox.y0 - b.bbox.y0)) {
    const words = (line.words ?? []).filter(isMeaningfulWord)
    const text = cleanText(words.length ? words.map((w) => w.text).join(' ') : line.text)
    if (isNoiseText(text)) continue
    const h = line.bbox.y1 - line.bbox.y0
    if (median && h < median * 0.7) continue // 이름·시간처럼 작은 글씨

    const sender = sideOf(line.bbox.x0, line.bbox.x1, width)
    const last = messages[messages.length - 1]
    if (prev && last && prev.sender === sender && line.bbox.y0 - prev.bbox.y1 < h * 0.6) {
      last.text = `${last.text} ${text}`
    } else {
      messages.push({ sender, text })
    }
    prev = { sender, bbox: line.bbox }
  }
  return messages
}

/** (읽은 말풍선 수, 전체 말풍선 수) */
export type OcrProgress = (done: number, total: number) => void

export async function parseChatScreenshot(file: File, onProgress?: OcrProgress): Promise<ParsedChatMessage[]> {
  const [Tesseract, { full, small, ratio }] = await Promise.all([loadTesseract(), loadImage(file)])

  const fromBubbles = await parseByBubbles(Tesseract, full, small, ratio, onProgress).catch(() => [])
  if (fromBubbles.length) return fromBubbles

  // 말풍선을 못 찾은 경우: 화면 전체를 읽고 글자 주변 색으로 말풍선 글자를 고른다
  const px = new Pixels(full)
  const { data } = await Tesseract.recognize(file, 'kor+eng')
  const ocrLines = extractLines(data).filter((l) => l.bbox && l.text?.trim())

  const bubbleLines = detectBubbleLines(px, ocrLines)
  const messages = bubbleLines.length ? mergeBubbleLines(px, bubbleLines) : fallbackParse(px.width, ocrLines)
  return messages.filter((m) => m.text.trim())
}
