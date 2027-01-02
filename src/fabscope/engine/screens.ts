/* 장비 옆 조작 화면 8개의 내용. 라인의 모니터 그림(markings.png 1~8칸)도 이 화면을 찍어서 써요.
   지금 값은 설정값 둘레에서 조금씩 움직이고, 막대로 허용 범위 안에 있는지 보여 줘요(ISA-101의 '움직이는 눈금' 방식).
   기준값은 process.ts와 같아요. 나머지 값의 근거와 확인할 점은 프로젝트 문서에 적어 두었어요. 그림은 모두 새로 그렸어요. */
export type Row = {
  /** 화면에 적힌 이름 */
  n: string
  unit: string
  /** 이 값이 무엇인지 한 줄 */
  ko: string
  /** 맞추려는 값. 없으면 재기만 하는 값 */
  set?: number
  /** 소수점 아래 자릿수 */
  d: number
  /** 괜찮은 범위 */
  lo?: number
  hi?: number
  now: (t: number) => number
  /** 0을 기준으로 벗어난 정도라서 + − 를 붙여요 */
  sign?: boolean
  /** 목표까지 채워 가는 값 */
  goal?: number
}
export type Group = { title: string; name: string; text: string; rows: Row[] }
export type Line = { n: string; unit: string; d: number; min: number; max: number; f: (x: number) => number }
export type Screen = {
  id: string
  tool: string
  job: string
  /** 레시피 단계와 걸리는 시간 */
  steps: [name: string, len: number][]
  unit: string
  /** 단계 시간 대신 세는 것(찍은 칸, 검사한 칩) */
  count?: string
  /** 처음부터 지금까지 지난 시간 */
  clock: (t: number) => number
  map: { name: string; text: string }
  groups: Group[]
  chart: { name: string; text: string; lines: Line[] }
  state: string
  draw: (t: number) => string
}

/* 센서가 조금씩 흔들리는 모습. 같은 순간에는 늘 같은 값이에요 */
const wave = (t: number, k: number) => 0.55 * Math.sin(t * 1.31 + k * 2.1) + 0.3 * Math.sin(t * 2.17 + k * 5.3) + 0.15 * Math.sin(t * 4.7 + k * 1.7)
let seq = 0
/** 설정값에 맞추는 값 */
const hold = (n: string, unit: string, set: number, d: number, band: number, amp: number, ko: string, more: Partial<Row> = {}): Row => {
  const k = ++seq
  return { n, unit, ko, set, d, lo: set - band, hi: set + band, now: (t) => set + amp * wave(t, k), ...more }
}
/** 재기만 하는 값 */
const read = (n: string, unit: string, mid: number, d: number, lo: number, hi: number, amp: number, ko: string): Row => {
  const k = ++seq
  return { n, unit, ko, d, lo, hi, now: (t) => mid + amp * wave(t, k) }
}
const clamp = (v: number) => Math.max(0, Math.min(1, v))
/** x가 a에서 b로 가는 동안 0에서 1로 */
const ramp = (x: number, a: number, b: number) => clamp((x - a) / (b - a))
const on = (x: number, a: number, b: number, rise = 1) => ramp(x, a, a + rise) * (1 - ramp(x, b, b + rise))
/** 창을 열어 둔 동안 천천히 흐르고, 단계가 끝나기 전에 처음으로 돌아가요 */
const loop = (t: number, from: number, len: number, rate = 1) => from + ((t * rate) % len)

const LINE = '#8b959f',
  DARK = '#3b444e',
  SUB = '#68717d',
  PALE = '#eef1f4',
  BLUE = '#3f6f9f',
  HOT = '#e08a3c'
const n1 = (v: number) => +v.toFixed(1)
const text = (x: number, y: number, s: string, size = 20, color = DARK, weight = 500, anchor = 'start') =>
  `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${s}</text>`
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 4, stroke = '', sw = 1.5) =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`
const circle = (x: number, y: number, r: number, fill: string, stroke = '', w = 1.5) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${w}"` : ''}/>`
const path = (d: string, stroke: string, w = 2, fill = 'none', dash = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`
/* 그림마다 쓰는 색 번짐. 한 문서에 화면이 하나만 떠서 이름이 겹치지 않아요 */
const grad = (id: string, stops: string[], x2 = 0, y2 = 1) =>
  `<linearGradient id="hm-${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${n1(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>`
const defs = `<defs>${grad('wafer', ['#b9cbdd', '#8ba6c2', '#a9bfd4'], 1)}${grad('steel', ['#f8f9fa', '#dfe4e8'])}${grad('rod', ['#7d8a96', '#c3ccd4', '#8793a0', '#66727e'], 1, 0)}${grad('melt', ['#f7b467', '#e58a35'])}${grad('tube', ['#fff5ea', '#fbe3ca'])}${grad('chip', ['#a9b5c0', '#8995a1'], 1)}<radialGradient id="hm-plasma"><stop offset="0" stop-color="#c9b6f2"/><stop offset=".7" stop-color="#dccff7"/><stop offset="1" stop-color="#efe9fb"/></radialGradient><radialGradient id="hm-pad"><stop offset="0" stop-color="#e9e6dd"/><stop offset="1" stop-color="#d8d4c7"/></radialGradient></defs>`

