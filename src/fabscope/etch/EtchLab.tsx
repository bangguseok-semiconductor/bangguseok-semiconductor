import React, { useEffect, useId, useRef, useState } from 'react'
import { amount, base, dial, etch, film as wafer, filmOf, num, wear, gas0, glow, moves, results, trench, windowOf, type Flaw, type Gas, type Knob, type Knobs } from './model.ts'
import type { EtchFig } from './quiz.ts'
import { Compare, Field, Which } from './Compare.tsx'
import { versus, cases, checks, flaws, knobs, masks, units, match, oxygen, undercut, sample, sources, steps, tools, whyMeasure, wrap, type Card, type Cause, type Chain, type Fact, type Fixed, type Tool } from './course.ts'
/* 식각 중급: 조건 바꾸기 → 불량 → 측정 → 원인 찾기 5문제 → 정리.
   라인의 공정 배우기와 학습 화면이 같은 것을 써요. 다음·이전 단추는 바깥 화면이 그려요 */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const full = (k: Partial<Knobs>): Knobs => ({ ...base, ...k })
const nameOf = (id: Flaw) => flaws.find((f) => f.id === id)?.name ?? '감광막 모자람'
/** 15 mTorr처럼 */
const told = (id: Knob, v: number) => `${num(amount(id, v))} ${dial[id][2]}`.replace(' 초', '초')
/* 조건을 바꾸면 단면이 이어져서 바뀌게 */
function useEased<V extends Record<string, number>>(to: V): V {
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
const looks = {
  plain: { bg: '#fff', si: '#b4bcc5', ox: '#e3e7ec', mask: '#7b848f', edge: '#4d545e', text: '#5b636e' },
  sem: { bg: '#15181c', si: '#5a6068', ox: '#383d44', mask: '#7a8089', edge: '#eef1f4', text: '#ffffffb8' },
}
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
  return (
    <svg className="etSvg" viewBox={crop ? '24 72 288 228' : '0 0 600 352'} role="img" aria-label={label ?? `식각 단면. ${c.flaws.length ? c.flaws.map(nameOf).join(', ') : '불량 없음'}`}>
      <rect width="600" height="352" fill={p.bg} />
      <rect x="0" y={TOP + DEEP} width="600" height="52" fill={p.si} />
      <rect x="0" y={TOP} width="600" height={DEEP} fill={p.ox} />
      {/* 감광막은 깎일수록 얇아져요 */}
      {[[0, 112 - 44], [112 + 44, 268 - thin], [268 + thin, 468 - 44], [468 + 44, 600]].map(([a, b], i) => (
        <path key={i} d={`M${a},${TOP}${a ? `L${a},${TOP - h + cy}L${a + cx},${TOP - h}` : `L0,${TOP - h}`}${b < 600 ? `L${b - cx},${TOP - h}L${b},${TOP - h + cy}` : `L600,${TOP - h}`}L${b},${TOP}Z`} fill={p.mask} />
      ))}
      {holes.map(([x, half, d, g], i) => (
        <g key={i}>
          <path d={hole(c, x, half, d)} fill={p.bg} stroke={p.edge} strokeWidth={sem ? 2.5 : 1.75} strokeLinejoin="round" />
          {/* 산소를 바꿀 때만 옆벽 보호막을 따로 그려요 */}
          {film && (
            <>
              <clipPath id={id + i}>
                <path d={hole(c, x, half, d)} />
              </clipPath>
              <path d={hole(c, x, half, d).replace('Z', '')} clipPath={`url(#${id + i})`} fill="none" stroke="#59626d" strokeWidth={coat * 2} strokeLinejoin="round" />
            </>
          )}
          <rect x={x - half} y={TOP - 2} width={half * 2} height="5" fill={p.bg} />
          {ghost && <path d={hole(z, x, half, g)} fill="none" stroke={p.text} strokeWidth="1.25" strokeDasharray="3 4" opacity=".75" />}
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
              <g key={d + x} stroke={p.edge} strokeWidth="1.5" strokeLinecap="round" fill="none">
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
      <g fill={p.text} fontSize="13" fontWeight="500">
        <text x="592" y={TOP - h / 2 + 5} textAnchor="end" fill={sem ? p.text : '#fff'} opacity={h > 18 ? 1 : 0}>감광막</text>
        <text x="592" y={TOP + DEEP / 2 + 4} textAnchor="end">산화막</text>
        <text x="592" y={TOP + DEEP + 32} textAnchor="end" fill={sem ? p.text : '#3a414a'}>실리콘</text>
        {!sem && <text x={path === 'mask' ? 178 : 160} y="28">이온</text>}
        {film && (
          <>
            <text x="360" y={TOP + 38} textAnchor="middle" fill={p.edge} fontWeight="600">
              보호막
              <tspan x="360" dy="1.4em">{v.o > 0.5 ? '얇음' : v.o < -0.5 ? '두꺼움' : '적당'}</tspan>
            </text>
            <path d={`M392 ${TOP + 34}H${468 - wall(c, 44, 0.2) + Math.min(3, coat / 2)}`} stroke={p.edge} strokeWidth="1.25" fill="none" />
          </>
        )}
      </g>
      <g fill={p.text} fontSize="13" textAnchor="middle">
        <text x="112" y="340">큰 구멍</text>
        <text x="268" y="340">작은 구멍</text>
        <text x="468" y="340">웨이퍼 가장자리</text>
      </g>
      {marks.map((m) => (
        <ellipse key={m} cx={spots[m][0]} cy={spots[m][1]} rx={spots[m][2]} ry={spots[m][3]} fill="none" stroke="var(--c-accent)" strokeWidth="2.5" />
      ))}
    </svg>
  )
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
  return (
    <svg className="etSvg" viewBox={crop ? '24 60 340 236' : '0 0 600 352'} role="img" aria-label={label ?? `실리콘 식각 단면. ${c.flaw ? '감광막 바로 아래가 옆으로 파였어요' : '벽이 곧아요'}`}>
      <rect width="600" height="352" fill={p.bg} />
      <rect x="0" y={top} width="600" height="216" fill={p.si} />
      {xs.map((x, i) => (
        <g key={x}>
          <path d={cut(x, c.undercut)} fill={p.bg} stroke={p.edge} strokeWidth="1.75" strokeLinejoin="round" />
          {film && (
            <>
              <clipPath id={id + i}>
                <path d={cut(x, c.undercut)} />
              </clipPath>
              <path d={cut(x, c.undercut).replace('Z', '')} clipPath={`url(#${id + i})`} fill="none" stroke="#59626d" strokeWidth={c.film * 2} strokeLinejoin="round" />
            </>
          )}
          <rect x={x - half} y={top - 2} width={half * 2} height="5" fill={p.bg} />
          {ghost && <path d={cut(x, trench(gas0).undercut)} fill="none" stroke={p.text} strokeWidth="1.25" strokeDasharray="3 4" opacity=".75" />}
        </g>
      ))}
      {[[0, xs[0] - half], [xs[0] + half, xs[1] - half], [xs[1] + half, xs[2] - half], [xs[2] + half, 600]].map(([a, b]) => (
        <rect key={a} x={a} y={top - 34} width={b - a} height="34" fill={p.mask} />
      ))}
      {xs.map((x) =>
        [-20, 0, 20].map((d, i) => {
          const a = ((i - 1) * tilt + (i === 1 ? tilt * 0.35 : 0)) * (Math.PI / 180),
            x2 = x + d + Math.sin(a) * 22,
            y2 = 12 + Math.cos(a) * 22
          return <path key={x + d} d={`M${x + d},12L${x2},${y2}M${x2 - 4},${y2 - 5}L${x2},${y2}L${x2 + 4},${y2 - 5}`} stroke={p.edge} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        }),
      )}
      <g fill={p.text} fontSize="13" fontWeight="500">
        <text x="592" y={top - 12} textAnchor="end" fill="#fff">감광막</text>
        <text x="592" y={top + 204} textAnchor="end" fill="#3a414a">실리콘</text>
        <text x="172" y="28">이온</text>
        {film && (
          <text x="292" y={top + 96} textAnchor="middle" fill={p.edge} fontWeight="600">
            보호막
            <tspan x="292" dy="1.4em">{v.o < -0.5 ? '얇음' : '적당'}</tspan>
          </text>
        )}
        <text x="300" y="340" textAnchor="middle" fontWeight="400">나란히 판 홈 세 개</text>
      </g>
      {mark && c.flaw && <ellipse cx={xs[0] + spot} cy={top + 14} rx="28" ry="24" fill="none" stroke="var(--c-accent)" strokeWidth="2.5" />}
    </svg>
  )
}
/** OES: 시간에 따른 빛의 세기. 식각을 멈춘 곳까지만 그려요 */
function Oes({ k, fine = 1, worn = 0, teach = false }: { k: Knobs; fine?: number; worn?: number; teach?: boolean }) {
  const c = etch(k, fine, worn),
    z = etch(base)
  const X = (t: number) => 56 + t * 332,
    Y = (v: number) => 284 - v * 232
  const line = (q: Cut, end: number) => 'M' + Array.from({ length: 91 }, (_, i) => `${X((end * i) / 90).toFixed(1)},${Y(glow(q, (end * i) / 90)).toFixed(1)}`).join('L')
  const stop = c.time,
    high = glow(c, stop) > 0.5,
    /* 빛이 절반으로 떨어진 때 */
    drop = Array.from({ length: 200 }, (_, i) => (stop * i) / 200).find((t) => glow(c, t) < 0.56) ?? stop
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={`OES 기록. ${high ? '빛이 떨어지기 전에 식각이 끝났어요' : '빛이 떨어진 뒤 식각이 끝났어요'}`}>
      <rect width="600" height="352" fill="#fff" />
      <path d="M56 40V284H576" fill="none" stroke="#c9ced5" strokeWidth="1.5" />
      <path d={line(z, 1)} fill="none" stroke="#9aa2ac" strokeWidth="1.75" strokeDasharray="4 5" />
      <path className={teach ? 'etDraw' : undefined} pathLength={teach ? 1 : undefined} d={line(c, stop)} fill="none" stroke="#22272e" strokeWidth="3" strokeLinejoin="round" />
      {teach && (
        <g fontSize="14" fontWeight="600" fill="var(--c-accent-strong)">
          <ellipse cx={X(drop)} cy={Y(0.56)} rx="26" ry="62" fill="none" stroke="var(--c-accent)" strokeWidth="2.5" />
          <text x={X(drop) - 40} y={Y(0.5)} textAnchor="end">뚝 떨어졌어요</text>
          <text x={X(drop) - 40} y={Y(0.5) + 24} textAnchor="end">= 다 뚫렸어요</text>
        </g>
      )}
      <path d={`M${X(stop)} 40V284`} stroke="#22272e" strokeWidth="1.5" />
      <g fontSize="13" fill="#5b636e">
        <text x="56" y="28">빛의 세기</text>
        <text x="576" y="308" textAnchor="end">시간</text>
        <text x={X(stop) + 8} y="56" fill="#22272e" fontWeight="600">여기서 식각을 멈췄어요</text>
        <path d="M56 332H84" stroke="#22272e" strokeWidth="3" />
        <text x="92" y="336">이 웨이퍼</text>
        <path d="M176 332H204" stroke="#9aa2ac" strokeWidth="1.75" strokeDasharray="4 5" />
        <text x="212" y="336">기준 웨이퍼</text>
      </g>
    </svg>
  )
}
/** CD-SEM: 위에서 본 구멍과 폭 */
function CdSem({ k, fine = 1, worn = 0, teach = false }: { k: Knobs; fine?: number; worn?: number; teach?: boolean }) {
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
        <text x="24" y="336">
          큰 구멍의 선폭(CD) <tspan fill="#fff" fontWeight="600">{wide.value} nm</tspan> · 기준 {wafer.hole} nm
        </text>
        <text x="576" y="336" textAnchor="end">위에서 본 모습</text>
        {teach && (
          <text x="236" y="38" textAnchor="middle" fill="#ffb877" fontWeight="600">
            이 폭을 재요
          </text>
        )}
      </g>
    </svg>
  )
}
function View({ tool, k, fine, worn, mark, teach }: { tool: Tool; k: Knobs; fine?: number; worn?: number; mark?: Flaw; teach?: boolean }) {
  return tool === 'oes' ? <Oes k={k} fine={fine} worn={worn} teach={teach} /> : tool === 'cd' ? <CdSem k={k} fine={fine} worn={worn} teach={teach} /> : <Section k={k} fine={fine} worn={worn} sem mark={mark} />
}
const toolName = (t: Tool) => tools.find((x) => x.id === t)!
function Figure({ tag, sub, note, children }: { tag: string; sub?: string; note?: React.ReactNode; children: React.ReactNode }) {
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
export function Board({ k, set, open, show, locked = false, only, bands = false, explain = false, teach = [] }: { teach?: string[]; k: Knobs; set: (k: Knobs) => void; open: Knob | null; show: (id: Knob) => void; locked?: boolean; only?: Knob[]; bands?: boolean; explain?: boolean }) {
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
                <b>{x.name}</b>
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
                  <input type="range" min={-2} max={2} step={1} value={v} disabled={locked} aria-label={x.name} aria-valuetext={`${told(x.id, v)}, ${x.words[v + 2]}` + (band ? `, 합격 범위 ${told(x.id, band[0])}부터 ${told(x.id, band[1])}까지` : '')} onPointerDown={() => show(x.id)} onFocus={() => show(x.id)} onChange={(e) => put(x.id, +e.target.value)} />
                </span>
                <button disabled={locked || v === 2} aria-label={`${x.name} ${x.ends[1]} 쪽으로 한 칸`} onClick={() => put(x.id, v + 1)}>
                  +
                </button>
              </div>
              {unit === dial[x.id][2] && <p role="status">{units[unit]}</p>}
              {(explain || open === x.id) && <p>{x.what}</p>}
            </div>
          )
        })}
    </div>
  )
}
const knobName = (id: Knob) => knobs.find((x) => x.id === id)!.name
/* 합격 기준 네 가지와 속도·선택비. 숫자는 크게, 말은 작게. 기준에서 달라진 숫자만 진하게 적어요 */
function Checks({ c, hint = false, all = false, teach = [] }: { c: Cut; hint?: boolean; all?: boolean; teach?: string[] }) {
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
/* 1. 조건 바꾸기 */
type Task = Exclude<(typeof steps)[number], { kind: 'gear' | 'which' }>
function Tune({ at, done, pass, again }: { at: number; done: boolean; pass: () => void; again: () => void }) {
  const s = steps[at] as Task
  const first = full(s.kind === 'find' ? s.start : {})
  const [k, set] = useState<Knobs>(first),
    [open, show] = useState<Knob | null>(s.kind === 'try' ? s.knob : null),
    /* 알아보기에서는 내 예상, 찾기에서는 고른 원인 */
    [pick, choose] = useState(-1)
  /* 다음 과제로 넘어가면 맨 위부터 보이게 */
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    root.current?.closest('.fab-lab-body,.gdBody')?.scrollTo(0, 0)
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
              {s.guess.map((t, i) => (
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
              <b>{pick === s.right ? '예상이 맞았어요.' : '예상과 달랐어요.'}</b> 일부러 끝까지 바꿨으니 불합격이 나오는 게 맞아요.
            </p>
          ) : (
            <p>
              내 예상은 “{s.guess[pick]}”. {s.go}
            </p>
          ))}
        {s.kind === 'find' && !ready && (
          <div className="etOptions">
            {s.options.map(([t, why], i) => (
              <React.Fragment key={t}>
                <button aria-pressed={pick === i} onClick={() => choose(i)}>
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
const Facts = ({ list }: { list: Fact[] }) => (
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
function useTop<T extends HTMLElement>() {
  const el = useRef<T>(null)
  useEffect(() => {
    el.current?.closest('.fab-lab-body,.gdBody')?.scrollTo(0, 0)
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
/* 2. 불량 4종: 그림으로 고르고, 한 번에 하나만 읽어요 */
function Flaws({ at, go }: { at: number; go: (n: number) => void }) {
  const f = flaws[at],
    [why, set] = useState(0),
    c = f.causes[why]
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Figure tag={f.name} sub="점선은 합격한 모양" note={c.see}>
          <Section k={full(c.knobs)} fine={c.fine} worn={c.worn} ghost mark={f.id} film={c.film} path={c.path} />
        </Figure>
        <div className="etPick" role="group" aria-label="불량 고르기">
          {flaws.map((x, i) => (
            <button key={x.id} aria-pressed={i === at} onClick={() => go(i)}>
              <Section {...pic(x.id)} crop label="" />
              {x.short ?? x.name}
            </button>
          ))}
        </div>
      </div>
      <CardText of={f} small={`불량 알아보기 ${at + 1} / ${flaws.length}`} lead={at === 0 ? '모양이 같아도 원인은 여러 가지예요. 원인을 누르면 그림이 바뀌어요. 단서가 어떻게 다른지 비교해 보세요.' : undefined} at={why} set={set} />
    </div>
  )
}
/* 이름을 맞히는 그림은 모양이 가장 뚜렷한 원인으로 */
const shown: Record<string, number> = { under: 0, bow: 1, silicon: 0, arde: 0 }
const pic = (id: Flaw) => {
  const c = flaws.find((f) => f.id === id)!.causes[shown[id]]
  return { k: full(c.knobs), fine: c.fine, worn: c.worn }
}
/** 원리 배우기 끝: 실리콘에서 생기는 언더컷. 바로 앞 가스 비교와 이어져요 */
export function Undercut() {
  const [why, set] = useState(0),
    c = undercut.causes[why]
  return (
    <div className="etLab">
      <div className="etGrid">
        <div className="etLeft">
          <Figure tag={undercut.name} sub="점선은 곧은 벽" note={c.see}>
            <Trench gas={c.gas} ghost mark film={c.film} />
          </Figure>
          <p className="etWord etAside">{oxygen}</p>
        </div>
        <CardText of={undercut} small="실리콘에서 생기는 불량" lead="방금 본 가스 비교가 여기로 이어져요. 원인을 누르면 그림이 바뀌어요." at={why} set={set} />
      </div>
    </div>
  )
}
/* 가림막 하나: 깊이를 바꾸면 산화막이 두꺼워지고, 가림막은 그만큼 더 닳아요. 세로 비율은 실제와 같아요 */
const PX = 0.056
function MaskPic({ deep, sel, carbon, label }: { deep: number; sel: number; carbon: boolean; label: string }) {
  const v = useEased({ deep }),
    w = wear(v.deep, sel),
    top = 68,
    /* 다 닳은 뒤에는 산화막 윗면이 내려가요 */
    y = top + w.over * PX,
    low = top + v.deep * PX,
    h = Math.max(0, w.left) * PX,
    xs = [84, 196],
    half = 14
  return (
    <svg className="etSvg etMaskPic" viewBox="0 0 280 388" role="img" aria-label={label}>
      <rect width="280" height="388" fill="#fff" />
      <rect y={low} width="280" height={388 - low} fill={looks.plain.si} />
      <rect y={y} width="280" height={low - y} fill={looks.plain.ox} />
      {h > 0 && <rect y={top - h} width="280" height={h} fill={carbon ? '#3a414a' : looks.plain.mask} />}
      {xs.map((x) => (
        <g key={x}>
          <rect x={x - half} y="0" width={half * 2} height={low + 2} fill="#fff" />
          <path d={`M${x - half} ${y - h}V${low + 2}H${x + half}V${y - h}`} fill="none" stroke={looks.plain.edge} strokeWidth="1.5" />
        </g>
      ))}
      {/* 처음 두께 */}
      <path d={`M0 ${top - wafer.mask * PX}H280`} stroke="#5b636e" strokeWidth="1.25" strokeDasharray="3 4" />
      <g fontWeight="500" fill="#5b636e">
        <text x="272" y={top - wafer.mask * PX - 8} textAnchor="end">처음 {wafer.mask} nm</text>
        <text x="140" y={(y + low) / 2 + 4} textAnchor="middle">산화막</text>
        <text x="140" y="374" textAnchor="middle" fill="#3a414a">실리콘</text>
      </g>
    </svg>
  )
}
function Masks() {
  const [deep, set] = useState(masks.depths[0])
  return (
    <div className="etVersus" ref={useTop<HTMLDivElement>()}>
      <small>{masks.title}</small>
      <h3>{masks.ask}</h3>
      <p>{masks.body}</p>
      <div className="etSeg" role="group" aria-label="구멍 깊이">
        {masks.depths.map((d) => (
          <button key={d} aria-pressed={d === deep} onClick={() => set(d)}>
            {num(d)} nm
          </button>
        ))}
      </div>
      <div className="etPair etMasks" aria-live="polite">
        {masks.sides.map((s, i) => {
          const w = wear(deep, s.sel),
            gone = w.left <= 0
          return (
            <section key={s.name}>
              <MaskPic deep={deep} sel={s.sel} carbon={i === 1} label={`${s.name}. ${num(deep)} nm 구멍을 깎은 뒤 ${gone ? '다 닳아서 산화막 윗면까지 깎였어요' : `${w.left} nm 남았어요`}`} />
              <div>
                <h4>
                  {s.name} <span>{s.full}</span>
                </h4>
                <p className="etLeft2" data-bad={gone ? '' : undefined}>
                  <b>{gone ? '다 닳음' : `${w.left} nm`}</b> {!gone && '남음'}
                </p>
                <p className="etEdge">{gone ? '산화막 윗면까지 깎였어요' : w.left < 100 ? '거의 다 닳았어요' : '끝까지 버텼어요'}
                </p>
                <p>
                  {wafer.mask} − {num(w.cut)} ÷ 선택비 {s.sel}
                </p>
              </div>
            </section>
          )
        })}
      </div>
      <Field text={masks.field} why={masks.why} />
    </div>
  )
}
/* 그림만 보고 이름 맞히기 */
function Match({ pass }: { pass: () => void }) {
  const [n, next] = useState(0),
    [miss, slip] = useState(-1)
  const over = n >= match.asks.length,
    want = match.asks[n],
    found = match.asks.slice(0, n)
  const pick = (i: number) => {
    if (i !== want) return slip(i)
    slip(-1)
    next(n + 1)
    if (n + 1 === match.asks.length) pass()
  }
  return (
    <div className="etGrid" data-wide="" ref={useTop<HTMLDivElement>()}>
      <div className="etRight">
        <small>이름 맞히기 {Math.min(n + 1, flaws.length)} / {flaws.length}</small>
        <h3>{over ? '네 가지를 모두 찾았어요' : `“${flaws[want].name}”은 어느 그림일까요?`}</h3>
        <p role="status">{over ? '이제 그림만 봐도 무슨 불량인지 알 수 있어요.' : miss >= 0 ? `그건 ${flaws[miss].name}이에요. ${flaws[miss].mean}이에요.` : n ? `맞아요. ${flaws[found[n - 1]].mean}이에요.` : '그림을 눌러 보세요.'}</p>
      </div>
      <div className="etPick" data-big="" role="group" aria-label="그림 고르기">
        {match.tiles.map((i) => (
          <button key={i} disabled={found.includes(i)} data-miss={miss === i || undefined} onClick={() => pick(i)}>
            <Section {...pic(flaws[i].id)} crop mark={found.includes(i) ? flaws[i].id : undefined} label={found.includes(i) ? '' : flaws[i].mean} />
            {found.includes(i) || miss === i ? flaws[i].name : <i aria-hidden="true">?</i>}
          </button>
        ))}
      </div>
    </div>
  )
}
/* 현장에서 보는 화면이라는 걸 알 수 있게 모니터 테두리를 둘러요 */
const Monitor = ({ place, live, children }: { place: string; live?: boolean; children: React.ReactNode }) => (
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
/* 3. 측정: 왜, 언제 재는지 → 같은 웨이퍼를 세 가지로 */
function WhyMeasure({ go }: { go: (n: number) => void }) {
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etRight">
        <small>측정하기 · 왜 배우나요</small>
        <h3>{whyMeasure.ask}</h3>
        <p className="etMean">{whyMeasure.mean}</p>
        <p className="etWord">{whyMeasure.word}</p>
        <Facts list={whyMeasure.facts} />
      </div>
      <ol className="etWhen" aria-label="측정하는 순서">
        {tools.map((x, i) => (
          <li key={x.id}>
            <b>{x.when}</b>
            <button onClick={() => go(i + 1)}>
              <View tool={x.id} k={full(sample)} />
              <span>
                <strong>{x.doubt}</strong>
                {x.name}로 {x.mean}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
function Measure({ at, go }: { at: number; go: (n: number) => void }) {
  const t = tools[at]
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Monitor place={t.place} live={t.id === 'oes'}>
          <View tool={t.id} k={full(sample)} mark="bow" teach />
        </Monitor>
        <div className="etPick" data-three="" role="group" aria-label="측정 고르기">
          {tools.map((x, i) => (
            <button key={x.id} aria-pressed={i === at} onClick={() => go(i)}>
              <View tool={x.id} k={full(sample)} />
              {x.name}
              <span>{x.ask}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="etRight">
        <small>
          측정하기 {at + 1} / {tools.length}
        </small>
        <h3>{t.name}</h3>
        <p className="etMean">{t.mean}</p>
        <p className="etWord">{t.word}</p>
        <Facts list={t.facts} />
      </div>
    </div>
  )
}
/* 장비 기록: 기준과 다른 조건만 굵게. 단면 모양과 함께 봐야 원인이 좁혀져요 */
const Log = ({ k }: { k: Knobs }) => (
  <span className="etLog">
    장비 기록
    {(['p', 'b', 'o'] as Knob[]).map((id) => (
      <span key={id} data-off={k[id] !== 0 || undefined}>
        {knobName(id)} {told(id, k[id])}
        {k[id] !== 0 && <em> 기준 {num(amount(id, 0))}</em>}
      </span>
    ))}
  </span>
)
/* 4. 원인 찾기 */
type Mark = { step: number; picks: number[] }
function Solve({ n, mark, pick }: { n: number; mark: Mark; pick: (o: number) => void }) {
  const c = cases[n],
    over = mark.step >= c.asks.length,
    ask = c.asks[Math.min(mark.step, 2)],
    picked = over ? ask.answer : mark.picks[mark.step],
    right = picked === ask.answer
  const [before, flip] = useState(false)
  const k = full(c.knobs)
  /* 처음엔 가진 자료, 첫 문제를 맞히면 고른 측정, 그다음은 단면 */
  const tool: Tool = mark.step === 0 ? (right ? c.tool : c.first) : 'sem'
  const keep = mark.step === 1 && c.tool === 'oes'
  const log = c.log && mark.step > 0 && !over && <Log k={k} />
  return (
    <div className="etGrid">
      <div className="etLeft">
        {over ? (
          <Figure tag={before ? '고치기 전' : '고친 뒤'} note={<button className="etBtn" onClick={() => flip(!before)}>{before ? '고친 뒤 보기' : '고치기 전과 비교'}</button>}>
            <Section k={before ? k : full({ ...c.knobs, ...c.fixed })} fine={c.fine} worn={c.worn} mark={before ? c.flaw : undefined} />
          </Figure>
        ) : (
          <Figure tag={toolName(keep ? 'oes' : tool).name} sub={toolName(keep ? 'oes' : tool).full} note={log || undefined}>
            <View tool={keep ? 'oes' : tool} k={k} fine={c.fine} worn={c.worn} mark={mark.step === 2 ? c.flaw : undefined} />
          </Figure>
        )}
      </div>
      <div className="etRight">
        <small>
          원인 찾기 {n + 1} / {cases.length} · {over ? '정리' : ['측정', '원인', '조건'][mark.step]}
        </small>
        <h3>{c.title}</h3>
        {over ? (
          <>
            <p>{c.end}</p>
            <dl className="etSum">
              <dt>불량</dt>
              <dd>{nameOf(c.flaw)}</dd>
              <dt>확인한 측정</dt>
              <dd>{c.asks[0].options[c.asks[0].answer][0]}</dd>
              <dt>원인</dt>
              <dd>{c.asks[1].options[c.asks[1].answer][0]}</dd>
              <dt>먼저 바꾼 것</dt>
              <dd>{c.asks[2].options[c.asks[2].answer][0]}</dd>
            </dl>
          </>
        ) : (
          <>
            {mark.step === 0 && <p>{c.symptom}</p>}
            <h4>{ask.q}</h4>
            <div className="etOptions">
              {ask.options.map(([t, why], i) => (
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
/* 5. 정리 */
function Wrap({ text, write }: { text: string; write: (s: string) => void }) {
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
        <small>식각 정리</small>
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
        <h4>이것만 기억하면 돼요</h4>
        <ol>
          {wrap.done.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        <details>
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
          <p>기준 조건은 위 특허의 값이에요. 조건을 바꿀 때 달라지는 양과 합격 기준은 공부용으로 정했어요. 실제 장비 조건으로 쓸 수 없어요.</p>
        </details>
      </div>
    </div>
  )
}
export const etchPages = ['조건 바꾸기', '불량 알아보기', '측정하기', ...cases.map((_, i) => `원인 찾기 ${i + 1}`), '정리']
/* 라인과 학습 화면이 같은 진행을 이어 써요 */
type Saved = { marks: Mark[]; text: string; tune: number; v?: number }
/* 내용이 바뀐 상황 문제는 처음부터 다시 풀게 해요. 2: 언더컷 문제를 보잉 두 문제로 바꿈 */
const VERSION = 2
const KEY = 'semilab.etch.lab'
const fresh = (): Saved => ({ marks: cases.map(() => ({ step: 0, picks: [-1, -1, -1] })), text: '', tune: 0, v: VERSION })
function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (v && Array.isArray(v.marks) && v.marks.length === cases.length && v.marks.every((m: Mark) => m.step >= 0 && m.step <= 3 && m.picks?.length === 3) && typeof v.text === 'string') return { marks: v.v === VERSION ? v.marks : v.marks.map((m: Mark, i: number) => (i === 1 || i === 2 ? fresh().marks[i] : m)), text: v.text, v: VERSION, tune: steps[v.tune] ? v.tune : 0 }
  } catch {}
  return fresh()
}
/** 바깥 화면이 다음·이전 단추를 그릴 수 있게, 지금 쪽과 넘어갈 수 있는지를 함께 돌려줘요 */
export function useEtchLab(page: number, go: (n: number) => void) {
  const [saved, set] = useState<Saved>(load)
  const save = (v: Partial<Saved>) => {
    const next = { ...saved, ...v }
    set(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {}
  }
  const { marks, text, tune } = saved,
    [done, hit] = useState(false),
    step = page === 0 ? steps[tune] : null
  /* 불량 4종 + 이름 맞히기 + 가스 비교 + 가림막 비교, 측정 3종은 한 쪽에 하나씩 */
  const [spot, seek] = useState({ page: 0, at: 0 }),
    sub = spot.page === page ? spot.at : 0,
    subs = page === 1 ? flaws.length + 3 : page === 2 ? tools.length + 1 : 1,
    matching = page === 1 && sub === flaws.length,
    mixing = page === 1 && sub > flaws.length
  const jump = (at: number) => {
    hit(false)
    seek({ page, at })
  }
  const n = page - 3,
    solving = n >= 0 && n < cases.length,
    m = solving ? marks[n] : null
  const put = (v: Mark) => save({ marks: marks.map((x, i) => (i === n ? v : x)) })
  const ready = !m || m.step >= 3 || m.picks[m.step] === cases[n].asks[m.step].answer
  const turn = (t: number) => {
    hit(false)
    save({ tune: t })
  }
  /* 아직 못 한 과제는 건너뛸 수 있어요. 이때 단추는 회색이에요 */
  const quiet = ((!!step && (step.kind === 'which' || step.kind === 'try' || step.kind === 'find')) || matching) && !done
  const after = step && steps[tune + 1]
  return {
    ready,
    quiet,
    /** 바깥 화면의 제목 */
    title: step && (step.kind === 'gear' || step.kind === 'which') ? 'ICP와 CCP' : 'CCP 식각기 · 산화막 식각',
    next: () => (m && m.step < 3 ? ready && put({ ...m, step: m.step + 1 }) : step && after ? turn(tune + 1) : sub < subs - 1 ? jump(sub + 1) : go(page + 1)),
    back: () => (m && m.step > 0 ? put({ ...m, step: m.step - 1 }) : step && tune > 0 ? turn(tune - 1) : sub > 0 ? jump(sub - 1) : go(page - 1)),
    label: quiet
      ? '건너뛰기'
      : step && after
        ? step.kind === after.kind
          ? { gear: '', which: '', intro: '다음', try: '다음 조건', find: '다음 문제', free: '' }[step.kind]
          : { gear: '다음', which: '확인 문제', intro: '조건 바꾸기', try: '조건 알아보기', find: '합격 조건 찾기', free: '마무리' }[after.kind]
        : !m
          ? page === 1 && !mixing
            ? sub < flaws.length - 1
              ? '다음 불량'
              : matching
                ? '가스 비교'
                : '이름 맞히기'
            : page === 1 && sub < subs - 1
              ? '가림막 비교'
            : page === 2 && sub < subs - 1
              ? sub === 0
                ? '하나씩 보기'
                : '다음 측정'
              : ['불량 알아보기', '측정하기', '문제 풀기'][page]
          : m.step < 2
            ? '다음'
            : m.step === 2
              ? '결과 보기'
              : n < 4
                ? '다음 문제'
                : '정리 보기',
    node: (
      <div className="etLab">
        {step?.kind === 'gear' && <Compare of={versus.tool} />}
        {step?.kind === 'which' && <Which pass={() => hit(true)} />}
        {step && step.kind !== 'gear' && step.kind !== 'which' && <Tune key={tune} at={tune} done={done} pass={() => hit(true)} again={() => turn(steps.findIndex((s) => s.kind === 'intro'))} />}
        {mixing && (sub < subs - 1 ? <Compare of={versus.ox} /> : <Masks />)}
        {page === 1 && !matching && !mixing && <Flaws key={sub} at={sub} go={jump} />}
        {matching && <Match pass={() => hit(true)} />}
        {page === 2 && (sub === 0 ? <WhyMeasure go={jump} /> : <Measure key={sub} at={sub - 1} go={(n) => jump(n + 1)} />)}
        {m && <Solve key={n} n={n} mark={m} pick={(o) => put({ ...m, picks: m.picks.map((x, i) => (i === m.step ? o : x)) })} />}
        {page === etchPages.length - 1 && <Wrap text={text} write={(t) => save({ text: t })} />}
      </div>
    ),
  }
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
export function TuneTask({ start, fine, limit, value, locked, onChange }: { start: Partial<Knobs>; fine?: number; limit: number; value: Knobs | null; locked: boolean; onChange: (k: Knobs) => void }) {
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
          <Board k={k} set={onChange} open={open} show={show} locked={locked} />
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
