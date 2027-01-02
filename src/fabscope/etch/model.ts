/* 식각 중급의 교육용 모형.
   조건 5개를 -2(아주 낮음) ~ 2(아주 높음)로 두고 단면 모양을 계산해요.
   방향(오르면 좋아지는지 나빠지는지)은 공개 강의 자료를 따랐고, 크기는 모두 그림을 위해 정한 교육용 값이에요.
   산화막은 불소·탄소 가스가 깎고, 산소는 보호막 두께를 조절해요(Nanomaterials 12, 3828, 2022).
   보잉의 원인은 셋으로 나눠 계산해요: 닳은 감광막 벽에서 튄 이온, 얇은 옆벽 보호막, 비스듬히 들어온 이온
   (텍사스대 강의 2일차, JVST A 37, 031304, 2019).
   근거: 텍사스대 플라즈마 식각 강의(2017) 1·2일차, MIT 6.152J 17강(2005) */
/* p 압력, s 소스 파워, b 바이어스 파워, o 섞는 산소 양, t 시간 */
export type Knob = 'p' | 's' | 'b' | 'o' | 't'
export type Knobs = Record<Knob, number>
export const base: Knobs = { p: 0, s: 0, b: 0, o: 0, t: 0 }
/** 산화막 구멍의 불량. 언더컷은 실리콘 식각 쪽(trench)에서 다뤄요 */
export type Flaw = 'under' | 'bow' | 'silicon' | 'arde'
/** fine은 작은 구멍이 얼마나 더 좁은지, worn은 감광막 모서리가 얼마나 잘 닳는 웨이퍼인지(0~1) */
export type Wafer = { knobs: Partial<Knobs>; fine?: number; worn?: number }
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
/* 다섯 단계 사이도 매끄럽게 이어지게 */
const at = (table: number[], v: number) => {
  const x = clamp(v, -2, 2) + 2,
    i = Math.min(3, Math.floor(x))
  return table[i] + (table[i + 1] - table[i]) * (x - i)
}
export function etch(k: Knobs, fine = 1, worn = 0) {
  /* 산소가 많으면 보호막이 얇고, 적으면 두꺼워요. 아래 식은 보호막이 두꺼운 쪽을 +로 봐요 */
  const film = -k.o
  /* 압력을 너무 낮추면 반응할 입자가 모자라 느려져요 */
  const speed =
    at([0.8, 0.95, 1, 1.04, 1.08], k.p) *
    (1 + 0.14 * k.s) *
    (1 + 0.12 * k.b) *
    /* 산소가 너무 적으면 보호막이 바닥까지 덮어 멈춰요. 이온이 세면 조금 걷어 내요 */
    (at([1.06, 1.04, 1, 0.96, 0.42], film) + Math.max(0, film - 1) * Math.min(0.3, Math.max(0, k.b) * 0.15))
  const time = at([0.6, 0.8, 1, 1.2, 1.5], k.t)
  /* 보호막이 바닥을 덮으면 시간을 늘려도 더 깊어지지 않아요 */
  const run = Math.min(1.2 * speed * time, film > 1 ? 0.52 + 3 * (2 - film) + 0.3 * Math.max(0, k.b) : Infinity)
  const lag = clamp(fine * (0.12 + 0.05 * k.p - 0.03 * k.b + 0.008 * Math.max(0, film)), 0.02, 0.6)
  const spread = 0.03 + 0.025 * Math.abs(k.p) + 0.02 * Math.abs(k.s)
  const sel = clamp(8 * (1 - 0.1 * k.s) * (1 - 0.18 * k.b) * at([0.35, 0.6, 1, 1.6, 2.4], film), 1.2, 30)
  /* 1이 산화막 두께예요. 뚫린 뒤에는 실리콘이 선택비만큼 천천히 깎여요 */
  const deep = (d: number) => (d > 1 ? 1 + (d - 1) / sel : d)
  /* 감광막 모서리가 비스듬히 닳은 정도. 바이어스가 높고 오래 깎을수록 더 닳아요 */
  const facet = clamp((Math.max(0, worn * (1 + 1.2 * k.b)) + 0.1 * Math.max(0, k.b)) * Math.sqrt(time), 0, 1)
  const from = { mask: 0.13 * facet ** 2, film: 0.08 * Math.max(0, -film), ion: 0.045 * Math.max(0, k.p) * (1 - 0.15 * k.b) }
  const bow = from.mask + from.film + from.ion
  /* 튄 이온은 벽 위쪽에, 나머지는 그보다 아래에 많이 닿아요 */
  const bowAt = bow > 0 ? (0.3 * from.mask + 0.44 * from.film + 0.36 * from.ion) / bow : 0.42
  /* 감광막 모서리가 닳으면 입구도 조금 넓어져요 */
  const mouth = 0.05 * facet
  const taper = Math.max(0, film) * 0.05
  const mask = clamp(0.45 - 0.2 * time * (1 + 0.3 * k.b) * (1 + 0.1 * k.s) * (1 - (film < 0 ? 0.2 : 0.12) * film), 0.02, 0.45)
  const wide = run,
    narrow = run * (1 - lag),
    edge = run * (1 - spread)
  const flaws: Flaw[] = []
  if (wide < 1) flaws.push('under')
  else if (narrow < 1) flaws.push('arde')
  if (bow > 0.07) flaws.push('bow')
  if (deep(wide) - 1 > 0.06) flaws.push('silicon')
  return { speed, time, run, lag, spread, sel, facet, from, bow, bowAt, mouth, taper, mask, flaws, wide: deep(wide), narrow: deep(narrow), edge: deep(edge), runs: { wide, narrow, edge } }
}
export type Cut = ReturnType<typeof etch>
/** 옆벽 보호막의 두께(그림용). 산소가 적을수록 두꺼워요 */
export const filmOf = (k: Knobs) => at([12, 8, 5, 2, 0.75], k.o)
/** 결과 다섯 가지를 말로. 기준과 같으면 changed가 false예요 */
export function results(c: Cut) {
  const word = (v: number, names: string[]) => names[v < 0.75 ? 0 : v < 0.97 ? 1 : v <= 1.03 ? 2 : v <= 1.27 ? 3 : 4]
  const row = (name: string, value: string, same: string) => ({ name, value, changed: value !== same })
  return [
    row('식각 속도', word(c.speed, ['많이 느림', '느림', '기준', '빠름', '많이 빠름']), '기준'),
    row('선택비', word(c.sel / 8, ['많이 낮음', '낮음', '기준', '높음', '많이 높음']), '기준'),
    row('균일도', c.spread < 0.045 ? '기준' : c.spread < 0.065 ? '조금 나쁨' : '나쁨', '기준'),
    row('선폭', c.mouth > 0.035 ? '조금 넓어짐' : '기준', '기준'),
    row('옆면 모양', c.bow > 0.07 ? '가운데 불룩' : c.taper > 0.04 ? '아래가 좁음' : '수직', '수직'),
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
