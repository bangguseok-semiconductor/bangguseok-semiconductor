/* 장비에 붙는 라벨과 조작 화면. 실제 회사 로고나 표지를 쓰지 않고 모두 여기서 그려요 */
import * as T from 'three'
type Cell = 'volt' | 'hot' | 'pinch' | 'plate' | 'emo' | 'screen' | 'gas' | 'rf' | 'code' | 'vac' | 'grid' | 'num1' | 'num2' | 'num3' | 'screen2' | 'plate2' | 'gas2'
/* 1024 x 1424 그림에서의 자리. 2가 붙은 것은 증착 장비용 */
const H = 1424
const at: Record<Cell, [number, number, number, number]> = {
  volt: [0, 0, 256, 128], hot: [256, 0, 256, 128], pinch: [512, 0, 256, 128], rf: [768, 0, 256, 128],
  plate: [0, 128, 384, 128], gas: [384, 128, 384, 128], code: [768, 128, 256, 128],
  screen: [0, 256, 640, 400], emo: [640, 256, 256, 256], vac: [640, 512, 256, 128],
  grid: [0, 656, 368, 368], num1: [368, 656, 128, 128], num2: [496, 656, 128, 128], num3: [624, 656, 128, 128],
  screen2: [0, 1024, 640, 400], plate2: [640, 1024, 384, 128], gas2: [640, 1152, 384, 128],
}
export type Print = { cell: Cell; at: [number, number, number]; w: number; h: number; /** 그림이 바라보는 방향과 위쪽 */ to: [number, number, number]; up?: [number, number, number] }
const font = (n: number, w = 700) => `${w} ${n}px Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', Arial, sans-serif`
export function atlas() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = H
  const g = c.getContext('2d')!
  const box = (k: Cell, fill: string, r = 8) => {
    const [x, y, w, h] = at[k]
    g.save()
    g.translate(x, y)
    g.fillStyle = fill
    g.beginPath()
    g.roundRect(3, 3, w - 6, h - 6, r)
    g.fill()
    return [w, h]
  }
  const text = (s: string, x: number, y: number, n: number, color = '#15181b', w = 700) => {
    g.font = font(n, w)
    g.fillStyle = color
    g.fillText(s, x, y)
  }
  const warn = (k: Cell, title: string, line: string, mark: () => void) => {
    const [w, h] = box(k, '#f6f6f1')
    g.fillStyle = '#f5b800'
    g.fillRect(6, 6, w - 12, 36)
    text('주의', 52, 33, 26)
    g.fillStyle = '#15181b'
    g.beginPath()
    g.moveTo(26, 12)
    g.lineTo(42, 38)
    g.lineTo(10, 38)
    g.fill()
    g.strokeStyle = g.fillStyle = '#15181b'
    g.fillStyle = '#f5b800'
    g.lineWidth = 6
    g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(48, 52)
    g.lineTo(86, h - 14)
    g.lineTo(10, h - 14)
    g.closePath()
    g.fill()
    g.stroke()
    g.fillStyle = '#15181b'
    g.lineWidth = 5
    mark()
    text(title, 100, 78, 24)
    text(line, 100, 106, 18, '#3b4247', 500)
    g.restore()
  }
  warn('volt', '고전압', '덮개 열지 마세요', () => {
    g.beginPath()
    for (const [x, y] of [[52, 66], [40, 90], [48, 90], [43, 108], [58, 84], [49, 84]]) g.lineTo(x, y)
    g.fill()
  })
  warn('hot', '고온 표면', '손대지 마세요', () => {
    for (const x of [34, 48, 62]) {
      g.beginPath()
      g.moveTo(x, 106)
      g.quadraticCurveTo(x - 7, 97, x, 91)
      g.quadraticCurveTo(x + 7, 84, x, 78)
      g.stroke()
    }
  })
  warn('pinch', '끼임 주의', '로봇 작동 구역', () => {
    g.fillRect(44, 72, 8, 20)
    g.beginPath()
    g.arc(48, 102, 5, 0, 7)
    g.fill()
  })
  box('rf', '#1b2024')
  text('RF 정합기', 18, 52, 32, '#ffffff')
  text('13.56 MHz', 18, 92, 28, '#ffb066', 600)
  g.restore()
  for (const [k, name] of [['plate', '식각'], ['plate2', '증착']] as const) {
    box(k, '#dfe2e2')
    text('THE FIRST FAB', 20, 52, 36)
    text(`교육용 ${name} 모듈`, 20, 92, 26, '#3b4247', 600)
    g.restore()
  }
  for (const [k, list] of [['gas', ['Ar', 'O₂', 'SF₆']], ['gas2', ['He', 'O₂', 'NH₃']]] as const) {
  box(k, '#f6f6f1')
  list.forEach((s, i) => {
    const col = ['#2c8a4b', '#2c67a5', '#b85c12'][i]
    g.fillStyle = col
    g.beginPath()
    g.roundRect(18 + i * 120, 22, 108, 84, 8)
    g.fill()
    text(s, 72 + i * 120 - g.measureText(s).width / 2, 78, 40, '#fff')
  })
  g.restore()
  }
  const [cw] = box('code', '#ffffff')
  g.fillStyle = '#111'
  for (let i = 0, x = 18; x < cw - 22; i++) {
    const w = 2 + ((i * 7) % 5)
    g.fillRect(x, 16, w, 64)
    x += w + 3 + ((i * 5) % 4)
  }
  text('FOUP 0107', 40, 110, 26)
  g.restore()
  box('vac', '#1f5f9e')
  text('진공', 20, 60, 42, '#fff')
  text('VACUUM', 20, 100, 28, '#cfe3f6', 600)
  g.restore()
  box('emo', '#f0b400', 128)
  g.strokeStyle = '#15181b'
  g.beginPath()
  text('비상정지', 62, 46, 32)
  text('EMO', 92, 236, 34)
  g.restore()
  ;['num1', 'num2', 'num3'].forEach((k, i) => {
    box(k as Cell, '#2b3237', 64)
    text(String(i + 1), 44, 92, 72, '#fff')
    g.restore()
  })
  /* 조작 화면 */
  /* 값은 학습 화면의 참고 조건과 같아요(process.ts) */
  for (const [cell, title, names, values] of [
    ['screen', '식각 모듈 · 자동 운전', ['소스 RF', '바이어스', '가스 합계'], ['800 W', '100 W', '310 sccm']],
    ['screen2', '증착 모듈 · 자동 운전', ['압력', 'RF 전력', '가스 합계'], ['9 Torr', '350 W', '620 sccm']],
  ] as const) {
  const [sw, sh] = box(cell, '#0e1a22', 6)
  g.fillStyle = '#16303c'
  g.fillRect(3, 3, sw - 6, 44)
  text(title, 20, 34, 24, '#eaf4f8')
  g.fillStyle = '#35c47c'
  g.beginPath()
  g.arc(sw - 34, 25, 9, 0, 7)
  g.fill()
  ;names.forEach((s, i) => {
    g.fillStyle = '#152a35'
    g.fillRect(18, 64 + i * 108, 190, 94)
    text(s, 32, 94 + i * 108, 20, '#8fb2c0', 500)
    text(values[i], 32, 134 + i * 108, 32, '#f3fafc')
  })
  g.fillStyle = '#122630'
  g.fillRect(224, 64, sw - 244, sh - 84)
  g.strokeStyle = '#21404d'
  g.lineWidth = 1
  for (let i = 1; i < 6; i++) {
    g.beginPath()
    g.moveTo(224, 64 + i * 52)
    g.lineTo(sw - 20, 64 + i * 52)
    g.stroke()
  }
  ;[['#4fc3dc', 40, 0], ['#f2862b', 90, 1.8]].forEach(([col, lift, ph]) => {
    g.strokeStyle = col as string
    g.lineWidth = 4
    g.beginPath()
    for (let x = 0; x <= sw - 260; x += 4) g.lineTo(232 + x, 300 - (lift as number) - 90 * (1 / (1 + Math.exp(-(x - 90 - 60 * (ph as number)) / 14))) + 3 * Math.sin(x * 0.3))
    g.stroke()
  })
  g.restore()
  }
  /* 구멍 뚫린 통풍판 */
  const [gw, gh] = box('grid', '#e6e7e3', 2)
  g.fillStyle = '#24292d'
  for (let y = 20; y < gh - 12; y += 16)
    for (let x = 20 + ((y / 16) % 2 | 0) * 8; x < gw - 12; x += 16) {
      g.beginPath()
      g.arc(x, y, 5, 0, 7)
      g.fill()
    }
  g.restore()
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
export function sheetQuads(list: Print[]) {
  const pos: number[] = [],
    nor: number[] = [],
    uv: number[] = [],
    lit: number[] = [],
    idx: number[] = []
  const n = new T.Vector3(),
    up = new T.Vector3(),
    side = new T.Vector3(),
    o = new T.Vector3()
  for (const p of list) {
    n.set(...p.to).normalize()
    up.set(...(p.up ?? [0, 1, 0]))
    side.crossVectors(up, n).normalize()
    up.crossVectors(n, side)
    const k = pos.length / 3,
      [x, y, w, h] = at[p.cell]
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      o.set(...p.at).addScaledVector(side, (a * p.w) / 2).addScaledVector(up, (b * p.h) / 2).addScaledVector(n, 0.0015)
      pos.push(o.x, o.y, o.z)
      nor.push(n.x, n.y, n.z)
      uv.push((x + (w * (a + 1)) / 2) / 1024, 1 - (y + (h * (1 - b)) / 2) / H)
      lit.push(p.cell.startsWith('screen') ? 1.5 : 0)
    }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('aLit', new T.Float32BufferAttribute(lit, 1))
  g.setIndex(idx)
  return g
}
