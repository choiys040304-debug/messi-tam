import type { Sender } from './types'

/**
 * 채팅 캡처본에서 말풍선을 찾는다. (DOM 없이 픽셀 데이터만 다루는 순수 함수)
 *
 * 말풍선은 "한 가지 색으로 칠해진, 글자 구멍이 뚫린 둥근 사각형"이다.
 * 1. 화면에서 많이 쓰인 색 중 배경색이 아닌 색들을 말풍선 후보 색으로 고른다. (예: 카톡 흰색·노란색)
 * 2. 후보 색마다 이어진 영역(connected component)을 찾고, 크기·모양으로 말풍선만 남긴다.
 * 3. 왼쪽/오른쪽 위치와 색으로 상대/나를 구분한다.
 * 이렇게 찾은 말풍선 안쪽만 잘라서 OCR 하면 시간·읽음 숫자·이름 같은 글자는 처음부터 빠진다.
 */

export interface RGBAImage {
  width: number
  height: number
  data: Uint8ClampedArray | Uint8Array
}

export type RGB = [number, number, number]

export interface Bubble {
  x0: number
  y0: number
  x1: number
  y1: number
  /** 말풍선 바탕색 */
  color: RGB
  sender: Sender
}

const COLOR_TOL = 24

export const colorDist = (a: RGB, b: RGB) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

interface Bin {
  n: number
  r: number
  g: number
  b: number
}

function colorHistogram(img: RGBAImage) {
  const bins = new Map<number, Bin>()
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const key = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)
    let bin = bins.get(key)
    if (!bin) {
      bin = { n: 0, r: 0, g: 0, b: 0 }
      bins.set(key, bin)
    }
    bin.n++
    bin.r += d[i]
    bin.g += d[i + 1]
    bin.b += d[i + 2]
  }
  return [...bins.values()]
    .sort((a, b) => b.n - a.n)
    .map((bin) => ({ n: bin.n, color: [bin.r / bin.n, bin.g / bin.n, bin.b / bin.n] as RGB }))
}

/** 배경색과 말풍선 후보 색들 */
function pickColors(img: RGBAImage) {
  const total = img.width * img.height
  const hist = colorHistogram(img)
  const background = hist[0]?.color ?? ([255, 255, 255] as RGB)
  const candidates: { color: RGB; n: number }[] = []
  for (const { n, color } of hist) {
    if (n < total * 0.003) break
    if (colorDist(color, background) <= COLOR_TOL) continue
    const near = candidates.find((c) => colorDist(c.color, color) <= COLOR_TOL)
    if (near) {
      near.n += n
      continue
    }
    candidates.push({ color, n })
    if (candidates.length >= 6) break
  }
  return { background, candidates: candidates.map((c) => c.color) }
}

interface Component {
  x0: number
  y0: number
  x1: number
  y1: number
  count: number
}

/** color 와 비슷한 픽셀끼리 이어진 영역들 (4방향 연결) */
function components(img: RGBAImage, color: RGB): Component[] {
  const { width: W, height: H, data: d } = img
  const N = W * H
  const mask = new Uint8Array(N)
  const tol2 = COLOR_TOL * COLOR_TOL
  for (let p = 0, i = 0; p < N; p++, i += 4) {
    const dr = d[i] - color[0]
    const dg = d[i + 1] - color[1]
    const db = d[i + 2] - color[2]
    if (dr * dr + dg * dg + db * db <= tol2) mask[p] = 1
  }

  const result: Component[] = []
  const stack = new Int32Array(N)
  for (let start = 0; start < N; start++) {
    if (mask[start] !== 1) continue
    let top = 0
    stack[top++] = start
    mask[start] = 2
    const c: Component = { x0: W, y0: H, x1: 0, y1: 0, count: 0 }
    while (top > 0) {
      const p = stack[--top]
      const x = p % W
      const y = (p - x) / W
      c.count++
      if (x < c.x0) c.x0 = x
      if (x > c.x1) c.x1 = x
      if (y < c.y0) c.y0 = y
      if (y > c.y1) c.y1 = y
      if (x > 0 && mask[p - 1] === 1) (mask[p - 1] = 2), (stack[top++] = p - 1)
      if (x < W - 1 && mask[p + 1] === 1) (mask[p + 1] = 2), (stack[top++] = p + 1)
      if (y > 0 && mask[p - W] === 1) (mask[p - W] = 2), (stack[top++] = p - W)
      if (y < H - 1 && mask[p + W] === 1) (mask[p + W] = 2), (stack[top++] = p + W)
    }
    result.push(c)
  }
  return result
}

