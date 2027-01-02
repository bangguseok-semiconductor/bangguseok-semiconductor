/* 데이터로 원인 찾기에 쓰는 연습용 데이터.
   구멍 윗폭의 기준 150 nm, 관리 한계 144~156 nm. 3/2~3/15 동안 챔버 셋에서 하루 한 로트씩 깎았어요.
   seed가 정해져 있어 누가 열어도 같은 값이 나와요 */
export const spec = { mid: 150, low: 144, high: 156 }
/** 식각 바이어스(AEI − ADI). 보호막이 감광막 옆벽에도 쌓여서 구멍이 조금 좁아져요 */
export const BIAS = -5
/** −5 nm처럼 */
export const signed = (n: number) => `${n < 0 ? '−' : n > 0 ? '+' : ''}${Math.abs(n)} nm`
export const chambers = ['A', 'B', 'C'] as const
export type Chamber = (typeof chambers)[number]
export const day = (d: number) => `3/${d + 2}`
export const out = (v: number) => v < spec.low || v > spec.high
/** 식각 전 폭(ADI)은 식각에서 좁아질 만큼 크게 만들어 둬요 */
export const outPre = (v: number) => out(v + BIAS)
export type Lot = { id: string; d: number; c: Chamber; pre: number; v: number; scanner: number }
export type Die = { x: number; y: number; v: number }
export type Set3 = { lots: Lot[]; map: Die[]; service: Record<Chamber, [date: string, ring: number]>; recipe: { d: number; text: string } | null }
const random = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const bell = (r: () => number) => Math.max(-2.1, Math.min(2.1, Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r()))) * 1.6
/** 웨이퍼 지도의 무늬 */
export type Shape = 'center' | 'edge' | 'side' | 'all'
export function dies(shape: Shape, lift: number, r = random(5)): Die[] {
  const map: Die[] = []
  for (let y = 0; y < 13; y++)
    for (let x = 0; x < 13; x++) {
      const X = (x - 6) / 6.4,
        Y = (y - 6) / 6.4,
        far = Math.hypot(X, Y)
      if (far > 1) continue
      const hit = { center: far < 0.42, edge: far > 0.8, side: X > 0.3, all: true }[shape]
      map.push({ x, y, v: spec.mid + bell(r) * 0.7 + (hit ? lift : 0) })
    }
  return map
}
/* 0 장비 탓(챔버 B의 포커스 링), 1 조건 탓(바이어스를 올림), 2 앞 공정 탓(노광기 2호) */
export function makeSet(n: 0 | 1 | 2): Set3 {
  const r = random([11, 29, 47][n]),
    wide: Record<string, number> = n === 2 ? { '8C': 9, '10A': 10, '11B': 9, '13A': 10 } : {},
    lots: Lot[] = []
  for (let d = 0; d < 14; d++)
    chambers.forEach((c, i) => {
      const bad = wide[d + c] ?? 0,
        pre = spec.mid + bell(r) * 0.5 + bad
      let v = pre + bell(r) * 0.8
      if (n === 0 && c === 'B') v += Math.max(0, d - 3) * 0.95
      if (n === 1 && d >= 8) v += 13
      lots.push({ id: 'L' + (101 + d * 3 + i), d, c, pre: Math.round(pre) - BIAS, v: Math.round(v), scanner: bad ? 2 : [1, 3][(d + i) % 2] })
    })
  return {
    lots,
    map: dies((['edge', 'all', 'side'] as const)[n], [9, 13, 11][n], r),
    service: (
      [
        { A: ['3/12', 60], B: ['1/18', 520], C: ['3/7', 140] },
        { A: ['2/24', 210], B: ['3/1', 170], C: ['3/9', 40] },
        { A: ['3/11', 50], B: ['2/27', 190], C: ['3/3', 150] },
      ] as Set3['service'][]
    )[n],
    recipe: n === 1 ? { d: 8, text: '바이어스 1,800 → 2,200 W' } : null,
  }
}
/** 로트 기록에 보여 줄 로트: 이상한 로트 넷까지와, 최근의 정상 로트 셋 */
export const shownLots = (s: Set3) => [...s.lots.filter((l) => out(l.v)).slice(-4), ...s.lots.filter((l) => !out(l.v)).slice(-3)].sort((a, b) => a.d - b.d || a.c.localeCompare(b.c))
