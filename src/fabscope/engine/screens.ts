/* 장비 옆 조작 화면 8개. 라인의 모니터 그림(markings.png 1~8칸)과 눌러서 크게 보는 창이 같은 그림을 써요.
   구성은 공개된 SEMI E95 화면 표준의 큰 틀(맨 위 상태 줄, 가운데 정보, 아래 메뉴)만 따르고, 그림은 모두 새로 그렸어요.
   숫자는 process.ts의 기준값과 같아요. */
export const SW = 1000,
  SH = 612
type Row = [name: string, unit: string, set: string, act: string]
type Box = [x: number, y: number, w: number, h: number]
export type ScreenNote = { at: Box; name: string; text: string }
type Screen = { id: string; tool: string; lot: string; step: string; done: number; rows: Row[]; trend: [string, (u: number) => number][]; draw: () => string; notes: ScreenNote[] }

const INK = '#1b242a',
  SUB = '#56636b',
  LINE = '#b9c2c7',
  GREEN = '#1c8a58',
  BLUE = '#2c6fa8',
  HOT = '#d9822b',
  IDLE = '#dfe4e7'
const n1 = (v: number) => +v.toFixed(1)
const text = (x: number, y: number, s: string, size = 22, color = INK, weight = 500, anchor = 'start') =>
  `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${s}</text>`
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 4, stroke = '') =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ''}/>`
const circle = (x: number, y: number, r: number, fill: string, stroke = '', w = 2) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${w}"` : ''}/>`
const path = (d: string, stroke: string, w = 3, fill = 'none', dash = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round"/>`

/* 오른쪽 표와 그래프의 자리. 번호 표시도 이 값을 써요 */
const TX = 592,
  TW = 392,
  TY = 218,
  RH = 31
const rowBox = (from: number, count = 1): Box => [TX + 4, TY + from * RH - 1, TW - 8, count * RH]
const TREND: Box = [TX, 444, TW, 90]

/* 웨이퍼를 나눈 칸. 둥근 웨이퍼 안에 네 귀퉁이가 모두 들어오는 칸만 세요 */
const cells = (r: number, w: number, h: number) => {
  const out: [number, number][] = []
  for (let j = -20; j <= 20; j++)
    for (let i = -20; i <= 20; i++) if (Math.hypot((Math.abs(i) + 0.5) * w, (Math.abs(j) + 0.5) * h) <= r) out.push([i, j])
  return out
}
/* 지그재그로 지나가는 차례 */
const snake = (list: [number, number][]) => [...list].sort((a, b) => a[1] - b[1] || (a[1] % 2 ? b[0] - a[0] : a[0] - b[0]))
const fields = snake(cells(150, 26, 33)),
  shot = 47
const chips = snake(cells(150, 20, 20)),
  tested = 121,
  bad = new Set([2, 9, 31, 58, 77, 104])
const good = tested - bad.size

/* 방(챔버) 여러 개를 가운데 로봇으로 잇는 장비의 지도 */
const cluster = (rooms: [x: number, y: number, name: string, on: boolean, seats: number][], note: string) => {
  const cx = 296,
    cy = 300
  let s = ''
  for (const [x, y] of rooms) s += path(`M${cx} ${cy}L${x} ${y}`, '#9aa6ac', 40)
  for (const x of [226, 366]) s += path(`M${cx} ${cy}L${x} 430`, '#9aa6ac', 34)
  s += `<path d="M${cx - 74} ${cy - 30}L${cx - 30} ${cy - 74}H${cx + 30}L${cx + 74} ${cy - 30}V${cy + 30}L${cx + 30} ${cy + 74}H${cx - 30}L${cx - 74} ${cy + 30}Z" fill="#eef1f2" stroke="#7d8a91" stroke-width="2"/>`
  s += path(`M${cx - 8} ${cy + 24}L${cx - 30} ${cy - 8}L${cx - 4} ${cy - 44}`, SUB, 10) + circle(cx - 8, cy + 24, 13, SUB) + text(cx + 8, cy + 54, 'TM', 20, SUB, 600)
  for (const [x, y, name, on, seats] of rooms) {
    const w = seats > 1 ? 150 : 118
    s += rect(x - w / 2, y - 52, w, 104, on ? '#d8eee2' : '#f4f6f7', 8, on ? GREEN : '#9aa6ac')
    for (let i = 0; i < seats; i++) s += circle(x + (i - (seats - 1) / 2) * 66, y + 12, 27, on ? '#8fb6d6' : '#fff', '#7d8a91')
    s += text(x, y - 27, name, 20, INK, 700, 'middle')
  }
  for (const [x, name, on] of [[226, 'LL1', false], [366, 'LL2', true]] as const) {
    s += rect(x - 50, 404, 100, 66, '#f4f6f7', 6, '#9aa6ac') + circle(x + 20, 437, 22, on ? '#8fb6d6' : '#fff', '#7d8a91') + text(x - 42, 444, name, 20, INK, 700)
  }
  return s + text(36, 512, note, 21, SUB)
}

