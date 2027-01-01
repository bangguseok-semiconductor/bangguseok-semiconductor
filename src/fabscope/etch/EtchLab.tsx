import React, { useEffect, useId, useRef, useState } from 'react'
import { base, etch, glow, results, type Flaw, type Knob, type Knobs } from './model.ts'
import { cases, flaws, knobs, sample, sources, tools, wrap, type Tool } from './course.ts'
/* 식각 중급: 조건 바꾸기 → 불량 → 측정 → 원인 찾기 5문제 → 정리.
   라인의 공정 배우기와 학습 화면이 같은 것을 써요. 다음·이전 단추는 바깥 화면이 그려요 */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const full = (k: Partial<Knobs>): Knobs => ({ ...base, ...k })
const nameOf = (id: Flaw) => flaws.find((f) => f.id === id)!.name
/* 조건을 바꾸면 단면이 이어져서 바뀌게 */
function useEased(to: Knobs, fine: number) {
  const now = useRef({ ...to, fine }),
    [v, set] = useState(now.current)
  const key = [to.p, to.s, to.b, to.c, to.t, fine].join()
  useEffect(() => {
    const a = now.current,
      z = { ...to, fine },
      start = performance.now()
    let id = 0
    const tick = (time: number) => {
      const u = calm() ? 1 : Math.max(0, Math.min(1, (time - start) / 320)),
        e = 1 - (1 - u) ** 3
      const n = { ...z }
      for (const k of Object.keys(z) as (keyof typeof z)[]) n[k] = a[k] + (z[k] - a[k]) * e
      now.current = n
      set(n)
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
    half + K * (c.undercut * Math.exp(-y * 9) + c.bow * Math.exp(-(((y - 0.42) / 0.22) ** 2)) - c.taper * Math.max(0, y) * 0.9 * (half / 44)),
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
export function Section({ k, fine = 1, ghost = false, mark, sem = false, label }: { k: Knobs; fine?: number; ghost?: boolean; mark?: Flaw | Flaw[]; sem?: boolean; label?: string }) {
  const v = useEased(k, fine),
    c = etch(v, v.fine),
    z = etch(base),
    p = looks[sem ? 'sem' : 'plain']
  const thin = 18 / Math.max(1, v.fine * 0.82),
    h = c.mask * 106
  const holes = [
    [112, 44, c.wide, z.wide],
    [268, thin, c.narrow, z.narrow],
    [468, 44, c.edge, z.edge],
  ]
  const side = (c.undercut * 0.7 + 0.1) * K
  const spots: Record<Flaw, number[]> = {
    under: [112, TOP + c.wide * DEEP + 8, 52, 20],
    arde: [268, TOP + c.narrow * DEEP + 8, 30, 20],
    undercut: [112 + 44 + side * 0.5, TOP + 10, 24, 20],
    bow: [112 + wall(c, 44, 0.42), TOP + 0.42 * DEEP, 20, 44],
    silicon: [112, TOP + c.wide * DEEP - 4, 56, 20],
  }
  const marks = [mark ?? []].flat().filter((m) => c.flaws.includes(m))
  const tilt = 3 + Math.max(0, v.p) * 7
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={label ?? `식각 단면. ${c.flaws.length ? c.flaws.map(nameOf).join(', ') : '불량 없음'}`}>
      <rect width="600" height="352" fill={p.bg} />
      <rect x="0" y={TOP + DEEP} width="600" height="52" fill={p.si} />
      <rect x="0" y={TOP} width="600" height={DEEP} fill={p.ox} />
      {/* 감광막은 깎일수록 얇아져요 */}
      {[[0, 112 - 44], [112 + 44, 268 - thin], [268 + thin, 468 - 44], [468 + 44, 600]].map(([a, b], i) => (
        <rect key={i} x={a} y={TOP - h} width={b - a} height={h} fill={p.mask} />
      ))}
      {holes.map(([x, half, d, g], i) => (
        <g key={i}>
          <path d={hole(c, x, half, d)} fill={p.bg} stroke={p.edge} strokeWidth={sem ? 2.5 : Math.max(0.75, 1.75 + v.c * 1.1)} strokeLinejoin="round" />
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
      <g fill={p.text} fontSize="13" fontWeight="500">
        <text x="592" y={TOP - h / 2 + 5} textAnchor="end" fill={sem ? p.text : '#fff'} opacity={h > 22 ? 1 : 0}>감광막</text>
        <text x="592" y={TOP + DEEP / 2 + 4} textAnchor="end">산화막</text>
        <text x="592" y={TOP + DEEP + 32} textAnchor="end" fill={sem ? p.text : '#3a414a'}>실리콘</text>
        {!sem && <text x="160" y="28">이온</text>}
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
/** OES: 시간에 따른 빛의 세기. 식각을 멈춘 곳까지만 그려요 */
function Oes({ k, fine = 1 }: { k: Knobs; fine?: number }) {
  const c = etch(k, fine),
    z = etch(base)
  const X = (t: number) => 56 + t * 332,
    Y = (v: number) => 284 - v * 232
  const line = (q: Cut, end: number) => 'M' + Array.from({ length: 91 }, (_, i) => `${X((end * i) / 90).toFixed(1)},${Y(glow(q, (end * i) / 90)).toFixed(1)}`).join('L')
  const stop = c.time,
    high = glow(c, stop) > 0.5
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={`OES 기록. ${high ? '빛이 떨어지기 전에 식각이 끝났어요' : '빛이 떨어진 뒤 식각이 끝났어요'}`}>
      <rect width="600" height="352" fill="#fff" />
      <path d="M56 40V284H576" fill="none" stroke="#c9ced5" strokeWidth="1.5" />
      <path d={line(z, 1)} fill="none" stroke="#9aa2ac" strokeWidth="1.75" strokeDasharray="4 5" />
      <path d={line(c, stop)} fill="none" stroke="#22272e" strokeWidth="3" strokeLinejoin="round" />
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
function CdSem({ k, fine = 1 }: { k: Knobs; fine?: number }) {
  const c = etch(k, fine),
    wide = results(c)[3].value,
    R = 44 + c.undercut * K * 0.7,
    thin = 18 / Math.max(1, fine * 0.82) + c.undercut * K * 0.7
  const row = (r: number, cy: number, xs: number[]) =>
    xs.map((x) => (
      <g key={x + ' ' + cy}>
        <circle cx={x} cy={cy} r={r} fill="#101317" stroke="#eef1f4" strokeWidth="4" />
        <circle cx={x} cy={cy} r={r + 5} fill="none" stroke="#8a9099" strokeWidth="3" opacity=".6" />
      </g>
    ))
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={`위에서 본 구멍. 큰 구멍의 선폭은 ${wide}`}>
      <rect width="600" height="352" fill="#3b4047" />
      {row(R, 104, [112, 236, 360])}
      {row(R, 232, [112, 236, 360])}
      {row(thin, 104, [472, 536])}
      {row(thin, 168, [472, 536])}
      {row(thin, 232, [472, 536])}
      <path d={`M${236 - R} 104H${236 + R}M${236 - R} 96v16M${236 + R} 96v16`} stroke="#fff" strokeWidth="2" />
      <g fontSize="13" fill="#ffffffc8">
        <text x="24" y="336">
          큰 구멍의 선폭(CD) <tspan fill="#fff" fontWeight="600">{wide}</tspan>
        </text>
        <text x="576" y="336" textAnchor="end">위에서 본 모습</text>
      </g>
    </svg>
  )
}
function View({ tool, k, fine, mark }: { tool: Tool; k: Knobs; fine?: number; mark?: Flaw }) {
  return tool === 'oes' ? <Oes k={k} fine={fine} /> : tool === 'cd' ? <CdSem k={k} fine={fine} /> : <Section k={k} fine={fine} sem mark={mark} />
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
/* 1. 조건 바꾸기 */
function Tune() {
  const [k, set] = useState<Knobs>(base),
    [open, show] = useState<Knob>('p')
  const c = etch(k),
    def = knobs.find((x) => x.id === open)!,
    here = k[open]
  const plain = knobs.every((x) => k[x.id] === 0)
  const list = c.flaws
  return (
    <div className="etGrid">
      <div className="etLeft">
        <Figure tag="식각 단면" sub={plain ? '이해를 돕기 위한 교육용 모형' : '점선은 기준 조건일 때의 모양'}>
          <Section k={k} ghost={!plain} mark={list} />
        </Figure>
        <div className="etWhy" aria-live="polite">
          <p>{here ? (here > 0 ? def.up : def.down) : plain ? '기준 조건이에요. 구멍이 곧게 뚫리고 실리콘은 거의 그대로예요.' : `${def.name}은 기준 그대로예요. 눈금을 움직여 보세요.`}</p>
          <p className="etFlaw">
            {list.length ? (
              <>
                생긴 불량 <b>{list.map(nameOf).join(', ')}</b>
              </>
            ) : (
              '생긴 불량 없음'
            )}
          </p>
        </div>
        <dl className="etResult">
          {results(c).map((r) => (
            <div key={r.name} data-changed={r.changed || undefined}>
              <dt>{r.name}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="etRight">
        <small>조건 바꾸기</small>
        <h3>조건을 하나씩 움직여 보세요</h3>
        <p className="etGoal">산화막에 구멍을 뚫어 아래 실리콘에 닿게 해요. 실리콘은 깎이면 안 돼요.</p>
        <div className="etKnobs">
          {knobs.map((x) => (
            <div key={x.id} data-open={open === x.id || undefined}>
              <button aria-expanded={open === x.id} onClick={() => show(x.id)}>
                <span>{x.name}</span>
                <em data-changed={k[x.id] !== 0 || undefined}>{x.words[k[x.id] + 2]}</em>
              </button>
              {open === x.id && (
                <div className="etSlide">
                  <p>{x.what}</p>
                  <input type="range" min={-2} max={2} step={1} value={k[x.id]} aria-label={x.name} aria-valuetext={x.words[k[x.id] + 2]} onChange={(e) => set({ ...k, [x.id]: +e.target.value })} />
                  <div aria-hidden="true">
                    <span>{x.ends[0]}</span>
                    <span>{x.ends[1]}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <button className="etText" disabled={plain} onClick={() => set(base)}>
          모두 기준으로
        </button>
      </div>
    </div>
  )
}
/* 2. 불량 5종 */
function Flaws() {
  const [at, go] = useState(0),
    f = flaws[at]
  return (
    <div className="etGrid">
      <div className="etLeft">
        <Figure tag={f.name} sub="점선은 정상일 때의 모양">
          <Section k={full(f.knobs)} fine={f.fine} ghost mark={f.id} />
        </Figure>
      </div>
      <div className="etRight">
        <small>불량 알아보기</small>
        <h3>자주 만나는 불량 5가지</h3>
        <div className="etList" role="group" aria-label="불량 고르기">
          {flaws.map((x, i) => (
            <div key={x.id}>
              <button aria-pressed={i === at} onClick={() => go(i)}>
                {x.name}
              </button>
              {i === at && (
                <dl>
                  <dt>모습</dt>
                  <dd>{x.look}</dd>
                  <dt>원인</dt>
                  <dd>{x.why}</dd>
                  <dt>먼저 할 일</dt>
                  <dd>{x.fix}</dd>
                </dl>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
/* 3. 측정: 같은 웨이퍼를 세 가지로 */
function Measure() {
  const [at, go] = useState(0),
    t = tools[at]
  return (
    <div className="etGrid">
      <div className="etLeft">
        <Figure tag={t.name} sub={t.full} note={t.found}>
          <View tool={t.id} k={full(sample)} mark="bow" />
        </Figure>
      </div>
      <div className="etRight">
        <small>측정하기</small>
        <h3>같은 웨이퍼를 세 가지로 재 봐요</h3>
        <p>이 웨이퍼에는 불량이 하나 숨어 있어요. 어디서 보이는지 찾아보세요.</p>
        <div className="etList" role="group" aria-label="측정 고르기">
          {tools.map((x, i) => (
            <div key={x.id}>
              <button aria-pressed={i === at} onClick={() => go(i)}>
                {x.name}
              </button>
              {i === at && (
                <dl>
                  <dt>알 수 있는 것</dt>
                  <dd>{x.see}</dd>
                  <dt>알기 어려운 것</dt>
                  <dd>{x.miss}</dd>
                </dl>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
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
  return (
    <div className="etGrid">
      <div className="etLeft">
        {over ? (
          <Figure tag={before ? '고치기 전' : '고친 뒤'} note={<button className="etText" onClick={() => flip(!before)}>{before ? '고친 뒤 보기' : '고치기 전과 비교'}</button>}>
            <Section k={before ? k : full({ ...c.knobs, ...c.fixed })} fine={c.fine} mark={before ? c.flaw : undefined} />
          </Figure>
        ) : (
          <Figure tag={toolName(keep ? 'oes' : tool).name} sub={toolName(keep ? 'oes' : tool).full}>
            <View tool={keep ? 'oes' : tool} k={k} fine={c.fine} mark={mark.step === 2 ? c.flaw : undefined} />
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
          <Section k={full({ c: -1.5 })} ghost mark="bow" />
        </Figure>
      </div>
      <div className="etRight">
        <small>식각 정리</small>
        <h3 id={id}>{wrap.ask}</h3>
        <p>면접에서 말하듯 한 문장으로 적어 보세요.</p>
        <textarea aria-labelledby={id} rows={3} value={text} placeholder="예: ○○이 많아서 …" onChange={(e) => write(e.target.value)} />
        {shown ? (
          <div className="etAnswer" role="status">
            <b>예시 답</b>
            <p>{wrap.answer}</p>
          </div>
        ) : (
          <button className="etText" onClick={() => show(true)}>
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
          <p>조건의 단계와 그림의 크기는 이해를 돕기 위해 정한 교육용 값이에요. 실제 장비 조건으로 쓸 수 없어요.</p>
        </details>
      </div>
    </div>
  )
}
export const etchPages = ['조건 바꾸기', '불량 알아보기', '측정하기', ...cases.map((_, i) => `원인 찾기 ${i + 1}`), '정리']
/** 바깥 화면이 다음·이전 단추를 그릴 수 있게, 지금 쪽과 넘어갈 수 있는지를 함께 돌려줘요 */
export function useEtchLab(page: number, go: (n: number) => void) {
  const [marks, set] = useState<Mark[]>(() => cases.map(() => ({ step: 0, picks: [-1, -1, -1] }))),
    [text, write] = useState('')
  const n = page - 3,
    solving = n >= 0 && n < cases.length,
    m = solving ? marks[n] : null
  const put = (v: Mark) => set(marks.map((x, i) => (i === n ? v : x)))
  const ready = !m || m.step >= 3 || m.picks[m.step] === cases[n].asks[m.step].answer
  return {
    ready,
    next: () => (m && m.step < 3 ? ready && put({ ...m, step: m.step + 1 }) : go(page + 1)),
    back: () => (m && m.step > 0 ? put({ ...m, step: m.step - 1 }) : go(page - 1)),
    label: !m ? ['불량 알아보기', '측정하기', '문제 풀기'][page] : m.step < 2 ? '다음' : m.step === 2 ? '결과 보기' : n < 4 ? '다음 문제' : '정리 보기',
    node: (
      <div className="etLab">
        {page === 0 && <Tune />}
        {page === 1 && <Flaws />}
        {page === 2 && <Measure />}
        {m && <Solve key={n} n={n} mark={m} pick={(o) => put({ ...m, picks: m.picks.map((x, i) => (i === m.step ? o : x)) })} />}
        {page === etchPages.length - 1 && <Wrap text={text} write={write} />}
      </div>
    ),
  }
}