export function detectBubbles(img: RGBAImage): Bubble[] {
  const { width: W, height: H } = img
  const { candidates } = pickColors(img)
  const found: Omit<Bubble, 'sender'>[] = []

  for (const color of candidates) {
    for (const c of components(img, color)) {
      const w = c.x1 - c.x0 + 1
      const h = c.y1 - c.y0 + 1
      const fill = c.count / (w * h)
      if (w < W * 0.07 || h < Math.max(12, W * 0.03)) continue // 너무 작음 (아이콘, 읽음 숫자 등)
      if (w > W * 0.92) continue // 화면 전체 폭: 상단바·입력창 바
      if (h > H * 0.5) continue
      if (c.y0 <= 0 || c.y1 >= H - 1) continue // 위아래가 잘린 말풍선
      if (fill < 0.45) continue // 말풍선이 아닌 불규칙한 모양
      if (fill > 0.985) continue // 글자가 없는 꽉 찬 사각형 (버튼, 단색 이미지)
      found.push({ x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1, color })
    }
  }

  // 다른 말풍선 안에 들어 있는 영역(답장 인용 박스 등)은 바깥 말풍선에 포함되므로 뺀다
  const outer = found.filter(
    (b) => !found.some((o) => o !== b && o.x0 <= b.x0 && o.y0 <= b.y0 && o.x1 >= b.x1 && o.y1 >= b.y1),
  )

  // 가운데 정렬된 짧은 띠(날짜 구분선, 입장 알림)는 대화가 아님
  const bubbles: Bubble[] = []
  for (const b of outer) {
    const leftGap = b.x0
    const rightGap = W - 1 - b.x1
    const width = b.x1 - b.x0 + 1
    if (Math.abs(leftGap - rightGap) < W * 0.06 && width < W * 0.6) continue
    bubbles.push({ ...b, sender: leftGap <= rightGap ? 'them' : 'me' })
  }

  // 같은 색 말풍선은 대부분 같은 사람의 것 (카톡: 흰색=상대, 노란색=나) → 다수결로 보정
  const groups: { color: RGB; items: Bubble[] }[] = []
  for (const b of bubbles) {
    const g = groups.find((gr) => colorDist(gr.color, b.color) <= COLOR_TOL)
    if (g) g.items.push(b)
    else groups.push({ color: b.color, items: [b] })
  }
  if (groups.length >= 2) {
    for (const g of groups) {
      if (g.items.length < 2) continue
      const me = g.items.filter((b) => b.sender === 'me').length / g.items.length
      if (me >= 0.7) g.items.forEach((b) => (b.sender = 'me'))
      else if (me <= 0.3) g.items.forEach((b) => (b.sender = 'them'))
    }
  }

  return bubbles.sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0)
}

/**
 * 말풍선 하나를 잘라 OCR 하기 좋은 이미지로 만든다.
 * - 말풍선 안쪽만 잘라내고 (테두리·꼬리 제외)
 * - scale 배로 확대한 뒤
 * - 말풍선 바탕색과 다른 픽셀(=글자)은 검게, 나머지는 희게 바꾸고
 * - 둘레에 흰 여백을 둔다.
 * 노란 말풍선, 파란 말풍선에 흰 글자, 다크 모드 등 어떤 색이든 "흰 바탕 검은 글자"가 된다.
 */
export function prepareBubbleCrop(img: RGBAImage, rect: { x0: number; y0: number; x1: number; y1: number }, color: RGB, scale: number): RGBAImage {
  const inset = Math.max(2, Math.round(Math.min(rect.x1 - rect.x0, rect.y1 - rect.y0) * 0.06))
  const sx0 = Math.max(0, rect.x0 + inset)
  const sy0 = Math.max(0, rect.y0 + inset)
  const sx1 = Math.min(img.width - 1, rect.x1 - inset)
  const sy1 = Math.min(img.height - 1, rect.y1 - inset)
  const cw = Math.max(1, sx1 - sx0 + 1)
  const ch = Math.max(1, sy1 - sy0 + 1)

  const pad = 20
  const ow = Math.round(cw * scale) + pad * 2
  const oh = Math.round(ch * scale) + pad * 2
  const out = new Uint8ClampedArray(ow * oh * 4).fill(255)
  const d = img.data

  for (let oy = 0; oy < oh - pad * 2; oy++) {
    // 양선형 보간으로 확대 (글자 가장자리가 계단처럼 깨지지 않도록)
    const fy = sy0 + (oy + 0.5) / scale - 0.5
    const y0 = Math.max(sy0, Math.floor(fy))
    const y1 = Math.min(sy1, y0 + 1)
    const ty = Math.min(1, Math.max(0, fy - y0))
    for (let ox = 0; ox < ow - pad * 2; ox++) {
      const fx = sx0 + (ox + 0.5) / scale - 0.5
      const x0 = Math.max(sx0, Math.floor(fx))
      const x1 = Math.min(sx1, x0 + 1)
      const tx = Math.min(1, Math.max(0, fx - x0))
      const i00 = (y0 * img.width + x0) * 4
      const i01 = (y0 * img.width + x1) * 4
      const i10 = (y1 * img.width + x0) * 4
      const i11 = (y1 * img.width + x1) * 4
      let dist2 = 0
      for (let k = 0; k < 3; k++) {
        const top = d[i00 + k] * (1 - tx) + d[i01 + k] * tx
        const bottom = d[i10 + k] * (1 - tx) + d[i11 + k] * tx
        const v = top * (1 - ty) + bottom * ty - color[k]
        dist2 += v * v
      }
      const dist = Math.sqrt(dist2)
      // 바탕색에 가까울수록 흰색, 멀수록(글자) 검은색
      const v = dist < 45 ? 255 : dist > 110 ? 0 : Math.round(255 * (1 - (dist - 45) / 65))
      const o = ((oy + pad) * ow + ox + pad) * 4
      out[o] = out[o + 1] = out[o + 2] = v
      out[o + 3] = 255
    }
  }
  return { width: ow, height: oh, data: out }
}
