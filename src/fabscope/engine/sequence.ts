import { clamp, ease, phase, total, profiles } from './process.ts'
export type Kind = 'process' | 'in' | 'out' | 'slice' | 'implant' | 'plate' | 'dice' | 'seal'
export type Clip = { kind: Kind; k: number; start: number; length: number; title: string }
export const extra = {
  slice: [
    '절단·연마',
    '잉곳을 얇게 절단하고 가장자리를 다듬습니다. 표면의 가공 손상을 제거하고 연마·세정해 거울처럼 매끈한 웨이퍼를 만듭니다.',
  ],
  implant: [
    '이온 주입',
    '마스크의 열린 부분에 불순물 이온을 주입합니다. 이후 열처리로 결정 손상을 줄이고 불순물을 활성화합니다. 증착과 구분되는 별도 장비입니다.',
  ],
  plate: [
    '구리 충전',
    '절연막에 만든 홈과 비아에 방지막과 시드층을 입힌 뒤 전해 도금으로 구리를 채웁니다. 표면 위에 남은 구리는 다음 CMP에서 걷어 냅니다.',
  ],
  dice: [
    '웨이퍼 절단',
    '전기 검사 맵을 다이 위치와 맞춘 뒤 스크라이브 라인을 따라 절단합니다. 판정을 통과한 다이를 선택해 본더로 보냅니다.',
  ],
  seal: [
    '연결·봉지',
    '다이의 전극과 기판을 와이어로 연결하고 수지로 감쌉니다. 외부 단자를 형성하면 최종 검사를 위한 패키지가 됩니다.',
  ],
}
export const route = (single = -1) => {
  let at = 0
  const clips: Clip[] = []
  for (let k = 0; k < 8; k++) {
    if (single >= 0 && k !== single) continue
    const add = (kind: Kind, length: number, title: string) => {
      clips.push({ k, kind, length, title, start: at })
      at += length
    }
    const plasma = k === 3 || k === 4
    if (k === 4) add('implant', 6, extra.implant[0])
    if (k === 5) add('plate', 6, extra.plate[0])
    if (k === 7) add('dice', 6, extra.dice[0])
    if (plasma) add('in', 16, '로봇 반입')
    add('process', total, profiles[k].name)
    if (plasma) add('out', 13, '로봇 반출')
    if (!k) add('slice', 10, extra.slice[0])
    if (k === 7) add('seal', 8, extra.seal[0])
  }
  return { clips, length: at }
}
export function frameAt(route: Route, t: number) {
  const time = Math.max(0, Math.min(route.length, t))
  const clip = route.clips.find((c) => time < c.start + c.length) ?? route.clips[route.clips.length - 1]
  const { k, kind, start, length } = clip
  const sec = time - start,
    p = clamp(sec / length)
  const process = route.clips.find((c) => c.k === k && c.kind === 'process')!
  const base = phase(k, time - process.start)
  const f = k === 3 || k === 4 ? { ...base, insert: 1, docked: true } : base
  const robot = kind === 'in' || kind === 'out' ? transfer(sec, kind === 'out') : null
  return { time, clip, k, kind, sec, p, process, f, robot }
}
type Route = ReturnType<typeof route>
export type Moment = ReturnType<typeof frameAt>
export type V2 = [number, number]
export const stations = { pod: -2.54, atm: -1.25, lock: 0, vtm: 1.25, pm: 2.54 }
export const transferLabels = [
  ['FOUP 인출', 'ATM RBT가 대기 쪽에서 포크를 슬롯 아래로 넣고 웨이퍼 한 장을 살짝 들어 꺼냅니다.'],
  ['노치 정렬', '얼라이너가 웨이퍼를 회전시켜 노치를 찾고 중심과 방향을 맞춥니다.'],
  ['로드 록 인계', 'ATM RBT가 대기 측 문을 통해 웨이퍼를 넣고 팔을 회수합니다. 진공 측은 닫혀 있습니다.'],
  ['감압', '두 게이트를 닫은 뒤 로드 록을 배기합니다. 압력을 맞추는 동안 웨이퍼는 받침 위에 있습니다.'],
  [
    '진공 측 픽업',
    '진공 측 게이트가 열리면 VTM RBT가 웨이퍼를 받습니다. 로드 록 밖으로 포크가 빠지면 게이트를 닫습니다.',
  ],
  [
    '챔버 인계',
    '공정실과 이송실의 압력이 맞으면 슬롯 밸브를 엽니다. VTM RBT가 웨이퍼를 리프트 핀에 놓고 물러납니다.',
  ],
  [
    '챔버 회수',
    '공정 후 잔류 기체를 배기하고 압력을 맞춥니다. VTM RBT가 리프트 핀에서 웨이퍼를 들어 올립니다.',
  ],
  ['로드 록 복귀', '진공 이송 로봇이 방향을 돌려 웨이퍼를 로드 록에 놓고 빠져나옵니다.'],
  ['복압', '양쪽 게이트가 닫힌 로드 록에 기체를 넣어 대기 측 압력과 맞춥니다.'],
  ['대기 측 회수', 'ATM RBT가 로드 록에서 처리된 웨이퍼를 꺼내고 대기 측 문을 닫습니다.'],
  ['FOUP 복귀', 'ATM RBT가 원래 슬롯에 웨이퍼를 내려놓고 포크를 회수합니다.'],
]
function arm(base: number, angle: number, r: number, lift: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    reach = r - 0.354
  const h = Math.sqrt(0.524 ** 2 - (reach / 2) ** 2)
  const point = (x: number, z = 0): V2 => [base + x * c - z * s, x * s + z * c]
  return { base, angle, lift, r, elbow: point(reach / 2, h), wrist: point(reach), tip: point(r) }
}
export function transfer(sec: number, out: boolean) {
  // Run the pressure-locked sequence backwards on return, bypassing the notch alignment.
  const t = out ? 16 - 13 * clamp(sec / 13) : 16 * clamp(sec / 16)
  const E = (a: number, b: number) => ease(t, a, b)
  const g = (a: number, b: number, c: number, d: number) => E(a, b) - E(c, d)
  const pick = out ? 3 : 0
  const atmAngle = Math.PI * (1 + (out ? E(5.35, 6.65) : 0.5 * (E(2.29, 3.24) + E(5.55, 6.56))))
  // The retracted wafer clears the closed slot valves throughout rotation.
  const atm = arm(
    -1.25,
    atmAngle,
    0.43 +
      0.86 * g(pick + 0.21, pick + 1.04, pick + 1.37, pick + 2.25) +
      (out ? 0 : 0.7 * g(3.24, 3.93, 4.83, 5.53)) +
      0.82 * g(6.65, 7.31, 7.68, 8.38),
    g(pick + 1.04, pick + 1.37, 7.31, 7.68) - (out ? 0 : g(3.93, 4.18, 4.54, 4.83)),
  )
  const vtm = arm(
    1.25,
    Math.PI * (1 - E(12.32, 13.76)),
    0.43 + 0.82 * g(10.55, 11.28, 11.59, 12.3) + 0.86 * g(13.8, 14.48, 14.77, 15.52),
    g(11.28, 11.59, 14.48, 14.77),
  )
  const atmosphere = g(6.18, 6.62, 8.39, 8.79),
    vacuum = g(10.09, 10.54, 12.31, 12.76),
    chamber = g(13.16, 13.72, 15.55, 15.98)
  const pressure = 1 - E(8.8, 10.08)
  const notch = out ? Math.PI * 2.4 : Math.PI * 2.4 * E(4.18, 4.54)
  const holder =
    t < pick + 1.04
      ? 'FOUP'
      : !out && t >= 4.18 && t < 4.54
        ? '얼라이너'
        : t < 7.68
          ? 'ATM RBT'
          : t < 11.28
            ? '로드 록'
            : t < 14.77
              ? 'VTM RBT'
              : '공정실'
  const pos: V2 =
    holder === 'FOUP'
      ? [-2.54, 0]
      : holder === 'ATM RBT' || holder === '얼라이너'
        ? atm.tip
        : holder === '로드 록'
          ? [0, 0]
          : holder === 'VTM RBT'
            ? vtm.tip
            : [2.54, 0]
  const lift = holder === 'ATM RBT' ? atm.lift : holder === 'VTM RBT' ? vtm.lift : 0
  const step = out
    ? t > 12.31
      ? 6
      : t > 10.09
        ? 7
        : t > 8.79
          ? 8
          : t > 5.4
            ? 9
            : 10
    : t < 2.29
      ? 0
      : t < 5.54
        ? 1
        : t < 8.79
          ? 2
          : t < 10.09
            ? 3
            : t < 12.31
              ? 4
              : 5
  return { atm, vtm, t, holder, pos, lift, step, atmosphere, vacuum, chamber, pressure, notch, out }
}
export type Robot = ReturnType<typeof transfer>
