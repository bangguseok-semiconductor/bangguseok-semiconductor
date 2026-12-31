import { Tour } from './Tour.tsx'
import React, { useState as state, useRef, useMemo, useEffect } from 'react'
import { fabHost, findDialog, realTarget } from './host.ts'
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Box,
  ChevronDown,
  ChevronRight,
  Check,
  ChartNoAxesCombined,
  CircleHelp,
  Factory,
  Focus,
  GraduationCap,
  Layers3,
  Pause,
  Play,
  Minus,
  Plus,
  RotateCcw,
  Scan,
  Settings2,
  ShieldCheck,
  Tags,
  Waypoints,
  Route,
  Maximize,
  Minimize,
  Footprints,
  Slice,
  Mouse,
  MousePointer2,
  Move3D,
  Orbit,
  Rotate3d,
  X,
  Component,
  ArrowLeft,
  BookMarked,
  Undo2,
  Wrench,
  Timer,
  ScanLine,
  SlidersHorizontal,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Expand,
  PanelRightClose,
  PanelRightOpen,
  Move,
  Info,
  LayoutGrid,
} from 'lucide-react'
import { tools, get, floors, steps, utilities } from './data.ts'
import { make, defaults, type View } from './mesh.ts'
import { home } from './render.ts'
import { series, reading, metrics, signals, faults, detect, faultTool } from './sim.ts'
import { Stage, Preview } from './Stage.tsx'
import { Walk } from './Walk.tsx'
import { aux, seq, lineup, order } from './line.ts'
import { runs } from './motion.ts'
import { Sheets } from './Sheets.tsx'
import { LineNav, lineExit } from './LineNav.tsx'
const colors = ['#f2862b', '#8fb7ff', '#ffd08a', '#46e4b0']
export function Graph({
  data,
  color,
  big = false,
  baseline,
}: {
  data: number[]
  color: string
  big?: boolean
  baseline?: number[]
}) {
  const all = baseline ? data.concat(baseline) : data,
    lo = Math.min(...all),
    hi = Math.max(...all),
    range = Math.max(hi - lo, 0.00001)
  const w = big ? 480 : 94,
    h = big ? 134 : 33
  const line = (v: number[]) =>
    v
      .map(
        (n, i) =>
          (i ? 'L' : 'M') +
          ((i * w) / (v.length - 1)).toFixed(1) +
          ' ' +
          (h * 0.87 - ((n - lo) / range) * h * 0.73).toFixed(1),
      )
      .join('')
  const uid = React.useId()
  return (
    <svg
      className={big ? 'biggraph' : 'spark'}
      width={w}
      height={h}
      viewBox={'0 0 ' + w + ' ' + h}
      preserveAspectRatio="none"
      aria-label="시계열 변화"
    >
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {big &&
        [20, 52, 84, 116].map((y) => (
          <path key={y} d={'M0 ' + y + 'h480'} stroke="#384857" strokeDasharray="3 5" />
        ))}
      <path d={line(data) + ' L' + w + ' ' + h + 'L0 ' + h + 'Z'} fill={'url(#' + uid + ')'} />
      {baseline && <path d={line(baseline)} stroke="#9daec2" strokeDasharray="5 4" fill="none" />}
      <path d={line(data)} stroke={color} strokeWidth={big ? 2 : 1.45} fill="none" strokeLinejoin="round" />
    </svg>
  )
}
function Thumb({ i }: { i: number }) {
  const row = (x: number, y: number, w: number, d: number, h: number, col: string, key: number) => (
    <g key={key} transform={'translate(' + x + ',' + y + ')'}>
      <path d={`M0 0 l${w} ${w * 0.48} v${h} l-${w} -${w * 0.48}Z`} fill={col} />
      <path d={`M${w} ${w * 0.48} l${d} -${d * 0.48} v${h} l-${d} ${d * 0.48}Z`} fill="#477392" />
      <path d={`M0 0 l${d} -${d * 0.48} ${w} ${w * 0.48} -${d} ${d * 0.48}Z`} fill="#cbdeec" />
    </g>
  )
  return (
    <svg className="thumb" viewBox="0 0 62 52">
      {row(1, 29, 30, 30, 4, '#6587a7', 0)}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((j) => {
        const x = j % 3,
          z = Math.floor(j / 3),
          h = [5, 11, 8, 13, 9][i] + ((j * 3 + i) % 4)
        return row(
          23 + x * 9 - z * 9,
          20 + 4.35 * (z + x) - h,
          7,
          7,
          h,
          i === 1 && j % 3 === 1 ? '#53dfec' : i === 2 ? '#719fd2' : '#93b3cf',
          j + 1,
        )
      })}
      {i === 2 && (
        <path d="m7 21 22 11 25-12m-47 5 22 11 25-12" stroke="#4edde5" strokeWidth="2" fill="none" />
      )}
      {i === 0 &&
        [0, 1, 2, 3].map((j) => (
          <ellipse
            key={j}
            cx={31 + (j % 2) * 12 - Math.floor(j / 2) * 12}
            cy={12 + 6 * ((j % 2) + Math.floor(j / 2))}
            rx="4.5"
            ry="2.3"
            fill="#37536b"
          />
        ))}
    </svg>
  )
}
const init: View = {
  floor: 1,
  id: 'PECVD-300',
  detail: false,
  part: '',
  removed: [],
  exploded: 0,
  xray: false,
  cut: false,
  oht: true,
  utility: -1,
}
const titles = ['3D 뷰', '1인칭', 'X-Ray', '단면도', '분해도']
type AppProps = {
  start: 'line' | 'sim' | 'trouble' | 'analysis' | 'tools'
  onExit: () => void
  onLesson: (bay: number) => void
  onDiagnosis: (code: string, name: string) => void
}
export function App({ start, onExit, onLesson, onDiagnosis }: AppProps) {
  lineExit.go = onExit
  const [v, update] = state(init),
    [cam, setCam] = state(home()),
    [labels, setLabels] = state(true),
    [sheet, openSheet] = state({ line: 0, sim: 0, trouble: 2, analysis: 3, tools: 4 }[start]),
    [paused, pause] = state(false),
    [speed, change] = state(1),
    [tick, clock] = state(0),
    [left, collapse] = state(false),
    [right, hide] = state(false),
    [wide, expand] = state(false),
    [fault, alarm] = state(-1),
    [stamp, since] = state(-1),
    [lesson, learn] = state(0),
    [metric, monitor] = state(0),
    [mobile, pop] = state(0)
  const [walk, roam] = state(start === 'sim' ? 'sim' : 'enter')
  const [tour, showTour] = state(false),
    [bay, setBay] = state(-1)
  const [answers, answer] = state<Record<number, number>>({})
  /* 공정 학습은 방구석 반도체 학습 화면에서 이어 가요. 세정 · 계측처럼 화면이 없는 공정은 여기서 읽어요. */
  function open(i: number) {
    openSheet(i)
  }
  function learnBay(i: number) {
    if (i >= 0 && i < 8) onLesson(i)
    else {
      learn(Math.max(0, i))
      openSheet(1)
    }
  }
  const time = useRef(0),
    model = useMemo(() => make(v), [v])
  const eq = get(v.id),
    bad = fault >= 0 && v.id === faultTool(fault),
    zone = floors[v.floor],
    mode = cam.walk ? 1 : v.exploded ? 4 : v.xray ? 2 : v.cut ? 3 : 0,
    utility = utilities[v.utility]
  const patch = (p: Partial<View>) => update((prev) => ({ ...prev, ...p }))
  function select(id: string, detail = false, cut = false, part = '', route = false) {
    showTour(false)
    roam('')
    const tool = get(id)
    if (!tool) return
    if (aux(id)) detail = false
    if (detail || v.detail || v.floor !== tool.floor) setCam({ ...home(), pitch: detail ? 0.4 : 0.61 })
    update({ ...init, id, detail, cut, part, floor: route && tool.step >= 0 ? 1 : tool.floor, oht: v.oht })
    open(0)
    pop(0)
    hide(false)
  }
  function selectMode(i: number) {
    if (i === 1) {
      roam('enter')
      return
    }
    setCam({ ...home(), pitch: v.detail ? 0.37 : 0.61 })
    patch({ cycle: undefined, cut: i === 3, xray: i === 2, exploded: i === 4 ? 1 : 0, part: '', removed: [] })
  }
  function training(f: number) {
    alarm(f)
    since(tick - 15)
    if (f !== -1) {
      select(faultTool(f))
    }
  }
  function zoom(k: number) {
    setCam({ ...cam, zoom: Math.min(4.5, Math.max(0.4, cam.zoom * k)) })
  }
  function pick(id: string) {
    if (id === 'OHT') {
      pause(false)
      roam('oht')
      return
    }
    if (id.startsWith('LP:') || id.startsWith('POD:')) {
      select(lineup(v.id)[+id.split(':')[1]], false, false, '', true)
      pause(false)
      roam('oht')
      return
    }
    if (id === 'utility') {
      open(7)
      return
    }
    if (v.detail) {
      patch({ part: id })
      if (window.innerWidth <= 960) pop(2)
    } else if (v.id === id) select(id, true, false, '', v.floor === 1)
    else select(id, false, false, '', v.floor === 1)
  }
  useEffect(() => {
    let id = 0,
      pt = performance.now(),
      whole = -1
    function loop(now: number) {
      const dt = Math.min(0.2, (now - pt) * 0.001)
      pt = now
      if (!paused && !fabHost.asleep) time.current += dt * speed
      if (whole !== Math.floor(time.current)) {
        whole = Math.floor(time.current)
        clock(whole)
      }
      id = requestAnimationFrame(loop)
    }
    loop(pt)
    return () => cancelAnimationFrame(id)
  }, [paused, speed])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (fabHost.asleep || (tour && !sheet)) return
      if (
        e.key !== 'Escape' &&
        (realTarget(e) instanceof HTMLSelectElement || realTarget(e) instanceof HTMLInputElement)
      )
        return
      if (e.key === 'Escape') {
        if (sheet) open(0)
        else if (mobile) pop(0)
        else if (walk) return
        else if (cam.walk) selectMode(0)
        else if (wide) expand(false)
        else if (v.detail) select(v.id, false, false, '', v.floor === 1)
        else if (v.utility >= 0) patch({ utility: -1 })
      }
      if (e.code === 'Space' && !sheet && !(realTarget(e) instanceof HTMLButtonElement)) {
        e.preventDefault()
        pause(!paused)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  fabHost.nav = (id) => {
    if (id === 'studio') {
      roam('')
      showTour(true)
    } else if (id === 'map') {
      roam('')
      select('PECVD-300')
      setCam(home())
    } else if (id === 'learn') learnBay(Math.max(0, eq.step))
    else open({ trouble: 2, analysis: 3, tools: 4 }[id as 'tools'])
  }
  useEffect(() => fabHost.onWalkView?.(!!walk), [walk])
  const rows = metrics(eq.step, v.floor)
  if (bad && !rows.includes(faults[fault][2])) rows.unshift(faults[fault][2])
  const fmt = (n: number) => ('0' + Math.floor(n)).slice(-2)
  const rate = [0.5, 1, 2, 4]
  return (
    <div
      className={
        'app ' +
        (wide ? 'wide ' : '') +
        (left ? 'leftoff ' : '') +
        (right ? 'rightoff ' : '') +
        'mob' +
        mobile
      }
    >
      {tour ? (
        <Tour
          bay={bay}
          setBay={setBay}
          modal={!!sheet}
          open={(i) => {
            if (i === 1) learnBay(Math.max(0, bay))
            else open(i)
          }}
          run={(op, i, name) => {
            const detail = op === 'detail' || op === 'explode'
            select(order[i], detail, detail, name || '', true)
            setCam({ ...home(), pitch: detail ? 0.38 : 0.58 })
            expand(false)
            if (op === 'explode') patch({ exploded: 1, cut: false })
            if (['enter', 'station', 'oht'].includes(op)) {
              roam(op)
              pause(false)
            }
          }}
        />
      ) : (
        <>
          {!walk && (
            <header className="tHead">
              <LineNav
                view="map"
                go={(id) => {
                  if (id === 'walk') roam('enter')
                  else if (id === 'studio') {
                    roam('')
                    showTour(true)
                  } else {
                    select('PECVD-300')
                    setCam(home())
                    patch({ utility: -1 })
                    expand(false)
                  }
                }}
                menu={(n) => (n === 1 ? learnBay(Math.max(0, eq.step)) : open(n))}
              />
              <div className="headtools">
                {fault >= 0 && (
                  <button className="warnIcon" title="진행 중인 진단" onClick={() => open(2)}>
                    <AlertTriangle size={17} />
                  </button>
                )}
                <span className={'run ' + (paused ? 'stop' : '')}>
                  <i />
                  {paused ? '일시정지' : '시뮬레이션 중'}
                </span>
                <button title="도움말 및 교육용 고지" onClick={() => open(5)}>
                  <CircleHelp size={21} />
                </button>
              </div>
            </header>
          )}
          <main>
            {walk ? (
              <Walk
                v={v}
                time={time}
                start={walk}
                paused={paused}
                pause={pause}
                speed={speed}
                changeSpeed={() => change(rate[(rate.indexOf(speed) + 1) % rate.length])}
                menu={(n, i) => {
                  if (n === 1) learnBay(i)
                  else open(n)
                }}
                lesson={learnBay}
                studio={(i) => {
                  setBay(i)
                  showTour(true)
                  roam('')
                }}
                resume={() => pause(false)}
                exit={(id, detail, part) => {
                  setCam(home())
                  select(id, detail, !!part, part, true)
                }}
              />
            ) : (
              <>
                <div className="gridback" />
                <div className="scene">
                  <Stage
                    v={v}
                    model={model}
                    labels={labels}
                    time={time}
                    onPick={pick}
                    camera={cam}
                    setCamera={setCam}
                  />
                </div>
                <div className="mode strip">
                  {titles.map((name, i) =>
                    (i === 4 && !v.detail) || (i === 1 && (v.detail || v.floor !== 1)) ? null : (
                      <button key={i} className={mode === i ? 'active' : ''} onClick={() => selectMode(i)}>
                        {React.createElement([Box, Footprints, Scan, Slice, Component][i], { size: 17 })}
                        {name}
                      </button>
                    ),
                  )}
                  {v.floor === 1 && !v.detail && (
                    <button
                      onClick={() => {
                        pause(false)
                        roam('oht')
                      }}
                    >
                      <Route size={17} />
                      FOUP 반송
                    </button>
                  )}
                </div>
                {v.detail && (
                  <button className="return" onClick={() => select(v.id, false, false, '', v.floor === 1)}>
                    <ArrowLeft size={17} />
                    {zone[0]}으로
                  </button>
                )}
                <button
                  className="reopen l"
                  title="FAB 구조 열기"
                  onClick={() => {
                    collapse(false)
                    pop(mobile === 1 ? 0 : 1)
                  }}
                >
                  <PanelLeftOpen size={19} />
                </button>
                <button
                  className="reopen r"
                  title="설비 정보 열기"
                  onClick={() => {
                    hide(false)
                    pop(mobile === 2 ? 0 : 2)
                  }}
                >
                  <PanelRightOpen size={19} />
                </button>
                {mobile !== 0 && <div className="shield" onClick={() => pop(0)} />}
                <aside className="left">
                  <section className="panel floors">
                    <h3>
                      <Layers3 />
                      FAB 구조
                      <button
                        className="end"
                        title="왼쪽 패널 접기"
                        onClick={() => {
                          collapse(true)
                          pop(0)
                        }}
                      >
                        <PanelLeftClose />
                      </button>
                    </h3>
                    <div className="floorlist">
                      {floors.slice(0, 5).map(([name, en], i) => (
                        <button
                          className={'floor ' + (i === v.floor ? 'current' : '')}
                          key={name}
                          onClick={() => {
                            select(defaults[i])
                            setCam(home())
                          }}
                        >
                          <Thumb i={i} />
                          <span>
                            {name}
                            <small>{en}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                    <button className="labs" onClick={() => open(6)}>
                      <Factory size={16} />
                      별도 교육 구역
                      <ChevronRight className="end" size={15} />
                    </button>
                  </section>
                  <section className="panel options">
                    <h3>
                      <Settings2 />
                      표시 설정
                    </h3>
                    {['설비 라벨', 'OHT 경로', '유틸리티 배관'].map((s, i) => (
                      <button
                        key={s}
                        disabled={v.detail || (i === 1 && v.floor !== 1)}
                        onClick={() => {
                          if (i === 0) setLabels(!labels)
                          else if (i === 1) patch({ oht: !v.oht })
                          else if (utility) patch({ utility: -1 })
                          else {
                            open(7)
                            pop(0)
                          }
                        }}
                      >
                        {React.createElement([Tags, Route, Waypoints][i], { size: 16 })}
                        {s}
                        <span
                          className={
                            'switch end ' +
                            (!v.detail && [labels, v.oht && v.floor === 1, !!utility][i] ? 'on' : '')
                          }
                        />
                      </button>
                    ))}
                  </section>
                </aside>
                <aside className="right panel">
                  <h3>
                    <Box />
                    {v.detail ? '설비 탐색' : '설비 정보'}
                    <button
                      className="end"
                      title="오른쪽 패널 접기"
                      onClick={() => {
                        hide(true)
                        pop(0)
                      }}
                    >
                      <PanelRightClose />
                    </button>
                  </h3>
                  <div className="info">
                    {!v.detail && (
                      <button
                        className="preview"
                        onClick={() => {
                          if (!aux(v.id)) select(v.id, true, false, '', v.floor === 1)
                        }}
                        title={aux(v.id) ? '업데이트 예정' : '3D 설비 확대'}
                      >
                        <Preview id={v.id} />
                        <Expand className="corner" size={16} />
                      </button>
                    )}
                    <div className="titleline">
                      <button onClick={() => open(4)}>
                        {v.id}
                        <ChevronDown size={16} />
                      </button>
                      {!aux(v.id) && (
                        <span className={'badge ' + (bad ? 'bad' : '')}>
                          <i />
                          {bad ? '경보' : '정상'}
                        </span>
                      )}
                    </div>
                    <p className="caption">{eq.name}</p>
                    {utility && (
                      <div className="pipeinfo">
                        <button onClick={() => open(7)} style={{ color: utility[4] }}>
                          <Waypoints size={16} />
                          {utility[0]}
                          <ChevronDown size={14} />
                        </button>
                        <p>
                          {utility[1]} → {utility[2]} · {utility[3]}
                        </p>
                        <small>가상 전달량 {(71 + 3 * Math.cos(tick * 0.4)).toFixed(1)}% · 개념 경로</small>
                      </div>
                    )}
                    {aux(v.id) ? (
                      <div className="parts">
                        <b>
                          {zone[0]} · {zone[1]}
                        </b>
                        <p>{zone[2]}</p>
                        <div className="upcoming">부대설비 상세 · 업데이트 예정</div>
                      </div>
                    ) : v.detail ? (
                      <div className="parts">
                        <p>{eq.desc}</p>
                        {runs(v) && (
                          <button
                            className="cycle secondary"
                            onClick={() => {
                              if (v.cycle !== undefined) {
                                patch({ cycle: undefined })
                                return
                              }
                              pause(false)
                              setCam({ ...home(), pitch: 0.28, zoom: 0.9 })
                              patch({
                                cycle: time.current,
                                part: '',
                                removed: [],
                                cut: true,
                                xray: false,
                                exploded: 0,
                              })
                            }}
                          >
                            {v.cycle === undefined ? (
                              <>
                                <Play size={15} />
                                작동 원리 재생
                              </>
                            ) : (
                              <>
                                <RotateCcw size={15} />
                                작동 실습 종료
                              </>
                            )}
                          </button>
                        )}
                        <div className="subhead">
                          <Component size={17} />
                          구성 부품 <span className="end">{model.parts.length}개</span>
                        </div>
                        {mode === 4 && (
                          <label>
                            분해 간격
                            <input
                              type="range"
                              min=".1"
                              max="1.3"
                              step=".1"
                              value={v.exploded}
                              onChange={(e) => patch({ exploded: +e.target.value })}
                            />
                          </label>
                        )}
                        <div className="partlist">
                          {model.parts.map((n) => (
                            <button
                              key={n}
                              className={v.part === n ? 'chosen' : ''}
                              onClick={() => patch({ part: n })}
                            >
                              {n}
                              <span className="end">
                                {v.removed.includes(n) ? '분리됨' : v.part === n ? <Check size={16} /> : null}
                              </span>
                            </button>
                          ))}
                        </div>
                        {v.part && (
                          <button
                            className="secondary"
                            onClick={() =>
                              patch({
                                removed: v.removed.includes(v.part)
                                  ? v.removed.filter((n) => n !== v.part)
                                  : v.removed.concat(v.part),
                              })
                            }
                          >
                            {v.part} {v.removed.includes(v.part) ? '조립' : '분리'}
                          </button>
                        )}
                        {v.removed.length > 0 && (
                          <button className="secondary" onClick={() => patch({ removed: [] })}>
                            모두 조립
                          </button>
                        )}
                        {!mode && (
                          <button className="secondary" onClick={() => selectMode(3)}>
                            내부 구조 보기
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="readings">
                        <div className="subhead">
                          <Activity size={17} />
                          실시간 센서
                          <button
                            title="센서 추이 보기"
                            className="end"
                            onClick={() => {
                              monitor(rows[0])
                              open(3)
                            }}
                          >
                            <ChartNoAxesCombined size={17} />
                          </button>
                        </div>
                        {rows.slice(0, 4).map((r, i) => {
                          const [n, u, , , precision] = signals[r],
                            val = reading(r, tick, bad ? fault : -1, stamp)
                          return (
                            <button
                              className="meter"
                              key={r}
                              onClick={() => {
                                monitor(r)
                                open(3)
                              }}
                            >
                              <span>
                                <small>{n}</small>
                                <b>{val.toFixed(precision)}</b> <em>{u}</em>
                              </span>
                              <Graph
                                color={detect(r, val) ? '#ff7768' : colors[i]}
                                data={series(r, tick, bad ? fault : -1, stamp, 38)}
                              />
                            </button>
                          )
                        })}
                      </div>
                    )}
                    {bad && (
                      <button className="alert" onClick={() => open(2)}>
                        <AlertTriangle size={16} />
                        SIM-{faults[fault][0]}-001 · 진단
                      </button>
                    )}
                    {!aux(v.id) && (
                      <button
                        className="primary detail"
                        onClick={() => {
                          if (v.detail) {
                            if (eq.step < 0) open(4)
                            else learnBay(eq.step)
                          } else select(v.id, true, false, '', v.floor === 1)
                        }}
                      >
                        {v.detail ? <BookOpen size={18} /> : <Box size={18} />}
                        {v.detail ? (eq.step >= 0 ? '관련 공정 학습' : '설비 사전') : '설비 상세 보기'}
                      </button>
                    )}
                  </div>
                </aside>
                <div className="camera strip">
                  <button title="기본 시점" onClick={() => setCam(home())}>
                    <Focus />
                  </button>
                  <button title="90도 회전" onClick={() => setCam({ ...cam, yaw: cam.yaw + Math.PI / 2 })}>
                    <Rotate3d />
                  </button>
                  <span className="divider" />
                  <button disabled={cam.walk} title="축소" onClick={() => zoom(0.83)}>
                    <Minus />
                  </button>
                  <span>{Math.round(cam.zoom * 100)}%</span>
                  <button disabled={cam.walk} title="확대" onClick={() => zoom(1.2)}>
                    <Plus />
                  </button>
                  <span className="divider" />
                  <button title={wide ? '패널 표시' : '화면 확장'} onClick={() => expand(!wide)}>
                    {wide ? <Minimize /> : <Maximize />}
                  </button>
                </div>
                <svg className="axis" width="94" height="87" viewBox="-45 -46 90 85">
                  {['X', 'Y', 'Z'].map((n, i) => {
                    const a = cam.yaw + (i === 2 ? Math.PI / 2 : 0),
                      x = i === 1 ? 0 : Math.cos(a) * 29,
                      y = i === 1 ? -30 : Math.sin(a) * 22,
                      col = ['#ff8587', '#4ae8b3', '#67aaff'][i]
                    return (
                      <g key={i}>
                        <path d={'M0 0L' + x + ' ' + y} stroke={col} strokeWidth="1.6" />
                        <circle cx={x} cy={y} r="3" fill={col} />
                        <text fill={col} x={x * 1.4} y={y * 1.38 + 4} textAnchor="middle">
                          {n}
                        </text>
                      </g>
                    )
                  })}
                  <circle r="4" fill="#dfeaff" />
                </svg>
              </>
            )}
          </main>
          {/* 장비 하나를 볼 때는 아래 안내 줄 없이 장비에만 집중하게 해요 */}
          {!walk && !v.detail && (
            <footer>
              <div className="player">
                <button className="pause" title={paused ? '재생' : '일시정지'} onClick={() => pause(!paused)}>
                  {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
                </button>
                <button
                  title="시간 및 이상 상태 초기화"
                  onClick={() => {
                    time.current = 0
                    clock(0)
                    alarm(-1)
                    if (v.cycle !== undefined) patch({ cycle: 0 })
                  }}
                >
                  <RotateCcw size={17} />
                </button>
                <button
                  className="speed"
                  onClick={() => change(rate[(rate.indexOf(speed) + 1) % rate.length])}
                  title="재생 속도 변경"
                >
                  {speed}×
                </button>
                <span>
                  {fmt(tick / 3600)}:{fmt((tick / 60) % 60)}:{fmt(tick % 60)}
                </span>
              </div>
              <div className="guide">
                {walk ? (
                  '1인칭 · Esc로 전경 복귀'
                ) : (
                  <>
                    <MousePointer2 />
                    드래그로 회전
                    <Mouse />
                    휠로 확대·축소
                    <Move />
                    우클릭 이동
                  </>
                )}
              </div>
              <button className="notice" onClick={() => open(5)}>
                <ShieldCheck size={16} />
                교육용 가상 데이터
              </button>
            </footer>
          )}
        </>
      )}
      {sheet > 0 && (
        <Sheets
          {...{
            sheet,
            open,
            select,
            v,
            patch,
            answers,
            answer,
            lesson,
            learn,
            tick,
            metric,
            monitor,
            fault,
            training,
            stamp,
            solved: onDiagnosis,
          }}
        />
      )}
    </div>
  )
}
