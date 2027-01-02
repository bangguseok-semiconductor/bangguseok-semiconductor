import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { screens, show, inside, type Line, type Row, type Screen } from './screens.ts'

const pct = (v: number) => `${+(100 * Math.max(0, Math.min(1, v))).toFixed(2)}%`
/** 이름 · 설정값 · 지금 값, 그리고 허용 범위 안 어디쯤인지 */
function Value({ r, t }: { r: Row; t: number }) {
  const v = r.now(t)
  let bar = null
  if (r.goal) bar = <span className="hmGo" aria-hidden="true"><span style={{ width: pct(v / r.goal) }} /></span>
  else if (r.lo !== undefined && r.hi !== undefined) {
    /* 재기만 하는 값이 0이나 끝에서 시작하면 그쪽에는 벗어날 자리를 두지 않아요 */
    const pad = (r.hi - r.lo) * 0.3,
      a = r.set === undefined && (r.lo === 0 || r.hi === 100) && r.lo !== 90 ? r.lo : r.lo - pad,
      b = r.hi === 100 ? r.hi : r.hi + pad,
      at = (x: number) => pct((x - a) / (b - a))
    bar = (
      <span className="hmBar" aria-hidden="true">
        <span className="hmOk" style={{ left: at(r.lo), width: pct((r.hi - r.lo) / (b - a)) }} />
        {r.set !== undefined && <span className="hmSet" style={{ left: at(r.set) }} />}
        <span className="hmNow" style={{ left: at(v) }} data-out={!inside(r, v) || undefined} />
      </span>
    )
  }
  return (
    <div className="hmRow">
      <span className="hmName">{r.n}<small>{r.unit}</small></span>
      {bar ?? <span />}
      <span className="hmSv">{r.set === undefined ? '' : show(r, r.set)}</span>
      <b>{show(r, v)}</b>
    </div>
  )
}
const spot = (c: Screen, now: number) => {
  let from = 0
  for (const [i, [, len]] of c.steps.entries()) {
    if (now < from + len) return { i, from }
    from += len
  }
  return { i: c.count ? 3 : c.steps.length - 1, from: 0 }
}
const short = (v: number) => (v >= 10 || Number.isInteger(v) ? Math.floor(v) : v.toFixed(1))
function Steps({ c, now, end }: { c: Screen; now: number; end: number }) {
  const { i: at, from } = spot(c, now)
  return (
    <ol className="hmSteps">
      {c.steps.map(([name, len], i) => {
        const on = i === at,
          part = c.count ? now / end : (now - from) / len
        return (
          <li key={name} data-on={on || undefined} data-done={i < at || undefined}>
            <span>{i < at ? <Check size={13} strokeWidth={2.5} /> : i + 1}</span>
            <em>{name}</em>
            <small>{on ? (c.count ? `${now} / ${end}` : `${short(now - from)} / ${len} ${c.unit}`) : len ? `${len} ${c.unit}` : ''}</small>
            {on && <span className="hmGo"><span style={{ width: pct(part) }} /></span>}
          </li>
        )
      })}
    </ol>
  )
}
function Trend({ c, now, end, t }: { c: Screen; now: number; end: number; t: number }) {
  /* 표에 있는 값이면 표와 똑같이 적어요 */
  const value = (l: Line) => {
    const r = c.groups.flatMap((g) => g.rows).find((r) => r.n === l.n)
    return r ? show(r, r.now(t)) : l.f(now).toFixed(l.d)
  }
  const N = 260,
    y = (l: Line, x: number) => 100 - (100 * (Math.max(l.min, Math.min(l.max, l.f(x))) - l.min)) / (l.max - l.min)
  const edge = c.count ? [] : c.steps.reduce<number[]>((a, [, len]) => [...a, (a.at(-1) ?? 0) + len], [])
  const fix = (v: number, l: Line) => v.toLocaleString('en-US', { maximumFractionDigits: l.max - l.min <= 4 ? 1 : 0 })
  return (
    <>
      <div className="hmKeys">
        {c.chart.lines.map((l, i) => <span key={l.n} data-line={i}><span />{l.n}<b>{value(l)}</b>{l.unit}</span>)}
      </div>
      <div className="hmPlot">
        {c.chart.lines.map((l, i) => (
          <div key={l.n} className="hmAxis" data-line={i}>{[l.max, (l.max + l.min) / 2, l.min].map((v) => <span key={v}>{fix(v, l)}</span>)}</div>
        ))}
        <div className="hmDraw">
          {edge.map((x, i) => {
            const from = i ? edge[i - 1] : 0
            return (x - from) / end > 0.08 && <span key={x} className="hmPart" style={{ left: pct(from / end), width: pct((x - from) / end) }}>{i + 1}</span>
          })}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path className="hmGrid" d="M0 0H100M0 50H100M0 100H100" />
            {edge.slice(0, -1).map((x) => <path key={x} className="hmEdge" d={`M${(100 * x) / end} 0V100`} />)}
            {c.chart.lines.map((l, i) => (
              <path key={l.n} data-line={i} d={'M' + Array.from({ length: N + 1 }, (_, j) => { const x = (now * j) / N; return `${((100 * x) / end).toFixed(2)} ${y(l, x).toFixed(2)}` }).join('L')} />
            )).reverse()}
          </svg>
          <span className="hmHere" style={{ left: pct(now / end) }} />
          {c.chart.lines.map((l, i) => <span key={l.n} className="hmDot" data-line={i} style={{ left: pct(now / end), top: pct(y(l, now) / 100) }} />)}
        </div>
        <div className="hmTime"><span>0</span><span>{c.count ? Math.round(end / 2) : +(end / 2).toFixed(1)}</span><span>{end} {c.unit}</span></div>
      </div>
    </>
  )
}
/** 조작 화면 하나. t는 창을 연 뒤 지난 초 */
export function Panel({ k, t, pick = -1, onPick }: { k: number; t: number; pick?: number; onPick?: (i: number) => void }) {
  const c = screens[k],
    now = c.clock(t),
    sec = Math.floor(t),
    end = c.count ? c.groups[0].rows[0].goal ?? 63 : +c.steps.reduce((a, [, len]) => a + len, 0).toFixed(1)
  const card = (i: number, cls: string) => ({ className: 'hmCard ' + cls, 'data-pick': pick === i || undefined, onClick: onPick && (() => onPick(i)) })
  const tag = (i: number) => onPick && <span className="hmTag">{i + 1}</span>
  const last = c.groups.length + 1
  const time = new Date(Date.UTC(2027, 0, 1, 9, 12, sec)).toISOString().slice(11, 19)
  return (
    <div className="hmi">
      <div className="hmTop">
        <b>{c.id}</b><span>{c.tool}</span>
        <em><span />RUNNING</em><span className="hmAux">REMOTE</span><span className="hmAux">ALARM 0</span><time>{time}</time>
      </div>
      <div className="hmBody">
        <div {...card(0, 'hmMap')}>
          <div className="hmCap">{tag(0)}<span>OVERVIEW</span><small>{c.state}</small></div>
          <svg viewBox="0 0 560 436" role="img" aria-label={c.map.name} dangerouslySetInnerHTML={{ __html: c.draw(t) }} />
        </div>
        <div className="hmCard hmJob">
          <div className="hmCap"><span>RECIPE</span><small>{c.job}</small></div>
          <Steps c={c} now={now} end={end} />
        </div>
        <div className="hmCard hmVals">
          <div className="hmRow hmHead"><span /><span>RANGE</span><span>SET</span><span>ACTUAL</span></div>
          {c.groups.map((g, i) => (
            <div key={g.title} className="hmGroup" data-pick={pick === i + 1 || undefined} onClick={onPick && (() => onPick(i + 1))}>
              <div className="hmCap">{tag(i + 1)}<span>{g.title}</span></div>
              {g.rows.map((r) => <Value key={r.n} r={r} t={c.count ? t : sec} />)}
            </div>
          ))}
        </div>
        <div {...card(last, 'hmTrend')}>
          <div className="hmCap">{tag(last)}<span>TREND</span></div>
          <Trend c={c} now={now} end={end} t={c.count ? t : sec} />
        </div>
      </div>
    </div>
  )
}

