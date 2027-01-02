/* 식각 중급의 계산 모형. 산화막 2,000 nm를 C₄F₆·Ar·O₂로 깎는 CCP예요.
   가운데(0) 조건과 속도 533 nm/분, 감광막 선택비 6.0은 도쿄일렉트론·제온 특허의 레시피 그대로예요(US 7,655,572 비교예 2).
   조건을 한 칸 바꿀 때의 변화량과 합격 기준은 정한 값이고, 방향만 공개 자료를 따랐어요.
   - 산소: 보호막 두께와 선택비를 바꿔요. 속도는 자료마다 방향이 달라 바꾸지 않아요(글에서도 말하지 않아요)
   - 소스 파워: 속도를 바꿔요. 실리콘 선택비는 그대로 둬요
   보잉의 원인은 셋으로 나눠 계산해요: 닳은 감광막 벽에서 튄 이온, 얇은 옆벽 보호막, 비스듬히 들어온 이온
   (텍사스대 강의 2일차, JVST A 37, 031304, 2019).
   화면에 보이는 숫자로 직접 계산해도 맞도록, 속도와 선택비를 먼저 반올림하고 그 값으로 나머지를 구해요 */
/* p 압력, s 소스 파워, b 바이어스 파워, o 섞는 산소 양, t 시간 */
export type Knob = 'p' | 's' | 'b' | 'o' | 't'
export type Knobs = Record<Knob, number>
export const base: Knobs = { p: 0, s: 0, b: 0, o: 0, t: 0 }
/** 산화막 구멍의 불량. mask는 감광막이 모자란 것이고, 언더컷은 실리콘 식각 쪽(trench)에서 다뤄요 */
export type Flaw = 'under' | 'bow' | 'silicon' | 'arde' | 'mask'
/** fine은 작은 구멍이 얼마나 더 좁은지, worn은 감광막 모서리가 얼마나 잘 닳는 웨이퍼인지(0~1) */
export type Wafer = { knobs: Partial<Knobs>; fine?: number; worn?: number }
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
/* 다섯 단계 사이도 매끄럽게 이어지게 */
const at = (table: number[], v: number) => {
  const x = clamp(v, -2, 2) + 2,
    i = Math.min(3, Math.floor(x))
  return table[i] + (table[i + 1] - table[i]) * (x - i)
}
/** 조건마다 [기준값, 한 칸, 단위] */
export const dial: Record<Knob, [mid: number, step: number, unit: string]> = {
  p: [15, 5, 'mTorr'],
  s: [2200, 400, 'W'],
  b: [1800, 400, 'W'],
  o: [20, 4, 'sccm'],
  t: [270, 60, '초'],
}
export const amount = (id: Knob, v: number) => Math.round(dial[id][0] + dial[id][1] * v)
/** 1,800처럼 */
export const num = (n: number) => n.toLocaleString('en-US')
/** 웨이퍼의 막과 구멍(nm) */
export const film = { oxide: 2000, mask: 660, hole: 150 }
/** 이번 웨이퍼의 합격 기준(nm) */
export const limit = { bow: 10, silicon: 50, mask: 60 }
/* 옆벽 그림의 1은 143 nm예요 */
const SIDE = 143
const tenth = (n: number) => Math.round(n * 10) / 10
export function etch(k: Knobs, fine = 1, worn = 0) {
  /* 산소가 많으면 보호막이 얇고, 적으면 두꺼워요. 아래 식은 보호막이 두꺼운 쪽을 +로 봐요 */
  const coat = -k.o,
    sec = amount('t', k.t),
    time = sec / dial.t[0]
  /* 압력을 너무 낮추면 반응할 입자가 모자라 느려져요 */
  const quick = 533 * at([0.8, 0.95, 1, 1.04, 1.08], k.p) * (1 + 0.14 * k.s) * (1 + 0.12 * k.b)
  /* 산소가 너무 적으면 보호막이 바닥까지 덮어 멈춰요. 이온이 세면 조금 걷어 내요.
     이때는 시간을 늘려도 더 깊어지지 않아서, 속도는 전체 시간으로 나눈 평균이에요 */
  const stop = coat > 1 ? 1040 + 6000 * (2 - coat) + 600 * Math.max(0, k.b) : Infinity
  const rate = Math.round((Math.min((quick * sec) / 60, stop) / sec) * 60),
    depth = Math.round((rate * sec) / 60)
  /* 산화막이 지킬 막보다 몇 배 빨리 깎이는지 */
  const raw = Math.max(2, 20 * (1 - 0.18 * k.b) * at([0.35, 0.6, 1, 1.6, 2.4], coat)),
    sel = raw < 10 ? tenth(raw) : Math.round(raw),
    selMask = tenth(Math.max(1.5, 6 * (1 + 0.05 * k.s) * (1 - 0.12 * k.b) * at([0.7, 0.83, 1, 1.67, 1.9], coat)))
  const lag = clamp(fine * (0.12 + 0.05 * k.p - 0.03 * k.b + 0.008 * Math.max(0, coat)), 0.02, 0.6)
  const spread = 0.03 + 0.025 * Math.abs(k.p) + 0.02 * Math.abs(k.s)
  const small = Math.round(depth * (1 - lag)),
    edgeNm = Math.round(depth * (1 - spread))
  const into = (d: number) => Math.round(Math.max(0, d - film.oxide) / sel)
  /* 감광막 모서리가 비스듬히 닳은 정도. 바이어스가 높고 오래 깎을수록 더 닳아요 */
  const facet = clamp((Math.max(0, worn * (1 + 1.2 * k.b)) + 0.1 * Math.max(0, k.b)) * Math.sqrt(time), 0, 1)
  const from = { mask: 0.13 * facet ** 2, film: 0.08 * Math.max(0, -coat), ion: 0.045 * Math.max(0, k.p) * (1 - 0.15 * k.b) }
  const bow = from.mask + from.film + from.ion
  /* 튄 이온은 벽 위쪽에, 나머지는 그보다 아래에 많이 닿아요 */
  const bowAt = bow > 0 ? (0.3 * from.mask + 0.44 * from.film + 0.36 * from.ion) / bow : 0.42
  /* 감광막 모서리가 많이 닳으면 입구도 조금 넓어져요 */
  const mouth = 0.065 * Math.max(0, facet - 0.25)
  const taper = Math.max(0, coat) * 0.05
  const nm = {
    rate,
    sec,
    /** 이 속도로 이 시간 동안 깎을 수 있는 깊이. 산화막보다 크면 그만큼 더 깎은 거예요 */
    depth,
    sel,
    selMask,
    big: Math.min(depth, film.oxide),
    small: Math.min(small, film.oxide),
    bow: Math.round(SIDE * bow),
    silicon: into(depth),
    maskLost: Math.round(depth / selMask),
    /** 0보다 작으면 도중에 다 닳은 거예요 */
    mask: film.mask - Math.round(depth / selMask),
    top: film.hole + Math.round(2 * SIDE * mouth),
  }
  const flaws: Flaw[] = []
  if (depth < film.oxide) flaws.push('under')
  else if (small < film.oxide) flaws.push('arde')
  if (nm.bow > limit.bow) flaws.push('bow')
  if (nm.silicon > limit.silicon) flaws.push('silicon')
  if (nm.mask < limit.mask) flaws.push('mask')
  /* 아래는 그림용 비율. 1이 산화막 두께이고, 실리콘이 깎인 깊이는 보이도록 3배로 그려요 */
  const deep = (d: number) => (d > film.oxide ? 1 + Math.min(0.28, (3 * into(d)) / film.oxide) : d / film.oxide)
  const run = depth / film.oxide
  return {
    nm, speed: rate / 533, time, run, lag, spread, sel, facet, from, bow, bowAt, mouth, taper, flaws,
    mask: 0.55 * clamp(nm.mask / film.mask, 0, 1),
    wide: deep(depth), narrow: deep(small), edge: deep(edgeNm),
    runs: { wide: run, narrow: small / film.oxide, edge: edgeNm / film.oxide },
  }
}
export type Cut = ReturnType<typeof etch>
/** 옆벽 보호막의 두께(그림용). 산소가 적을수록 두꺼워요 */
export const filmOf = (k: Knobs) => at([12, 8, 5, 2, 0.75], k.o)
/** 속도·선택비·윗폭. 기준과 다르면 changed예요 */
export function results(c: Cut) {
  const row = (name: string, v: number, mid: number, unit: string, words: [string, string]) => ({ name, value: Number.isInteger(mid) && mid > 9 ? num(v) : String(v), unit, changed: v !== mid, word: v === mid ? '기준' : words[+(v > mid)] })
  return [
    row('식각 속도', c.nm.rate, 533, 'nm/분', ['느림', '빠름']),
    row('실리콘 선택비', c.nm.sel, 20, '', ['낮음', '높음']),
    row('감광막 선택비', c.nm.selMask, 6, '', ['낮음', '높음']),
    row('윗폭', c.nm.top, film.hole, 'nm', ['좁음', '넓음']),
  ]
}
/** OES 신호: 산화막이 깎이는 동안 높고, 다 뚫리면 떨어져요. t는 기준 식각 시간이 1 */
export function glow(c: Cut, t: number) {
  const pace = c.run / c.time
  return [[c.runs.wide, 0.5], [c.runs.edge, 0.3], [c.runs.narrow, 0.2]].reduce((sum, [d, share]) => {
    const end = 1 / (pace * (d / c.run))
    return sum + share * 0.72 * (1 / (1 + Math.exp((t - end) * 34)))
  }, 0.2)
}
/** 깊이에 20%를 더해 깎을 때 가림막이 얼마나 남는지. 0보다 작으면 다 닳고, over만큼 산화막 윗면까지 깎여요 */
export function wear(deep: number, sel: number) {
  const cut = deep * 1.2,
    left = film.mask - Math.round(cut / sel)
  return { cut, left, over: Math.max(0, cut - film.mask * sel) }
}
/** 두 조건 사이를 몇 칸 움직였는지 */
export const moves = (a: Knobs, b: Knobs) => (Object.keys(base) as Knob[]).reduce((n, id) => n + Math.abs(a[id] - b[id]), 0)
/** 다른 조건은 그대로 두고 이 조건만 움직일 때 합격인 범위(공정 창). 지금이 불합격이면 없어요 */
export function windowOf(k: Knobs, id: Knob, fine = 1, worn = 0): [number, number] | null {
  const ok = (v: number) => !etch({ ...k, [id]: v }, fine, worn).flaws.length
  if (!ok(k[id])) return null
  let a = k[id],
    b = k[id]
  while (a > -2 && ok(a - 1)) a--
  while (b < 2 && ok(b + 1)) b++
  return [a, b]
}

/* ── 실리콘 식각(ICP)의 언더컷 ── f SF₆ 비율, o 산소, p 압력. 모두 -2 ~ 2
   불소는 실리콘을 사방으로 깎고(US 6,653,237 · US 6,995,093), 산소는 옆벽에 보호막을 만들어요(US 8,598,037) */
export type Gas = { f: number; o: number; p: number }
export const gas0: Gas = { f: 0, o: 0, p: 0 }
export function trench(g: Gas) {
  /* 산화막과 반대로, 산소가 많을수록 보호막이 두꺼워요 */
  const film = at([0.75, 2.5, 5, 7, 9], g.o)
  const undercut = clamp(0.02 + 0.095 * g.f - 0.085 * g.o + 0.07 * g.p, 0, 0.24)
  return { film, undercut, flaw: undercut > 0.08 }
}
