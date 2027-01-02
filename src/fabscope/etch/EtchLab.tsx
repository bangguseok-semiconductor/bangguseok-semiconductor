import React, { useEffect, useId, useRef, useState } from 'react'
import { amount, base, dial, etch, film as wafer, filmOf, num, gas0, glow, moves, results, trench, windowOf, type Flaw, type Gas, type Knob, type Knobs } from './model.ts'
import type { Cut as Cut3 } from './cut3d.ts'
import type { EtchFig } from './quiz.ts'
import { cases, checks, example, flaws, knobs, units, oxygen, undercut, sample, sources, steps, tools, whyMeasure, wrap, type Card, type Cause, type Chain, type Fact, type Fixed, type Tool } from './course.ts'
import { opens, stops } from './open.ts'
/* 식각 주제별 학습에서 쓰는 화면 조각들. 어떤 순서로 나오는지는 topics.tsx가 정하고, 다음·이전 단추는 바깥 틀(study)이 그려요 */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const full = (k: Partial<Knobs>): Knobs => ({ ...base, ...k })
const nameOf = (id: Flaw) => flaws.find((f) => f.id === id)?.name ?? '감광막 모자람'
/** 15 mTorr처럼 */
const told = (id: Knob, v: number) => `${num(amount(id, v))} ${dial[id][2]}`.replace(' 초', '초')
/* 조건을 바꾸면 단면이 이어져서 바뀌게 */
export function useEased<V extends Record<string, number>>(to: V): V {
  const now = useRef({ ...to }),
    [v, set] = useState(now.current)
  const key = Object.values(to).join()
  useEffect(() => {
    const a = now.current,
      z = { ...to },
      start = performance.now()
    let id = 0
    const tick = (time: number) => {
      const u = calm() ? 1 : Math.max(0, Math.min(1, (time - start) / 320)),
        e = 1 - (1 - u) ** 3
      const n: Record<string, number> = {}
      for (const k of Object.keys(z)) n[k] = a[k] + (z[k] - a[k]) * e
      now.current = n as V
      set(now.current)
      if (u < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [key])
  return v
}
const TOP = 92,
  DEEP = 168,
  K = 168
type Cut = ReturnType<typeof etch>
/* 구멍 하나의 오른쪽 벽. 0은 산화막 윗면, 1은 산화막 바닥 */
const wall = (c: Cut, half: number, y: number) =>
  Math.max(
    half * 0.34,
    half + K * (c.mouth * Math.exp(-y * 9) + c.bow * Math.exp(-(((y - c.bowAt) / 0.22) ** 2)) - c.taper * Math.max(0, y) * 0.9 * (half / 44)),
  )
function hole(c: Cut, x: number, half: number, depth: number) {
  const n = 28,
    r: number[][] = []
  for (let i = 0; i <= n; i++) {
    const y = (depth * i) / n
    r.push([wall(c, half, y), TOP + y * DEEP])
  }
  const [bw, by] = r[n],
    /* 뚫리기 전에는 바닥이 둥글고, 실리콘에 닿으면 평평해요 */
    round = depth < 1 ? Math.min(12, bw * 0.5) : 4
  const right = r.map(([w, y]) => `${(x + w).toFixed(1)},${y.toFixed(1)}`),
    left = [...r].reverse().map(([w, y]) => `${(x - w).toFixed(1)},${y.toFixed(1)}`)
  right[n] = `${(x + bw).toFixed(1)},${(by - round).toFixed(1)}`
  left[0] = `${(x - bw).toFixed(1)},${(by - round).toFixed(1)}`
  return `M${right.join('L')}Q${x + bw},${by} ${x + bw - round},${by}L${x - bw + round},${by}Q${x - bw},${by} L${left.join('L')}Z`.replace(/Q([^ ]+) L/, 'Q$1 ')
}
export const looks = {
  plain: { bg: 'var(--et-bg,#fff)', si: '#96a3b3', ox: '#d5e0eb', mask: '#616d84', edge: 'var(--et-edge,#3f4854)', text: 'var(--et-text,#5b636e)' },
  sem: { bg: '#15181c', si: '#5a6068', ox: '#383d44', mask: '#7a8089', edge: '#eef1f4', text: '#ffffffb8' },
}
/* 3D로 그린 단면 위에 글씨와 선을 얹어요. 3D를 못 쓰거나 아직 불러오는 중이면 아래의 평면 그림이 나와요 */
let cutter: typeof import('./cut3d.ts') | null = null
export function useCut(spec: Cut3 | null) {
  const el = useRef<HTMLCanvasElement>(null),
    [ok, set] = useState(!!cutter),
    want = !!spec
  useEffect(() => {
    if (!want || cutter) return
    let on = true
    import('./cut3d.ts').then((m) => { cutter = m; if (on) set(true) }).catch(() => {})
    return () => { on = false }
  }, [want])
  useEffect(() => {
    const c = el.current
    if (!c || !spec || !cutter) return
    const w = Math.round(Math.min(1400, Math.max(480, c.clientWidth * Math.min(2, devicePixelRatio || 1)))),
      h = Math.round((w * spec.view[3]) / spec.view[2])
    if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h })
    if (!cutter.paintCut(c, spec)) { cutter = null; set(false) }
  })
  return [el, ok && want] as const
}
/** 그림 위의 이름. 밝은 산화막 위에는 어두운 글씨(ink), 그 밖에는 흰 글씨 */
export const Name = ({ ink, ...p }: React.SVGProps<SVGTextElement> & { ink?: boolean }) => <text {...p} fill={ink ? '#14262c' : '#fff'} stroke={ink ? 'none' : '#14181d'} strokeWidth="2" strokeOpacity=".35" strokeLinejoin="round" paintOrder="stroke" fontWeight="600" />
/** 그림 밖으로 뺀 이름표. 구멍이나 모서리 위에서도 또렷해요 */
export const Chip = ({ x, y, text }: { x: number; y: number; text: string }) => {
  const w = [...text].reduce((n, t) => n + (/[가-힣]/.test(t) ? 14 : t === ' ' ? 4.5 : 9.6), 18)
  return (
    <g>
      <rect x={x - w / 2} y={y - 18} width={w} height="26" rx="8" fill="#14181d" />
      <text x={x} y={y} textAnchor="middle" fill="#fff" fontWeight="600">{text}</text>
    </g>
  )
}
/** 한 번의 식각을 세 걸음으로. 지금 어디쯤인지 위에 늘 보여요 */
export const Walk3 = ({ at }: { at: 0 | 1 | 2 }) => (
  <ol className="etWalk" aria-label="한 번의 식각">
    {['조건 정하기', '멈출 때 찾기', '다 깎은 뒤 재기'].map((t, i) => (
      <li key={t} aria-current={i === at ? 'step' : undefined} data-past={i < at || undefined}><i>{i + 1}</i>{t}</li>
    ))}
  </ol>
)
/** 주제의 첫 장면 */
export function Opening({ id }: { id: keyof typeof opens }) {
  const o = opens[id]
  return (
    <div className="etOpen" ref={useTop<HTMLDivElement>()}>
      <img src={`study/etch-${id}.jpg`} alt="" />
      <div>
        {o.back && <small>지난번에는 {o.back}</small>}
        <h3>{o.title}</h3>
        <p>{o.scene}</p>
        <h4>이번에 할 일</h4>
        <ol>
          {o.learn.map(([a, b]) => (
            <li key={a}><span><b>{a}</b>{b}</span></li>
          ))}
        </ol>
      </div>
    </div>
  )
}
/** 다 뚫린 때: 일찍, 제때, 늦게 멈춘 구멍 비교 */
export const WhenStop = () => (
  <div className="etGrid" ref={useTop<HTMLDivElement>()}>
    <div className="etLeft">
      <ul className="etStops">
        {stops.rows.map((r) => (
          <li key={r.name} data-ok={r.t === 0 || undefined}>
            <Section k={full({ t: r.t })} crop mark={['under', 'silicon']} label={r.name} />
            <b>{r.name}</b>
            <span>{r.see}</span>
          </li>
        ))}
      </ul>
    </div>
    <div className="etRight">
      <h3>{stops.ask}</h3>
      <p className="etMean">{stops.mean}</p>
      <p className="etWord">{stops.word}</p>
    </div>
  </div>
)
/* 재료 질감: 앞면은 위에서 빛을 받고, 구멍 안쪽은 둥근 뒷벽이 보여요 */
export const Skin = ({ id }: { id: string }) => {
  const g = (n: string, c: string[], flat = false) => (
    <linearGradient id={id + n} x2={flat ? '1' : '0'} y2={flat ? '0' : '1'}>
      {c.map((x, i) => <stop key={i} offset={i / (c.length - 1)} stopColor={x} />)}
    </linearGradient>
  )
  return (
    <defs>
      {g('pr', ['#77849b', '#566178'])}
      {g('ox', ['#e4edf5', '#c8d6e4'])}
      {g('si', ['#a3afbe', '#7e8b9c'])}
      {g('prIn', ['#434d61', '#7f8ba2', '#525d73'], true)}
      {g('oxIn', ['#9fb1c3', '#eaf1f7', '#b4c4d4'], true)}
      {g('siIn', ['#616d7d', '#b9c3cf', '#717d8d'], true)}
      <linearGradient id={id + 'pl'} x2="0" y2="1"><stop stopColor="#9b86e0" stopOpacity=".42" /><stop offset="1" stopColor="#9b86e0" stopOpacity="0" /></linearGradient>
    </defs>
  )
}
/* 작은 웨이퍼 그림에 구멍 자리를 찍어요 */
const Spot = ({ x, text, at, sem }: { x: number; text: string; at: 0 | 1; sem: boolean }) => (
  <g>
    <circle cx={x - 62} cy="368" r="11" fill={sem ? '#383d44' : '#c9d0d8'} stroke={sem ? '#eef1f4' : '#5b636e'} strokeWidth="1.25" />
    <circle cx={x - 62 + at * 7.5} cy="368" r="3" fill="var(--c-accent)" />
    <text x={x - 44} y="373" fontSize="14" fontWeight="600" fill={sem ? '#ffffffd9' : 'var(--et-text,#5b636e)'}>{text}</text>
  </g>
)
/** path는 이온이 지나는 길: mask는 닳은 감광막 모서리에서 튄 이온, ion은 비스듬히 들어온 이온 */
export function Section({ k, fine = 1, worn = 0, ghost = false, mark, sem = false, film = false, path, crop = false, label }: { k: Knobs; fine?: number; worn?: number; path?: Cause['path']; ghost?: boolean; film?: boolean; crop?: boolean; mark?: Flaw | Flaw[]; sem?: boolean; label?: string }) {
  const v = useEased({ ...k, fine, worn }),
    c = etch(v, v.fine, v.worn),
    z = etch(base),
    p = looks[sem ? 'sem' : 'plain']
  const thin = 18 / Math.max(1, v.fine * 0.82),
    h = c.nm.mask > 0 ? Math.max(3, c.mask * 130) : 0,
    /* 감광막 모서리가 닳은 만큼 비스듬히 */
    cx = c.facet * 20,
    cy = h * 0.85 * Math.min(1, c.facet * 1.2),
    coat = filmOf(v),
    id = useId()
  const holes = [
    [112, 44, c.wide, z.wide],
    [268, thin, c.narrow, z.narrow],
    [468, 44, c.edge, z.edge],
  ]
  const spots: Record<Flaw, number[]> = {
    under: [112, TOP + c.wide * DEEP + 8, 52, 20],
    arde: [268, TOP + c.narrow * DEEP + 8, 30, 20],
    bow: [112 + wall(c, 44, c.bowAt), TOP + c.bowAt * DEEP, 20, 44],
    silicon: [112, TOP + c.wide * DEEP - 4, 56, 20],
    mask: [34, TOP - h / 2, 30, 16],
  }
  /* 이온이 닿는 자리를 화살표로 가리킬 때는 동그라미를 그리지 않아요 */
  const marks = path ? [] : [mark ?? []].flat().filter((m) => c.flaws.includes(m))
  const tilt = 3 + Math.max(0, v.p) * 7
  const view: Cut3['view'] = crop ? [0, 22, 384, 262] : [0, 0, 600, 388],
    [el, real] = useCut(
      sem ? null : { view, mask: TOP - h, top: TOP, base: TOP + DEEP, low: TOP + DEEP + 52, back: 62, split: [338, 378], facet: [cx, cy], coat: film ? { t: coat, kind: 'film' } : undefined, holes: holes.map(([x, half, d]) => ({ x, r: (y) => wall(c, half, (y - TOP) / DEEP), end: TOP + d * DEEP })) },
    )
  const drawing = (
    <svg className="etSvg" viewBox={crop ? '0 22 384 262' : '0 0 600 388'} role="img" aria-label={label ?? `식각 단면. ${c.flaws.length ? c.flaws.map(nameOf).join(', ') : '불량 없음'}`}>
      {!real && (
        <>
      {!sem && <Skin id={id} />}
      <rect width="600" height="388" fill={p.bg} />
      {!sem && <rect width="600" height="64" fill={`url(#${id}pl)`} />}
      <rect x="0" y={TOP + DEEP} width="600" height="52" fill={sem ? p.si : `url(#${id}si)`} />
      <rect x="0" y={TOP} width="600" height={DEEP} fill={sem ? p.ox : `url(#${id}ox)`} />
      {/* 감광막 윗면과 뒤로 이어진 구멍 입구 */}
      {!sem && (
        <>
          <rect x="0" y={TOP - h - 15} width="600" height="15.5" fill={h ? '#98a4b8' : '#edf3f8'} />
          {holes.map(([x, half]) => (
            <path key={x} d={`M${x - half - cx},${TOP - h}A${half + cx},${(half + cx) * 0.24} 0 0 1 ${x + half + cx},${TOP - h}V${TOP + 1}H${x - half - cx}Z`} fill={`url(#${id}${h ? 'prIn' : 'oxIn'})`} />
          ))}
        </>
      )}
      {/* 감광막은 깎일수록 얇아져요 */}
      {[[0, 112 - 44], [112 + 44, 268 - thin], [268 + thin, 468 - 44], [468 + 44, 600]].map(([a, b], i) => (
        <path key={i} d={`M${a},${TOP}${a ? `L${a},${TOP - h + cy}L${a + cx},${TOP - h}` : `L0,${TOP - h}`}${b < 600 ? `L${b - cx},${TOP - h}L${b},${TOP - h + cy}` : `L600,${TOP - h}`}L${b},${TOP}Z`} fill={sem ? p.mask : `url(#${id}pr)`} />
      ))}
        </>
      )}
      {!real && <rect x="346" y="40" width="30" height="280" fill={p.bg} />}
      {real &&
        holes.map(([x, half, d, g], i) => (
          <g key={i} fill="none" strokeLinejoin="round">
            <path d={hole(c, x, half, d).replace('Z', '')} stroke="#0d1218" strokeOpacity=".5" strokeWidth="1.25" />
            {ghost && <path d={hole(z, x, half, g).replace('Z', '')} stroke="#fff" strokeWidth="2" strokeDasharray="5 5" />}
          </g>
        ))}
      {!real && holes.map(([x, half, d, g], i) => (
        <g key={i}>
          <path d={hole(c, x, half, d)} fill={sem ? p.bg : `url(#${id}oxIn)`} stroke={sem ? p.edge : '#46505d'} strokeWidth={sem ? 2.5 : 1.75} strokeLinejoin="round" />
          {!sem && (
            <>
              <clipPath id={id + 'f' + i}>
                <path d={hole(c, x, half, d)} />
              </clipPath>
              <ellipse cx={x} cy={TOP + d * DEEP} rx={wall(c, half, d)} ry={wall(c, half, d) * 0.24} clipPath={`url(#${id}f${i})`} fill={d >= 1 ? '#8794a5' : '#b9c9d8'} />
            </>
          )}
          {/* 산소를 바꿀 때만 옆벽 보호막을 따로 그려요 */}
          {film && (
            <>
              <clipPath id={id + i}>
                <path d={hole(c, x, half, d)} />
              </clipPath>
              <path d={hole(c, x, half, d).replace('Z', '')} clipPath={`url(#${id + i})`} fill="none" stroke="#59626d" strokeWidth={coat * 2} strokeLinejoin="round" />
            </>
          )}
          {sem ? <rect x={x - half} y={TOP - 2} width={half * 2} height="5" fill={p.bg} /> : <rect x={x - half + 1} y={TOP - 1.5} width={half * 2 - 2} height="3" fill="#b9c6d4" />}
          {ghost && <path d={hole(z, x, half, g)} fill="none" stroke={sem ? p.text : '#22272e'} strokeWidth="1.25" strokeDasharray="3 4" opacity=".75" />}
        </g>
      ))}
      {!sem &&
        [112, 468].map((x) =>
          [-24, 0, 24].map((d, i) => {
            const len = 20 + v.b * 5,
              a = ((i - 1) * tilt + (i === 1 ? tilt * 0.35 : 0)) * (Math.PI / 180),
              x2 = x + d + Math.sin(a) * len,
              y1 = 10,
              y2 = y1 + Math.cos(a) * len
            return (
              <g key={d + x} stroke={p.edge} strokeWidth={real ? 2 : 1.5} strokeLinecap="round" fill="none">
                <path d={`M${x + d},${y1}L${x2},${y2}`} />
                <path d={`M${x2 - 4},${y2 - 5}L${x2},${y2}L${x2 + 4},${y2 - 5}`} />
              </g>
            )
          }),
        )}
      {path && (
        <g className="etPath" key={path} fill="none" stroke="var(--c-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {(() => {
            const at = TOP + c.bowAt * DEEP,
              far = wall(c, 44, c.bowAt),
              /* 모서리에 부딪히는 점 */
              hit = [156 + cx * 0.5, TOP - h + cy * 0.5]
            const line = path === 'mask' ? [[hit[0], 12], hit, [112 - far + 5, at]] : [[92, 38], [112 + far - 5, at]],
              [a, b] = line.slice(-2),
              q = Math.atan2(b[1] - a[1], b[0] - a[0]),
              tip = [-0.5, 0.5].map((e) => `${b[0] - Math.cos(q + e) * 10},${b[1] - Math.sin(q + e) * 10}`)
            return <path d={`M${line.map((x) => x.join()).join('L')}M${tip[0]}L${b.join()}L${tip[1]}`} />
          })()}
        </g>
      )}
      {real ? (
        <g fontSize="15">
          {h > 15 && <Name x="562" y={TOP - h / 2 + 5} textAnchor="end">감광막</Name>}
          <Name ink x="562" y={TOP + DEEP / 2 + 4} textAnchor="end">산화막</Name>
          <Name x="562" y={TOP + DEEP + 32} textAnchor="end">실리콘</Name>
          <text x={path === 'mask' ? 178 : 168} y="26" fill={p.text} fontWeight="600">이온</text>
          {film && (
            <>
              <Name ink x="206" y={TOP + 38} textAnchor="middle">보호막</Name>
              <Name ink x="206" y={TOP + 60} textAnchor="middle">{v.o > 0.5 ? '얇음' : v.o < -0.5 ? '두꺼움' : '적당'}</Name>
              <path d={`M180 ${TOP + 34}H${112 + wall(c, 44, 0.2) - Math.min(3, coat / 2)}`} stroke="#14262c" strokeWidth="2" fill="none" />
            </>
          )}
        </g>
      ) : (
      <g fill={p.text} fontSize="13" fontWeight="500">
        <text x="592" y={TOP - h / 2 + 5} textAnchor="end" fill={sem ? p.text : '#fff'} opacity={h > 18 ? 1 : 0}>감광막</text>
        <text x="592" y={TOP + DEEP / 2 + 4} textAnchor="end" fill={sem ? p.text : '#3a4656'}>산화막</text>
        <text x="592" y={TOP + DEEP + 32} textAnchor="end" fill={sem ? p.text : '#1d2229'}>실리콘</text>
        {!sem && <text x={path === 'mask' ? 178 : 160} y="28">이온</text>}
        {film && (
          <>
            <text x="206" y={TOP + 38} textAnchor="middle" fill="#3a4656" fontWeight="600">
              보호막
              <tspan x="206" dy="1.4em">{v.o > 0.5 ? '얇음' : v.o < -0.5 ? '두꺼움' : '적당'}</tspan>
            </text>
            <path d={`M180 ${TOP + 34}H${112 + wall(c, 44, 0.2) - Math.min(3, coat / 2)}`} stroke="#3a4656" strokeWidth="1.25" fill="none" />
          </>
        )}
      </g>
      )}
      <g fill={p.text} fontSize="13" textAnchor="middle">
        <text x="112" y="340">큰 구멍</text>
        <text x="268" y="340">작은 구멍</text>
        <text x="468" y="340">큰 구멍</text>
      </g>
      {/* 세 구멍이 웨이퍼의 어디에 있는지 */}
      <Spot x={174} text="웨이퍼 가운데" at={0} sem={sem} />
      <Spot x={474} text="웨이퍼 가장자리" at={1} sem={sem} />
      {marks.map((m) => (
        <ellipse key={m} cx={spots[m][0]} cy={spots[m][1]} rx={spots[m][2]} ry={spots[m][3]} fill="none" stroke="var(--c-accent)" strokeWidth="2.5" />
      ))}
    </svg>
  )
  return sem ? drawing : <div className="etCut"><canvas ref={el} hidden={!real} />{drawing}</div>
}
/** 실리콘에 판 홈 셋(ICP). 언더컷은 여기서 배워요 */
export function Trench({ gas, ghost = false, film = false, mark = false, crop = false, label }: { gas: Partial<Gas>; ghost?: boolean; film?: boolean; mark?: boolean; crop?: boolean; label?: string }) {
  const v = useEased({ ...gas0, ...gas }),
    c = trench(v),
    p = looks.plain,
    id = useId(),
    xs = [124, 292, 460],
    half = 40,
    top = 96,
    deep = 172,
    tilt = 3 + Math.max(0, v.p) * 7
  const cut = (x: number, u: number) => {
    const r = Array.from({ length: 29 }, (_, i) => {
      const y = i / 28
      return [half + u * 160 * Math.sqrt(Math.max(0, 1 - (y * 0.98) ** 2.6)), top + y * deep]
    })
    return 'M' + r.map(([w, y]) => `${(x + w).toFixed(1)},${y.toFixed(1)}`).join('L') + 'L' + [...r].reverse().map(([w, y]) => `${(x - w).toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z'
  }
  const spot = half + c.undercut * 80
  const wide = (u: number) => half + u * 160
  const [el, real] = useCut({ view: crop ? [24, 24, 340, 272] : [0, 0, 600, 352], mask: top - 34, top, base: 312, low: 312, back: 56, bare: true, coat: film ? { t: c.film, kind: 'film' } : undefined, holes: xs.map((x) => ({ x, r: (y) => half + (wide(c.undercut) - half) * Math.sqrt(Math.max(0, 1 - (Math.max(0, Math.min(1, (y - top) / deep)) * 0.98) ** 2.6)), end: top + deep })) })
  const drawing = (
    <svg className="etSvg" viewBox={crop ? '24 24 340 272' : '0 0 600 352'} role="img" aria-label={label ?? `실리콘 식각 단면. ${c.flaw ? '감광막 바로 아래가 옆으로 파였어요' : '벽이 곧아요'}`}>
      {!real && (
        <>
      <Skin id={id} />
      <rect width="600" height="352" fill={p.bg} />
      <rect width="600" height="56" fill={`url(#${id}pl)`} />
      <rect x="0" y={top} width="600" height="216" fill={`url(#${id}si)`} />
      <rect x="0" y={top - 47} width="600" height="13.5" fill="#98a4b8" />
      {xs.map((x) => <rect key={x} x={x - half} y={top - 47} width={half * 2} height="49" fill={`url(#${id}prIn)`} />)}
        </>
      )}
      {real &&
        xs.map((x) => (
          <g key={x} fill="none">
            <path d={cut(x, c.undercut).replace('Z', '')} stroke="#0d1218" strokeOpacity=".5" strokeWidth="1.25" />
            {ghost && <path d={cut(x, trench(gas0).undercut).replace('Z', '')} stroke="#fff" strokeWidth="2" strokeDasharray="5 5" />}
          </g>
        ))}
      {!real && xs.map((x, i) => (
        <g key={x}>
          <path d={cut(x, c.undercut)} fill={`url(#${id}siIn)`} stroke="#39424d" strokeWidth="1.75" strokeLinejoin="round" />
          {film && (
            <>
              <clipPath id={id + i}>
                <path d={cut(x, c.undercut)} />
              </clipPath>
              <path d={cut(x, c.undercut).replace('Z', '')} clipPath={`url(#${id + i})`} fill="none" stroke="#59626d" strokeWidth={c.film * 2} strokeLinejoin="round" />
            </>
          )}
          <rect x={x - half + 1} y={top - 1.5} width={half * 2 - 2} height="3" fill="#8793a3" />
          {ghost && <path d={cut(x, trench(gas0).undercut)} fill="none" stroke={p.text} strokeWidth="1.25" strokeDasharray="3 4" opacity=".75" />}
        </g>
      ))}
      {!real && [[0, xs[0] - half], [xs[0] + half, xs[1] - half], [xs[1] + half, xs[2] - half], [xs[2] + half, 600]].map(([a, b]) => (
        <rect key={a} x={a} y={top - 34} width={b - a} height="34" fill={`url(#${id}pr)`} />
      ))}
      {xs.map((x) =>
        [-20, 0, 20].map((d, i) => {
          const a = ((i - 1) * tilt + (i === 1 ? tilt * 0.35 : 0)) * (Math.PI / 180),
            x2 = x + d + Math.sin(a) * 22,
            y2 = 12 + Math.cos(a) * 22
          return <path key={x + d} d={`M${x + d},12L${x2},${y2}M${x2 - 4},${y2 - 5}L${x2},${y2}L${x2 + 4},${y2 - 5}`} stroke={p.edge} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        }),
      )}
      {real ? (
        <g fontSize="15">
          <Name x="564" y={top - 12} textAnchor="end">감광막</Name>
          <Name x="564" y={top + 204} textAnchor="end">실리콘</Name>
          <text x="176" y="26" fill={p.text} fontWeight="600">이온</text>
          {film && (
            <>
              <Name x="292" y={top + 96} textAnchor="middle">보호막</Name>
              <Name x="292" y={top + 118} textAnchor="middle">{v.o < -0.5 ? '얇음' : '적당'}</Name>
            </>
          )}
          <text x="300" y="340" textAnchor="middle" fill={p.text}>나란히 판 구멍 세 개</text>
        </g>
      ) : (
      <g fill={p.text} fontSize="13" fontWeight="500">
        <text x="592" y={top - 12} textAnchor="end" fill="#fff">감광막</text>
        <text x="592" y={top + 204} textAnchor="end" fill="#1d2229">실리콘</text>
        <text x="172" y="28">이온</text>
        {film && (
          <text x="292" y={top + 96} textAnchor="middle" fill="#1d2229" fontWeight="600">
            보호막
            <tspan x="292" dy="1.4em">{v.o < -0.5 ? '얇음' : '적당'}</tspan>
          </text>
        )}
        <text x="300" y="340" textAnchor="middle" fontWeight="400">나란히 판 홈 세 개</text>
      </g>
      )}
      {mark && c.flaw && <ellipse cx={xs[0] + spot} cy={top + 14} rx="28" ry="24" fill="none" stroke="var(--c-accent)" strokeWidth="2.5" />}
    </svg>
  )
  return <div className="etCut"><canvas ref={el} hidden={!real} />{drawing}</div>
}
/** OES: 시간에 따른 빛의 세기. 식각을 멈춘 곳까지만 그려요 */
export function Oes({ k, fine = 1, worn = 0 }: { k: Knobs; fine?: number; worn?: number }) {
  const c = etch(k, fine, worn),
    z = etch(base)
  const X = (t: number) => 56 + t * 332,
    Y = (v: number) => 284 - v * 232
  const line = (q: Cut, end: number) => 'M' + Array.from({ length: 91 }, (_, i) => `${X((end * i) / 90).toFixed(1)},${Y(glow(q, (end * i) / 90)).toFixed(1)}`).join('L')
  const stop = c.time,
    high = glow(c, stop) > 0.5
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={`OES 기록. ${high ? '빛이 떨어지기 전에 식각이 끝났어요' : '빛이 떨어진 뒤 식각이 끝났어요'}`}>
      <rect width="600" height="352" fill="var(--et-bg,#fff)" />
      <path d="M56 40V284H576" fill="none" stroke="#c9ced5" strokeWidth="1.5" />
      <path d={line(z, 1)} fill="none" stroke="#9aa2ac" strokeWidth="1.75" strokeDasharray="4 5" />
      <path d={line(c, stop)} fill="none" stroke="var(--et-edge,#22272e)" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${X(stop)} 40V284`} stroke="var(--et-edge,#22272e)" strokeWidth="1.5" />
      <g fontSize="13" fill="var(--et-text,#5b636e)">
        <text x="56" y="28">빛의 세기</text>
        <text x="576" y="308" textAnchor="end">시간</text>
        <text x={X(stop) + 8} y="56" fill="var(--et-edge,#22272e)" fontWeight="600">여기서 식각을 멈췄어요</text>
        <path d="M56 332H84" stroke="var(--et-edge,#22272e)" strokeWidth="3" />
        <text x="92" y="336">이 웨이퍼</text>
        <path d="M176 332H204" stroke="#9aa2ac" strokeWidth="1.75" strokeDasharray="4 5" />
        <text x="212" y="336">기준 웨이퍼</text>
      </g>
    </svg>
  )
}
/** CD-SEM: 위에서 본 구멍과 폭 */
export function CdSem({ k, fine = 1, worn = 0, teach = false, bare = false }: { bare?: boolean; k: Knobs; fine?: number; worn?: number; teach?: boolean }) {
  const c = etch(k, fine, worn),
    wide = results(c)[3],
    R = 44 + c.mouth * K,
    thin = 18 / Math.max(1, fine * 0.82) + c.mouth * K
  const row = (r: number, cy: number, xs: number[]) =>
    xs.map((x) => (
      <g key={x + ' ' + cy}>
        <circle cx={x} cy={cy} r={r} fill="#101317" stroke="#eef1f4" strokeWidth="4" />
        <circle cx={x} cy={cy} r={r + 5} fill="none" stroke="#8a9099" strokeWidth="3" opacity=".6" />
      </g>
    ))
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={`위에서 본 구멍. 큰 구멍의 선폭은 ${wide.value} nm`}>
      <rect width="600" height="352" fill="#3b4047" />
      {row(R, 104, [112, 236, 360])}
      {row(R, 232, [112, 236, 360])}
      {row(thin, 104, [472, 536])}
      {row(thin, 168, [472, 536])}
      {row(thin, 232, [472, 536])}
      <path d={`M${236 - R} 104H${236 + R}M${236 - R} 96v16M${236 + R} 96v16`} stroke="#fff" strokeWidth="2" />
      <g fontSize="13" fill="#ffffffc8">
        {bare ? (
          <text x="236" y="38" textAnchor="middle" fill="#fff" fontWeight="600">{wide.value} nm</text>
        ) : (
          <>
        <text x="24" y="336">
          큰 구멍의 선폭(CD) <tspan fill="#fff" fontWeight="600">{wide.value} nm</tspan> · 기준 {wafer.hole} nm
        </text>
        <text x="576" y="336" textAnchor="end">위에서 본 모습</text>
          </>
        )}
        {teach && (
          <text x="236" y="38" textAnchor="middle" fill="#ffb877" fontWeight="600">
            이 폭을 재요
          </text>
        )}
      </g>
    </svg>
  )
}
export function View({ tool, k, fine, worn, mark, teach }: { tool: Tool; k: Knobs; fine?: number; worn?: number; mark?: Flaw; teach?: boolean }) {
  return tool === 'oes' ? <Oes k={k} fine={fine} worn={worn} /> : tool === 'cd' ? <CdSem k={k} fine={fine} worn={worn} teach={teach} /> : <Section k={k} fine={fine} worn={worn} sem mark={mark} />
}
const toolName = (t: Tool) => tools.find((x) => x.id === t)!
export function Figure({ tag, sub, note, children }: { tag: string; sub?: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <figure className="etFig">
      <div className="etTag">
        <b>{tag}</b>
        {sub && <span>{sub}</span>}
      </div>
      {children}
      {note && <figcaption>{note}</figcaption>}
    </figure>
  )
}
/* 단위 이름. 처음 나오는 장면에서만 눌러서 뜻을 볼 수 있어요 */
const Unit = ({ name, label = name, on, open, ask }: { label?: string; name: string; on: boolean; open: string; ask: (s: string) => void }) =>
  on ? (
    <button className="etUnit" aria-expanded={open === name} aria-label={`${name} 뜻 보기`} onClick={() => ask(open === name ? '' : name)}>
      {label}
    </button>
  ) : (
    <i>{label}</i>
  )
/* 조건 조절판. 단추를 누르거나 손잡이를 끌어 한 칸씩 바꿔요. only가 있으면 그 조건만 보여요.
   bands를 켜면 합격 범위를 눈금 뒤에 띠로 그려요. 퀴즈의 직접 맞추기 문제도 같은 판을 써요 */
export function Board({ k, set, open, show, locked = false, only, bands = false, explain = false, teach = [], tips = false, goal }: { /** 설명을 이름 옆 아이콘 말풍선으로 */ tips?: boolean; /** 예시 답 자리 */ goal?: Knobs | null; teach?: string[]; k: Knobs; set: (k: Knobs) => void; open: Knob | null; show: (id: Knob) => void; locked?: boolean; only?: Knob[]; bands?: boolean; explain?: boolean }) {
  const [unit, ask] = useState('')
  const put = (id: Knob, v: number) => {
    show(id)
    set({ ...k, [id]: Math.max(-2, Math.min(2, v)) })
  }
  return (
    <div className="etBoard" role="group" aria-label="조건 조절판" data-one={only?.length === 1 ? '' : undefined}>
      {knobs
        .filter((x) => !only || only.includes(x.id))
        .map((x) => {
          const v = k[x.id],
            band = bands ? windowOf(k, x.id) : null
          return (
            <div key={x.id}>
              <div className="etName">
                <b>
                  {x.name}
                  {tips && (
                    <span className="etTip">
                      <button type="button" aria-label={`${x.name} 설명`} aria-describedby={`et-tip-${x.id}`}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg></button>
                      <span role="tooltip" id={`et-tip-${x.id}`}>{x.what}</span>
                    </span>
                  )}
                </b>
                <span className="etVal" data-changed={v !== 0 || undefined}>
                  <em>{x.words[v + 2]}</em>
                  <b>{num(amount(x.id, v))}</b>
                  <Unit name={dial[x.id][2]} on={teach.includes(dial[x.id][2])} open={unit} ask={ask} />
                </span>
              </div>
              <div className="etDial">
                <button disabled={locked || v === -2} aria-label={`${x.name} ${x.ends[0]} 쪽으로 한 칸`} onClick={() => put(x.id, v - 1)}>
                  −
                </button>
                <span className="etTrack">
                  {band && <i style={{ left: `calc((100% - 24px) * ${(band[0] + 2) / 4})`, right: `calc((100% - 24px) * ${(2 - band[1]) / 4})` }} />}
                  {goal && goal[x.id] !== v && <i className="etGoal" role="img" aria-label={`예시 답 ${told(x.id, goal[x.id])}`} style={{ left: `calc(12px + (100% - 24px) * ${(goal[x.id] + 2) / 4})` }} />}
                  <input type="range" min={-2} max={2} step={1} value={v} disabled={locked} aria-label={x.name} aria-valuetext={`${told(x.id, v)}, ${x.words[v + 2]}` + (band ? `, 합격 범위 ${told(x.id, band[0])}부터 ${told(x.id, band[1])}까지` : '')} onPointerDown={() => show(x.id)} onFocus={() => show(x.id)} onChange={(e) => put(x.id, +e.target.value)} />
                </span>
                <button disabled={locked || v === 2} aria-label={`${x.name} ${x.ends[1]} 쪽으로 한 칸`} onClick={() => put(x.id, v + 1)}>
                  +
                </button>
              </div>
              {unit === dial[x.id][2] && <p role="status">{units[unit]}</p>}
              {!tips && (explain || open === x.id) && <p>{x.what}</p>}
            </div>
          )
        })}
    </div>
  )
}
const knobName = (id: Knob) => knobs.find((x) => x.id === id)!.name
/* 합격 기준 네 가지와 속도·선택비. 숫자는 크게, 말은 작게. 기준에서 달라진 숫자만 진하게 적어요 */
export function Checks({ c, hint = false, all = false, teach = [] }: { c: Cut; hint?: boolean; all?: boolean; teach?: string[] }) {
  const [unit, ask] = useState(''),
    zero = etch(base).nm,
    n = c.nm
  const value = {
    depth: c.flaws.includes('arde') ? n.small : n.big,
    bow: n.bow,
    silicon: n.silicon,
    mask: Math.max(0, n.mask),
  }
  const rows = checks.map((x) => {
    const hit = c.flaws.find((f) => x.bad[f])
    return { ...x, hit: hit ? x.bad[hit]! : null, v: value[x.id], same: value[x.id] === (x.id === 'depth' ? zero.big : zero[x.id]) }
  })
  const bad = rows.filter((r) => r.hit).length
  const more = n.depth - wafer.oxide
  return (
    <div className="etCheck">
      <h4>
        이번 웨이퍼의 합격 기준 <span>{bad ? `${rows.length}개 중 ${bad}개 불합격` : '모두 합격'}</span>
      </h4>
      <ul>
        {rows.map((r, i) => (
          <li key={r.id} data-bad={r.hit ? '' : undefined} data-changed={r.same ? undefined : ''}>
            <span>{r.name}</span>
            <p>
              <b>{num(r.v)}</b> <Unit name="nm" on={i === 0 && teach.includes('nm')} open={unit} ask={ask} /> <em>{r.hit ? (r.id === 'mask' && !r.v ? '다 닳음' : r.hit[0]) : r.good}</em>
            </p>
            <small>{r.limit}</small>
            <strong>{r.hit ? '불합격' : '합격'}</strong>
            {(r.hit || all) && <p>{hint && r.hit ? `먼저 볼 조건: ${r.hit[1].map(knobName).join(', ')}` : r.why}</p>}
            {i === 0 && unit === 'nm' && <p role="status">{units.nm}</p>}
          </li>
        ))}
      </ul>
      {!all && (
        <>
          <dl className="etNums">
            {results(c).map((x) => (
              <div key={x.name} data-changed={x.changed ? '' : undefined}>
                <dt>
                  <Unit name="선택비" label={x.name} on={x.name === '실리콘 선택비' && teach.includes('선택비')} open={unit} ask={ask} />
                </dt>
                <dd>
                  <b>{x.value}</b> {x.unit} <em>{x.word}</em>
                </dd>
              </div>
            ))}
          </dl>
          {unit === '선택비' && (
            <p className="etAsk" role="status">
              {units.선택비}
            </p>
          )}
          <details className="etCalc">
            <summary>숫자가 나온 계산 보기</summary>
            <dl>
              <dt>깎을 수 있는 깊이</dt>
              <dd>
                {num(n.rate)} nm/분 × {n.sec}초 ÷ 60 = <b>{num(n.depth)} nm</b>
              </dd>
              <dt>깎인 실리콘</dt>
              <dd>
                {more > 0 ? (
                  <>
                    ({num(n.depth)} − {num(wafer.oxide)}) ÷ 선택비 {n.sel} = <b>{n.silicon} nm</b>
                  </>
                ) : (
                  <>
                    산화막 {num(wafer.oxide)} nm를 다 깎지 못해서 <b>0 nm</b>
                  </>
                )}
              </dd>
              <dt>남은 감광막</dt>
              <dd>
                {wafer.mask} − {num(n.depth)} ÷ 선택비 {n.selMask} = <b>{n.mask > 0 ? `${n.mask} nm` : '다 닳음'}</b>
              </dd>
            </dl>
          </details>
        </>
      )}
    </div>
  )
}
/* 원인 → 안에서 생긴 일 → 결과. 네 번째가 있으면 왜 그래야 하는지를 아래에 붙여요 */
const Why = ({ title, list }: { title: string; list: (Chain | Fixed)[] }) => (
  <div className="etChain">
    <h4>{title}</h4>
    {list.map((x) => (
      <div key={x[0]}>
        <ol>
          {x.slice(0, 3).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        {x[3] && <p>{x[3]}</p>}
      </div>
    ))}
  </div>
)
/* 조건의 양 끝을 나란히: 좋은 점과 나쁜 점, 그래서 어떻게 정하는지 */
function Sides({ id, now }: { id: Knob; now: number }) {
  const x = knobs.find((n) => n.id === id)!
  return (
    <div className="etSides">
      <table>
        <thead>
          <tr>
            <td />
            {x.ends.map((t, i) => (
              <th key={t} scope="col" data-now={(i ? now > 0 : now < 0) || undefined}>
                {x.name.replace(' 파워', '').replace(' 양', '')} {t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {['좋은 점', '나쁜 점'].map((t, i) => (
            <tr key={t}>
              <th scope="row">{t}</th>
              {[x.low, x.high].map((v, j) => (
                <td key={j} data-now={(j ? now > 0 : now < 0) || undefined}>
                  {v[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <b>그래서</b> {x.so}
      </p>
    </div>
  )
}
/* 좁은 화면에서 그림 밑에 붙는 한 줄 */
const FlawLine = ({ list }: { list: Flaw[] }) => (
  <p className="etFlaw">
    {list.length ? (
      <>
        불합격 <b>{list.map(nameOf).join(', ')}</b>
      </>
    ) : (
      '모두 합격'
    )}
  </p>
)
/* 조건 */
export function Tune({ at, done, pass, again, answer }: { at: number; done: boolean; pass: () => void; again: () => void; answer?: (i: number) => void }) {
  const s = steps[at]
  const first = full(s.kind === 'find' ? s.start : {})
  const [k, set] = useState<Knobs>(first),
    [open, show] = useState<Knob | null>(s.kind === 'try' ? s.knob : null),
    /* 알아보기에서는 내 예상, 찾기에서는 고른 원인 */
    [pick, choose] = useState(-1)
  /* 다음 과제로 넘어가면 맨 위부터 보이게 */
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    root.current?.closest('.fab-lab-body')?.scrollTo(0, 0)
  }, [])
  const c = etch(k),
    def = open && knobs.find((x) => x.id === open)!,
    here = open ? k[open] : 0,
    clean = !c.flaws.length,
    /* 답을 고르기 전에는 조절판을 보여 주지 않아요 */
    ready = s.kind === 'free' || (s.kind === 'try' && pick >= 0) || (s.kind === 'find' && pick === s.answer),
    passed = s.kind === 'find' && done && clean
  const change = (n: Knobs) => {
    set(n)
    if (s.kind === 'try' ? n[s.knob] === s.to : s.kind === 'find' && !etch(n).flaws.length) pass()
  }
  /* 단위는 처음 나오는 장면에서만 뜻을 볼 수 있어요 */
  const teach = s.kind === 'intro' ? ['nm'] : s.kind === 'try' ? { p: ['mTorr', '선택비'], s: ['W'], b: [], o: ['sccm'], t: [] }[s.knob] : []
  const group = steps.filter((x) => x.kind === s.kind)
  const title = { intro: '배우는 방법', try: '조건 알아보기', find: '합격 조건 찾기', free: '마지막 연습' }[s.kind]
  /* 시간을 줄여도 다른 조건이 빨라서 뚫렸을 때는 결과가 달라요 */
  const cut = c.flaws.includes('under') || c.flaws.includes('arde')
  const now: Chain | null = !def || !here ? null : here > 0 ? def.up : open === 't' && !cut ? ['시간이 짧아요', '다른 조건 덕분에 빨리 깎여요', '그래도 바닥까지 뚫렸어요'] : def.down
  const reasons = s.kind === 'find' ? knobs.flatMap((x) => (k[x.id] > first[x.id] ? (x.raised ? [x.raised] : []) : k[x.id] < first[x.id] && x.lowered ? [x.lowered] : [])) : []
  const film = (s.kind === 'try' && s.knob === 'o') || (s.kind === 'find' && s.show.includes('o') && ready) || (s.kind === 'free' && open === 'o')
  return (
    <div className="etGrid etTune" ref={root}>
      <div className="etLeft">
        <div className="etTop">
          <Figure tag="산화막 식각 단면" sub={clean ? '구멍을 옆으로 넓혀 그렸어요' : '점선은 합격한 모양'}>
            <Section k={k} ghost={!clean} mark={c.flaws} film={film} />
          </Figure>
          {s.kind !== 'intro' && <FlawLine list={c.flaws} />}
        </div>
        {ready && (
          <div className="etWhy" aria-live="polite">
            {passed ? (
              <Why title="왜 합격일까요?" list={reasons} />
            ) : now ? (
              <Why title="왜 이렇게 될까요?" list={[now]} />
            ) : (
              <p className="etIdle">{def && s.kind !== 'try' ? `${def.name}${/[가-힣]/.test(def.name.at(-1)!) && (def.name.charCodeAt(def.name.length - 1) - 44032) % 28 ? '은' : '는'} 지금 기준 값이에요.` : '조건을 바꾸면 이유가 여기에 나와요.'}</p>
            )}
          </div>
        )}
        {(s.kind !== 'try' || ready) && <Checks c={c} hint={s.kind === 'free'} all={s.kind === 'intro'} teach={teach} />}
      </div>
      <div className="etRight">
        <small>
          {title}
          {group.length > 1 && ` ${group.indexOf(s) + 1} / ${group.length}`}
        </small>
        <h3>{s.kind === 'find' && ready ? (passed ? '합격이에요' : s.fix) : s.ask}</h3>
        {(s.kind === 'intro' || s.kind === 'free') && <p>{s.body}</p>}
        {s.kind === 'intro' && (
          <ol>
            {s.list.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        )}
        {s.kind === 'try' && !ready && (
          <>
            <p>먼저 예상해 보고, 직접 바꿔서 확인해요.</p>
            <div className="etOptions">
              {s.guess.map(([t], i) => (
                <button key={t} onClick={() => choose(i)}>
                  {t}
                </button>
              ))}
            </div>
          </>
        )}
        {s.kind === 'try' &&
          ready &&
          (done ? (
            <p role="status">
              <b>{pick === s.right ? '예상이 맞았어요.' : '예상과 달랐어요.'}</b> {pick !== s.right && s.guess[pick]?.[1]} 일부러 끝까지 바꿨으니 불합격이 나오는 게 맞아요.
            </p>
          ) : (
            <p>
              내 예상은 “{s.guess[pick]?.[0]}”. {s.go}
            </p>
          ))}
        {s.kind === 'find' && !ready && (
          <div className="etOptions">
            {s.options.map(([t, why], i) => (
              <React.Fragment key={t}>
                <button
                  aria-pressed={pick === i}
                  onClick={() => {
                    choose(i)
                    answer?.(i)
                  }}
                >
                  {t}
                </button>
                {pick === i && (
                  <p role="status">
                    <b>다시 골라 보세요.</b> {why}
                  </p>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
        {s.kind === 'find' && ready && (
          <p role="status">
            {passed ? (
              s.done
            ) : (
              <>
                <b>맞아요.</b> {s.options[s.answer][1]}
              </>
            )}
          </p>
        )}
        {ready && <Board k={k} set={change} open={open} show={show} teach={teach} explain={s.kind === 'try' && !done} only={s.kind === 'try' ? [s.knob] : s.kind === 'find' ? s.show : undefined} bands={passed || (s.kind === 'free' && clean)} />}
        {s.kind === 'try' && done && <Sides id={s.knob} now={k[s.knob]} />}
        {(passed || (s.kind === 'free' && clean)) && (
          <p className="etBand">
            <i /> 이 안에서는 합격이에요. 이 범위를 공정 창이라고 해요. 끝에서 멀수록 조건이 조금 흔들려도 괜찮아요.
          </p>
        )}
        {s.kind === 'free' && (
          <button className="etBtn" onClick={again}>
            처음부터 다시 배우기
          </button>
        )}
      </div>
    </div>
  )
}
/* 이름표 · 굵은 핵심 · 짧은 이유. 굵은 글씨만 훑어도 뜻이 통해요 */
export const Facts = ({ list }: { list: Fact[] }) => (
  <dl className="etFacts">
    {list.map(([t, key, sub]) => (
      <div key={t}>
        <dt>{t}</dt>
        <dd>
          <b>{key}</b>
          <span>{sub}</span>
        </dd>
      </div>
    ))}
  </dl>
)
/* 다음 쪽으로 넘어가면 맨 위부터 */
export function useTop<T extends HTMLElement>() {
  const el = useRef<T>(null)
  useEffect(() => {
    el.current?.closest('.fab-lab-body')?.scrollTo(0, 0)
  }, [])
  return el
}
/* 불량 카드의 글: 모양 → 가능한 원인과 단서 → 먼저 확인할 것. 원인을 누르면 왼쪽 그림이 바뀌어요 */
function CardText<C extends { cause: string; clue: string }>({ of, small, lead, at, set }: { of: Card<C>; small: string; lead?: string; at: number; set: (n: number) => void }) {
  return (
    <div className="etRight">
      <small>{small}</small>
      {lead && <p className="etPurpose">{lead}</p>}
      <h3>{of.name}</h3>
      <p className="etMean">{of.mean}</p>
      <p className="etWord">{of.word}</p>
      <h4 className="etHead">가능한 원인과 단서</h4>
      <div className="etCauses" role="group" aria-label="가능한 원인">
        {of.causes.map((c, i) => (
          <button key={c.cause} aria-pressed={at === i} onClick={() => set(i)}>
            <b>{c.cause}</b>
            <span>{c.clue}</span>
          </button>
        ))}
      </div>
      <dl className="etFacts etFirst">
        <div>
          <dt>먼저 확인</dt>
          <dd>
            <b>{of.first[0]}</b>
            <span>{of.first[1]}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
/* 불량 4종: 그림으로 고르고, 한 번에 하나만 읽어요 */
export function Flaws({ at }: { at: number }) {
  const f = flaws[at],
    [why, set] = useState(0),
    c = f.causes[why]
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Figure tag={f.name} sub="점선은 합격한 모양" note={c.see}>
          <Section k={full(c.knobs)} fine={c.fine} worn={c.worn} ghost mark={f.id} film={c.film} path={c.path} />
        </Figure>
      </div>
      <CardText of={f} small={`불량 ${at + 1} / ${flaws.length + 1}`} lead={at === 0 ? '모양이 같아도 원인은 여러 가지예요. 원인을 누르면 그림이 바뀌어요. 단서가 어떻게 다른지 비교해 보세요.' : undefined} at={why} set={set} />
    </div>
  )
}
/** 실리콘에서 생기는 언더컷 */
export function Undercut() {
  const [why, set] = useState(0),
    c = undercut.causes[why]
  return (
      <div className="etGrid" ref={useTop<HTMLDivElement>()}>
        <div className="etLeft">
          <Figure tag={undercut.name} sub="점선은 곧은 벽" note={c.see}>
            <Trench gas={c.gas} ghost mark film={c.film} />
          </Figure>
          <p className="etWord etAside">{oxygen}</p>
        </div>
        <CardText of={undercut} small={`불량 ${flaws.length + 1} / ${flaws.length + 1} · 실리콘`} lead="앞의 네 가지는 산화막에서, 이것은 실리콘을 깎을 때 생겨요." at={why} set={set} />
      </div>
  )
}
/* 현장에서 보는 화면이라는 걸 알 수 있게 모니터 테두리를 둘러요 */
export const Monitor = ({ place, live, children }: { place: string; live?: boolean; children: React.ReactNode }) => (
  <figure className="etMon">
    <div>
      <p>
        <b>{place}</b>
        {live && <span>실시간</span>}
      </p>
      {children}
    </div>
    <figcaption>현장에서는 이런 화면으로 봐요. 실제 모양은 장비마다 달라요.</figcaption>
  </figure>
)
/* 측정: 왜, 언제 재는지 */
export function WhyMeasure() {
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etRight">
        <h3>{whyMeasure.ask}</h3>
        <p className="etMean">{whyMeasure.mean}</p>
        <p className="etWord">{whyMeasure.word}</p>
        <Facts list={whyMeasure.facts} />
      </div>
      <ol className="etWhen" aria-label="측정하는 순서">
        {whyMeasure.when.map(([when, doubt, how], i) => (
          <li key={when}>
            <b>{when}</b>
            <div>
              <View tool={tools[i + 1].id} k={full(sample)} />
              <span>
                <strong>{doubt}</strong>
                {how}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
/* 같은 산화막이라도 깎는 넓이에 따라 빛이 달라요: 넓게 깎을 때와 작은 접촉 구멍 */
function TwoGlows() {
  const at = 404
  const line = (top: number, drop: number, shake: number) =>
    'M' + Array.from({ length: 161 }, (_, i) => {
      const u = i / 160,
        x = 32 + i * 3.4,
        y = top + drop / (1 + Math.exp((at - x) / 9)) + shake * (Math.sin(u * 61) + 0.8 * Math.sin(u * 97 + 1) + 0.5 * Math.sin(u * 151))
      return `${x.toFixed(1)} ${y.toFixed(1)}`
    }).join('L')
  return (
    <svg className="etSvg etGlows" viewBox="0 0 600 424" role="img" aria-label="OES 기록 두 가지. 넓게 깎으면 다 깎인 때 빛이 뚝 떨어지고, 작은 접촉 구멍은 조금만 떨어져요">
      <rect width="600" height="424" fill="#fff" />
      <path d="M32 48V188H576M32 248V388H576" fill="none" stroke="#c9ced5" strokeWidth="1.5" />
      <path d={`M${at} 56V188M${at} 256V388`} stroke="#5b636e" strokeWidth="1.25" strokeDasharray="6 4" />
      <path d={line(72, 92, 0.7)} fill="none" stroke="#22272e" strokeWidth="3" strokeLinejoin="round" />
      <path d={line(312, 9, 2.4)} fill="none" stroke="#22272e" strokeWidth="3" strokeLinejoin="round" />
      <g fontSize="16" fill="#5b636e">
        <text x="32" y="32" fill="#22272e" fontWeight="600">넓게 깎을 때</text>
        <text x="576" y="32" textAnchor="end">빛이 뚝 떨어져요</text>
        <text x="32" y="232" fill="#22272e" fontWeight="600">작은 접촉 구멍</text>
        <text x="576" y="232" textAnchor="end">조금만 떨어져서 알기 어려워요</text>
        <text x={at} y="412" textAnchor="middle" fill="#22272e" fontWeight="600">다 깎인 때</text>
        <text x="576" y="412" textAnchor="end">시간</text>
      </g>
    </svg>
  )
}
/* OES 화면 읽는 법 */
export function ReadOes() {
  const t = tools[0]
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Monitor place={t.place} live>
          <TwoGlows />
        </Monitor>
      </div>
      <div className="etRight">
        <h3>빛이 약해지면 다 깎인 거예요</h3>
        <p className="etMean">이 빛을 읽는 장치를 {t.name}라고 해요.</p>
        <p className="etWord">{t.word}</p>
        <Facts list={t.facts.slice(0, 3)} />
      </div>
    </div>
  )
}
/* 장비 기록. 무엇이 다른지는 학생이 기준과 견주어 찾아요. 달라진 값을 미리 굵게 하지 않아요 */
const Record = ({ k, aside, off }: { k: Knobs; aside?: string; /** 풀이 예시에서만 달라진 조건을 굵게 */ off?: Knob }) => (
  <table className="etRecord" aria-label="장비 기록">
    <thead>
      <tr>
        {['조건', '이 웨이퍼', '기준'].map((t) => (
          <th key={t} scope="col">{t}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {(['p', 's', 'b', 'o', 't'] as Knob[]).map((id) => (
        <tr key={id} data-off={off === id || undefined}>
          <th scope="row">{id === 't' ? '식각 시간' : knobName(id)}</th>
          <td>{told(id, k[id])}</td>
          <td>{told(id, 0)}</td>
        </tr>
      ))}
      {aside && (
        <tr>
          <th scope="row">정비</th>
          <td colSpan={2}>{aside}</td>
        </tr>
      )}
    </tbody>
  </table>
)
/* 단면에서 함께 읽는 숫자 */
const reading = (of: 'depth' | 'small' | 'mask', k: Knobs, fine?: number) => {
  const now = etch(k, fine).nm
  return of === 'mask' ? `남은 감광막 ${num(now.mask)} nm · 기준 ${num(etch(base).nm.mask)} nm` : `${of === 'small' ? '작은' : '큰'} 구멍의 깊이 ${num(of === 'small' ? now.small : now.big)} nm · 목표 ${num(wafer.oxide)} nm`
}
/* 풀이 예시: 엔지니어가 좁혀 가는 차례를 한 장면에 보여 줘요 */
export function Example() {
  const k = full(example.knobs)
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Figure tag={toolName('sem').name} sub={toolName('sem').full} note={reading('depth', k)}>
          <View tool="sem" k={k} />
        </Figure>
        <div className="etLogs">
          <h4>장비 기록</h4>
          <Record k={k} off={example.off} />
        </div>
      </div>
      <div className="etRight">
        <small>풀이 예시</small>
        <h3>{example.ask}</h3>
        <p>{example.body}</p>
        <Facts list={example.steps} />
      </div>
    </div>
  )
}
/* 단면과 장비 기록으로 원인 찾기 */
export type Mark = { step: number; picks: number[] }
export function Solve({ n, mark, pick, order = [0, 1, 2] }: { n: number; mark: Mark; pick: (o: number) => void; /** 다시 풀 때 섞은 보기 순서 */ order?: number[] }) {
  const c = cases[n],
    over = mark.step >= c.asks.length,
    ask = c.asks[Math.min(mark.step, 2)],
    picked = over ? ask.answer : mark.picks[mark.step],
    right = picked === ask.answer
  const [before, flip] = useState(false)
  const k = full(c.knobs)
  /* 처음엔 위에서 본 폭만, 첫 문제를 맞히면 고른 자료, 그다음부터는 단면과 장비 기록을 함께 */
  const first = mark.step === 0,
    see: Tool | 'log' = !first || (c.cut && !right) ? 'sem' : right ? c.tool : 'cd'
  return (
    <div className="etGrid">
      <div className="etLeft">
        {over ? (
          <Figure tag={before ? '고치기 전' : '고친 뒤'} note={<button className="etBtn" onClick={() => flip(!before)}>{before ? '고친 뒤 보기' : '고치기 전과 비교'}</button>}>
            <Section k={before ? k : full({ ...c.knobs, ...c.fixed })} fine={c.fine} worn={c.worn} mark={before ? c.flaw : undefined} />
          </Figure>
        ) : see === 'log' ? (
          <Figure tag="장비 기록" sub="식각하는 동안 남은 기록">
            <Record k={k} aside={c.aside?.[0]} />
          </Figure>
        ) : (
          <Figure tag={toolName(see).name} sub={toolName(see).full} note={see === 'sem' && c.read && (!first || right) ? reading(c.read, k, c.fine) : undefined}>
            <View tool={see} k={k} fine={c.fine} worn={c.worn} mark={mark.step === 2 ? c.flaw : undefined} />
          </Figure>
        )}
        {!first && !over && (
          <div className="etLogs">
            <h4>장비 기록</h4>
            <Record k={k} aside={c.aside?.[0]} />
          </div>
        )}
      </div>
      <div className="etRight">
        <small>
          원인 찾기 · {over ? '정리' : ['측정', '원인', '조건'][mark.step]}
        </small>
        <h3>{c.title}</h3>
        {over ? (
          <>
            <p>{c.end}</p>
            <dl className="etSum">
              <dt>불량</dt>
              <dd>{nameOf(c.flaw)}</dd>
              <dt>먼저 본 것</dt>
              <dd>{c.asks[0].options[c.asks[0].answer][0]}</dd>
              <dt>원인</dt>
              <dd>{c.asks[1].options[c.asks[1].answer][0]}</dd>
              <dt>먼저 바꾼 것</dt>
              <dd>{c.asks[2].options[c.asks[2].answer][0]}</dd>
              {c.aside && (
                <>
                  <dt>상관없던 기록</dt>
                  <dd>
                    {c.aside[0]}. {c.aside[1]}
                  </dd>
                </>
              )}
            </dl>
          </>
        ) : (
          <>
            {mark.step === 0 && <p>{c.symptom}</p>}
            <h4>{ask.q}</h4>
            <div className="etOptions">
              {order.map((i) => [...ask.options[i], i] as const).map(([t, why, i]) => (
                <React.Fragment key={mark.step + t}>
                  <button aria-pressed={picked === i} data-right={(right && picked === i) || undefined} disabled={right && picked !== i} onClick={() => pick(i)}>
                    {t}
                  </button>
                  {picked === i ? (
                    <p role="status">
                      <b>{right ? '맞아요.' : '다시 골라 보세요.'}</b> {why}
                    </p>
                  ) : (
                    /* 맞힌 뒤에는 다른 보기가 왜 아닌지도 함께 */
                    right && <p>{why}</p>
                  )}
                </React.Fragment>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
/** 참고한 자료. 정한 값이라는 안내는 여기에 한 번만 둬요 */
export const Sources = () => (
  <details className="etSources">
    <summary>참고한 자료</summary>
    <ul>
      {sources.map(([t, url]) => (
        <li key={url}>
          <a href={url} target="_blank" rel="noreferrer">
            {t}
          </a>
        </li>
      ))}
    </ul>
    <p>기준 조건은 도쿄일렉트론 특허의 값이에요. 조건을 바꿀 때 달라지는 양과 합격 기준, 데이터 문제의 숫자는 공부용으로 정했어요. 실제 장비 조건으로 쓸 수 없어요.</p>
  </details>
)
/* 말로 설명하기 */
export function Wrap({ text, write }: { text: string; write: (s: string) => void }) {
  const [shown, show] = useState(false),
    id = useId()
  return (
    <div className="etGrid" data-free>
      <div className="etLeft">
        <Figure tag="보잉" sub="점선은 정상일 때의 모양">
          <Section k={full({ o: 1.5 })} ghost mark="bow" />
        </Figure>
      </div>
      <div className="etRight">
        <small>말로 설명하기</small>
        <h3 id={id}>{wrap.ask}</h3>
        <p>면접에서 말하듯 한 문장으로 적어 보세요.</p>
        <textarea aria-labelledby={id} rows={3} value={text} placeholder="예: 원인은 여러 가지예요. 먼저 ○○을 보고 …" onChange={(e) => write(e.target.value)} />
        {shown ? (
          <div className="etAnswer" role="status">
            <b>예시 답</b>
            <p>{wrap.answer}</p>
          </div>
        ) : (
          <button className="etBtn" onClick={() => show(true)}>
            예시 답과 비교하기
          </button>
        )}
      </div>
    </div>
  )
}
/* ── 퀴즈에서 쓰는 그림과 직접 맞추기 ── */
export function QuizFigure({ fig }: { fig: EtchFig }) {
  if ('table' in fig)
    return (
      <div className="etLab etQuiz">
        <table className="etTable">
          <thead>
            <tr>
              {fig.table[0].map((t) => (
                <th key={t} scope="col">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fig.table.slice(1).map((row) => (
              <tr key={row.join()}>
                {row.map((t, i) => (i ? <td key={i}>{t}</td> : <th key={i} scope="row">{t}</th>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  if ('gas' in fig)
    return (
      <div className="etLab etQuiz">
        <Figure tag="실리콘 식각 단면" sub="보기 쉽게 넓혀 그렸어요">
          <Trench gas={fig.gas} label="나란히 판 홈 세 개의 단면" />
        </Figure>
      </div>
    )
  const t = toolName(fig.tool)
  return (
    <div className="etLab etQuiz">
      <Figure tag={t.name} sub={t.full}>
        <View tool={fig.tool} k={full(fig.knobs)} fine={fig.fine} worn={fig.worn} />
      </Figure>
    </div>
  )
}
/** 직접 맞추기: 정해진 칸 수 안에서 조건을 바꿔 불량을 없애요 */
export function TuneTask({ start, fine, limit, value, locked, goal, onChange }: { /** 틀렸을 때 보여 줄 예시 답 */ goal?: Partial<Knobs> | null; start: Partial<Knobs>; fine?: number; limit: number; value: Knobs | null; locked: boolean; onChange: (k: Knobs) => void }) {
  const from = full(start),
    k = value ?? from,
    [open, show] = useState<Knob | null>(null)
  const c = etch(k, fine),
    used = moves(from, k)
  return (
    <div className="etLab etQuiz">
      <div className="etGrid">
        <div className="etLeft">
          <div className="etTop">
            <Figure tag="식각 단면" sub="점선은 정상일 때의 모양">
              <Section k={k} fine={fine} ghost mark={c.flaws} />
            </Figure>
            <div className="etWhy" aria-live="polite">
              <FlawLine list={c.flaws} />
              <p className="etMoves" data-over={used > limit || undefined}>
                바꾼 칸 <b>{used}</b> / {limit}
              </p>
            </div>
          </div>
        </div>
        <div className="etRight">
          <Board k={k} set={onChange} open={open} show={show} locked={locked} tips goal={goal ? { ...from, ...goal } : null} />
          {goal && <p className="etGoalNote"><i className="etGoal" />주황 원이 예시 답이에요</p>}
          <button className="etBtn" disabled={locked || used === 0} onClick={() => onChange(from)}>
            처음 조건으로
          </button>
        </div>
      </div>
    </div>
  )
}
/** 퀴즈의 그림 보기 하나 */
export const HolePic = ({ k, fine, label }: { k: Partial<Knobs>; fine?: number; label: string }) => <Section k={full(k)} fine={fine} crop label={label} />
