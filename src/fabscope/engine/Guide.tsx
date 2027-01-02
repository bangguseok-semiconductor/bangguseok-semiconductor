import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react'
import { quiet, machineSound } from './sound.tsx'
import { Supplement } from './Progress.tsx'
import { WaferChange } from './WaferChange.tsx'
import { section } from './section.ts'
import { profiles, signalsAt } from './process.ts'
import { names } from './line.ts'
import { fabHost } from './host.ts'
import { guides, guideLine, boxOf, type Ask } from './guides.ts'
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
type Line = ReturnType<typeof guideLine>
/* 장비 단면. 볼 곳을 가운데로 가져와 키우고, 나머지는 어둡게 눌러 둬요 */
function Scene({ line, at, run, onTime }: { line: Line; at: number; run: number; onTime: (g: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    tag = useRef<HTMLSpanElement>(null),
    partTag = useRef<HTMLSpanElement>(null)
  const clock = useRef(line.scenes[at].start),
    view = useRef<number[] | null>(null)
  const [now, setNow] = useState(clock.current)
  const from = useRef({ at, run })
  useLayoutEffect(() => {
    const el = canvas.current!,
      s = line.scenes[at],
      end = s.start + s.length
    const again = from.current.at === at && from.current.run !== run
    /* 이전 장면으로 가면 처음까지 되감은 뒤 다시 보여 줘요 */
    let rewind = from.current.at > at
    from.current = { at, run }
    if (again) clock.current = s.start
    if (calm()) {
      clock.current = end - s.length * 0.2
      rewind = false
    }
    let id = 0,
      prev = performance.now(),
      shown = 0
    const paint = (dt: number) => {
      const { i, m } = line.moment(clock.current),
        ratio = Math.min(2, devicePixelRatio || 1),
        w = Math.round(el.clientWidth * ratio),
        h = Math.round(el.clientHeight * ratio)
      if (!w || !h) return true
      if (el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
      }
      const [bx, by, rx, ry] = boxOf(line.scenes[i], m.f),
        fit = Math.min(w / 800, h / 480)
      const z = Math.max(1, Math.min(2.1, w / fit / (rx * 2 + 120), h / fit / (ry * 2 + 116)))
      /* 확대해도 그림 바깥의 빈 곳이 많이 보이지 않게 */
      const hx = w / fit / z / 2,
        hy = h / fit / z / 2
      const aim = [
        hx >= 400 ? 400 : Math.max(hx - 20, Math.min(820 - hx, bx)),
        hy >= 240 ? 240 : Math.max(hy - 24, Math.min(480 - hy, by - 10)),
        z, bx, by, rx, ry,
      ]
      const v = view.current ?? (view.current = calm() ? aim : [400, 240, 1, 400, 240, 400, 240]),
        ease = calm() ? 1 : 1 - Math.exp(-dt * 4.2)
      let far = 0
      aim.forEach((n, j) => {
        far = Math.max(far, Math.abs(n - v[j]) * (j === 2 ? 100 : 1))
        v[j] += (n - v[j]) * ease
      })
      const c = el.getContext('2d')!
      section(c, m.f, false, { x: v[0], y: v[1], z: v[2], plain: true })
      const s2 = fit * v[2],
        X = (n: number) => w / 2 + (n - v[0]) * s2,
        Y = (n: number) => h / 2 + (n - v[1]) * s2
      const l = Math.max(8 * ratio, X(v[3] - v[5])),
        t = Math.max(36 * ratio, Y(v[4] - v[6])),
        r = Math.min(w - 8 * ratio, X(v[3] + v[5])),
        b = Math.min(h - 4 * ratio, Y(v[4] + v[6]))
      c.save()
      c.beginPath()
      c.rect(0, 0, w, h)
      c.roundRect(l, t, r - l, b - t, 8 * ratio)
      c.fillStyle = '#14181ea6'
      c.fill('evenodd')
      c.beginPath()
      c.roundRect(l, t, r - l, b - t, 8 * ratio)
      c.strokeStyle = '#f2862b'
      c.lineWidth = 1.5 * ratio
      c.stroke()
      c.restore()
      const el2 = tag.current
      if (el2) el2.style.transform = `translate(${l / ratio}px,${t / ratio - 28}px)`
      /* 함께 알려 줄 부품: 그 자리에 점을 찍고 이름을 옆에 붙여요 */
      const p = line.scenes[at].part,
        el3 = partTag.current
      if (p && el3 && i === at) {
        const px = X(p[1]),
          py = Y(p[2]),
          tw = el3.offsetWidth * ratio,
          tx = Math.min(w - tw - 10 * ratio, px + 18 * ratio),
          ty = Math.max(8 * ratio, Math.min(h - 72 * ratio, py + (p[2] < v[4] ? -44 : 24) * ratio))
        c.strokeStyle = c.fillStyle = '#fff'
        c.lineWidth = 1.5 * ratio
        c.beginPath()
        c.moveTo(px, py)
        c.lineTo(tx + 10 * ratio, ty + 12 * ratio)
        c.stroke()
        c.beginPath()
        c.arc(px, py, 3.5 * ratio, 0, 7)
        c.fill()
        el3.style.transform = `translate(${tx / ratio}px,${ty / ratio}px)`
      }
      return far > 0.4
    }
    const tick = (time: number) => {
      const dt = document.hidden ? 0 : Math.min(0.1, (time - prev) / 1000)
      prev = time
      /* 다음을 일찍 누르면 남은 부분을 빨리 감아 이어 가요 */
      const g = clock.current
      if (g <= s.start) rewind = false
      clock.current = rewind ? Math.max(s.start, g - dt * 24) : g < s.start ? Math.min(s.start, g + dt * 14) : Math.min(end - 0.001, g + dt)
      const moving = line.scenes[at].box ? paint(dt) : false,
        playing = rewind || clock.current < end - 0.002
      if (time - shown > 60 || !playing) {
        shown = time
        setNow(clock.current)
        onTime(clock.current)
      }
      machineSound(line.moment(clock.current).m, playing && !rewind && clock.current >= s.start, 1)
      if (playing || moving) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    const ob = new ResizeObserver(() => line.scenes[at].box && paint(0))
    ob.observe(el)
    return () => {
      cancelAnimationFrame(id)
      ob.disconnect()
    }
  }, [line, at, run])
  const s = line.scenes[at],
    { i, m } = line.moment(now)
  const extra = !line.scenes[i].box || !s.box,
    meter = i === at && s.meter !== undefined ? signalsAt(m.f)[s.meter] : null
  if (extra) view.current = null
  return (
    <>
      <div className="phCanvas">
        <canvas ref={canvas} aria-label={profiles[m.k].name + ' 단면, ' + s.name} role="img" style={{ visibility: extra ? 'hidden' : undefined }} />
        {!extra && (
          <span ref={tag} className="gdTag">
            {s.look}
            {meter && ` ${Math.round(meter.value).toLocaleString('en-US')} ${meter.unit}`}
          </span>
        )}
        {!extra && s.part && i === at && <span ref={partTag} className="gdTag gdPart">{s.part[0]}</span>}
        {extra && <Supplement m={m} end={false} />}
      </div>
    </>
  )
}
/* 정리 줄에 붙이는 멈춘 그림 */
function Still({ k, line, shot }: { k: number; line: Line; shot: number | 'chip' }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    s = shot === 'chip' ? null : line.scenes[shot],
    m = s ? line.moment(s.start + s.length * 0.72).m : null
  useLayoutEffect(() => {
    const el = canvas.current
    if (!el || !s?.box || !m) return
    const paint = () => {
      const q = Math.min(2, devicePixelRatio || 1),
        w = (el.width = Math.round(el.clientWidth * q)),
        h = (el.height = Math.round(el.clientHeight * q))
      if (!w || !h) return
      const [x, y, rx, ry] = boxOf(s, m.f),
        fit = Math.min(w / 800, h / 480)
      section(el.getContext('2d')!, m.f, false, { x, y, z: Math.max(1, Math.min(2.4, w / fit / (rx * 2 + 60), h / fit / (ry * 2 + 50))), plain: true })
    }
    paint()
    const ob = new ResizeObserver(paint)
    ob.observe(el)
    return () => ob.disconnect()
  }, [s, m])
  return (
    <div className="gdStill" aria-hidden="true">
      {!s || !m ? <WaferChange k={k} u={1} /> : s.box ? <canvas ref={canvas} /> : <Supplement m={m} end={false} />}
    </div>
  )
}
function Quiz({ ask, picked, pick, back }: { ask: Ask; picked: number; pick: (n: number) => void; back: () => void }) {
  const done = picked >= 0,
    right = picked === ask.answer
  return (
    <div className="gdPage">
      <small>확인 문제</small>
      <h3>{ask.q}</h3>
      <div className="gdOptions">
        {ask.options.map((o, n) => {
          const mark = !done ? undefined : n === ask.answer ? 'right' : n === picked ? 'wrong' : undefined
          return (
            <button key={n} aria-pressed={picked === n} data-mark={mark} disabled={done} onClick={() => pick(n)}>
              <span>{o}</span>
              {mark && <em>{mark === 'right' ? <Check size={18} /> : <X size={18} />}{mark === 'right' ? '정답' : '내가 고른 답'}</em>}
            </button>
          )
        })}
      </div>
      <div className="gdWhy" aria-live="polite">
        {done && (
          <>
            <p><b>{right ? '맞아요.' : '아쉬워요.'}</b> {ask.why}</p>
            {!right && <p className="gdBack"><button className="gdLink" onClick={back}>장면 다시 보기</button><button className="gdLink" onClick={() => pick(-1)}>다시 풀기</button></p>}
          </>
        )}
      </div>
    </div>
  )
}
export function Guide({ k, close, change, slide }: { k: number; close: () => void; change: (i: number) => void; slide: boolean }) {
  const def = guides[k],
    line = useMemo(() => guideLine(k), [k]),
    count = line.scenes.length
  /* 0 시작 · 1~n 장면 · 그다음 문제 · 마지막 정리 */
  const [page, setPage] = useState(0),
    [run, again] = useState(0),
    [time, setTime] = useState(0),
    [picked, pick] = useState(-1),
    [seen, setSeen] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null),
    body = useRef<HTMLDivElement>(null)
  /* 라인에서는 큰 흐름만: 장면을 보고 쉬운 문제 하나로 확인해요. 자세한 공부와 나머지 문제는 학습하기에서 해요 */
  const last = count + 2,
    scene = page >= 1 && page <= count ? line.scenes[page - 1] : null,
    asking = page === count + 1,
    ready = !asking || picked >= 0,
    /* 장면을 끝까지 봤으면 문제 풀기를 주황색으로 */
    all = seen >= count
  useLayoutEffect(() => {
    const el = dialog.current!
    el.show()
    el.focus({ preventScroll: true })
    return () => el.close()
  }, [])
  useEffect(() => () => quiet(), [])
  useEffect(() => {
    body.current?.scrollTo(0, 0)
    if (!scene) quiet()
    setSeen((n) => Math.max(n, Math.min(page, count)))
  }, [page])
  const go = (n: number) => setPage(Math.max(0, Math.min(last, n)))
  function next() {
    if (page === last) k < 7 ? change(k + 1) : close()
    else if (ready) go(page + 1)
  }
  function prev() {
    go(page === last ? 0 : page - 1)
  }
  function key(e: React.KeyboardEvent) {
    /* 눈금과 글 칸에서는 방향키와 글자가 화면을 움직이지 않게 */
    if (e.key !== 'Escape' && (e.target as HTMLElement).closest?.('input,textarea')) return e.stopPropagation()
    if (/^Key[WASD]$/.test(e.code) || e.key === 'Shift') return
    e.stopPropagation()
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowRight' && page < last) next()
    else if (e.key === 'ArrowLeft' && page > 0 && page < last) prev()
  }
  const { m } = line.moment(scene ? Math.max(scene.start, Math.min(scene.start + scene.length - 0.002, time)) : 0)
  return (
    <dialog
      ref={dialog}
      className={'processHMI gdPanel' + (slide ? ' slide' : '')}
      tabIndex={-1}
      aria-label={names[k] + ' 따라 배우기'}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={key}
    >
      <div className="phTop">
        <div>
          <small>
            {k + 1}. {names[k]}
          </small>
          <h2>{profiles[k].name}</h2>
        </div>
        <button className="phExit" title="닫기" aria-label="공정 닫기" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <div className="gdBody" ref={body}>
        {page === 0 && (
          <div className="gdPage">
            <small>이 공정에서 하는 일</small>
            <h3>{def.job}</h3>
            <p>{def.why}</p>
            <div className="gdTurn">
              <figure>
                <WaferChange k={k} u={0} />
                <figcaption>{def.before}</figcaption>
              </figure>
              <ChevronRight size={20} aria-hidden="true" />
              <figure>
                <WaferChange k={k} u={1} />
                <figcaption>{def.after}</figcaption>
              </figure>
            </div>
            <h4>{profiles[k].name}가 하는 일</h4>
            <ol className="gdDone gdDoes">{def.does.map((t) => <li key={t}>{t}</li>)}</ol>
          </div>
        )}
        {scene && (
          <>
            <div className="phView">
              <Scene line={line} at={page - 1} run={run} onTime={setTime} />
              <span className="gdCut">{!scene.box ? '쉽게 그린 그림' : scene.screen ? '검사 장비의 화면' : '장비 속을 반으로 자른 모습'}</span>
              <button className="gdAgain" onClick={() => again(run + 1)}>
                <RotateCcw size={16} />
                다시 보기
              </button>
            </div>
            <div className="gdNav">
              <button aria-label="이전 장면" disabled={page === 1} onClick={() => go(page - 1)}><ChevronLeft size={20} /></button>
              <div>{line.scenes.map((x, n) => <button key={x.name} aria-label={`${n + 1}번 장면, ${x.title}`} aria-current={page === n + 1 ? 'step' : undefined} onClick={() => go(n + 1)} />)}</div>
              <button aria-label="다음 장면" disabled={page === count} onClick={() => go(page + 1)}><ChevronRight size={20} /></button>
            </div>
            <div className="gdPage" aria-live="polite">
              <h3>{scene.title}</h3>
              <p>{scene.body}</p>
              <p className="gdCheck"><b>현장에서는</b>{scene.check}</p>
              {scene.chip && (
                <figure className="gdNow">
                  <WaferChange k={k} u={scene.chip(m.f, m.p)} />
                  <figcaption>웨이퍼 겉을 크게 본 모습</figcaption>
                </figure>
              )}
            </div>
          </>
        )}
        {asking && <Quiz ask={def.quiz[0]} picked={picked} pick={pick} back={() => go(def.quiz[0].back + 1)} />}
        {page === last && (
          <div className="gdPage">
            <small>{names[k]} 정리</small>
            <h3>이것만 기억하면 돼요</h3>
            <ol className="gdKeep">
              {def.done.map((t, i) => (
                <li key={t}>
                  <Still k={k} line={line} shot={def.shots[i]} />
                  <p>{t}</p>
                </li>
              ))}
            </ol>
            {fabHost.study && (
              <div className="gdMore">
                <p>큰 흐름은 여기까지예요. 더 깊은 내용을 공부해 보세요.</p>
                <button onClick={() => fabHost.study!(k)}>학습하기</button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="gdFoot">
        {page > count && (
          <button className="gdText" onClick={prev}>
            {page === last ? '처음부터' : '장면 보기'}
          </button>
        )}
        <button className="gdMain" data-quiet={(scene && !all) || undefined} disabled={!ready} onClick={scene ? () => go(count + 1) : next}>
          {page === 0 ? '배우기 시작' : scene ? '문제 풀기' : asking ? '정리 보기' : k < 7 ? `다음 공정 · ${names[k + 1]}` : '라인으로 돌아가기'}
        </button>
      </div>
    </dialog>
  )
}
