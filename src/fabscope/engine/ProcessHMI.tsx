import { fabHost } from './host.ts'
import { quiet, machineSound } from './sound.tsx'
import { route, frameAt, transferLabels } from './sequence.ts'
import { RobotCell } from './RobotCell.tsx'
import { PhotoCanvas } from './PhotoCell.tsx'
import { lowest } from './photo/parts.ts'
import { dressChamber } from './photo/dress.ts'
/* 확대한 챔버의 꾸밈은 한 번만 만들어요 */
const kits = new Map<number, ReturnType<typeof dressChamber>>()
const kit = (k: number) => kits.get(k) ?? kits.set(k, dressChamber(k === 3)).get(k)!
import { Guide } from './Guide.tsx'
import { currentNote, currentTitle, Detail, Supplement, lessons } from './Progress.tsx'
import React, { useState, useRef, useEffect, useLayoutEffect, useMemo } from 'react'
import {
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat2,
  RotateCcw,
  ScanLine,
  Tags,
  X,
  Activity,
  Info,
  ArrowLeft,
  ChevronDown,
} from 'lucide-react'
import { make, type View } from './mesh.ts'
import { bake, draw, home } from './render.ts'
import { section } from './section.ts'
import { actuate } from './actuators.ts'
import { profiles, phase, signalsAt, total, unitTime, clamp, type Frame } from './process.ts'
import { names, order } from './line.ts'
const two = (v: number) => String(v).padStart(2, '0')
const fmt = (v: number, p: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: p, maximumFractionDigits: p })
export function ModelCanvas({ f, three, labels }: { f: Frame; three: boolean; labels: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<number[] | null>(null)
  const canFocus = f.k === 3 || f.k === 4
  const [close, isolate] = useState(canFocus)
  const pick = useRef<ReturnType<typeof draw> | null>(null)
  const probe = useRef<HTMLSpanElement>(null)
  const [size, resize] = useState([800, 480]),
    [pose, setPose] = useState(canFocus ? [0.29, 0.2, 1] : [0.41, 0.44, 1]),
    [flat, setFlat] = useState(false)
  const photo = three && !flat
  const v: View = useMemo(
    () => ({
      id: order[f.k],
      cut: true,
      detail: true,
      floor: 1,
      part: '',
      xray: false,
      exploded: 0,
      oht: false,
      utility: -1,
      removed: [],
    }),
    [f.k],
  )
  const model = useMemo(() => make(v), [v])
  useLayoutEffect(() => {
    if (photo) return
    const el = canvas.current!,
      ob = new ResizeObserver(() => {
        const ratio = Math.max(
          0.3,
          Math.min(
            three ? 1.2 : 2,
            devicePixelRatio || 1,
            (three ? 940 : 1750) / Math.max(1, el.clientWidth),
          ),
        )
        resize([
          Math.max(2, Math.round(el.clientWidth * ratio)),
          Math.max(2, Math.round(el.clientHeight * ratio)),
        ])
      })
    ob.observe(el)
    return () => ob.disconnect()
  }, [three, photo])
  useLayoutEffect(() => {
    if (photo) return
    const el = canvas.current!,
      ctx = el.getContext('2d')!
    if (!three) {
      section(ctx, f, labels)
      return
    }
    ctx.clearRect(0, 0, ...(size as [number, number]))
    const m = actuate(model, f, close)
    pick.current = draw(
      ctx,
      m,
      v,
      { ...home(), yaw: pose[0], pitch: pose[1], zoom: pose[2] * (close ? (f.k === 3 ? 3.16 : 3.57) : 1.11) },
      bake(m, v),
    )
  }, [size, pose, f, three, labels, close, photo])
  function reset(on: boolean) {
    isolate(on)
    setPose(on ? [0.29, 0.2, 1] : [0.41, 0.44, 1])
    if (probe.current) probe.current.textContent = ''
  }
  function inspect(e: React.PointerEvent<HTMLCanvasElement>) {
    const m = pick.current,
      tip = probe.current
    if (!three || photo || !m || !tip) return
    const b = e.currentTarget.getBoundingClientRect()
    const index =
      Math.floor(((e.clientX - b.left) * m.w) / b.width) +
      m.w * Math.floor(((e.clientY - b.top) * m.h) / b.height)
    tip.textContent = m.keys[m.hit[index]] || ''
  }
  function zoom(z: number) {
    setPose([pose[0], pose[1], Math.min(2.5, Math.max(0.6, z))])
  }
  const name = profiles[f.k].name + (three ? ' 3D 동작' : ' 공정 단면 애니메이션'),
    scene = useMemo(() => {
      if (!photo) return null
      const m = actuate(model, f, close)
      return close && canFocus ? { ...m, seen: m.pieces.filter((p) => p.key !== '챔버 후벽' && p.key !== '체결 볼트') } : { ...m, seen: m.pieces }
    }, [photo, model, f, close]),
    lens = pose[2] * (close ? (f.k === 3 ? 3.16 : 3.57) : 1.11),
    near = photo && close ? kit(f.k) : null,
    /* 장비 가장 아래를 바닥으로 삼아요 */
    ground = useMemo(() => (photo ? lowest(actuate(model, f, close).pieces) : 0), [model, close, photo])
  const hand = {
    onWheel: (e: React.WheelEvent) => {
      if (three) zoom(pose[2] * Math.exp(-0.0014 * e.deltaY))
    },
    onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!three) return
      inspect(e)
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = [e.clientX, e.clientY, ...pose]
    },
    onPointerMove: (e: React.PointerEvent<HTMLCanvasElement>) => {
      const a = drag.current
      if (!a) return inspect(e)
      if (probe.current) probe.current.textContent = ''
      setPose([a[2] - (e.clientX - a[0]) * 0.009, Math.min(1.42, Math.max(-0.37, a[3] + (e.clientY - a[1]) * 0.007)), pose[2]])
    },
    onPointerUp: () => void (drag.current = null),
    onPointerLeave: () => {
      if (probe.current) probe.current.textContent = ''
    },
    onPointerCancel: () => void (drag.current = null),
  }
  return (
    <div className={'phCanvas' + (three ? ' three' : '')} data-photo={photo || undefined}>
      {photo ? (
        <PhotoCanvas
          key={f.k}
          label={name}
          onFail={() => setFlat(true)}
          shot={{
            pieces: scene!.seen,
            still: near?.still,
            labels: near?.labels,
            emission: scene!.emission,
            yaw: pose[0],
            pitch: Math.max(-0.02, pose[1]),
            at: [0, near ? 1.44 : 1.49, 0],
            span: near ? [7.2 / lens, 6.35 / lens] : [6.37 / lens, 5.75 / lens],
            floor: near ? 0.1 : ground,
            lens: near ? 0.03 : 0.04,
          }}
          picks={scene!.pieces}
          onPick={(key) => {
            if (probe.current) probe.current.textContent = drag.current ? '' : key
          }}
          {...hand}
        />
      ) : (
        <canvas ref={canvas} width={size[0]} height={size[1]} aria-label={name} {...hand} />
      )}
      {three && <span className="phHit" ref={probe} />}
      {three && canFocus && (
        <button className="phFocus" onClick={() => reset(!close)}>
          <ScanLine size={16} />
          {close ? '설비 전체' : '챔버 확대'}
        </button>
      )}
      {three && (
        <div className="phOrbit">
          <span>드래그로 회전</span>
          <button title="축소" onClick={() => zoom(pose[2] * 0.85)}>
            <Minus size={17} />
          </button>
          <button title="확대" onClick={() => zoom(pose[2] * 1.17)}>
            <Plus size={17} />
          </button>
          <button title="시점 초기화" onClick={() => reset(close)}>
            <RotateCcw size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
type Props = { lesson: (bay: number) => void; full: boolean; bay: number; close: () => void; change: (i: number) => void; onBay?: (i: number) => void; slide?: boolean }
function fmtTime(x: number) {
  return two(Math.floor(x / 60)) + ':' + two(Math.floor(x % 60))
}
/* 처음에는 따라 배우기로 열어요. 자유롭게 보기(FreeView)는 무엇을 배우는지 알기 어려워 단추를 뺐고, 8대 공정 한눈에에서만 써요 */
let freely = false
export function ProcessHMI(props: Props) {
  const [free, setFree] = useState(props.full || freely)
  const first = useRef(props.slide)
  const swap = (on: boolean) => {
    first.current = false
    freely = on
    setFree(on)
  }
  return free ? (
    <FreeView {...props} slide={first.current} learn={props.full ? undefined : () => swap(false)} />
  ) : (
    <Guide k={props.bay} close={props.close} change={props.change} slide={!!first.current} />
  )
}
function FreeView({ lesson, bay, full, close, change, onBay, slide, learn }: Props & { learn?: () => void }) {
  const timeline = useMemo(() => route(full ? -1 : bay), [full, bay])
  const end = timeline.length
  const dialog = useRef<HTMLDialogElement>(null),
    [playing, setPlay] = useState(true),
    [position, set] = useState(0),
    [speed, rate] = useState(full ? 6 : 1),
    [repeat, loop] = useState(false)
  const [three, mode] = useState(false),
    [labels, label] = useState(true),
    [tab, show] = useState(false),
    [row, choose] = useState(0),
    [explain, guide] = useState(full)
  const m = useMemo(() => frameAt(timeline, position), [timeline, position])
  const { k, f, kind, robot } = m,
    p = profiles[k]
  const slot = signalsAt(f)[row] ? row : 0
  const complete = position >= end
  const finished = complete && full
  const info = explain || kind !== 'process' || finished
  const clips = timeline.clips.filter((c) => c.k === k)
  const stepRef = useRef<HTMLDivElement>(null)
  useEffect(() => onBay?.(k), [k])
  const navRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    for (const ref of [navRef, stepRef]) {
      const el = ref.current,
        btn = el?.querySelector<HTMLElement>('.now')
      if (el && btn && el.clientWidth < el.scrollWidth)
        el.scrollLeft +=
          btn.getBoundingClientRect().left -
          el.getBoundingClientRect().left -
          (el.clientWidth - btn.clientWidth) / 2
    }
  }, [k, kind, f.step])
  useEffect(() => {
    machineSound(m, playing, speed)
  }, [m, playing, speed])
  useEffect(() => () => quiet(), [])
  const clock = useRef(0)
  const sig = signalsAt(f),
    which = sig[row] || sig[0]
  function seek(to: number) {
    clock.current = Math.min(end, Math.max(0, to))
    set(clock.current)
  }
  function toggle() {
    if (clock.current >= end) seek(0)
    setPlay((playing) => !playing)
  }
  function stage(i: number) {
    seek(m.process.start + unitTime * (i + (playing ? 0.03 : 0.52)))
  }
  function switchBay(i: number) {
    const key = (i + 8) % 8
    if (full) {
      seek(timeline.clips.find((q) => q.k === key)!.start)
      choose(0)
      show(false)
    } else change(key)
  }
  useLayoutEffect(() => {
    const el = dialog.current!
    el.show()
    el.focus({ preventScroll: true })
    return () => el.close()
  }, [])
  useEffect(() => {
    if (!playing) return
    let prev = performance.now(),
      id = 0
    function tick(now: number) {
      if (now - prev >= (three ? 54 : 33)) {
        const tick = (document.hidden ? 0 : Math.min(0.45, (now - prev) / 1000)) * speed
        prev = now
        let n = clock.current + tick
        if (n >= end) {
          if (repeat) n = n % end
          else {
            setPlay(false)
            n = end
          }
        }
        seek(n)
      }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing, speed, repeat, three, end])
  function key(e: React.KeyboardEvent) {
    if (/^Key[WASD]$/.test(e.code) || e.key === 'Shift') return
    e.stopPropagation()
    if (e.key === 'Escape') {
      e.preventDefault()
      if (tab) show(false)
      else close()
      return
    }
    if (e.target instanceof HTMLSelectElement || (e.target instanceof HTMLInputElement && e.code !== 'Space'))
      return
    if (full && /^[1-8]$/.test(e.key)) switchBay(+e.key - 1)
    if (e.code === 'Space') {
      e.preventDefault()
      toggle()
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      seek(clock.current + (e.key === 'ArrowLeft' ? -1 : 1))
    }
    if (e.code === 'KeyR') seek(0)
  }
  const curve = useMemo(
    () =>
      Array.from({ length: 151 }, (_, i) => signalsAt(phase(k, (i / 150) * total))[slot]).map((a, j) => [
        2 + j * 1.98,
        65 - 56 * clamp(a.value / a.max),
      ]),
    [k, slot],
  )
  const path = 'M' + curve.map((r) => r.join(',')).join('L'),
    cx = 2 + (f.t / 5) * 297

  return (
    <dialog
      ref={dialog}
      className={'processHMI' + (slide ? ' slide' : '')}
      tabIndex={-1}
      aria-label={full ? '8대 공정 시뮬레이션' : '공정 동작 HMI'}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={key}
    >
      <div className="phTop">
        <div>
          <small>
            0{k + 1} {names[k]}
            {complete ? ' · 끝' : ''}
          </small>
          <h2>{finished ? '웨이퍼에서 패키지까지' : robot ? 'ATM · VTM 로봇 이송' : m.clip.title}</h2>
        </div>
        <button title="이전 설비" aria-label="이전 설비" onClick={() => switchBay(k - 1)}>
          <ChevronLeft size={20} />
        </button>
        <button title="다음 설비" aria-label="다음 설비" onClick={() => switchBay(k + 1)}>
          <ChevronRight size={20} />
        </button>
        <button className="phExit" title="닫기" onClick={close} aria-label="공정 닫기">
          <X size={20} />
        </button>
      </div>
      {full && (
        <div className="phStages journey" ref={navRef}>
          {names.map((x, i) => (
            <button key={i} className={i === k ? 'now' : i < k ? 'past' : ''} onClick={() => switchBay(i)}>
              <b>{i < k || finished ? <Check size={14} /> : i + 1}</b>
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="phStages segments" ref={stepRef}>
        {clips
          .filter((q) => q.start < m.process.start)
          .map((q) => (
            <button
              key={q.kind}
              className={kind === q.kind ? 'now' : position > q.start ? 'past' : ''}
              onClick={() => seek(q.start + (playing ? 0 : q.length * 0.45))}
            >
              {q.title}
              <i style={{ width: clamp((position - q.start) / q.length) * 100 + '%' }} />
            </button>
          ))}
        {p.stages.map((s, i) => (
          <button
            key={i}
            onClick={() => stage(i)}
            className={
              kind === 'process' && f.step === i
                ? 'now'
                : position >= m.process.start + unitTime * (i + 1)
                  ? 'past'
                  : ''
            }
          >
            <b>{position >= m.process.start + unitTime * (i + 1) ? <Check size={13} /> : i + 1}</b>
            {s}
            <i style={{ width: (i < f.step ? 100 : i > f.step ? 0 : 100 * f.p) + '%' }} />
          </button>
        ))}
        {clips
          .filter((q) => q.start > m.process.start)
          .map((q) => (
            <button
              key={q.kind}
              className={kind === q.kind ? 'now' : ''}
              onClick={() => seek(q.start + (playing ? 0 : q.length * 0.45))}
            >
              {q.title}
              <i style={{ width: clamp((position - q.start) / q.length) * 100 + '%' }} />
            </button>
          ))}
      </div>
      <div className="phGrid">
        <div className="phView">
          <div className="phTabs">
            {kind === 'process' ? (
              <>
                <button className={!three ? 'active' : ''} onClick={() => mode(false)}>
                  <ScanLine size={15} />
                  공정 단면
                </button>
                <button className={three ? 'active' : ''} onClick={() => mode(true)}>
                  <Box size={16} />
                  3D 동작
                </button>
                {!three && (
                  <button className="phTags" onClick={() => label(!labels)} aria-pressed={labels}>
                    <Tags size={15} />
                    {labels ? '명칭 숨기기' : '명칭 표시'}
                  </button>
                )}
              </>
            ) : (
              <strong className="visualTag">
                {finished
                  ? '최종 결과'
                  : robot
                    ? robot.out
                      ? '반출　 PM → VTM → LL → ATM → FOUP'
                      : '반입　 FOUP → ATM → LL → VTM → PM'
                    : '세부 공정　 /　 ' + m.clip.title}
              </strong>
            )}
          </div>
          {robot ? (
            <RobotCell s={robot} k={k} />
          ) : kind === 'process' ? (
            <ModelCanvas key={k} f={f} three={three} labels={labels} />
          ) : (
            <Supplement m={m} end={finished} />
          )}
          <div className="phCaption">
            <div>
              <b>{finished ? '8대 공정 시연 완료' : currentTitle(m)}</b>
              <span>
                {robot
                  ? robot.out
                    ? two(robot.step - 5) + ' / 05'
                    : two(robot.step + 1) + ' / 06'
                  : kind === 'process'
                    ? two(f.step + 1) + ' / 05'
                    : Math.round(m.p * 100) + '%'}
              </span>
            </div>
            <p>
              {finished
                ? '배선과 검사를 마친 웨이퍼에서 양품을 골라 기판에 접합하고, 전극을 연결한 뒤 봉지했습니다.'
                : currentNote(m)}
            </p>
          </div>
        </div>
        <div className="phData" key={k + kind + String(tab) + String(info)}>
          {!tab && kind === 'process' && (
            <div className="infoToggle">
              <button className={!explain ? 'active' : ''} onClick={() => guide(false)}>
                공정 현황
              </button>
              <button className={explain ? 'active' : ''} onClick={() => guide(true)}>
                단계별 해설
              </button>
            </div>
          )}
          {tab ? (
            <div className="phSource">
              <h3>공개 조건과 적용 범위</h3>
              {robot && (
                <>
                  <strong>이송 원리 · US 7246985 B2</strong>
                  <p>
                    FOUP, 얼라이너, 로드 록, 진공 로봇 사이의 이송 원리를 참조했습니다. 로봇 대수와 위치, 동작
                    시간은 시연용입니다.
                  </p>
                  <div className="phUrl">https://patents.google.com/patent/US7246985B2</div>
                </>
              )}
              {kind !== 'process' && !robot && (
                <p>추가 공정은 교육용 그림입니다. 아래 수치는 베이의 대표 설비에만 적용됩니다.</p>
              )}
              <strong>{p.source}</strong>
              <p>{p.evidence}</p>
              <p>{p.caveat}</p>
              <div className="phUrl">{p.url}</div>
              <div className="phExplain">
                <Info size={16} />
                표에 표시되는 변화값, 단계 순서와 재생 시간은 학습용으로 구성했습니다. 실제 설비와 연결되지
                않으며 운전 설정용으로 사용할 수 없습니다.
              </div>
              <button onClick={() => show(false)}>
                <ArrowLeft size={17} />
                시연으로 돌아가기
              </button>
            </div>
          ) : info ? (
            <>
              <Detail m={m} end={finished} />
              {robot && (
                <div className="detailsList">
                  {(robot.out ? [1, 5, 6.55, 8.4, 11.5] : [1, 4.4, 7, 9.3, 11.6, 14.3]).map((sec, i) => (
                    <button
                      key={i}
                      className={robot.step === (robot.out ? i + 6 : i) ? 'active' : ''}
                      onClick={() => seek(m.clip.start + sec)}
                    >
                      <span>{two(i + 1)}</span>
                      {transferLabels[robot.out ? i + 6 : i][0]}
                    </button>
                  ))}
                </div>
              )}
              {finished && (
                <button className="replayAll" onClick={toggle}>
                  처음부터 다시 보기
                </button>
              )}
            </>
          ) : (
            <>
              <div className="phTitle">
                <h3>공정 현황</h3>
                <span>모의 신호</span>
              </div>
              <div className="phCols">
                <span>항목</span>
                <span>현재값</span>
                <span>참고값</span>
              </div>
              <div className="phSignals">
                {sig.map((a, j) => (
                  <button key={j} onClick={() => choose(j)} className={j === slot ? 'sel' : ''}>
                    <span>{a.name}</span>
                    <b>
                      {fmt(a.value, a.places)} <small>{a.unit}</small>
                    </b>
                    <span>{a.ref}</span>
                  </button>
                ))}
              </div>
              <div className="phTrace">
                <div>
                  <Activity size={15} />
                  {which.name}
                  <span>
                    {fmt(which.value, which.places)} {which.unit}
                  </span>
                </div>
                <svg
                  viewBox="0 0 302 75"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={which.name + ' 시연 추세'}
                >
                  {[9, 37, 65].map((y) => (
                    <path key={y} d={'M2 ' + y + ' H299'} stroke="var(--c-line)" strokeDasharray="3 3" />
                  ))}
                  <defs>
                    <clipPath id="nowClip">
                      <rect width={cx} height="75" />
                    </clipPath>
                  </defs>
                  <path d={path} fill="none" stroke="var(--c-dot)" strokeWidth="1.5" strokeDasharray="4 2" />
                  <g clipPath="url(#nowClip)">
                    <path d={path + ' L299,65 H2 Z'} fill="color-mix(in srgb,var(--c-accent) 12%,transparent)" />
                    <path d={path} stroke="var(--c-accent)" strokeWidth="2.3" fill="none" />
                  </g>
                  <path d={'M' + cx + ' 1V73'} stroke="var(--c-muted)" />
                  <circle
                    cx={cx}
                    cy={65 - 56 * clamp(which.value / which.max)}
                    r="3.7"
                    fill="var(--c-accent)"
                    stroke="#fff"
                  />
                </svg>
                <div className="phTicks">
                  <span>0 s</span>
                  <span>5</span>
                  <span>10</span>
                  <span>15</span>
                  <span>20</span>
                  <span>25 s</span>
                </div>
              </div>
              <button className="phInline" onClick={() => show(true)}>
                <Info size={15} />
                {
                  [
                    '직선부 인상 실험 범위',
                    '건식 열산화 실험 예시',
                    '광학계 공개 사양',
                    '300 mm 식각 실험 범위',
                    '5인치 실험 · 반응 간격 5.08 mm',
                    '3인치 연마 실험 예시',
                    '판정은 가상 데이터',
                    '위치와 동작은 가상 데이터',
                  ][k]
                }
                <ChevronRight size={16} />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="phLinks">
        {learn && <button onClick={learn}>따라 배우기</button>}
        {!fabHost.solo && (
          <button onClick={() => lesson(k)}>학습 화면으로</button>
        )}
        <button aria-pressed={tab} onClick={() => show(!tab)}>
          {tab ? '시연으로 돌아가기' : '공개 자료'}
        </button>
      </div>
      <div className="phPlayer">
        <button
          className="phPlay"
          onClick={toggle}
          title={complete ? '다시 재생' : playing ? '일시정지' : '재생'}
          aria-label={complete ? '다시 재생' : playing ? '일시정지' : '재생'}
        >
          {complete ? (
            <RotateCcw size={18} />
          ) : playing ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
        </button>
        <button title="처음으로" onClick={() => seek(0)}>
          <RotateCcw size={17} />
        </button>
        <span className="phTime">
          {fmtTime(position)} <em>/ {fmtTime(end)}</em>
        </span>
        <input
          aria-label="시연 시간"
          type="range"
          min="0"
          max={end}
          step=".01"
          value={position}
          onChange={(e) => seek(+e.target.value)}
          style={{
            background:
              'linear-gradient(to right,var(--c-accent) ' +
              (position / end) * 100 +
              '%,var(--c-line) ' +
              (position / end) * 100 +
              '%)',
          }}
        />
        <button title="반복 재생" aria-pressed={repeat} onClick={() => loop(!repeat)}>
          <Repeat2 size={19} />
        </button>
        <select value={speed} aria-label="시연 배속" onChange={(e) => rate(+e.target.value)}>
          {[0.25, 0.5, 1, 1.5, 2, 4, 6, 8, 12].map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
        <span className="phSim">
          {complete ? '시연 완료' : Math.ceil((end - position) / speed) + '초 남음'} · 모의 시간
        </span>
      </div>
    </dialog>
  )
}