export const screens: Screen[] = [
  {
    id: 'CZ-01',
    tool: 'CRYSTAL GROWER',
    lot: 'INGOT 0127',
    step: 'BODY  4/5',
    done: 0.58,
    rows: [
      ['DIA. OFFSET', 'mm', '0.0', '+0.3'],
      ['PULL SPEED', 'mm/min', '0.80', '0.79'],
      ['SEED ROT.', 'rpm', '15.0', '15.0'],
      ['CRUCIBLE ROT.', 'rpm', '-7.0', '-7.0'],
      ['HEATER', 'kW', '125', '125'],
    ],
    trend: [
      ['DIAMETER', (u) => 0.55 + 0.1 * Math.sin(u * 15) * Math.exp(-u * 1.6) + 0.02 * Math.sin(u * 60)],
      ['PULL SPEED', (u) => 0.28 - 0.08 * Math.sin(u * 15 + 0.6) * Math.exp(-u * 1.6)],
    ],
    draw() {
      let s = path('M236 104V246H150V470H442V246H356V104', '#7d8a91', 6, '#eef1f2')
      s += path('M296 104V176', SUB, 4) + path('M284 176H308V196L340 236V372H252V236L284 196Z', '#4f5f69', 2, '#7f919b')
      s += path('M196 322V420Q196 446 222 446H370Q396 446 396 420V322', '#8d999f', 8, 'none')
      s += path('M202 360H252V374H340V360H390V418Q390 440 368 440H224Q202 440 202 418Z', HOT, 0, '#f0a04b')
      for (let i = 0; i < 4; i++) for (const x of [166, 408]) s += rect(x, 326 + i * 28, 18, 18, HOT, 3)
      s += path('M330 130A36 12 0 1 1 262 130', BLUE, 4) + path('M262 130l-4 -14M262 130l14 -4', BLUE, 4)
      s += path('M464 246V372M452 246H476M452 372H476', SUB, 2) + text(484, 302, 'BODY', 20, SUB, 600) + text(484, 330, '640', 24, INK, 700) + text(534, 330, 'mm', 18, SUB)
      s += path('M252 300H340', BLUE, 2, 'none', '6 5') + path('M252 292V308M340 292V308', BLUE, 3)
      return s + text(36, 512, 'Ar FLOW ON  ·  VACUUM PUMP ON', 21, SUB)
    },
    notes: [
      { at: rowBox(0), name: '기둥 지름', text: '정해 둔 굵기에서 얼마나 벗어났는지 보여 줘요. 굵어지면 더 빨리, 가늘어지면 더 천천히 끌어올려 맞춰요.' },
      { at: rowBox(1), name: '끌어올리는 속도', text: '1분에 1 mm도 안 올라가요. 하루 종일 끌어올려도 1 m 남짓이에요.' },
      { at: rowBox(2, 2), name: '회전 속도', text: '기둥과 도가니를 서로 반대로 돌려요. 그래야 온도와 섞인 성분이 고르게 퍼져요.' },
      { at: rowBox(4), name: '히터 전력', text: '실리콘이 녹은 상태를 지키는 데 쓰는 전력이에요. 온도가 흔들리면 기둥 굵기도 흔들려요.' },
    ],
  },
  {
    id: 'VF-02',
    tool: 'VERTICAL FURNACE',
    lot: 'BATCH 0127',
    step: 'DRY OX  4/5',
    done: 0.46,
    rows: [
      ['ZONE TOP', '°C', '1200', '1200.3'],
      ['ZONE CENTER', '°C', '1200', '1200.0'],
      ['ZONE BOTTOM', '°C', '1200', '1199.8'],
      ['O2', 'slm', '9.0', '9.0'],
      ['N2', 'slm', '0.0', '0.0'],
    ],
    trend: [
      ['TEMP', (u) => 0.2 + 0.6 * Math.min(1, Math.max(0, (u - 0.1) / 0.34))],
      ['O2', (u) => (u > 0.5 ? 0.5 : 0.08)],
    ],
    draw() {
      let s = path('M196 440V150Q196 104 296 104Q396 104 396 150V440', '#7d8a91', 6, '#f7f1e8')
      const names = ['TOP', 'C-TOP', 'CENTER', 'C-BTM', 'BOTTOM']
      for (let i = 0; i < 5; i++) {
        const y = 146 + i * 58
        for (const x of [160, 404]) s += rect(x, y, 28, 50, HOT, 4)
        s += text(446, y + 33, names[i], 20, i % 2 ? SUB : INK, 600)
      }
      for (let i = 0; i < 20; i++) s += rect(238, 150 + i * 13.6, 116, 6, '#7f9bb0', 2)
      s += path('M232 140V430M360 140V430', '#7d8a91', 5) + rect(220, 430, 152, 22, '#9aa6ac') + rect(284, 452, 24, 30, '#7d8a91')
      s += path('M70 437H214V170', BLUE, 5) + text(70, 424, 'O2', 22, BLUE, 700)
      return s + text(36, 512, 'BOAT UP  ·  DOOR CLOSED', 21, SUB)
    },
    notes: [
      { at: [150, 138, 400, 300], name: '온도 구역', text: '히터를 위아래로 나눠 따로 조절해요. 그래야 층층이 쌓인 웨이퍼에 막이 같은 두께로 자라요.' },
      { at: rowBox(0, 3), name: '설정 온도와 지금 온도', text: 'SET은 맞추려는 값, ACT는 지금 잰 값이에요. 둘이 벌어지면 경보가 떠요.' },
      { at: rowBox(3, 2), name: '가스 유량', text: '산화하는 동안에는 산소만 흘려요. 온도를 올리고 내릴 때는 질소로 바꿔요.' },
      { at: TREND, name: '시간 그래프', text: '온도가 다 오른 다음에 산소가 들어갔는지 순서를 확인해요.' },
    ],
  },
  {
    id: 'LI-03',
    tool: 'DUV SCANNER',
    lot: 'LOT A0127  W08/25',
    step: 'EXPOSE  3/5',
    done: shot / fields.length,
    rows: [
      ['DOSE', '%', '100.0', '100.1'],
      ['FOCUS', 'nm', '0', '+4'],
      ['ALIGN X', 'nm', '0.0', '+0.6'],
      ['ALIGN Y', 'nm', '0.0', '-0.4'],
      ['FIELD', '', String(fields.length), String(shot)],
    ],
    trend: [
      ['FOCUS', (u) => 0.6 + 0.05 * Math.sin(u * 40) + 0.04 * Math.sin(u * 91)],
      ['DOSE', (u) => 0.28 + 0.012 * Math.sin(u * 70)],
    ],
    draw() {
      const k = 1.2,
        x0 = 296,
        y0 = 280
      let s = circle(x0, y0, 186, '#eef1f2', '#7d8a91', 4)
      fields.forEach(([i, j], n) => {
        s += rect(x0 + (i - 0.5) * 26 * k + 1.5, y0 + (j - 0.5) * 33 * k + 1.5, 26 * k - 3, 33 * k - 3, n < shot ? '#a9bfe3' : n === shot ? '#6d4fc4' : '#fff', 2, n === shot ? '#4c33a0' : '#b9c2c7')
      })
      return s + path('M286 472L296 462L306 472Z', '#7d8a91', 2, '#fff') + text(36, 512, '193 nm  ·  NA 1.35  ·  FIELD 26 x 33 mm', 21, SUB)
    },
    notes: [
      { at: [102, 88, 388, 386], name: '찍은 자리 지도', text: '네모 한 칸이 한 번에 찍는 크기(26 × 33 mm)예요. 파란 칸은 찍은 곳, 진한 보라 칸은 지금 찍는 곳이에요.' },
      { at: rowBox(0), name: '빛의 양 (DOSE)', text: '맞추려는 양의 몇 %인지 보여 줘요. 많거나 적으면 선의 굵기가 달라져요.' },
      { at: rowBox(1), name: '초점 (FOCUS)', text: '초점이 벗어나면 무늬가 흐려져요. 그래서 웨이퍼 높이를 계속 재면서 맞춰요.' },
      { at: rowBox(2, 2), name: '정렬 오차 (ALIGN)', text: '아래층 무늬와 얼마나 어긋났는지 보여 줘요. 1 nm 안팎까지 맞춰요.' },
    ],
  },
  {
    id: 'ET-04',
    tool: 'ICP ETCH',
    lot: 'LOT A0127  W08/25',
    step: 'MAIN ETCH  4/5',
    done: 0.52,
    rows: [
      ['PRESSURE', 'mTorr', '15.0', '15.0'],
      ['SOURCE RF', 'W', '800', '800'],
      ['BIAS RF', 'W', '100', '100'],
      ['REFLECTED', 'W', '-', '2'],
      ['SF6', 'sccm', '180', '180'],
      ['O2', 'sccm', '120', '120'],
      ['Ar', 'sccm', '10', '10'],
    ],
    trend: [
      ['SOURCE RF', (u) => (u < 0.3 ? 0.08 : 0.72 + 0.01 * Math.sin(u * 80))],
      ['BIAS RF', (u) => (u < 0.5 ? 0.08 : 0.34 + 0.01 * Math.sin(u * 60))],
    ],
    draw: () => cluster([[296, 148, 'PM1', true, 1], [122, 262, 'PM2', false, 1], [470, 262, 'PM3', false, 1]], 'PM1 PLASMA ON  ·  PM2, PM3 IDLE'),
    notes: [
      { at: [52, 88, 488, 392], name: '방 지도', text: 'PM은 식각하는 방이에요. 방이 3개라서 유도 코일도 3세트예요. 가운데 로봇(TM)이 웨이퍼를 넣고 빼요.' },
      { at: rowBox(0), name: '압력', text: '방 안에 가스가 얼마나 남아 있는지예요. 배기 밸브를 열고 닫아 맞춰요.' },
      { at: rowBox(1, 3), name: 'RF 전력', text: 'SOURCE는 플라즈마를 만들고 BIAS는 이온을 끌어당겨요. REFLECTED는 되돌아온 전력이라 0에 가까울수록 좋아요.' },
      { at: rowBox(4, 3), name: '가스 유량', text: '가스마다 들어가는 양이에요. 유량 제어기(MFC)가 설정값에 맞춰요.' },
    ],
  },
  {
    id: 'CV-05',
    tool: 'PECVD',
    lot: 'LOT A0127  W08/25',
    step: 'DEPOSITION  4/5',
    done: 0.4,
    rows: [
      ['PRESSURE', 'Torr', '9.0', '9.0'],
      ['RF', 'W', '350', '350'],
      ['REFLECTED', 'W', '-', '3'],
      ['HEATER', '°C', '390', '390'],
      ['GAP', 'mm', '5.08', '5.08'],
      ['He (TEOS)', 'sccm', '300', '300'],
      ['O2', 'sccm', '300', '300'],
    ],
    trend: [
      ['HEATER', (u) => 0.72 + 0.008 * Math.sin(u * 50)],
      ['RF', (u) => (u < 0.45 ? 0.08 : 0.42 + 0.01 * Math.sin(u * 70))],
    ],
    draw: () => cluster([[296, 148, 'CH-A', true, 2], [122, 262, 'CH-B', false, 2], [470, 262, 'CH-C', false, 2]], 'CH-A PLASMA ON  ·  CH-B, CH-C IDLE'),
    notes: [
      { at: [40, 88, 512, 392], name: '방 지도', text: '방 하나에 자리가 두 개라 웨이퍼 두 장에 한꺼번에 막을 쌓아요.' },
      { at: rowBox(1, 2), name: 'RF 전력', text: '가스를 플라즈마로 만드는 전력이에요. REFLECTED는 되돌아온 전력이라 0에 가까울수록 좋아요.' },
      { at: rowBox(3, 2), name: '히터 온도와 간격', text: '웨이퍼를 데우는 온도, 그리고 샤워헤드와의 거리예요. 둘 다 막 두께가 고른지에 영향을 줘요.' },
      { at: rowBox(5, 2), name: '가스 유량', text: 'TEOS는 막의 원료예요. 액체라서 헬륨(He)이 증기를 싣고 와요.' },
    ],
  },
  {
    id: 'CP-06',
    tool: 'Cu CMP',
    lot: 'LOT A0127  W08/25',
    step: 'POLISH  4/5',
    done: 0.66,
    rows: [
      ['HEAD PRESS.', 'psi', '1.5', '1.5'],
      ['PLATEN', 'rpm', '93', '93'],
      ['HEAD', 'rpm', '87', '87'],
      ['SLURRY', 'mL/min', '300', '299'],
      ['RETAINER RING', '', 'OK', 'OK'],
    ],
    trend: [['Cu THICKNESS', (u) => Math.max(0.08, 0.84 - u * 1.16) + (u < 0.6 ? 0.008 * Math.sin(u * 60) : 0)]],
    draw() {
      let s = ''
      for (const [x, y, n, on] of [[170, 184, 1, true], [422, 184, 2, false], [170, 398, 3, false]] as const) {
        s += circle(x, y, 86, on ? '#e9e3cf' : '#eef1f2', '#7d8a91', 4)
        for (const r of [72, 52, 32]) s += circle(x, y, r, 'none', '#c9c4b2', 2)
        if (on) s += circle(x + 32, y + 8, 44, '#8fb6d6', BLUE, 4) + path(`M${x - 92} ${y - 70}L${x - 30} ${y - 26}`, SUB, 7) + circle(x - 30, y - 26, 9, '#7fa37a')
        s += text(x, y + 112, `PLATEN ${n}`, 20, on ? INK : SUB, 700, 'middle')
      }
      s += rect(338, 330, 168, 116, '#f4f6f7', 8, '#9aa6ac') + text(422, 362, 'CLEAN / DRY', 20, INK, 700, 'middle') + circle(422, 406, 28, '#fff', '#7d8a91')
      return s
    },
    notes: [
      { at: [72, 92, 196, 212], name: '연마 패드', text: '돌아가는 패드 위에서 웨이퍼(파란 원)를 뒤집어 누르며 갈아요. 거친 연마와 마무리를 패드를 바꿔 가며 해요.' },
      { at: rowBox(0, 3), name: '누르는 힘과 회전', text: '세게 누르고 빨리 돌리면 더 빨리 갈려요. 너무 세면 홈 안의 구리까지 파여요.' },
      { at: rowBox(3), name: '슬러리', text: '연마 입자와 약품이 섞인 액체예요. 끊기면 표면이 긁혀서 유량을 계속 봐요.' },
      { at: TREND, name: '남은 구리 두께', text: '갈면서 구리 두께를 재요. 선이 바닥에 닿으면 위쪽 구리가 다 없어진 거라 멈춰요.' },
    ],
  },
  {
    id: 'WS-07',
    tool: 'WAFER PROBER',
    lot: 'LOT A0127  W08/25',
    step: 'TESTING',
    done: tested / chips.length,
    rows: [
      ['TESTED', '', String(chips.length), String(tested)],
      ['PASS', '', '', String(good)],
      ['FAIL', '', '', String(bad.size)],
      ['YIELD', '%', '', ((good / tested) * 100).toFixed(1)],
      ['CHUCK TEMP', '°C', '25', '25'],
      ['CONTACT', '', 'ON', 'ON'],
    ],
    trend: [['YIELD', (u) => 0.72 + 0.14 * Math.exp(-u * 5) * Math.sin(u * 22)]],
    draw() {
      const k = 1.2,
        x0 = 296,
        y0 = 280
      let s = circle(x0, y0, 186, '#eef1f2', '#7d8a91', 4)
      chips.forEach(([i, j], n) => {
        const fill = n >= tested ? '#fff' : bad.has(n) ? '#c8473d' : '#7cc09d'
        s += rect(x0 + (i - 0.5) * 20 * k + 1.5, y0 + (j - 0.5) * 20 * k + 1.5, 20 * k - 3, 20 * k - 3, n === tested ? '#f2c14e' : fill, 2, '#b9c2c7')
      })
      return s + text(36, 512, 'PASS', 21, '#1c8a58', 700) + text(110, 512, 'FAIL', 21, '#c8473d', 700) + text(178, 512, 'NOW', 21, '#9a7410', 700)
    },
    notes: [
      { at: [102, 88, 388, 386], name: '웨이퍼 지도', text: '칸 하나가 칩 하나예요. 초록은 통과, 빨강은 불량, 흰색은 아직 안 잰 칩이에요.' },
      { at: rowBox(0, 4), name: '수율 (YIELD)', text: '잰 칩 가운데 통과한 칩의 비율이에요. 불량이 한곳에 몰리면 앞 공정을 의심해요.' },
      { at: rowBox(4), name: '척 온도', text: '웨이퍼를 데우거나 식혀서 더울 때와 추울 때도 잘 작동하는지 검사해요.' },
      { at: rowBox(5), name: '접촉 상태', text: '탐침이 패드에 제대로 닿았는지예요. 안 닿으면 좋은 칩도 불량으로 나와요.' },
    ],
  },
  {
    id: 'DA-08',
    tool: 'DIE BONDER',
    lot: 'STRIP 0127',
    step: 'PLACE  4/5',
    done: 0.55,
    rows: [
      ['OFFSET X', 'µm', '0.0', '+0.6'],
      ['OFFSET Y', 'µm', '0.0', '-0.4'],
      ['ANGLE', '°', '0.00', '0.01'],
      ['VACUUM', '', 'ON', 'ON'],
      ['PLACED', '', '36', '20'],
    ],
    trend: [['BOND FORCE', (u) => (u < 0.25 ? 0.08 : u < 0.36 ? 0.08 + ((u - 0.25) / 0.11) * 0.62 : u < 0.76 ? 0.7 : u < 0.84 ? 0.7 - ((u - 0.76) / 0.08) * 0.62 : 0.08)]],
    draw() {
      let s = rect(36, 96, 300, 300, '#39454c', 4) + text(50, 126, 'CAMERA', 20, '#dfe6ea', 600)
      s += rect(96, 156, 180, 180, '#8b9aa3', 2)
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (i % 5 === 0 || j % 5 === 0) s += rect(110 + i * 28, 170 + j * 28, 12, 12, '#d8c07a', 1)
      for (const [x, y] of [[96, 156], [276, 336]]) s += path(`M${x - 22} ${y}H${x + 22}M${x} ${y - 22}V${y + 22}`, '#55d08f', 3)
      s += path('M36 246H336M186 96V396', '#ffffff55', 2)
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 6; i++) {
          const n = j * 6 + i
          s += rect(364 + i * 33, 130 + j * 44, 27, 36, n < 20 ? '#7cc09d' : n === 20 ? '#f2c14e' : '#fff', 2, '#b9c2c7')
        }
      s += text(364, 116, 'SUBSTRATE', 20, INK, 700)
      return s + text(36, 436, 'ALIGN MARK  2 / 2', 22, INK, 600) + text(36, 512, 'DONE 20  ·  NOW 1  ·  LEFT 15', 21, SUB)
    },
    notes: [
      { at: [32, 92, 308, 308], name: '카메라 화면', text: '칩 모서리의 기준점(초록 십자)을 찾아 칩이 어디에 얼마나 틀어져 있는지 알아내요.' },
      { at: [356, 92, 208, 302], name: '기판 지도', text: '칩을 붙일 자리예요. 초록은 붙인 곳, 노랑은 지금 붙이는 곳이에요.' },
      { at: rowBox(0, 3), name: '위치 오차', text: '붙인 자리가 얼마나 벗어났는지예요. 1 µm는 머리카락 굵기의 약 100분의 1이에요.' },
      { at: TREND, name: '누르는 힘', text: '칩을 살짝 대고, 일정한 힘으로 누른 뒤 떼요. 힘이 갑자기 튀면 칩이 깨질 수 있어요.' },
    ],
  },
]