/* 장비 옆 조작 화면을 크게 보고, 칸마다 무엇을 보여 주는지 읽는 창 */
export function ScreenSheet({ k, name, close }: { k: number; name: string; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null),
    c = screens[k]
  const [pick, setPick] = useState(0),
    [t, setT] = useState(0)
  useEffect(() => {
    const d = box.current
    d?.showModal()
    return () => d?.close()
  }, [])
  /* 실제 화면처럼 값을 계속 새로 읽어요. 움직임을 줄인 기기에서는 멈춰 둬요 */
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const from = performance.now(),
      id = setInterval(() => document.hidden || setT((performance.now() - from) / 1000), 250)
    return () => clearInterval(id)
  }, [])
  const notes: { name: string; text: string; rows: Row[] }[] = [{ ...c.map, rows: [] }, ...c.groups, { ...c.chart, rows: [] }]
  return (
    <dialog ref={box} className="scrSheet" aria-label={`${name} 조작 화면`} onClose={close} onClick={(e) => e.target === box.current && close()}>
      <div className="scrIn">
        <div className="scrHead">
          <div>
            <h2>{name} 조작 화면</h2>
            <p>값은 조금씩 움직이는 게 정상이에요. 검은 점이 회색 칸 안에 있으면 괜찮고, 벗어나면 경보가 떠요.</p>
          </div>
          <button aria-label="닫기" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <div className="scrBody">
          <div className="scrView">
            <Panel k={k} t={t} pick={pick} onPick={setPick} />
          </div>
          <ol className="scrNotes">
            {notes.map((n, i) => (
              <li key={n.name} data-open={pick === i || undefined}>
                <button aria-expanded={pick === i} onClick={() => setPick(pick === i ? -1 : i)}>
                  <span>{i + 1}</span>{n.name}<ChevronDown size={18} />
                </button>
                {pick === i && (
                  <div>
                    <p>{n.text}</p>
                    {n.rows.length > 0 && <dl>{n.rows.map((r) => <div key={r.n}><dt>{r.n}</dt><dd>{r.ko}</dd></div>)}</dl>}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
        <small>실제 화면은 회사와 장비마다 달라요. 값과 범위는 공개 자료를 참고해 배우기 쉽게 정했어요.</small>
      </div>
    </dialog>
  )
}
