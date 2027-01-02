/* 작업 태블릿으로 푸는 이상 대응 세 건.
   알림 → 라인에서 장비 확인 → 사무실에서 기록 비교 → 조치 → 다시 확인하고 보고.
   값은 공정 배우기의 조작 화면과 같은 기준값을 쓰고, 흔들림은 정해진 수열이라 볼 때마다 같아요 */
export type Option = [text: string, why: string]
export type Reading = [name: string, unit: string, set: string, act: string]
export type Line = { name: string; values: number[] }
export type DutyCase = {
  code: string
  /** 라인에서 몇 번째 장비인지 */
  bay: number
  tool: string
  unit: string
  time: string
  /** 알림에 뜨는 신호. 원인은 적지 않아요 */
  signal: string
  sense: string
  symptom: string
  /** 장비 조작 화면. 몇 번째 줄이 벗어났는지 */
  panel: Reading[]
  odd: number
  oddWhy: string
  panelWrong: string
  /** 그래프 공통: 단위 · 세로 범위 · 관리 한계 */
  axis: { unit: string; min: number; max: number; low?: number; high?: number; ticks: [string, string] }
  /** 벗어난 신호의 기록 */
  trend: number[]
  /** 같은 신호를 다른 챔버나 장비와 비교 */
  peers: Line[]
  /** 같은 시간의 다른 신호 */
  others: (Line & { min: number; max: number; unit: string; now: string })[]
  log: [when: string, what: string][]
  hints: [trend: string, peers: string, others: string, log: string]
  cause: { ask: string; options: Option[]; answer: number }
  act: { options: Option[]; answer: number }
  /** 조치한 뒤의 기록 */
  after: number[]
  report: { what: string; why: string; did: string; check: string }
  keep: string
}
const wave = (i: number, seed: number) => 0.5 * Math.sin(i * 1.7 + seed) + 0.32 * Math.sin(i * 2.9 + seed * 2.3) + 0.18 * Math.cos(i * 0.6 + seed)
export const run = (n: number, seed: number, noise: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i) + noise * wave(i, seed))
const N = 36
export const cases: DutyCase[] = [
  {
    code: 'DUTY-1', bay: 3, tool: '식각', unit: '챔버 B', time: '09:42', signal: '반사 전력', sense: '되돌아온 전력. 작을수록 좋아요',
    symptom: '반사 전력이 기준을 넘어 챔버 B가 스스로 멈췄어요. 안에 있던 웨이퍼 묶음(로트)도 다음 공정으로 못 가게 묶어 뒀어요.',
    panel: [['압력', 'mTorr', '15', '15'], ['소스 전력', 'W', '800', '800'], ['반사 전력', 'W', '30 이하', '64'], ['SF₆ 유량', 'sccm', '180', '180'], ['O₂ 유량', 'sccm', '120', '120']],
    odd: 2, oddWhy: '보낸 전력 가운데 64 W가 플라즈마에 들어가지 못하고 되돌아왔어요. 압력과 가스는 정상이에요.', panelWrong: '이 값은 기준과 같아요. 기준을 벗어난 줄을 찾아보세요.',
    axis: { unit: 'W', min: 0, max: 80, high: 30, ticks: ['09:06', '09:42'] },
    trend: run(N, 2, 2.2, (i) => (i < 27 ? 7 : i < 29 ? 7 + (i - 26) * 20 : 62)),
    peers: [
      { name: '챔버 A', values: run(N, 5, 2, () => 6) },
      { name: '챔버 B', values: run(N, 2, 2.2, (i) => (i < 27 ? 7 : i < 29 ? 7 + (i - 26) * 20 : 62)) },
      { name: '챔버 C', values: run(N, 9, 2, () => 8) },
    ],
    others: [
      { name: '압력', unit: 'mTorr', now: '15', min: 10, max: 20, values: run(N, 3, 0.2, () => 15) },
      { name: 'SF₆ 유량', unit: 'sccm', now: '180', min: 150, max: 210, values: run(N, 7, 1.2, () => 180) },
      { name: '웨이퍼 받침 온도', unit: '°C', now: '20', min: 10, max: 30, values: run(N, 1, 0.3, () => 20) },
      { name: '정합 위치', unit: '%', now: '100', min: 0, max: 110, values: run(N, 4, 0.8, (i) => Math.min(99, i < 20 ? 52 : 52 + (i - 20) * 7)) },
    ],
    log: [['어제 22:10', '챔버 B 정기 세정을 마침'], ['오늘 06:00', '챔버 A, B, C 시험 웨이퍼 합격'], ['오늘 09:42', '챔버 B 반사 전력 알림, 장비 멈춤'], ['최근 7일', '레시피 바뀐 것 없음']],
    hints: ['천천히 올랐나요, 갑자기 올랐나요?', '다른 챔버도 같이 올랐나요?', '같은 시간에 함께 움직인 값이 있나요?', '알림과 이어지는 일이 있나요?'],
    cause: { ask: '어디부터 살펴봐야 할까요?', answer: 1, options: [
      ['SF₆ 가스를 보내는 유량 제어기', '유량은 180 sccm 그대로예요. 가스는 제대로 들어갔어요.'],
      ['전력을 맞춰 넣는 매칭 네트워크', '정합 위치가 끝까지 움직인 뒤에 반사 전력이 뛰었어요. 더 맞출 여유가 없어서 전력이 되돌아온 거예요.'],
      ['세 챔버가 함께 쓰는 식각 레시피', '같은 레시피를 쓰는 챔버 A와 C는 정상이에요. 레시피도 바뀌지 않았어요.'],
    ] },
    act: { answer: 2, options: [
      ['기준을 30 W보다 높여서 다시 돌려요', '알림만 사라지고 원인은 그대로예요. 웨이퍼가 덜 깎일 수 있어요.'],
      ['소스 전력을 더 올려서 모자란 만큼 채워요', '되돌아오는 전력도 함께 늘어 부품이 상할 수 있어요.'],
      ['챔버 B를 세워 둔 채 매칭 네트워크를 점검해요', '문제가 있는 챔버만 세우고 점검해요. A와 C는 계속 일할 수 있어요.'],
    ] },
    after: run(N, 6, 2, () => 6),
    report: { what: '식각 챔버 B에서 반사 전력이 64 W까지 올라 장비가 멈춤', why: '매칭 네트워크가 더 맞출 수 없는 위치까지 움직임', did: '챔버 B만 세우고 매칭 네트워크 점검', check: '시험 웨이퍼에서 반사 전력 6 W 안팎, 식각 결과 합격' },
    keep: '한 챔버만 갑자기 이상하면, 그 챔버의 부품부터 봐요.',
  },
  {
    code: 'DUTY-3', bay: 1, tool: '산화', unit: '1호기', time: '10:20', signal: '냉각수 유량', sense: '뜨거운 장비의 겉을 식히는 물이에요',
    symptom: '냉각수가 기준보다 적게 흘러 1호기가 스스로 멈췄어요. 들어가려던 웨이퍼 묶음(로트)은 앞에서 기다리고 있어요.',
    panel: [['위쪽 온도', '°C', '1200', '1200'], ['가운데 온도', '°C', '1200', '1200'], ['아래쪽 온도', '°C', '1200', '1200'], ['냉각수 유량', 'L/min', '16 이상', '11'], ['냉각수 온도', '°C', '20', '20']],
    odd: 3, oddWhy: '16은 넘어야 하는데 11만 흘러요. 물이 모자라면 장비 겉이 너무 뜨거워져요.', panelWrong: '이 값은 기준과 같아요. 기준을 벗어난 줄을 찾아보세요.',
    axis: { unit: 'L/min', min: 6, max: 24, low: 16, ticks: ['09:44', '10:20'] },
    trend: run(N, 5, 0.4, (i) => (i < 26 ? 20 : Math.max(11, 20 - (i - 25) * 3))),
    peers: [
      { name: '1호기', values: run(N, 5, 0.4, (i) => (i < 26 ? 20 : Math.max(11, 20 - (i - 25) * 3))) },
      { name: '2호기', values: run(N, 2, 0.4, (i) => (i < 26 ? 20.4 : Math.max(11.6, 20.4 - (i - 25) * 3))) },
      { name: '3호기', values: run(N, 8, 0.4, (i) => (i < 26 ? 19.7 : Math.max(10.8, 19.7 - (i - 25) * 3))) },
    ],
    others: [
      { name: '가운데 온도', unit: '°C', now: '1200', min: 1180, max: 1220, values: run(N, 1, 0.7, () => 1200) },
      { name: '냉각수 온도', unit: '°C', now: '20', min: 15, max: 25, values: run(N, 7, 0.2, () => 20) },
      { name: '산소 유량', unit: 'L/min', now: '10', min: 6, max: 14, values: run(N, 3, 0.15, () => 10) },
      { name: '공급 배관 압력', unit: 'bar', now: '2.9', min: 1, max: 7, values: run(N, 6, 0.06, (i) => (i < 26 ? 5 : Math.max(2.9, 5 - (i - 25) * 0.7))) },
    ],
    log: [['지난주', '2호기 정기 점검을 마침'], ['오늘 08:00', '1, 2, 3호기 냉각수 정상'], ['오늘 10:10', '시설팀, 냉각수 공급 배관 필터 작업 시작'], ['오늘 10:20', '1, 2, 3호기 냉각수 유량 알림']],
    hints: ['천천히 줄었나요, 갑자기 줄었나요?', '다른 장비도 같이 줄었나요?', '같은 시간에 함께 떨어진 값이 있나요?', '10시 20분 무렵에 무슨 일이 있었나요?'],
    cause: { ask: '어디부터 살펴봐야 할까요?', answer: 2, options: [
      ['1호기 안에 있는 냉각수 배관', '1호기 안의 문제라면 2호기와 3호기는 그대로였을 거예요.'],
      ['지난주에 점검한 2호기의 부품', '점검한 뒤에도 일주일 동안 정상이었어요. 세 장비가 함께 줄어든 까닭도 설명되지 않아요.'],
      ['세 장비가 함께 쓰는 냉각수 공급 배관', '세 장비가 같은 시간에 줄었고, 공급 압력도 함께 떨어졌어요. 그때 공급 배관에서 작업도 있었어요.'],
    ] },
    act: { answer: 0, options: [
      ['장비를 세워 둔 채 시설팀에 바로 알려요', '공급 쪽은 시설팀이 맡아요. 물이 돌아올 때까지 장비는 세워 둬요.'],
      ['1호기 안의 냉각수 배관부터 교체해요', '들어오는 물이 모자라서 배관을 바꿔도 그대로예요.'],
      ['2호기와 3호기로 웨이퍼를 옮겨서 돌려요', '두 장비도 냉각수가 모자라요. 같은 이유로 멈춰요.'],
    ] },
    after: run(N, 3, 0.4, () => 20),
    report: { what: '산화로 1, 2, 3호기의 냉각수가 동시에 줄어 장비가 멈춤', why: '공급 배관의 필터 작업 중에 공급 압력이 떨어짐', did: '시설팀에 알리고 공급이 돌아올 때까지 대기', check: '세 장비 모두 냉각수 20 L/min 안팎으로 돌아옴' },
    keep: '여러 장비가 동시에 이상하면, 함께 쓰는 공급 쪽부터 봐요.',
  },
  {
    code: 'DUTY-2', bay: 4, tool: '증착', unit: '챔버 A', time: '14:05', signal: '원료 가스 유량', sense: '막의 재료를 실어 나르는 가스예요',
    symptom: '원료 가스가 기준보다 적게 들어와 챔버 A가 스스로 멈췄어요. 마지막 웨이퍼 묶음(로트)은 막 두께를 다시 재기로 했어요.',
    panel: [['압력', 'Torr', '9.0', '9.0'], ['RF 전력', 'W', '350', '350'], ['히터 온도', '°C', '390', '390'], ['원료 가스 유량', 'sccm', '300', '289'], ['O₂ 유량', 'sccm', '300', '300']],
    odd: 3, oddWhy: '300을 보내라고 했는데 289만 들어와요. 재료가 모자라면 막이 얇아져요.', panelWrong: '이 값은 기준과 같아요. 설정과 실제가 다른 줄을 찾아보세요.',
    axis: { unit: 'sccm', min: 284, max: 312, low: 291, high: 309, ticks: ['2주 전', '오늘'] },
    trend: run(N, 3, 1, (i) => (i < 8 ? 300 : 300 - (i - 8) * 0.39)),
    peers: [
      { name: '챔버 A', values: run(N, 3, 1, (i) => (i < 8 ? 300 : 300 - (i - 8) * 0.39)) },
      { name: '챔버 B', values: run(N, 8, 1, () => 300) },
      { name: '챔버 C', values: run(N, 1, 1, () => 300.4) },
    ],
    others: [
      { name: '가스 공급 압력', unit: 'psi', now: '30', min: 20, max: 40, values: run(N, 2, 0.3, () => 30) },
      { name: '히터 온도', unit: '°C', now: '390', min: 380, max: 400, values: run(N, 6, 0.4, () => 390) },
      { name: 'RF 전력', unit: 'W', now: '350', min: 330, max: 370, values: run(N, 5, 0.9, () => 350) },
      { name: '막 두께', unit: 'nm', now: '97', min: 92, max: 104, values: run(N, 9, 0.3, (i) => (i < 8 ? 100.4 : 100.4 - (i - 8) * 0.125)) },
    ],
    log: [['5주 전', '챔버 A, B, C 원료 가스 유량 제어기 교정'], ['3일 전', '챔버 C 히터 점검, 이상 없음'], ['오늘 14:05', '챔버 A 원료 가스 유량 알림, 장비 멈춤'], ['최근 2주', '레시피 바뀐 것 없음']],
    hints: ['언제부터, 어떤 모양으로 내려갔나요?', '다른 챔버도 같이 내려갔나요?', '공급되는 가스는 충분했나요?', '이 챔버에서 바뀐 것이 있나요?'],
    cause: { ask: '어디부터 살펴봐야 할까요?', answer: 0, options: [
      ['챔버 A의 원료 가스 유량 제어기', '챔버 A만 2주 동안 서서히 밀렸어요. 공급 압력은 그대로라서, 양을 맞추는 부품을 의심해요.'],
      ['세 챔버로 가스를 나눠 주는 공급 배관', '공급 쪽 문제라면 B와 C도 줄었을 거예요. 공급 압력도 그대로예요.'],
      ['사흘 전에 점검한 챔버 C의 히터', '챔버 C는 정상이에요. 유량은 점검하기 전부터 내려가고 있었어요.'],
    ] },
    act: { answer: 1, options: [
      ['설정을 311로 높여서 모자란 만큼 채워요', '지금은 맞아 보여도 계속 밀려요. 고장을 숨기는 셈이에요.'],
      ['유량 제어기를 바꾸고 막 두께를 다시 재요', '양을 맞추는 부품을 바꾸고, 결과인 막 두께로 확인해요.'],
      ['증착 시간을 늘려서 막 두께를 맞춰요', '두께는 맞아도 막의 성질이 달라질 수 있어요. 원인도 그대로예요.'],
    ] },
    after: run(N, 4, 0.9, () => 300),
    report: { what: '증착 챔버 A의 원료 가스가 300에서 289 sccm으로 줄어 장비가 멈춤', why: '유량 제어기가 2주에 걸쳐 서서히 밀림', did: '유량 제어기 교체', check: '시험 웨이퍼에서 유량 300 sccm, 막 두께 100 nm로 합격' },
    keep: '한 챔버만 서서히 밀리면, 오래 쓴 부품부터 봐요.',
  },
]
export const out = (c: DutyCase, v: number) => (c.axis.high !== undefined && v > c.axis.high) || (c.axis.low !== undefined && v < c.axis.low)
const KEY = 'semilab.fab.duty'
export const loadDone = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
export const saveDone = (code: string) => {
  const all = [...new Set([...loadDone(), code])]
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    /* 저장이 막힌 브라우저: 이번 접속에서만 기억해요 */
  }
  return all
}