/* 웨이퍼를 나눈 칸. 둥근 웨이퍼 안에 네 귀퉁이가 모두 들어오는 칸만 세요 */
const cells = (r: number, w: number, h: number) => {
  const out: [number, number][] = []
  for (let j = -20; j <= 20; j++)
    for (let i = -20; i <= 20; i++) if (Math.hypot((Math.abs(i) + 0.5) * w, (Math.abs(j) + 0.5) * h) <= r) out.push([i, j])
  return out
}
/* 지그재그로 지나가는 차례 */
const snake = (list: [number, number][]) => [...list].sort((a, b) => a[1] - b[1] || (a[1] % 2 ? b[0] - a[0] : a[0] - b[0]))
const fields = snake(cells(150, 26, 33))
const shot = (t: number) => Math.floor(loop(t, 38, fields.length - 38, 0.5))
const chips = snake(cells(150, 20, 20)),
  bad = new Set([2, 9, 31, 58, 77, 104])
const tested = (t: number) => Math.floor(loop(t, 109, chips.length - 109, 0.4))
const failed = (n: number) => [...bad].filter((i) => i < n).length
const yields = (n: number) => (n ? ((n - failed(n)) / n) * 100 : 100)

/* 방(챔버) 여러 개를 가운데 로봇으로 잇는 장비의 지도 */
type Room = [x: number, y: number, name: string, state: string, seats: number]
const cluster = (rooms: Room[], t: number) => {
  const cx = 280,
    cy = 232
  let s = defs
  for (const [x, y] of rooms) s += path(`M${cx} ${cy}L${x} ${y}`, '#c4cbd2', 46) + path(`M${cx} ${cy}L${x} ${y}`, '#f3f5f7', 42)
  for (const x of [212, 348]) s += path(`M${cx} ${cy}L${x} 356`, '#c4cbd2', 40) + path(`M${cx} ${cy}L${x} 356`, '#f3f5f7', 36)
  s += `<path d="M${cx - 76} ${cy - 32}L${cx - 32} ${cy - 76}H${cx + 32}L${cx + 76} ${cy - 32}V${cy + 32}L${cx + 32} ${cy + 76}H${cx - 32}L${cx - 76} ${cy + 32}Z" fill="url(#hm-steel)" stroke="${LINE}" stroke-width="1.5"/>` + circle(cx, cy, 52, 'none', '#cfd5db')
  const a = -Math.PI / 2 + 0.5 * Math.sin(t * 0.5),
    e = [cx + 26 * Math.cos(a - 0.9), cy + 26 * Math.sin(a - 0.9)],
    f = [cx + 46 * Math.cos(a), cy + 46 * Math.sin(a)]
  s += path(`M${cx} ${cy}L${n1(e[0])} ${n1(e[1])}L${n1(f[0])} ${n1(f[1])}`, '#77828d', 9) + circle(cx, cy, 12, '#77828d') + circle(cx, cy, 5, '#dfe4e8') + text(cx, cy + 48, 'TM', 17, SUB, 600, 'middle')
  for (const [x, y, name, state, seats] of rooms) {
    const w = seats > 1 ? 160 : 132,
      run = state !== 'IDLE'
    s += rect(x - w / 2, y - 62, w, 124, run ? '#fff' : '#f8f9fa', 12, run ? DARK : '#c4cbd2', run ? 2.5 : 1.5)
    s += text(x - w / 2 + 12, y - 38, name, 18, run ? DARK : SUB, 700) + text(x + w / 2 - 12, y - 38, state, 16, run ? DARK : SUB, run ? 600 : 400, 'end')
    for (let i = 0; i < seats; i++) {
      const px = x + (i - (seats - 1) / 2) * 72
      s += run ? circle(px, y + 16, 35, 'url(#hm-plasma)') + circle(px, y + 16, 27, 'url(#hm-wafer)', '#6d88a5') : circle(px, y + 16, 30, '#fff', '#c4cbd2') + circle(px, y + 16, 3, '#c4cbd2')
    }
  }
  /* 로드 록: 안에 든 웨이퍼를 층층이 */
  for (const [x, name, full] of [[212, 'LL1', 7], [348, 'LL2', 17]] as const) {
    s += rect(x - 56, 340, 112, 76, 'url(#hm-steel)', 10, LINE) + text(x - 44, 372, name, 18, DARK, 700) + text(x - 44, 396, `${full}/25`, 16, SUB)
    for (let i = 0; i < 12; i++) s += rect(x + 12, 402 - i * 4.8, 32, 2.6, i * 2 < full ? '#8ba6c2' : '#d5dae0', 1)
  }
  return s
}
const waferMap = (w: number, h: number, list: [number, number][], fill: (n: number) => [string, string?]) => {
  const k = 1.3
  let s = defs + path('M270 425L280 412L290 425Z', LINE, 1.5, '#fff') + circle(280, 216, 198, 'url(#hm-steel)', LINE)
  list.forEach(([i, j], n) => {
    const [f, edge] = fill(n)
    s += rect(280 + (i - 0.5) * w * k + 1.5, 216 + (j - 0.5) * h * k + 1.5, w * k - 3, h * k - 3, f, 2.5, edge ?? '#00000014', edge ? 2.5 : 1)
  })
  return s
}

