import { Tour, partInfo } from './Tour.tsx'
import { partNote } from './partNote.ts'
import React, { useState as state, useRef, useMemo, useEffect } from 'react'
import { fabHost, findDialog, opened, realTarget } from './host.ts'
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
import { tools, english, get, floors, steps, utilities } from './data.ts'
import { make, defaults, type View } from './mesh.ts'
import { home } from './render.ts'
import { series, reading, metrics, signals, faults, detect, faultTool } from './sim.ts'
import { Stage, Preview } from './Stage.tsx'
import { Walk } from './Walk.tsx'
import { aux, seq, lineup, order } from './line.ts'
import { runs } from './motion.ts'
import { body, standAt } from './journey.ts'
import { Duty } from './Duty.tsx'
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
const titles = ['겉모습', '1인칭', '투시', '속 보기', '분해']
/* 확대 비율: 누르면 숫자를 바로 적을 수 있어요. 40~600%를 벗어나면 끝값으로 맞춰요 */
function ZoomField({ zoom, set }: { zoom: number; set: (zoom: number) => void }) {
  const [text, write] = state<string | null>(null),
    done = () => {
      const n = parseFloat((text ?? '').replace(/[^\d.]/g, ''))
      if (Number.isFinite(n)) set(Math.min(600, Math.max(40, n)) / 100)
      write(null)
    }
  return (
    <input
      className="zoomField"
      inputMode="numeric"
      aria-label="확대 비율"
      data-tip="확대 비율"
      value={text ?? Math.round(zoom * 100) + '%'}
      onFocus={(e) => {
        write(String(Math.round(zoom * 100)))
        const el = e.currentTarget
        requestAnimationFrame(() => el.select())
      }}
      onChange={(e) => write(e.target.value)}
      onBlur={done}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') {
          e.stopPropagation()
          write(null)
          requestAnimationFrame(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
        }
      }}
    />
  )
}
type AppProps = {
  start: 'line' | 'sim' | 'trouble' | 'analysis' | 'tools'
  onExit: () => void
  onDiagnosis: (code: string, name: string) => void
}
export function App({ start, onExit, onDiagnosis }: AppProps) {
  lineExit.go = onExit
  const [v, update] = state(init),
    [cam, setCam] = state(home()),
    [labels, setLabels] = state(true),
    [partNames, setPartNames] = state(false),
    /* 분해해서 떼어 낸 부품 수. -1은 모두 떼어 낸 처음 모습 */
    [loose, setLoose] = state(-1),
    [goal, setGoal] = state(-1),
    [dock, setDock] = state<'' | 'fab' | 'view'>(''),
    [sheet, openSheet] = state({ line: 0, sim: 0, trouble: 0, analysis: 0, tools: 4 }[start]),
    /* 작업 태블릿: 이상 대응은 여기서, 데이터 분석은 사무실 모니터부터 */
    [duty, setDuty] = state<'' | 'home' | 'alarms' | 'free'>(start === 'trouble' ? 'alarms' : start === 'analysis' ? 'free' : ''),
    /* 설비 사전에서 온 화면인지. 사전으로 돌아가는 단추를 보여 줘요 */
    [fromDict, setFromDict] = state(false),
    [paused, pause] = state(false),
    [speed, change] = state(1),
    [tick, clock] = state(0),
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
  /* 공정 학습은 그 공정의 장비를 보면서 해요. 세정 · 계측처럼 단계가 없는 공정은 여기서 읽어요. */
  function open(i: number) {
    if (i === 2) {
      setDuty('alarms')
      return
    }
    if (i === 4) setFromDict(false)
    openSheet(i)
  }
  function learnBay(i: number) {
    if (i >= 0 && i < 8) select(order[i], true)
    else {
      learn(Math.max(0, i))
      openSheet(1)
    }
  }
  const time = useRef(0),
    /* 멀리 떨어지는(바깥쪽) 부품부터 차례로 떼어요 */
    takeOff = useMemo(() => (v.detail && v.exploded ? Object.entries(make({ ...v, apart: undefined, part: '', removed: [] }).dirs!) : []).filter(([, d]) => d > 0.05).sort((a, b) => b[1] - a[1]).map(([n]) => n), [v.id, v.detail, v.exploded]),
    model = useMemo(() => {
      if (!v.detail || !v.exploded || loose < 0) return make(v)
      const apart = Object.fromEntries(takeOff.map((n, i) => { const u = Math.max(0, Math.min(1, loose - i)); return [n, u * u * (3 - 2 * u)] }))
      return make({ ...v, apart })
    }, [v, loose, takeOff])
  useEffect(() => setGoal(-1), [v.id])
  useEffect(() => {
    if (goal < 0 || !v.exploded) return setLoose(-1)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setLoose(goal)
    let id = 0,
      prev = performance.now(),
      at = Math.max(0, loose)
    const run = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000)
      if (dt >= 0.03) {
        prev = now
        const rate = Math.max(2.2, Math.abs(goal - at) * 1.1) * dt
        at = at < goal ? Math.min(goal, at + rate) : Math.max(goal, at - rate)
        setLoose(at)
      }
      if (at !== goal) id = requestAnimationFrame(run)
    }
    id = requestAnimationFrame(run)
    return () => cancelAnimationFrame(id)
  }, [goal, v.exploded])
  const eq = get(v.id),
    bad = fault >= 0 && v.id === faultTool(fault),
    zone = floors[v.floor],
    mode = cam.walk ? 1 : v.exploded ? 4 : v.xray ? 2 : v.cut ? 3 : 0,
    utility = utilities[v.utility]
  const patch = (p: Partial<View>) => update((prev) => ({ ...prev, ...p }))
  /* 장비 화면에서 뒤로 가면 들어온 곳(1인칭 라인 또는 3D 전경)으로 돌아가요 */
  const cameFrom = useRef<'walk' | 'map'>('walk')
  function select(id: string, detail = false, cut = false, part = '', route = false) {
    if (detail && !v.detail) cameFrom.current = walk ? 'walk' : 'map'
    setDock('')
    showTour(false)
    roam('')
    const tool = get(id)
    if (!tool) return
    if (aux(id)) detail = false
    if (detail || v.detail || v.floor !== tool.floor) setCam({ ...home(), pitch: detail ? 0.4 : 0.61 })
    update({ ...init, id, detail, cut: cut && !detail, exploded: detail && (part || opened.has(id) || order[tool.step] !== id) ? 1 : 0, part, floor: route && tool.step >= 0 ? 1 : tool.floor, oht: v.oht })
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
    if (i === 4) {
      setLoose(0)
      setGoal(99)
    }
    patch({ play: false, cycle: undefined, cut: i === 3, xray: i === 2, exploded: i === 4 ? 1 : 0, part: '', removed: [] })
  }
  function training(f: number) {
    alarm(f)
    since(tick - 15)
    if (f !== -1) {
      select(faultTool(f))
    }
  }
  function zoom(k: number) {
    setCam({ ...cam, zoom: Math.min(6, Math.max(0.4, cam.zoom * k)) })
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
      if (fabHost.asleep || duty || (tour && !sheet)) return
      const at = realTarget(e)
      if (
        (e.key !== 'Escape' && (at instanceof HTMLSelectElement || at instanceof HTMLInputElement)) ||
        /* 메모를 쓰는 중이거나 학습 패널 안에서는 라인 단축키가 끼어들지 않아요 */
        (at instanceof HTMLElement && at.closest('input,textarea,[contenteditable=true],.equip-study'))
      )
        return
      if (e.key === 'Escape') {
        if (sheet) open(0)
        else if (dock) setDock('')
        else if (mobile) pop(0)
        else if (walk) return
        else if (cam.walk) selectMode(0)
        else if (v.detail) fabHost.equip?.back()
        else if (wide) expand(false)
        else if (v.utility >= 0) patch({ utility: -1 })
      }
      if (e.code === 'Space' && !sheet && !v.detail && !(realTarget(e) instanceof HTMLButtonElement)) {
        e.preventDefault()
        pause(!paused)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const toDict = () => {
    setFromDict(false)
    openSheet(4)
  }
  fabHost.nav = (id) => {
    setFromDict(false)
    if (id === 'studio') {
      roam('')
      showTour(true)
    } else if (id === 'map') {
      roam('')
      select('PECVD-300')
      setCam(home())
    } else if (id === 'learn') learnBay(Math.max(0, eq.step))
    else if (id === 'sim') fabHost.playAll?.()
    else if (id === 'trouble') setDuty('home')
    else if (id === 'analysis') setDuty('free')
    else open(4)
  }
  useEffect(() => fabHost.onWalkView?.(!!walk), [walk])
  /* 장비 하나를 볼 때: 설명은 바깥의 학습 패널(왼쪽 단계 · 부품, 오른쪽 메모)이 맡아요 */
  const solo = v.detail && !walk && !tour
  fabHost.setWide = expand
  fabHost.equip = {
    back: () => {
      if (fromDict) return toDict()
      const id = v.id
      if (cameFrom.current === 'walk' && eq.step >= 0) {
        update({ ...init, id, oht: v.oht })
        expand(false)
        roam('station')
      } else select(id, false, false, '', v.floor === 1)
    },
    play: () => {
      if (!v.cut) setCam({ ...home(), yaw: standAt(eq.step), pitch: 0.37 })
      patch({ play: true, cycle: undefined, cut: true, xray: false, exploded: 0, part: '', removed: [] })
    },
    explode: () => {
      setCam({ ...home(), pitch: 0.4 })
      setGoal(-1)
      patch({ play: false, cycle: undefined, cut: false, xray: false, exploded: 1, removed: [] })
    },
    part: (part) => patch({ part }),
    process: (k) => select(order[k], true),
    cycle: () => {
      if (v.cycle !== undefined) return patch({ cycle: undefined })
      pause(false)
      setCam({ ...home(), pitch: 0.28, zoom: 0.9 })
      patch({ cycle: time.current, play: false, part: '', removed: [], cut: true, xray: false, exploded: 0 })
    },
    list: () => open(4),
    diagnose: () => open(2),
    read: () => {
      learn(8)
      openSheet(1)
    },
  }
  useEffect(() => {
    fabHost.onEquip?.(
      solo
        ? {
            id: v.id,
            name: eq.name,
            desc: eq.desc,
            step: eq.step,
            acts: order[eq.step] === v.id,
            parts: v.play ? body(eq.step, false).parts : model.parts,
            part: v.part,
            note: partInfo[v.part] ?? partNote[v.part] ?? '',
            removed: v.removed,
            exploded: v.exploded,
            playing: !!v.play,
            cycle: runs(v) && order[eq.step] !== v.id ? v.cycle !== undefined : null,
            dict: fromDict,
            alert: bad ? 'SIM-' + faults[fault][0] + '-001' : '',
          }
        : null,
    )
  }, [solo, v, model, bad, fromDict])
  useEffect(() => () => fabHost.onEquip?.(null), [])
  const rows = metrics(eq.step, v.floor)
  if (bad && !rows.includes(faults[fault][2])) rows.unshift(faults[fault][2])
  const fmt = (n: number) => ('0' + Math.floor(n)).slice(-2)
  const rate = [0.5, 1, 2, 4]
  return (
    <div
      className={
        'app ' +
        (wide ? 'wide ' : '') +
        (solo ? 'equip ' : 'docked ') +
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
          {!walk && !v.detail && (
            <header className="tHead">
              <LineNav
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
                tablet={() => setDuty('home')}
                busy={!!duty}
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
                    labels={v.detail ? partNames : labels}
                    time={time}
                    onPick={pick}
                    camera={cam}
                    setCamera={setCam}
                  />
                </div>
                <div className="mode strip">
                  {titles.map((name, i) =>
                    (i === 4 && !v.detail) || (i === 2 && v.detail) || (i === 1 && (v.detail || v.floor !== 1)) ? null : (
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
                  {v.detail && (
                    <button className="nameSwitch" role="switch" aria-checked={partNames} onClick={() => setPartNames(!partNames)}>
                      부품 이름
                      <span className={'switch ' + (partNames ? 'on' : '')} />
                    </button>
                  )}
                </div>
                {v.detail && mode === 4 && takeOff.length > 0 && (() => {
                  const all = takeOff.length,
                    n = goal < 0 ? all : Math.min(all, goal),
                    to = (i: number) => {
                      if (loose < 0) setLoose(all)
                      setGoal(Math.max(0, Math.min(all, i)))
                      if (v.part) patch({ part: '' })
                    }
                  return (
                    <div className="takeOff" role="group" aria-label="분해와 조립">
                      <button disabled={n === 0} onClick={() => to(n - 1)}>끼우기</button>
                      <span aria-live="polite"><b>{n ? takeOff[n - 1] : '모두 조립했어요'}</b><small>{n} / {all}</small></span>
                      <button disabled={n === all} onClick={() => to(n + 1)}>떼어 내기</button>
                      <button onClick={() => to(n === all ? 0 : all)}>{n === all ? '모두 조립' : '모두 분해'}</button>
                    </div>
                  )
                })()}
                {/* FAB 구조 · 표시 설정은 작은 아이콘 두 개로 접어 두고, 누를 때만 펼쳐요 */}
                {dock && <div className="dockShade" onClick={() => setDock('')} />}
                <div className="dock">
                  <button
                    title="FAB 구조"
                    aria-label="FAB 구조"
                    aria-expanded={dock === 'fab'}
                    onClick={() => setDock(dock === 'fab' ? '' : 'fab')}
                  >
                    <Layers3 size={18} />
                  </button>
                  {!v.detail && <button
                    title="표시 설정"
                    aria-label="표시 설정"
                    aria-expanded={dock === 'view'}
                    onClick={() => setDock(dock === 'view' ? '' : 'view')}
                  >
                    <Settings2 size={18} />
                  </button>}
                  {dock === 'fab' && (
                    <div className="dockPop" role="menu" aria-label="FAB 구조">
                      {floors.slice(0, 5).map(([name, en], i) => (
                        <button
                          key={name}
                          role="menuitem"
                          className={i === v.floor ? 'on' : ''}
                          aria-current={i === v.floor || undefined}
                          onClick={() => {
                            select(defaults[i])
                            setCam(home())
                          }}
                        >
                          {name}
                          <small>{en}</small>
                        </button>
                      ))}
                      <button
                        role="menuitem"
                        className="line"
                        onClick={() => {
                          setDock('')
                          open(6)
                        }}
                      >
                        다른 공장
                      </button>
                    </div>
                  )}
                  {dock === 'view' && (
                    <div className="dockPop" role="group" aria-label="표시 설정">
                      {['설비 라벨', 'OHT 경로', '유틸리티 배관']
                        .filter((_, i) => i !== 1 || v.floor === 1)
                        .map((s) => {
                          const on = { '설비 라벨': labels, 'OHT 경로': v.oht, '유틸리티 배관': !!utility }[s]
                          return (
                            <button
                              key={s}
                              role="switch"
                              aria-checked={!!on}
                              onClick={() => {
                                if (s === '설비 라벨') setLabels(!labels)
                                else if (s === 'OHT 경로') patch({ oht: !v.oht })
                                else if (utility) patch({ utility: -1 })
                                else {
                                  setDock('')
                                  open(7)
                                }
                              }}
                            >
                              {s}
                              <span className={'switch end ' + (on ? 'on' : '')} />
                            </button>
                          )
                        })}
                    </div>
                  )}
                </div>
                {!v.detail && <button
                  className="reopen r"
                  title="설비 정보 열기"
                  onClick={() => {
                    hide(false)
                    pop(mobile === 2 ? 0 : 2)
                  }}
                >
                  <PanelRightOpen size={19} />
                </button>}
                {mobile !== 0 && <div className="shield" onClick={() => pop(0)} />}
                {!v.detail && <aside className="right panel">
                  <h3>
                    <Box />
                    설비 정보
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
                    <button
                      className="preview"
                      onClick={() => {
                        if (!aux(v.id)) select(v.id, true, false, '', v.floor === 1)
                      }}
                      title={aux(v.id) ? eq.name : '장비 배우기'}
                    >
                      <Preview id={v.id} />
                      <Expand className="corner" size={16} />
                    </button>
                    <div className="titleline">
                      <button onClick={() => open(4)}>
                        {eq.name}
                        <ChevronDown size={16} />
                      </button>
                      {!aux(v.id) && (
                        <span className={'badge ' + (bad ? 'bad' : '')}>
                          <i />
                          {bad ? '경보' : '정상'}
                        </span>
                      )}
                    </div>
                    <p className="caption">{english[v.id]}</p>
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
                        <p>{eq.desc}</p>
                        <b>{zone[0]}</b>
                        <p>{zone[2]}</p>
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
                        onClick={() => select(v.id, true, false, '', v.floor === 1)}
                      >
                        <Box size={18} />
                        장비 배우기
                      </button>
                    )}
                  </div>
                </aside>}
                <div className="camera strip">
                  <button aria-label="기본 시점" data-tip="기본 시점" onClick={() => setCam(home())}>
                    <Focus />
                  </button>
                  <button aria-label="회전" data-tip="회전" onClick={() => setCam({ ...cam, yaw: cam.yaw + Math.PI / 2 })}>
                    <Rotate3d />
                  </button>
                  <span className="divider" />
                  <button disabled={cam.walk} aria-label="축소" data-tip="축소" onClick={() => zoom(0.83)}>
                    <Minus />
                  </button>
                  <ZoomField zoom={cam.zoom} set={(zoom) => setCam({ ...cam, zoom })} />
                  <button disabled={cam.walk} aria-label="확대" data-tip="확대" onClick={() => zoom(1.2)}>
                    <Plus />
                  </button>
                  <span className="divider" />
                  <button aria-label={wide ? '패널 열기' : '전체 화면'} data-tip={wide ? '패널 열기' : '전체 화면'} onClick={() => (v.detail ? fabHost.toggleWide?.() : expand(!wide))}>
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
      {duty && <Duty at={duty} close={() => setDuty('')} tools={() => openSheet(4)} solved={onDiagnosis} />}
      {fromDict && !sheet && !duty && !v.detail && !walk && (
        <button className="toDict" onClick={toDict}>
          <ArrowLeft size={18} />
          설비 사전으로 돌아가기
        </button>
      )}
      {sheet > 0 && (
        <Sheets
          {...{
            sheet,
            open,
            select: (...a: Parameters<typeof select>) => {
              select(...a)
              if (sheet === 4) setFromDict(true)
            },
            alone: start === 'tools' ? onExit : undefined,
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