/* 화면 전체. 번호는 크게 보는 창에서만 얹어요 */
export function screenSvg(k: number) {
  const c = screens[k]
  let s = rect(0, 0, SW, SH, '#d5dbde', 0)
  /* 맨 위: 어느 장비인지, 지금 상태, 경보 */
  s += rect(0, 0, SW, 64, '#22343f', 0) + text(20, 43, c.id, 30, '#fff', 700) + text(128, 42, c.tool, 24, '#cfdbe1', 500)
  s += rect(432, 14, 138, 36, GREEN) + text(501, 40, 'RUNNING', 22, '#fff', 700, 'middle') + text(600, 40, 'REMOTE', 22, '#cfdbe1', 500) + text(736, 40, 'ALARM 0', 22, '#cfdbe1', 500) + text(980, 40, '09:12', 22, '#cfdbe1', 500, 'end')
  /* 왼쪽: 장비 안 그림 */
  s += rect(16, 80, 560, 454, '#fbfcfc', 6, LINE) + c.draw()
  /* 오른쪽: 작업, 설정값과 지금 값, 그래프 */
  s += rect(TX, 80, TW, 96, '#fbfcfc', 6, LINE) + text(TX + 16, 110, c.lot, 22, INK, 700) + text(TX + 16, 140, c.step, 22, SUB, 500) + text(TX + TW - 16, 140, Math.round(c.done * 100) + ' %', 22, INK, 700, 'end')
  s += rect(TX + 16, 154, TW - 32, 10, IDLE, 5) + rect(TX + 16, 154, (TW - 32) * c.done, 10, GREEN, 5)
  s += rect(TX, 186, TW, 250, '#fbfcfc', 6, LINE) + text(TX + 284, 211, 'SET', 19, SUB, 600, 'end') + text(TX + TW - 14, 211, 'ACT', 19, SUB, 600, 'end')
  c.rows.forEach(([name, unit, set, act], i) => {
    const y = TY + i * RH
    if (i % 2 === 0) s += rect(TX + 2, y - 1, TW - 4, RH, '#eef2f4', 0)
    s += text(TX + 14, y + 22, name + (unit ? `<tspan fill="${SUB}" font-size="17" font-weight="500" dx="8">${unit}</tspan>` : ''), 21, INK, 600)
    s += text(TX + 284, y + 22, set, 21, SUB, 500, 'end') + text(TX + TW - 14, y + 22, act, 22, INK, 700, 'end')
  })
  const [x, y, w, h] = TREND
  s += rect(x, y, w, h, '#1b2a33', 6)
  for (const a of [0.52, 0.76]) s += path(`M${x + 8} ${n1(y + h * a)}H${x + w - 8}`, '#34474f', 1)
  c.trend.forEach(([name, f], i) => {
    const color = ['#7fd6a8', '#8fc4ee'][i]
    s += path('M' + Array.from({ length: 61 }, (_, j) => `${n1(x + 8 + (w - 16) * (j / 60))} ${n1(y + h - 4 - (h - 30) * f(j / 60))}`).join('L'), color, 3)
    s += text(x + 14 + i * 190, y + 22, name, 18, color, 600)
  })
  /* 맨 아래: 메뉴 */
  ;['MAIN', 'JOB', 'RECIPE', 'TREND', 'ALARM', 'SETUP'].forEach((name, i) => {
    s += rect(16 + i * 162.4, 550, 156, 48, i ? '#eef1f2' : '#2f6f9e', 6, i ? LINE : '') + text(94 + i * 162.4, 582, name, 21, i ? INK : '#fff', 600, 'middle')
  })
  return s
}