export const screens: Screen[] = [
  {
    id: 'CZ-01',
    tool: 'CRYSTAL GROWER',
    job: 'INGOT 0127',
    steps: [['MELT', 8], ['SEED DIP', 2], ['SHOULDER', 4], ['BODY', 25], ['TAIL', 5]],
    unit: 'h',
    clock: (t) => 14 + (640 + t * 0.0133) / 48,
    state: 'BODY GROWTH · VACUUM ON',
    map: { name: '장비 안 모습', text: '녹은 실리콘에서 결정 기둥을 돌리며 천천히 끌어올리는 중이에요.' },
    groups: [
      {
        title: 'CRYSTAL',
        name: '결정 기둥',
        text: '굵어지면 더 빨리, 가늘어지면 더 천천히 끌어올려 굵기를 맞춰요.',
        rows: [
          hold('DIAMETER', 'mm', 310, 1, 1.5, 0.5, '기둥 굵기. 나중에 겉을 깎아 300 mm로 맞추려고 더 굵게 키워요.'),
          hold('PULL SPEED', 'mm/min', 0.8, 2, 0.08, 0.02, '끌어올리는 속도. 하루 종일 올려도 1 m 남짓이에요.'),
          { n: 'BODY LENGTH', unit: 'mm', ko: '지금까지 자란 길이', set: 1200, goal: 1200, d: 1, now: (t) => 640 + t * 0.0133 },
        ],
      },
      {
        title: 'ROTATION',
        name: '회전',
        text: '기둥과 도가니를 서로 반대로 돌려요. 그래야 온도와 섞인 성분이 고르게 퍼져요.',
        rows: [hold('SEED', 'rpm', 15, 1, 0.5, 0.06, '기둥이 도는 속도'), hold('CRUCIBLE', 'rpm', -7, 1, 0.5, 0.06, '도가니가 도는 속도. −는 반대 방향이에요.')],
      },
      {
        title: 'HOT ZONE',
        name: '뜨거운 곳',
        text: '실리콘이 녹은 상태를 지키고, 아르곤을 흘려 안을 깨끗하게 해요.',
        rows: [
          hold('HEATER', 'kW', 125, 1, 2, 0.4, '히터에 쓰는 전력. 흔들리면 기둥 굵기도 흔들려요.'),
          hold('Ar FLOW', 'L/min', 80, 1, 3, 0.5, '실리콘에서 나온 증기를 밀어내는 가스'),
          hold('PRESSURE', 'Torr', 50, 1, 3, 0.4, '장비 안 압력. 바깥 공기(760 Torr)보다 훨씬 낮아요.'),
        ],
      },
    ],
    chart: {
      name: '굵기와 속도',
      text: '어깨를 넓힌 다음 굵기가 일정하게 유지되는지 봐요.',
      lines: [
        { n: 'DIAMETER', unit: 'mm', d: 0, min: 0, max: 400, f: (x) => 8 * ramp(x, 8, 8.2) + 302 * Math.sin((ramp(x, 10, 14) * Math.PI) / 2) ** 2 + 1.5 * on(x, 14, 39) * Math.sin(x * 9) - 300 * ramp(x, 39, 44) },
        { n: 'PULL SPEED', unit: 'mm/min', d: 2, min: 0, max: 2, f: (x) => on(x, 8, 44, 0.2) * (0.62 + 0.18 * ramp(x, 13, 15) + 0.05 * Math.sin(x * 4.3) * Math.exp(-Math.abs(x - 15) / 5)) },
      ],
    },
    draw(t) {
      let s = defs + path('M212 18V150H112V420H448V150H348V18', LINE, 3, 'url(#hm-steel)') + path('M228 18V166H128V404H432V166H332V18', '#cfd5db', 1.5)
      s += path('M280 18V84', DARK, 3) + path('M268 84H292V104Q294 122 336 158V322H224V158Q266 122 268 104Z', '#5d6873', 1.5, 'url(#hm-rod)')
      s += path('M176 250V352Q176 390 214 390H346Q384 390 384 352V250', '#98a2ac', 10) + path('M182 306H224V322H336V306H378V352Q378 384 346 384H214Q182 384 182 352Z', '#d97f2c', 1, 'url(#hm-melt)')
      for (let i = 0; i < 5; i++) for (const x of [140, 404]) s += rect(x, 252 + i * 28, 16, 20, HOT, 4)
      const a = (t * 90) % 360
      s += `<ellipse cx="280" cy="52" rx="42" ry="12" fill="none" stroke="${BLUE}" stroke-width="3" stroke-dasharray="190 30" stroke-dashoffset="${n1(-a * 0.6)}"/>`
      s += path('M224 238H336', '#fff', 2, 'none', '5 6') + rect(247, 224, 66, 28, '#fff', 6) + text(280, 245, '310', 19, DARK, 700, 'middle')
      return s + path('M468 158V322M458 158H478M458 322H478', SUB, 1.5) + text(486, 234, 'BODY', 16, SUB, 600) + text(486, 258, String(Math.round(640 + t * 0.0133)), 20, DARK, 700) + text(524, 258, 'mm', 15, SUB)
    },
  },
  {
    id: 'VF-02',
    tool: 'VERTICAL FURNACE',
    job: 'BATCH 0127',
    steps: [['BOAT LOAD', 15], ['RAMP UP', 40], ['O2 STABLE', 2], ['DRY OX', 8], ['PURGE', 45]],
    unit: 'min',
    clock: (t) => loop(t, 60, 4.8, 1 / 60),
    state: 'BOAT UP · DOOR CLOSED',
    map: { name: '온도 구역', text: '히터를 위아래로 나눠 따로 조절해요. 그래야 층층이 쌓인 웨이퍼에 막이 같은 두께로 자라요.' },
    groups: [
      {
        title: 'HEATER ZONE',
        name: '구역별 온도',
        text: '다섯 구역이 모두 설정 온도에 붙어 있는지 봐요. 한 곳만 벌어져도 그 높이의 웨이퍼만 두께가 달라져요.',
        rows: [
          ...['TOP', 'C-TOP', 'CENTER', 'C-BTM', 'BOTTOM'].map((n, i) => hold(n, '°C', 1200, 1, 2, [0.5, 0.35, 0.25, 0.35, 0.6][i], ['맨 위', '위쪽 가운데', '한가운데', '아래쪽 가운데', '맨 아래. 문과 가까워 식기 쉬워요.'][i])),
        ],
      },
      {
        title: 'GAS',
        name: '가스 유량',
        text: '산화하는 동안에는 산소만 흘려요. 온도를 올리고 내릴 때는 질소로 바꿔요.',
        rows: [
          hold('O2', 'slm', 9, 2, 0.3, 0.03, '막을 키우는 산소. slm은 1분에 몇 L인지예요.'),
          { ...hold('N2', 'slm', 0, 2, 0.3, 0, '막이 자라지 않게 채워 두는 질소. 지금은 잠가 뒀어요.') },
        ],
      },
    ],
    chart: {
      name: '온도와 산소의 순서',
      text: '온도가 다 오른 다음에 산소가 들어갔는지 확인해요.',
      lines: [
        { n: 'CENTER', unit: '°C', d: 0, min: 600, max: 1400, f: (x) => 800 + 400 * ramp(x, 15, 53) * (1 - ramp(x, 70, 110)) },
        { n: 'O2', unit: 'slm', d: 1, min: 0, max: 20, f: (x) => 9 * on(x, 55, 65, 0.6) },
      ],
    },
    draw(t) {
      let s = defs + path('M172 400V84Q172 26 280 26Q388 26 388 84V400', LINE, 3, 'url(#hm-tube)') + path('M186 400V90Q186 42 280 42Q374 42 374 90V400', '#d9c4ac', 1.5)
      const names = ['TOP', 'C-TOP', 'CENTER', 'C-BTM', 'BOTTOM']
      for (let i = 0; i < 5; i++) {
        const y = 74 + i * 64
        for (const x of [136, 402]) {
          s += rect(x, y, 22, 54, '#fbe3ca', 5, HOT)
          for (let j = 0; j < 4; j++) s += rect(x + 4, y + 7 + j * 11, 14, 5, HOT, 2.5)
        }
        s += path(`M388 ${y + 27}H366`, SUB, 2) + circle(364, y + 27, 4, SUB) + text(438, y + 23, names[i], 16, SUB, 600) + text(438, y + 45, screens[1].groups[0].rows[i].now(t).toFixed(1), 19, DARK, 700)
      }
      for (let i = 0; i < 25; i++) s += rect(224, 78 + i * 12, 112, 5, 'url(#hm-wafer)', 2)
      s += path('M218 66V384M342 66V384', '#a5aeb7', 4) + rect(200, 384, 160, 16, '#b4bdc5', 4) + rect(156, 400, 248, 12, 'url(#hm-steel)', 3, LINE) + rect(266, 412, 28, 18, '#a5aeb7', 2)
      s += path('M36 362H202V96', BLUE, 4) + `<circle r="4" fill="${BLUE}" cx="${n1(36 + ((t * 40) % 166))}" cy="362"/>` + text(36, 346, 'O2', 18, BLUE, 700) + text(66, 346, '9 slm', 16, SUB)
      return s
    },
  },
  {
    id: 'LI-03',
    tool: 'DUV SCANNER',
    job: 'LOT A0127 · W08/25',
    steps: [['LOAD', 0], ['ALIGN', 0], ['LEVEL', 0], ['EXPOSE', 0], ['UNLOAD', 0]],
    unit: 'FIELD',
    count: 'FIELD',
    clock: (t) => shot(t) + 1,
    state: '193 nm · NA 1.35 · 26 × 33 mm',
    map: { name: '찍은 자리 지도', text: '네모 한 칸이 한 번에 찍는 크기(26 × 33 mm)예요. 파란 칸은 찍은 곳, 테두리가 진한 칸은 지금 찍는 곳이에요.' },
    groups: [
      {
        title: 'EXPOSURE',
        name: '빛과 초점',
        text: '빛의 양이 달라지면 선의 굵기가, 초점이 벗어나면 무늬의 선명함이 달라져요.',
        rows: [hold('DOSE', '%', 100, 2, 0.5, 0.12, '맞추려는 빛의 양의 몇 %인지'), hold('FOCUS', 'nm', 0, 0, 20, 7, '가장 선명한 높이에서 벗어난 거리', { sign: true })],
      },
      {
        title: 'ALIGNMENT',
        name: '정렬 오차',
        text: '아래층 무늬와 얼마나 어긋났는지예요. 옆으로 밀림, 돌아감, 늘어남을 따로 봐요.',
        rows: [
          hold('OFFSET X', 'nm', 0, 1, 1.5, 0.6, '가로로 밀린 거리', { sign: true }),
          hold('OFFSET Y', 'nm', 0, 1, 1.5, 0.6, '세로로 밀린 거리', { sign: true }),
          hold('ROTATION', 'µrad', 0, 2, 0.1, 0.03, '돌아간 각도. 1 µrad이면 1 km 앞에서 1 mm 벗어나요.', { sign: true }),
          hold('SCALE', 'ppm', 0, 2, 0.1, 0.03, '늘어나거나 줄어든 정도. 1 ppm은 백만분의 1이에요.', { sign: true }),
        ],
      },
      {
        title: 'IMMERSION',
        name: '렌즈 아래의 물',
        text: '렌즈와 웨이퍼 사이를 물로 채워요. 물 온도가 변하면 초점과 위치가 함께 흔들려요.',
        rows: [hold('WATER TEMP', '°C', 22, 2, 0.03, 0.008, '소수점 둘째 자리까지 맞추는 물 온도')],
      },
    ],
    chart: {
      name: '칸마다 잰 초점',
      text: '한 칸 찍을 때마다 잰 값이에요. 가장자리에서 튀는 칸이 있는지 봐요.',
      lines: [
        { n: 'FOCUS', unit: 'nm', d: 0, min: -30, max: 30, f: (x) => 7 * wave(Math.round(x), 11) },
        { n: 'DOSE', unit: '%', d: 1, min: 98, max: 104, f: (x) => 100 + 0.12 * wave(Math.round(x), 5) },
      ],
    },
    draw(t) {
      const now = shot(t)
      return waferMap(26, 33, fields, (n) => (n < now ? ['#a8bcd3'] : n === now ? ['#d8c9f7', '#4a3a86'] : ['#fff', '']))
    },
  },
  {
    id: 'ET-04',
    tool: 'ICP ETCH',
    job: 'LOT A0127 · W08/25',
    steps: [['CLAMP', 5], ['GAS STABLE', 10], ['SOURCE ON', 5], ['MAIN ETCH', 60], ['PUMP OUT', 15]],
    unit: 's',
    clock: (t) => loop(t, 51, 28),
    state: 'PM1 PLASMA ON',
    map: { name: '방 지도', text: 'PM은 식각하는 방이에요. 방이 3개라서 유도 코일도 3세트예요. 가운데 로봇(TM)이 웨이퍼를 넣고 빼요.' },
    groups: [
      {
        title: 'CHAMBER',
        name: '방 안 압력',
        text: '가스는 계속 들어오고 빠져나가요. 배기 밸브를 여닫아 압력을 맞춰요.',
        rows: [hold('PRESSURE', 'mTorr', 15, 1, 0.75, 0.12, '방 안의 압력. 바깥 공기의 5만분의 1쯤이에요.'), read('VALVE', '%', 42, 1, 25, 60, 0.9, '배기 밸브가 열린 정도. 압력을 맞추느라 계속 움직여요.')],
      },
      {
        title: 'RF POWER',
        name: 'RF 전력',
        text: '소스는 플라즈마를 만들고, 바이어스는 이온을 웨이퍼로 끌어당겨요.',
        rows: [
          hold('SOURCE', 'W', 800, 0, 16, 2.2, '플라즈마를 만드는 전력'),
          hold('BIAS', 'W', 100, 0, 5, 0.8, '이온을 끌어당기는 전력'),
          read('REFLECTED', 'W', 2, 1, 0, 30, 0.7, '웨이퍼까지 못 가고 되돌아온 전력. 0에 가까울수록 좋아요.'),
        ],
      },
      {
        title: 'CHUCK',
        name: '웨이퍼 받침',
        text: '웨이퍼를 정전기로 붙잡고, 뒷면에 헬륨을 채워 열을 빼요.',
        rows: [hold('TEMP', '°C', 25, 1, 1, 0.12, '받침 온도'), hold('He PRESS.', 'Torr', 10, 1, 0.5, 0.07, '뒷면 헬륨의 압력. 떨어지면 웨이퍼가 들떴다는 신호예요.')],
      },
      {
        title: 'GAS',
        name: '가스 유량',
        text: '가스마다 들어가는 양이에요. 유량 제어기(MFC)가 설정값에 맞춰요.',
        rows: [hold('SF6', 'sccm', 180, 1, 3.6, 0.5, '실리콘을 깎는 가스'), hold('O2', 'sccm', 120, 1, 2.4, 0.4, '옆벽에 보호막을 만드는 가스'), hold('Ar', 'sccm', 10, 1, 0.4, 0.05, '이온이 되어 바닥을 때리는 가스')],
      },
    ],
    chart: {
      name: '전력을 켠 순서',
      text: '소스가 먼저 켜지고 바이어스가 따라 켜졌는지, 그 뒤로 튀지 않는지 봐요.',
      lines: [
        { n: 'SOURCE', unit: 'W', d: 0, min: 0, max: 1000, f: (x) => on(x, 15, 80, 1.2) * (800 + 2.2 * wave(x, 3)) + 60 * Math.exp(-((x - 16.6) ** 2)) },
        { n: 'BIAS', unit: 'W', d: 0, min: 0, max: 250, f: (x) => on(x, 20, 80, 1) * (100 + 0.8 * wave(x, 9)) },
      ],
    },
    draw: (t) => cluster([[280, 74, 'PM1', 'ETCH', 1], [88, 214, 'PM2', 'IDLE', 1], [472, 214, 'PM3', 'IDLE', 1]], t),
  },
  {
    id: 'CV-05',
    tool: 'PECVD',
    job: 'LOT A0127 · W08/25',
    steps: [['PIN LOAD', 8], ['HEATER UP', 12], ['GAS STABLE', 15], ['DEPOSITION', 50], ['PUMP OUT', 15]],
    unit: 's',
    clock: (t) => loop(t, 56, 28),
    state: 'CH-A PLASMA ON',
    map: { name: '방 지도', text: '방 하나에 자리가 두 개라 웨이퍼 두 장에 한꺼번에 막을 쌓아요.' },
    groups: [
      {
        title: 'CHAMBER',
        name: '압력과 전력',
        text: '가스를 채운 방에 전력을 걸어 플라즈마를 만들어요.',
        rows: [
          hold('PRESSURE', 'Torr', 9, 2, 0.2, 0.03, '방 안 압력. 식각기보다 수백 배 높아요.'),
          hold('RF', 'W', 350, 0, 7, 1.3, '플라즈마를 만드는 전력'),
          read('REFLECTED', 'W', 3, 1, 0, 30, 0.8, '되돌아온 전력. 0에 가까울수록 좋아요.'),
        ],
      },
      {
        title: 'HEATER',
        name: '히터와 간격',
        text: '둘 다 막 두께가 고른지에 영향을 줘요.',
        rows: [hold('TEMP', '°C', 390, 1, 3, 0.4, '웨이퍼를 데우는 온도'), hold('GAP', 'mm', 5.08, 2, 0.05, 0.003, '가스가 나오는 샤워헤드와 웨이퍼 사이 거리')],
      },
      {
        title: 'GAS',
        name: '가스와 원료',
        text: '막의 원료인 TEOS는 액체라서, 헬륨이 증기를 싣고 와요.',
        rows: [
          hold('He (TEOS)', 'sccm', 300, 0, 6, 0.9, 'TEOS 증기를 나르는 헬륨'),
          hold('O2', 'sccm', 300, 0, 6, 0.9, '산화막을 이루는 산소'),
          hold('NH3', 'sccm', 20, 1, 0.6, 0.08, '조금 섞는 첨가 가스'),
          hold('TEOS TEMP', '°C', 34, 1, 0.5, 0.06, '원료 통의 온도. 높으면 증기가 더 많이 실려 와요.'),
        ],
      },
    ],
    chart: {
      name: '가스와 전력의 순서',
      text: '가스가 자리 잡은 다음에 전력이 켜졌는지 봐요. 켜져 있는 시간만큼 막이 쌓여요.',
      lines: [
        { n: 'RF', unit: 'W', d: 0, min: 0, max: 500, f: (x) => on(x, 35, 85, 1) * (350 + 1.3 * wave(x, 4)) },
        { n: 'PRESSURE', unit: 'Torr', d: 1, min: 0, max: 20, f: (x) => 9 * (1 - Math.exp(-Math.max(0, x - 20) / 2.6)) * (1 - ramp(x, 86, 92)) },
      ],
    },
    draw: (t) => cluster([[280, 74, 'CH-A', 'DEPO', 2], [88, 214, 'CH-B', 'IDLE', 2], [472, 214, 'CH-C', 'IDLE', 2]], t),
  },
  {
    id: 'CP-06',
    tool: 'Cu CMP',
    job: 'LOT A0127 · W08/25',
    steps: [['HEAD ALIGN', 5], ['SLURRY ON', 5], ['RAMP', 5], ['POLISH', 60], ['RINSE', 20]],
    unit: 's',
    clock: (t) => loop(t, 46, 28),
    state: 'PLATEN 1 POLISHING',
    map: { name: '연마 패드', text: '돌아가는 패드 위에서 웨이퍼(파란 원)를 뒤집어 누르며 갈아요. 거친 연마와 마무리를 패드를 바꿔 가며 해요.' },
    groups: [
      {
        title: 'HEAD',
        name: '웨이퍼를 누르는 헤드',
        text: '세게 누르고 빨리 돌리면 더 빨리 갈려요. 너무 세면 홈 안의 구리까지 파여요.',
        rows: [hold('PRESSURE', 'psi', 1.5, 2, 0.08, 0.012, '웨이퍼를 누르는 힘'), hold('SPEED', 'rpm', 87, 1, 2, 0.3, '헤드가 도는 속도')],
      },
      {
        title: 'PLATEN',
        name: '패드를 얹은 판',
        text: '문지르면 열이 나서 패드 온도도 함께 봐요.',
        rows: [hold('SPEED', 'rpm', 93, 1, 2, 0.3, '판이 도는 속도'), read('PAD TEMP', '°C', 30, 1, 20, 40, 0.5, '패드 표면 온도. 오르면 갈리는 속도가 달라져요.')],
      },
      {
        title: 'SLURRY',
        name: '연마액',
        text: '연마 입자와 약품이 섞인 액체예요. 끊기면 표면이 긁혀요.',
        rows: [hold('FLOW', 'mL/min', 300, 0, 15, 2.4, '1분에 흘리는 양')],
      },
      {
        title: 'END POINT',
        name: '멈출 때',
        text: '갈면서 두께를 재다가, 위쪽 구리가 다 없어지면 멈춰요.',
        rows: [{ n: 'Cu LEFT', unit: 'nm', ko: '웨이퍼 위에 남은 구리 두께', d: 0, lo: 0, hi: 1000, now: (t) => cu(loop(t, 46, 28)) }],
      },
    ],
    chart: {
      name: '남은 구리 두께',
      text: '선이 바닥에 가까워지면 곧 멈출 때예요. 기울기가 갑자기 바뀌면 누르는 힘과 연마액을 확인해요.',
      lines: [
        { n: 'Cu LEFT', unit: 'nm', d: 0, min: 0, max: 1200, f: cu },
        { n: 'HEAD PRESSURE', unit: 'psi', d: 1, min: 0, max: 4, f: (x) => 1.5 * on(x, 10, 75, 2.5) },
      ],
    },
    draw(t) {
      let s = defs
      const pads: [number, number, number][] = [[150, 110, 1], [410, 110, 2], [150, 322, 3]]
      for (const [x, y, n] of pads) {
        s += circle(x, y, 92, 'url(#hm-steel)', LINE) + circle(x, y, 84, n === 1 ? 'url(#hm-pad)' : PALE)
        for (const r of [74, 62, 50, 38, 26]) s += circle(x, y, r, 'none', n === 1 ? '#c6c1b1' : '#dbe0e5', 1.2)
        if (n === 1) {
          const a = t * 1.4
          s += circle(x + 36, y + 10, 41, '#78838e22') + circle(x + 36, y + 6, 40, 'url(#hm-wafer)', '#55718e', 3) + path(`M${n1(x + 36 + 30 * Math.cos(a))} ${n1(y + 6 + 30 * Math.sin(a))}L${n1(x + 36 + 36 * Math.cos(a))} ${n1(y + 6 + 36 * Math.sin(a))}`, '#fff', 4)
          s += path(`M${x - 104} ${y - 84}L${x - 34} ${y - 30}`, '#77828d', 7) + circle(x - 34, y - 30, 8, '#55606b') + circle(x - 30, y - 14, 5, '#8fae95')
        }
        s += rect(x - 52, y + 74, 104, 26, n === 1 ? DARK : '#fff', 13, n === 1 ? '' : '#c4cbd2') + text(x, y + 93, `PLATEN ${n}`, 16, n === 1 ? '#fff' : SUB, 600, 'middle')
      }
      s += rect(322, 250, 176, 148, 'url(#hm-steel)', 12, LINE) + text(410, 280, 'CLEAN · DRY', 16, SUB, 600, 'middle')
      for (const x of [374, 446]) s += circle(x, 334, 30, '#fff', '#c4cbd2') + path(`M${x} 310V358`, '#dbe0e5', 8)
      return s
    },
  },
  {
    id: 'WS-07',
    tool: 'WAFER PROBER',
    job: 'LOT A0127 · W08/25',
    steps: [['LOAD', 0], ['ALIGN', 0], ['CONTACT', 0], ['TEST', 0], ['MAP SAVE', 0]],
    unit: 'DIE',
    count: 'DIE',
    clock: tested,
    state: 'DIE TEST',
    map: { name: '웨이퍼 지도', text: '칸 하나가 칩 하나예요. 초록은 통과, 주황은 불량, 검은 테두리는 지금 검사하는 칩이에요. 불량이 한곳에 몰리거나 줄을 이루면 앞 공정을 의심해요.' },
    groups: [
      {
        title: 'RESULT',
        name: '검사 결과',
        text: '수율은 검사한 칩 가운데 통과한 칩의 비율이에요.',
        rows: [
          { n: 'TESTED', unit: 'die', ko: '지금까지 검사한 칩', set: chips.length, goal: chips.length, d: 0, now: tested },
          { n: 'PASS', unit: 'die', ko: '통과한 칩', d: 0, now: (t) => tested(t) - failed(tested(t)) },
          { n: 'FAIL', unit: 'die', ko: '불량인 칩', d: 0, now: (t) => failed(tested(t)) },
          { n: 'YIELD', unit: '%', ko: '수율. 통과 ÷ 검사', d: 1, lo: 90, hi: 100, now: (t) => yields(tested(t)) },
        ],
      },
      {
        title: 'PROBE',
        name: '탐침 접촉',
        text: '탐침이 제대로 안 닿으면 좋은 칩도 불량으로 나와요.',
        rows: [hold('OVERDRIVE', 'µm', 60, 0, 10, 1.1, '탐침이 닿은 뒤 더 밀어 올린 거리'), read('CONTACT R', 'Ω', 0.28, 2, 0, 0.5, 0.05, '탐침과 패드 사이 저항. 오르면 탐침을 닦아요.')],
      },
      {
        title: 'CHUCK',
        name: '웨이퍼 받침',
        text: '웨이퍼를 데우거나 식혀서 더울 때와 추울 때도 잘 작동하는지 검사해요.',
        rows: [hold('TEMP', '°C', 25, 1, 1, 0.1, '받침 온도')],
      },
    ],
    chart: {
      name: '수율의 흐름',
      text: '처음에는 몇 개만 검사해서 크게 출렁이다가 점점 자리를 잡아요. 갑자기 떨어지면 탐침부터 확인해요.',
      lines: [
        { n: 'YIELD', unit: '%', d: 1, min: 60, max: 100, f: (x) => yields(Math.floor(x)) },
        { n: 'CONTACT R', unit: 'Ω', d: 2, min: 0, max: 2, f: (x) => 0.28 + 0.05 * wave(Math.round(x), 7) },
      ],
    },
    draw(t) {
      const now = tested(t)
      return waferMap(20, 20, chips, (n) => (n === now ? ['#fff', '#22272e'] : n > now ? ['#fff', ''] : bad.has(n) ? [HOT] : ['#9dc3ab']))
    },
  },
  {
    id: 'DA-08',
    tool: 'DIE BONDER',
    job: 'STRIP 0127',
    steps: [['VISION', 0.3], ['PICK UP', 0.4], ['MOVE', 0.3], ['BOND', 0.8], ['RETURN', 0.2]],
    unit: 's',
    clock: (t) => loop(t, 1.25, 0.44, 0.04),
    state: 'ALIGN MARK 2 / 2 FOUND',
    map: { name: '카메라와 기판 지도', text: '칩 모서리의 기준점을 찾아 얼마나 틀어졌는지 알아내요. 오른쪽은 기판에서 칩을 붙인 자리예요.' },
    groups: [
      {
        title: 'PLACEMENT',
        name: '위치 오차',
        text: '붙인 자리가 얼마나 벗어났는지예요. 1 µm는 머리카락 굵기의 약 100분의 1이에요.',
        rows: [
          hold('OFFSET X', 'µm', 0, 1, 1.5, 0.5, '가로로 벗어난 거리', { sign: true }),
          hold('OFFSET Y', 'µm', 0, 1, 1.5, 0.5, '세로로 벗어난 거리', { sign: true }),
          hold('ANGLE', '°', 0, 2, 0.05, 0.012, '칩이 돌아간 각도', { sign: true }),
        ],
      },
      {
        title: 'BOND',
        name: '붙이는 조건',
        text: '칩 밑의 접착 필름을 데운 기판에 일정한 힘으로 눌러 붙여요.',
        rows: [
          hold('FORCE', 'N', 10, 1, 0.5, 0.08, '누르는 힘. 갑자기 튀면 칩이 깨질 수 있어요.'),
          hold('STAGE TEMP', '°C', 120, 1, 3, 0.4, '기판을 올린 판의 온도'),
          read('VACUUM', 'kPa', -82, 0, -100, -60, 1, '칩을 집는 흡착 압력. 0에 가까워지면 칩을 놓칠 수 있어요.'),
        ],
      },
      {
        title: 'PROGRESS',
        name: '진행',
        text: '기판 한 장에 칩 36개를 붙여요.',
        rows: [{ n: 'PLACED', unit: 'die', ko: '지금까지 붙인 칩', set: 36, goal: 36, d: 0, now: () => 20 }],
      },
    ],
    chart: {
      name: '한 번 붙일 때의 힘',
      text: '살짝 대고, 일정한 힘으로 누른 뒤 떼요.',
      lines: [
        { n: 'FORCE', unit: 'N', d: 1, min: 0, max: 16, f: (x) => 1.5 * on(x, 1, 1.72, 0.04) + 8.5 * on(x, 1.08, 1.7, 0.12) },
        { n: 'HEAD Z', unit: 'mm', d: 1, min: 0, max: 20, f: (x) => 8 * (1 - on(x, 0.36, 0.56, 0.1)) * (1 - on(x, 0.9, 1.78, 0.12)) },
      ],
    },
    draw(t) {
      const a = 0.4 * Math.sin(t * 0.8)
      let s = defs + rect(12, 46, 316, 316, '#262d34', 10)
      for (let i = 1; i < 8; i++) s += path(`M${12 + i * 39.5} 46V362M12 ${46 + i * 39.5}H328`, '#ffffff0d', 1)
      s += `<g transform="rotate(${n1(a)} 170 204)">` + rect(78, 112, 184, 184, 'url(#hm-chip)', 3)
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (i % 8 === 0 || j % 8 === 0) s += rect(88 + i * 19, 122 + j * 19, 12, 12, '#ddc98f', 1.5)
      s += rect(120, 154, 100, 100, '#7b8792', 2) + path('M78 138V112H104M236 296H262V270', '#fff', 3) + '</g>'
      s += path('M170 60V180M170 228V348M26 204H146M194 204H314', '#ffffff66', 1.5) + circle(170, 204, 24, 'none', '#ffffff66') + circle(170, 204, 2.5, '#fff')
      s += text(24, 72, 'CAMERA 1', 16, '#dfe4e8', 600) + text(316, 350, '200 µm', 15, '#dfe4e8', 500, 'end') + path('M268 328V334H316V328', '#dfe4e8', 1.5)
      s += text(352, 72, 'SUBSTRATE', 16, SUB, 600) + rect(348, 84, 204, 278, 'url(#hm-steel)', 8, LINE)
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 6; i++) {
          const n = j * 6 + i
          s += rect(358 + i * 31.4, 95 + j * 43.6, 25, 36, n < 20 ? '#8ba6c2' : '#fff', 3, n === 20 ? '#22272e' : '#00000014', n === 20 ? 2.5 : 1)
        }
      return s + text(12, 400, 'OFFSET', 16, SUB, 600) + text(92, 400, `X ${signed(screens[7].groups[0].rows[0].now(t), 1)}   Y ${signed(screens[7].groups[0].rows[1].now(t), 1)} µm`, 18, DARK, 700)
    },
  },
]
/** 갈아 낸 시간에 따라 남은 구리 두께 */
function cu(x: number) {
  return 1000 * (1 - 0.06 * ramp(x, 10, 15) - 0.94 * ramp(x, 15, 72))
}
function signed(v: number, d: number) {
  const s = Math.abs(v).toFixed(d)
  return (+s === 0 ? '' : v > 0 ? '+' : '−') + s
}
/** 화면에 적는 모양 그대로 */
export const show = (r: Row, v: number) => (r.sign ? signed(v, r.d) : (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: r.d, maximumFractionDigits: r.d }))
export const inside = (r: Row, v: number) => (r.lo === undefined || v >= r.lo) && (r.hi === undefined || v <= r.hi)
