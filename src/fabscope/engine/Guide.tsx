import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react'
import { quiet, machineSound } from './sound.tsx'
import { Supplement } from './Progress.tsx'
import { WaferChange } from './WaferChange.tsx'
import { section } from './section.ts'
import { profiles, signalsAt } from './process.ts'
import { names } from './line.ts'
import { etchPages, Undercut, useEtchLab } from '../etch/EtchLab.tsx'
import { Compare } from '../etch/Compare.tsx'
import { versus } from '../etch/course.ts'
import { guides, guideLine, boxOf, type Ask } from './guides.ts'
/* 식각의 장면을 다 본 뒤 이어지는 세 쪽: 방법 비교 → 실리콘 가스 비교 → 언더컷 */
const more = [
  { title: '건식과 습식', node: <div className="etLab"><Compare of={versus.way} /></div> },
  { title: '실리콘 식각 가스', node: <div className="etLab"><Compare of={versus.si} /></div> },
  { title: '언더컷', node: <Undercut /> },
]
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
type Line = ReturnType<typeof guideLine>
/* 장비 단면. 볼 곳을 가운데로 가져와 키우고, 나머지는 어둡게 눌러 둬요 */
function Scene({ line, at, run, onTime }: { line: Line; at: number; run: number; onTime: (g: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    tag = useRef<HTMLSpanElement>(null)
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
        {extra && <Supplement m={m} end={false} />}
      </div>
    </>
  )
}
function Quiz({ ask, picked, pick, back }: { ask: Ask; picked: number; pick: (n: number) => void; back: () => void }) {
  const right = picked === ask.answer
  return (
    <div className="gdPage">
      <small>확인 문제</small>
      <h3>{ask.q}</h3>
      <div className="gdOptions">
        {ask.options.map((o, n) => (
          <button key={n} aria-pressed={picked === n} data-right={(right && n === ask.answer) || undefined} disabled={right && n !== picked} onClick={() => pick(n)}>
            {o}
          </button>
        ))}
      </div>
      <div className="gdWhy" aria-live="polite">
        {picked >= 0 &&
          (right ? (
            <p>
              <b>맞아요.</b> {ask.why}
            </p>
          ) : (
            <p>
              <b>다시 골라 보세요.</b> 헷갈리면{' '}
              <button className="gdLink" onClick={back}>
                {ask.back + 1}번 장면
              </button>
              에서 볼 수 있어요.
            </p>
          ))}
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
    [answers, setAnswers] = useState<number[]>(() => def.quiz.map(() => -1))
  const dialog = useRef<HTMLDialogElement>(null),
    body = useRef<HTMLDivElement>(null)
  /* 식각은 중급: 쉬운 문제 대신 조건 바꾸기 · 불량 · 측정 · 원인 찾기로 이어져요. 쉬운 문제는 입문용으로 guides.ts에 남겨 뒀어요 */
  const deep = k === 3,
    side = deep ? more.length : 0,
    last = count + side + (deep ? etchPages.length : def.quiz.length + 1),
    scene = page >= 1 && page <= count ? line.scenes[page - 1] : null,
    quiz = page - count - side - 1,
    extra = deep ? more[page - count - 1] : undefined,
    asking = !deep && quiz >= 0 && quiz < def.quiz.length,
    lab = useEtchLab(deep ? quiz : -1, (n) => go(n + count + side + 1)),
    inLab = deep && quiz >= 0
  const ready = inLab ? lab.ready : !asking || answers[quiz] === def.quiz[quiz].answer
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
  }, [page])
  const go = (n: number) => setPage(Math.max(0, Math.min(last, n)))
  function next() {
    if (page === last) k < 7 ? change(k + 1) : close()
    else if (inLab) lab.next()
    else if (ready) go(page + 1)
  }
  function prev() {
    if (page === last) go(deep ? page - 1 : 0)
    else if (inLab) lab.back()
    else go(page - 1)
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
      data-wide={inLab || !!extra || undefined}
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
          <h2>{inLab ? lab.title : extra ? extra.title : profiles[k].name}</h2>
        </div>
        <button title="이전 공정" aria-label="이전 공정" onClick={() => change((k + 7) % 8)}>
          <ChevronLeft size={20} />
        </button>
        <button title="다음 공정" aria-label="다음 공정" onClick={() => change((k + 1) % 8)}>
          <ChevronRight size={20} />
        </button>
        <button className="phExit" title="닫기" aria-label="공정 닫기" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <div className="gdBody" ref={body}>
        {page === 0 && (
          <div className="gdPage">
            <small>이번에 배울 것</small>
            <h3>{def.ask}</h3>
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
            {deep ? (
              <dl className="gdCourse">
                <dt>원리 배우기</dt>
                <dd>식각기 안에서 일어나는 일을 장면 {count}개로 보고, 방법과 가스를 비교해요</dd>
                <dt>실전 학습</dt>
                <dd>조건을 바꿔 합격 조건을 찾고, 불량의 원인을 풀어요</dd>
              </dl>
            ) : (
              <p className="gdPlan">
                장면 {count}개를 차례로 보고, 문제 {def.quiz.length}개로 확인해요.
              </p>
            )}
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
            <div className="gdPage" aria-live="polite">
              <small>
                {page} / {count} · {scene.name}
              </small>
              <h3>{scene.watch}</h3>
              <p>{scene.body}</p>
              {scene.chip && (
                <figure className="gdNow">
                  <WaferChange k={k} u={scene.chip(m.f, m.p)} />
                  <figcaption>웨이퍼 겉을 크게 본 모습</figcaption>
                </figure>
              )}
            </div>
          </>
        )}
        {asking && (
          <Quiz
            key={quiz}
            ask={def.quiz[quiz]}
            picked={answers[quiz]}
            pick={(n) => setAnswers(answers.map((a, i) => (i === quiz ? n : a)))}
            back={() => go(def.quiz[quiz].back + 1)}
          />
        )}
        {extra && <React.Fragment key={page}>{extra.node}</React.Fragment>}
        {inLab && lab.node}
        {page === last && !deep && (
          <div className="gdPage">
            <small>{names[k]} 정리</small>
            <h3>이것만 기억하면 돼요</h3>
            <ol className="gdDone">
              {def.done.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <div className="gdFoot">
        {deep && page === 0 && (
          <button className="gdText" onClick={() => go(count + side + 1)}>
            실전 학습부터
          </button>
        )}
        {page > 0 && (
          <button className="gdText" onClick={prev}>
            {page === last && !deep ? '처음부터' : '이전'}
          </button>
        )}
        <button className="gdMain" data-quiet={(inLab && lab.quiet) || undefined} disabled={!ready} onClick={next}>
          {page === 0 ? (deep ? '원리부터 배우기' : '배우기 시작') : inLab && page < last ? lab.label : page < last ? (page === count + side ? (deep ? '실전 학습' : '문제 풀기') : page === last - 1 ? '정리 보기' : '다음') : k < 7 ? `다음 공정 · ${names[k + 1]}` : '라인으로 돌아가기'}
        </button>
      </div>
    </dialog>
  )
}
