import { keyParts, learnWhat } from './partRole.ts'
import { DutyIcon } from './Duty.tsx'
import { ScreenSheet } from './ScreenSheet.tsx'
import { PlayBar } from './PlayBar.tsx'
import { PlanMap } from './PlanMap.tsx'
import { fabHost, findDialog, realTarget } from './host.ts'
import { SoundButton, useRoom, ohtSound, quiet } from './sound.tsx'
import { optics, lighting } from './optical.ts'
import { Minus, Pause, Play, Plus, X } from 'lucide-react'
import { ProcessHMI } from './ProcessHMI.tsx'
import { Stick } from '../../Stick'
import React, { useRef, useState, useEffect, useMemo } from 'react'
import * as T from 'three'
import { make, type View } from './mesh.ts'
import { get } from './data.ts'
import { station, seq, lineup, names, order, slide, canStand, carrier, period } from './line.ts'
import { profiles } from './process.ts'
import { journey, workTime, type Flow } from './journey.ts'
import { enterSay, workSay, microSay, leaveSay, goSay, type Say } from './tale.ts'
import { DIVE, dive } from './dive.ts'
import { Micro, type Zoom } from './Micro.tsx'
import { gpuWalk } from './gpu.ts'
import { dressLine } from './lineDress.ts'
import { home, draw, bake, frameProjection, type Camera } from './render.ts'
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
/* 공정마다 한 줄 설명 */
const intro = [
  '실리콘을 녹여 기둥으로 키우고, 얇게 잘라 웨이퍼를 만들어요.',
  '뜨거운 관 안에서 웨이퍼 겉에 산화막을 길러요.',
  '빛으로 회로 그림을 웨이퍼에 옮겨요.',
  '가려지지 않은 실리콘을 플라즈마로 깎아 내요.',
  '얇은 막을 쌓고, 전기 성질을 바꾸는 이온을 넣어요.',
  '금속 길을 채우고 겉을 평평하게 갈아요.',
  '바늘을 대서 칩 하나하나가 제대로 움직이는지 재요.',
  '좋은 칩만 골라 기판에 붙이고 감싸요.',
]
const cap = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
/* 운반 설명: 통이 오고 → 꺼내 넣고 → 안에서 공정 → 다시 담고 → 다음 공정으로. 장면마다 제목 하나와 설명 하나만 보여 줘요 */
export const REST = 5.5
export const stay = (k: number) => {
  const go = k === 0 ? 3 : k === 3 || k === 4 ? 9.5 : k === 1 ? 9 : 7,
    work = [17, 12, 16.5, 12, 12, 13, 14, 12][k] + DIVE,
    back = k === 7 ? 4 : k === 3 || k === 4 ? 9.5 : k === 1 ? 9 : 7
  return { go, work, back, all: go + work + back }
}
/* 잉곳은 키운 뒤에 자르는 시간이 따로 있어요 */
const CUT = 7.5
/** 공정 시간 안에서 웨이퍼 속을 크게 보는 순간 */
export const zoomAt = (k: number, h: number) => {
  const { go, work } = stay(k)
  return dive(k, h - go, work - DIVE - (k === 0 ? CUT : 0))
}
/** 통을 내려놓은 뒤 머문 시간(h) → 웨이퍼 여정의 지금 순간 */
export function flowAt(k: number, h: number): Flow {
  const { go, work, back } = stay(k)
  if (h < go) return { k, stage: 'in', p: h / go }
  if (h < go + work) {
    const u = zoomAt(k, h).clock,
      run = work - DIVE - (k === 0 ? CUT : 0)
    return u < run ? { k, stage: 'run', p: 0, t: workTime(k, u / run) } : { k, stage: 'slice', p: (u - run) / CUT }
  }
  return { k, stage: 'out', p: Math.min(1, (h - go - work) / back) }
}
const beatAt = (k: number, t: number, h: number) => {
  const { go, work, all } = stay(k)
  return t < REST - 0.3 ? 0 : h >= all || t > REST + 0.2 ? 4 : h < go ? 1 : h < go + work ? 2 : 3
}
/** 장면마다 얼마나 지났는지(0~1) */
const beatSpans = (k: number): [string, number][] => {
  const { go, work, back } = stay(k)
  return [['통 내려놓기', REST], ['웨이퍼 꺼내기', go], [names[k], work], ['웨이퍼 다시 담기', back], ['다음 장비로 옮기기', period - REST]]
}
const story = (step: number, beat: number, part = -1): Say =>
  beat === 0
    ? { title: step ? '웨이퍼 통이 도착해요' : '웨이퍼 통이 와요', body: '천장 운반차가 통을 장비 앞 받침대에 내려놓아요. 통 하나에 웨이퍼가 25장까지 들어가요.' }
    : beat === 1
      ? enterSay[step]
      : beat === 2
        ? part < 0
          ? workSay[step]
          : microSay[step][part]
        : beat === 3
          ? leaveSay(step)
          : goSay(step)
/* 장비 안을 들여다보는 자리 [눈, 보는 곳]. 장비 앞쪽이 +z인 좌표예요 */
type Look = [number, number, number, number, number, number]
const doorway: Look = [1.3, 2.45, 3.9, 0, 1.1, 0.95]
const inside: Look[] = [
  [0.4, 2.3, 2.55, -0.47, 1.62, -0.4],
  [0.35, 2.35, 2.2, -0.42, 1.95, -0.45],
  [0.0, 2.1, 1.7, -0.42, 1.32, -0.5],
  [0.34, 1.98, -0.12, 0.0, 1.38, -1.78],
  [0.22, 1.96, -0.1, 0.6, 1.38, -1.76],
  [0.55, 2.25, 1.95, 0.1, 1.24, -0.25],
  [0.72, 1.86, 1.62, 0.1, 1.83, -0.12],
  [0.25, 2.2, 2.0, -0.04, 1.32, 0.14],
]
const smooth = (x: number, a: number, b: number) => {
  const u = cap((x - a) / (b - a), 0, 1)
  return u * u * u * (u * (u * 6 - 15) + 10)
}
/** 통을 따라가던 눈이 웨이퍼를 따라 장비 안으로 들어갔다가 다시 나와요 */
export function witness(k: number, h: number, c: Camera, phone: boolean): Camera {
  const { go, work, all } = stay(k),
    near = smooth(h, 0, 2) * (1 - smooth(h, all - 1.8, all)),
    deep = smooth(h, go - 1.6, go + 0.9) * (1 - smooth(h, go + work - 0.8, go + work + 1.4))
  if (near <= 0) return c
  const s = station(k),
    look = doorway.map((a, i) => a + (inside[k][i] - a) * deep),
    put = (x: number, y: number, z: number) => [s.x + x * s.side, y, s.z + z * s.side]
  const eye = put(look[0], look[1], look[2]),
    aim = put(look[3], look[4], look[5])
  const cp = Math.cos(c.pitch),
    far = 3
  const was = [c.at[0] - Math.sin(c.yaw) * cp * far, c.at[1] - Math.sin(c.pitch) * far, c.at[2] - Math.cos(c.yaw) * cp * far]
  const at = c.at.map((a, i) => a + (eye[i] - a) * near) as [number, number, number],
    to = was.map((a, i) => a + (aim[i] - a) * near)
  const dx = to[0] - at[0],
    dz = to[2] - at[2]
  return {
    ...c,
    at,
    yaw: Math.atan2(-dx, -dz),
    pitch: -Math.atan2(to[1] - at[1], Math.hypot(dx, dz)),
    zoom: c.zoom + ((phone ? 0.72 : 1.02) - c.zoom) * near,
  }
}
function facing(i: number, action: string): Camera {
  const { x, side, angle } = station(i)
  if (action === 'enter')
    return { ...home(), walk: true, at: [-7.55, 1.62, 1.18], yaw: -1.245, pitch: -0.061, zoom: 1.27 }
  if (action === 'oht')
    return {
      ...home(),
      walk: true,
      at: [x - 1.12 * side, 1.61, 1.45 * side],
      yaw: angle - 0.282,
      pitch: -0.22,
      zoom: 0.965,
    }
  return {
    ...home(),
    walk: true,
    at: [x, 1.63, action === 'open' ? -0.98 * side : 1.07 * side],
    yaw: angle,
    pitch: i === 0 ? -0.136 : action === 'open' ? 0.087 : 0.025,
    zoom: action === 'open' ? 0.946 : 1.04,
  }
}
/* 웨이퍼 통을 따라가는 자리: 통로를 나란히 걸으며 통을 화면 가운데에 둬요 */
export function chase(run: ReturnType<typeof carrier>, phone = false): Camera {
  const way = Math.cos(run.angle),
    x = cap(run.x - way * 1.35, -9, 9),
    z = -run.z * 0.46,
    y = 1.62,
    dx = run.x - x,
    dz = run.z - z,
    down = 1 - (run.bottom - 0.96) / 1.76
  return {
    ...home(),
    walk: true,
    at: [x, y, z],
    yaw: Math.atan2(-dx, -dz),
    pitch: -Math.atan2(run.bottom + 0.34 - y, Math.hypot(dx, dz)) - 0.05,
    zoom: (phone ? 0.95 : 1.12) + 0.26 * down,
  }
}
type Props = {
  /** 작업 태블릿 꺼내기 */
  tablet: () => void
  /** 태블릿이나 사무실 화면을 보는 중 */
  busy: boolean
  v: View
  time: React.RefObject<number>
  start: string
  exit: (id: string, detail?: boolean, part?: string) => void
  studio: (i: number) => void
  resume: () => void
  paused: boolean
  pause: (p: boolean) => void
  speed: number
  changeSpeed: () => void
  menu: (n: number, i: number) => void
  lesson: (bay: number) => void
}
export function Walk({
  tablet,
  busy,
  v,
  time,
  start,
  exit,
  resume,
  studio,
  paused,
  pause,
  speed,
  changeSpeed,
  menu,
  lesson,
}: Props) {
  useRoom()
  const runAudio = useRef(!paused)
  runAudio.current = !paused
  const list = useMemo(() => lineup(v.id), [v.id])
  const init = start === 'enter' || start === 'sim' ? 1 : seq(v.id)
  const [near, focus] = useState(init),
    [access, reveal] = useState(-1),
    [useGPU, accelerate] = useState(() => !!document.createElement('canvas').getContext('webgl2'))
  const [quality] = useState(1),
    [, report] = useState('이동 중')
  const precision = useRef<HTMLCanvasElement>(null)
  const camera = useRef(facing(init, start === 'sim' ? 'enter' : start))
  const [active, control] = useState(start === 'sim' ? 8 : -1),
    namesBar = useRef<HTMLDivElement>(null)
  const operating = useRef(start === 'sim' ? 8 : -1)
  /* 운반 따라가기: 켜면 1.8초에 걸쳐 통 옆으로 가서 붙어요 */
  const [following, setFollowing] = useState(start === 'oht'),
    follow = useRef<{ t: number; len: number; zoom: number; from: Camera; last: number; dx: number; dy: number; bay: number; held: number } | null>(null),
    /* 겉면을 걷어 낸 장비. 그만 보면 천천히 다시 닫혀요 */
    hatch = useRef<{ flow: Flow; cut: number } | null>(null),
    [scene, setScene] = useState({ step: 0, beat: 0, part: -1 }),
    /* 웨이퍼 속 크게 보기: 지금 공정과 시각 */
    zoomed = useRef<Zoom | null>(null),
    soonZoom = useRef(0),
    sceneNow = useRef(scene),
    gauge = useRef<((k: number, u: number) => void) | null>(null)
  function chaseOn() {
    halt()
    if (access >= 0) reveal(-1)
    if (operating.current >= 0) closeProcess()
    /* 보고 있던 장비부터 시작해요. 통이 바로 앞 공정에서 건너오는 순간부터 */
    tr.current = (near * period - 1.5 - time.current) % 112
    const run = carrier((time.current + tr.current + 1120) % 112),
      to = chase(run),
      from = camera.current
    /* 멀리 있으면 천천히 다가가요 */
    follow.current = {
      t: 0,
      len: 1.8 + Math.hypot(to.at[0] - from.at[0], to.at[2] - from.at[2]) / 7,
      zoom: 1,
      from,
      last: time.current,
      dx: 0,
      dy: 0,
      bay: run.step,
      /* 앞 공정은 이미 끝내고 건너오는 중이에요. 그 장비 앞에서는 멈추지 않아요 */
      held: Infinity,
    }
    setScene((sceneNow.current = { step: near, beat: 0, part: -1 }))
    setFollowing(true)
    resume()
  }
  function chaseOff() {
    if (!follow.current) return
    follow.current = null
    setFollowing(false)
  }
  /* 재생바에서 고른 순간으로 바로 가요 */
  function seek(k: number, x: number) {
    const fo = follow.current
    if (!fo) return
    k = (k + 8) % 8
    const { all } = stay(k),
      at = cap(x, 0, 1) * (period + all),
      h = cap(at - REST, 0, all),
      t = Math.min(period - 0.05, at < REST ? at : REST + Math.max(0, at - REST - all) + (h >= all ? 0.01 : 0))
    tr.current = (k * period + t - time.current) % 112
    fo.held = h
    fo.bay = k
    fo.t = 1
    fo.last = time.current
    fo.dx = fo.dy = 0
  }
  /* 끝내면 지금 보던 공정 장비 앞으로 돌아가요 */
  function leaveChase() {
    if (follow.current) jump(near)
  }
  useEffect(() => {
    if (start === 'oht') chaseOn()
  }, [])
  fabHost.readScreen = () => setReading(order[near] === list[near] ? near : 0)
  fabHost.goBay = (k) => jump(k)
  useEffect(() => () => void (fabHost.goBay = fabHost.readScreen = undefined), [])
  useEffect(() => {
    fabHost.onFollow?.(following)
    if (!following) return
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopImmediatePropagation()
      leaveChase()
    }
    window.addEventListener('keydown', esc, true)
    return () => {
      window.removeEventListener('keydown', esc, true)
      fabHost.onFollow?.(false)
    }
  }, [following, near])
  const stick = useRef({ x: 0, y: 0 })
  const engine = useRef<ReturnType<typeof gpuWalk> | null>(null)
  const keys = useRef(new Set<string>()),
    tr = useRef(start === 'oht' ? init * period - 1.5 - time.current : start === 'enter' || start === 'sim' ? 14.68 - time.current : 0)
  const root = useRef<HTMLDivElement>(null),
    base = useRef<HTMLCanvasElement>(null),
    foreground = useRef<HTMLCanvasElement>(null),
    plate = useRef<(HTMLButtonElement | null)[]>([])
  const pick = useRef<(x: number, y: number) => string>(() => '')
  const shifts = useRef([0, 0])
  const pointer = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null)
  const opts: View = useMemo(
    () => ({
      ...v,
      fp: true,
      access,
      detail: false,
      xray: false,
      cut: false,
      exploded: 0,
      utility: -1,
      part: '',
      oht: true,
    }),
    [v, access],
  )
  const world = useMemo(() => dressLine(make(opts)), [opts])
  /* 조작 화면 8개의 자리 */
  const monitors = useMemo(
    () => Array.from({ length: 8 }, (_, i) => world.pieces.find((p) => p.finish === i + 1)?.mat.elements.slice(12, 15) as [number, number, number] | undefined),
    [world],
  )
  /* 카메라 이동: 순간 이동 없이 통로를 따라 미끄러지듯 가요 */
  type Flight = { from: Camera; to: Camera; mid: [number, number]; t: number; len: number; out: boolean; must: boolean; done?: () => void }
  const flight = useRef<Flight | null>(null)
  if ((window as { __hold?: number }).__hold) Object.assign(window, { __walk: { follow, tr, time, hatch, camera, flight, facing } })
  function fly(to: Camera, o: { done?: () => void; len?: number; out?: boolean; must?: boolean } = {}) {
    if (flight.current?.must) return
    chaseOff()
    const from = camera.current
    if (calm()) {
      camera.current = to
      o.done?.()
      return
    }
    let yaw = to.yaw
    while (yaw - from.yaw > Math.PI) yaw -= Math.PI * 2
    while (from.yaw - yaw > Math.PI) yaw += Math.PI * 2
    const [x0, , z0] = from.at,
      [x1, , z1] = to.at,
      d = Math.hypot(x1 - x0, z1 - z0)
    let mid: [number, number] = [(x0 + x1) / 2, (z0 + z1) / 2]
    if (Array.from({ length: 24 }, (_, i) => (i + 1) / 25).some((u) => !canStand(x0 + (x1 - x0) * u, z0 + (z1 - z0) * u)))
      mid = [x0, z1 * 0.4]
    flight.current = {
      from,
      to: { ...to, yaw },
      mid,
      t: 0,
      len: o.len ?? cap(0.6 + d / 5.4 + Math.abs(yaw - from.yaw) * 0.24, 0.7, 2.8),
      out: !!o.out,
      must: !!o.must,
      done: o.done,
    }
  }
  function halt() {
    chaseOff()
    if (flight.current && !flight.current.must) flight.current = null
  }
  function jump(i: number, action = 'station') {
    if (action === 'oht') {
      chaseOn()
      return
    }
    focus(i)
    if (operating.current >= 0 && operating.current < 8 && operating.current !== i) {
      operating.current = i
      control(i)
    }
    /* 단면으로 바꾸는 건 도착해서 멈춘 뒤에 해요 */
    fly(facing(i, action), { done: () => reveal(action === 'open' ? i : -1) })
  }
  function startLine() {
    keys.current.clear()
    operating.current = 8
    control(8)
  }
  function launch(i: number) {
    if (list[i] !== order[i]) {
      exit(list[i], true)
      return
    }
    keys.current.clear()
    jump(i)
    operating.current = i
    control(i)
  }
  function closeProcess() {
    keys.current.clear()
    operating.current = -1
    control(-1)
  }
  /* 장비 배우기: 장비 앞으로 다가가면서 부품을 벌려 놓은 화면으로 넘어가요 */
  const opening = useRef(0)
  useEffect(() => () => clearTimeout(opening.current), [])
  function study() {
    if (opening.current) return
    keys.current.clear()
    const go = () => exit(list[near], true, '')
    if (calm()) return go()
    fly(facing(near, 'open'), { len: 0.6 })
    opening.current = window.setTimeout(go, 620)
  }
  function zoomBy(k: number) {
    if (follow.current) {
      follow.current.zoom = cap(follow.current.zoom * k, 0.65, 2)
      return
    }
    const c = flight.current?.to ?? camera.current
    fly({ ...c, zoom: cap(c.zoom * k, 0.65, 2.7) }, { len: 0.28, out: true })
  }
  useEffect(() => {
    fabHost.playAll = startLine
    fabHost.enter = () => {
      const c = facing(1, 'enter')
      camera.current = c
      focus(1)
      const [x, z] = slide(c.at[0], c.at[2], -Math.sin(c.yaw) * 1.3, -Math.cos(c.yaw) * 1.3)
      fly({ ...c, at: [x, c.at[1], z] }, { len: 1.7, out: true })
    }
    fabHost.leave = (done) => {
      closeProcess()
      flight.current = null
      fly(facing(1, 'enter'), { done, must: true })
    }
    return () => {
      fabHost.enter = fabHost.leave = fabHost.playAll = undefined
      fabHost.ready = false
    }
  }, [])
  /* 조작 화면 크게 보기 */
  const [reading, setReading] = useState(-1)
  const readTag = useRef<HTMLButtonElement>(null)
  function choose(key: string) {
    if (!key || follow.current) return
    if (key.startsWith('SCREEN:')) {
      focus(+key.slice(7))
      setReading(+key.slice(7))
      return
    }
    /* 부품은 눌러도 아무 창도 띄우지 않아요. 부품 설명은 장비 배우기에서 봐요 */
    if (list.includes(key)) launch(list.indexOf(key))
  }
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (
        fabHost.asleep ||
        findDialog('dialog:not(.processHMI)') ||
        realTarget(e) instanceof HTMLSelectElement ||
        (realTarget(e) instanceof HTMLInputElement && e.key.startsWith('Arrow'))
      ) {
        keys.current.clear()
        return
      }
      const k = e.code.startsWith('Key') ? e.code.slice(3).toLowerCase() : e.key.toLowerCase()
      if (e.type === 'keyup') {
        keys.current.delete(k)
        return
      }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) {
        e.preventDefault()
        /* 운반을 보는 동안은 실수로 눌러도 설명이 끊기지 않게 해요 */
        if (follow.current) return
        keys.current.add(k)
        halt()
        if (!e.repeat && k !== 'shift') {
          const c = camera.current,
            dx = +(k === 'd' || k === 'arrowright') - +(k === 'a' || k === 'arrowleft'),
            dz = +(k === 's' || k === 'arrowdown') - +(k === 'w' || k === 'arrowup')
          const [x, z] = slide(
            c.at[0],
            c.at[2],
            (dx * Math.cos(c.yaw) + dz * Math.sin(c.yaw)) * 0.058,
            (dz * Math.cos(c.yaw) - dx * Math.sin(c.yaw)) * 0.058,
          )
          if (x !== c.at[0] || z !== c.at[2]) camera.current = { ...c, at: [x, c.at[1], z] }
        }
      }
      if (!e.repeat) {
        if (k === 'f') launch(near)
        if (k === 'g') startLine()
        if (k === '0') jump(1, 'enter')
        if (k === 'e') study()
        if (k === 'o') (follow.current ? leaveChase : chaseOn)()
        if (/^[1-8]$/.test(k)) jump(+k - 1)
      }
    }
    const blur = () => {
      keys.current.clear()
      pointer.current = null
    }
    window.addEventListener('keydown', handle)
    window.addEventListener('keyup', handle)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', handle)
      window.removeEventListener('keyup', handle)
      window.removeEventListener('blur', blur)
    }
  }, [near, access])
  useEffect(() => {
    let gpu: ReturnType<typeof gpuWalk> | undefined
    const carModel = (sec: number) => {
      const h = hatch.current,
        m = make({ ...opts, car: sec, podless: !!h && !!follow.current })
      if (!h) return m
      /* 걷어 낸 장비의 속과 웨이퍼, 열린 통을 그 자리에 놓아요 */
      const s = station(h.flow.k),
        put = new T.Matrix4().makeRotationY(s.angle).setPosition(s.x, 0, s.z)
      /* 3D 가속이 없는 기기에서는 가벼운 기본 모형으로 */
      const scene = journey(h.flow, !!gpu)
      for (const p of scene.pieces) {
        if (!follow.current && p.key === 'FOUP') continue
        const own = /^(FOUP|웨이퍼)$/.test(p.key)
        m.pieces.push({ ...p, mat: p.mat.clone().premultiply(put), bay: own ? 0 : 99 })
      }
      if (follow.current)
        m.glow = scene.glow?.map((g) => {
          const at = new T.Vector3(...g.at).applyMatrix4(put)
          return { ...g, at: [at.x, at.y, at.z], power: g.power * (h.cut < 0.4 ? 1 : 0) }
        })
      return m
    }
    if (useGPU) {
      try {
        gpu = engine.current = gpuWalk(base.current!, world, opts)
      } catch {
        accelerate(false)
        return
      }
    }
    let geometry = gpu ? null : bake(world, opts),
      closed = false
    const ray = optics(precision.current!, world, '', gpu ? 0 : quality, report)
    let inRay = false
    const born = performance.now()
    let last = 0,
      prev = 0,
      drawn = 0,
      oldTime = -1,
      cam: Camera | undefined,
      frame = 0
    let fixed: ReturnType<typeof draw> | null = null,
      moving: ReturnType<typeof draw> | null = null
    const stable = base.current!,
      front = foreground.current!
    const fallback = () => {
      if (!closed) accelerate(false)
    }
    if (gpu) stable.addEventListener('webglcontextlost', fallback)
    lighting()
      .then(() => {
        if (closed) return
        if (!gpu && !geometry?.textured) geometry = bake(world, opts)
        cam = undefined
      })
      .catch(() => {})
    const pickBuffer = (x: number, y: number, b: typeof fixed) =>
      b ? b.keys[b.hit[Math.floor(x * b.w) + Math.floor(y * b.h) * b.w]] : ''
    pick.current = (x, y) =>
      ray.active()
        ? pickBuffer(x, y, moving) || ray.hit(x, y)
        : gpu
          ? gpu.pick(x, y)
          : pickBuffer(x, y, moving) || pickBuffer(x, y, fixed)
    let prevW = 0,
      prevH = 0,
      oldInner = -1,
      oldShift = [0, 0]
    const shift = shifts.current
    function loop(now: number) {
      frame = requestAnimationFrame(loop)
      const dt = Math.min(0.095, (now - last) / 1000)
      last = now
      if (!root.current) return
      const { clientWidth: w, clientHeight: h } = root.current
      if (!w || !h) return
      if (fabHost.asleep && fabHost.ready) {
        quiet()
        return
      }
      /* 조명까지 준비된 다음에 그려요. 그동안은 앞 장면이 그대로 남아 있어요 */
      if (gpu && !gpu.lit() && now - born < 4000) return
      const fo = follow.current
      if (fo) {
        fo.t = Math.min(1, fo.t + dt / fo.len)
        /* 다가가는 동안은 기다리고, 그 뒤로는 설명을 읽을 시간이 있게 0.6배로 */
        const gone = time.current - fo.last
        fo.last = time.current
        const was = carrier((time.current + tr.current + 1120) % 112)
        if (was.step !== fo.bay) {
          fo.bay = was.step
          fo.held = 0
        }
        if (gone > 0 && gone < 1) {
          /* 통을 내려놓으면 그 자리에 멈추고, 웨이퍼가 들어갔다 나올 때까지 기다려요 */
          const wait = fo.t < 0.85 ? 1 : was.t >= REST && fo.held < stay(was.step).all ? 1 : 0.2
          if (wait === 1 && fo.t >= 0.85) fo.held += gone
          tr.current = (tr.current - gone * wait) % 112
        }
        if (!pointer.current) {
          const back = Math.exp(-dt * 2.4)
          fo.dx *= back
          fo.dy *= back
        }
        const run = carrier((time.current + tr.current + 1120) % 112),
          to = witness(run.step, fo.held, chase(run, w < 700), w < 700),
          u = calm() ? 1 : fo.t * fo.t * fo.t * (fo.t * (fo.t * 6 - 15) + 10),
          p = fo.from,
          now = camera.current
        let yaw = to.yaw,
          base = p.yaw
        const seen = now.yaw - fo.dx
        while (yaw - seen > Math.PI) yaw -= Math.PI * 2
        while (seen - yaw > Math.PI) yaw += Math.PI * 2
        while (base - yaw > Math.PI) base -= Math.PI * 2
        while (yaw - base > Math.PI) base += Math.PI * 2
        const l = (a: number, b: number) => a + (b - a) * u
        camera.current = {
          ...to,
          at: [l(p.at[0], to.at[0]), l(p.at[1], to.at[1]), l(p.at[2], to.at[2])],
          yaw: l(base, yaw) + fo.dx,
          pitch: cap(l(p.pitch, to.pitch) + fo.dy, -1.33, 1.22),
          zoom: l(p.zoom, to.zoom * fo.zoom) * (1 + 0.35 * (zoomed.current?.open ?? 0)),
        }
        focus(run.t > 12 ? (run.step + 1) % 8 : run.step)
        const inHand = fo.held > 0 && fo.held < stay(run.step).all
        if (inHand) hatch.current = { flow: flowAt(run.step, fo.held), cut: 3.7 * (1 - smooth(fo.held, 0.1, 1.9) * (1 - smooth(fo.held, stay(run.step).all - 1.7, stay(run.step).all - 0.1))) }
        else hatch.current = null
        /* 3D 가속이 없는 기기에서는 겉면을 걷는 대신 속이 열린 장비로 바꿔 보여 줘요 */
        const bare = !gpu && hatch.current && hatch.current.cut < 1.8 ? run.step : -1
        if (!gpu && opts.access !== bare) reveal(bare)
        /* 다가오는 동안은 앞 공정이 아니라 도착할 공정을 말해요 */
        const coming = fo.held === Infinity,
          step = coming ? (run.step + 1) % 8 : run.step,
          beat = coming ? 0 : beatAt(run.step, run.t, fo.held)
        const look = beat === 2 ? zoomAt(step, fo.held) : null,
          part = look?.part ?? -1,
          old = sceneNow.current
        soonZoom.current = step
        zoomed.current = look && look.open > 0 ? { k: step, s: look.s, open: calm() ? 1 : look.open } : null
        if (beat !== old.beat || step !== old.step || part !== old.part) setScene((sceneNow.current = { step, beat, part }))
        gauge.current?.(step, coming ? 0 : (Math.min(run.t, REST) + Math.min(fo.held, stay(run.step).all) + Math.max(0, run.t - REST)) / (period + stay(run.step).all))
      }
      if (!fo && hatch.current) {
        hatch.current.cut += dt * 4.4
        if (hatch.current.cut > 3.75) hatch.current = null
      }
      gpu?.peel(hatch.current ? hatch.current.flow.k + 1 : 0, hatch.current?.cut ?? 9)
      const f = flight.current
      if (f) {
        f.t = Math.min(1, f.t + dt / f.len)
        const u = f.t,
          e = f.out ? 1 - (1 - u) ** 3 : u * u * u * (u * (u * 6 - 15) + 10),
          b = (a: number, m: number, z: number) => (1 - e) * (1 - e) * a + 2 * (1 - e) * e * m + e * e * z,
          l = (a: number, z: number) => a + (z - a) * e
        const [ax, ay, az] = f.from.at,
          [bx, by, bz] = f.to.at
        camera.current = {
          ...f.to,
          at: [b(ax, f.mid[0], bx), l(ay, by), b(az, f.mid[1], bz)],
          yaw: l(f.from.yaw, f.to.yaw),
          pitch: l(f.from.pitch, f.to.pitch),
          zoom: l(f.from.zoom, f.to.zoom),
        }
        if (u >= 1) {
          flight.current = null
          f.done?.()
        }
      }
      /* 배우기 창이 놓이는 쪽(넓은 화면 오른쪽 · 가로 휴대폰 오른쪽 · 세로 화면 아래)만큼 장면을 비켜요 */
      const side = h <= 500 && w > h
      const wantX = operating.current < 0 ? (fabHost.aside && w > 900 ? Math.min(300, w * 0.2) : 0) : side && w <= 900 ? w * 0.28 : w > 900 ? Math.min(560, Math.max(400, w * 0.36)) / 2 : 0,
        /* 운반 설명이 위에 있으니 장면은 그만큼 아래로 */
        wantY = operating.current >= 0 && w <= 900 && !side ? h * 0.3 : follow.current ? -Math.min(80, h * 0.1) : 0,
        ease = calm() ? 1 : 1 - Math.exp(-dt * 7)
      const moveS = Math.abs(wantX - shift[0]) + Math.abs(wantY - shift[1]) > 0.4
      shift[0] = moveS ? shift[0] + (wantX - shift[0]) * ease : wantX
      shift[1] = moveS ? shift[1] + (wantY - shift[1]) * ease : wantY
      const k = keys.current,
        sx = stick.current.x,
        sy = stick.current.y
      if (k.size || Math.hypot(sx, sy) > 0.08) {
        const dirX = +(k.has('d') || k.has('arrowright')) - +(k.has('a') || k.has('arrowleft')) + sx,
          dirZ = +(k.has('s') || k.has('arrowdown')) - +(k.has('w') || k.has('arrowup')) - sy
        if (dirX || dirZ) {
          if (sx || sy) halt()
          const a = camera.current.yaw,
            size = Math.hypot(dirX, dirZ),
            amount = (dt * (k.has('shift') || size > 1.38 && !k.size ? 4.6 : 2.6) * Math.min(1, size)) / size,
            [x, , z] = camera.current.at
          const nx = x + (dirX * Math.cos(a) + dirZ * Math.sin(a)) * amount,
            nz = z + (dirZ * Math.cos(a) - dirX * Math.sin(a)) * amount
          const [xx, zz] = slide(x, z, nx - x, nz - z)
          if (xx !== x || zz !== z) camera.current = { ...camera.current, at: [xx, camera.current.at[1], zz] }
          const side = Math.cos(a) > 0 ? 1 : -1,
            ix = cap(Math.round(xx / 5.5 + 1.5), 0, 3)
          const found = side === 1 ? ix : 7 - ix
          focus(found)
          if (access >= 0 && access !== found) {
            reveal(-1)
          }
        }
      }
      const t = (time.current + tr.current + 1120) % 112,
        c = camera.current
      ohtSound(t, c, runAudio.current && operating.current < 0)
      const changed = c !== cam || prevW !== w || prevH !== h || moveS || shift[0] !== oldShift[0] || shift[1] !== oldShift[1]
      oldShift = [shift[0], shift[1]]
      const warming = !!fabHost.asleep && !fabHost.ready
      const inner = hatch.current ? hatch.current.cut * 100 + hatch.current.flow.p * 7 + (hatch.current.flow.t ?? -1) : -1,
        acting = inner !== oldInner
      oldInner = inner
      if (!changed && !acting && t === oldTime && inRay === ray.active() && !gpu?.ready() && !warming) return
      /* 웨이퍼 속이 화면을 다 덮은 동안은 뒤쪽 장면을 그리지 않아요 */
      if ((zoomed.current?.open ?? 0) >= 1 && !warming) return
      if (!changed && !acting && inRay === ray.active() && now - prev < 32) return
      prev = now
      prevW = w
      prevH = h
      oldTime = t
      const run = carrier(t)
      if (changed) {
        if (inRay && gpu) front.getContext('2d')?.clearRect(0, 0, front.width, front.height)
        ray.move(c, w, h)
      }
      inRay = ray.active()
      // Present a complete background and matching foreground together in this RAF.
      const zLayer = ray.present()
      if (gpu && !zLayer) {
        try {
          gpu.render(c, carModel(t), w, h, changed, shift[0], shift[1])
          if (++drawn > 2) fabHost.ready = true
        } catch {
          accelerate(false)
          return
        }
      } else {
        const scale = Math.min(
          Math.max(1, devicePixelRatio || 1),
          1.5,
          2400 / w,
          Math.sqrt(2950000 / (w * h)),
        )
        const W = Math.max(1, Math.round(w * scale)),
          H = Math.max(1, Math.round(h * scale))
        if (changed && !gpu) {
          if (stable.width !== W || stable.height !== H) {
            stable.width = W
            stable.height = H
          }
          const ctx = stable.getContext('2d')!
          ctx.clearRect(0, 0, W, H)
          fixed = draw(ctx, world, opts, c, geometry!)
        }
        const resolution = Math.min(1.5, 2400 / w, Math.sqrt(2600000 / (w * h)))
        const fw = Math.round(w * resolution),
          fh = Math.round(h * resolution)
        if (front.width !== fw || front.height !== fh) {
          front.width = fw
          front.height = fh
        }
        const car = carModel(t)
        moving = draw(front.getContext('2d')!, car, opts, c, bake(car, opts), zLayer || fixed || undefined)
      }
      if (changed) {
        const { project } = frameProjection(world, opts, c, w, h)
        const points = plate.current
          .map((node, i) => {
            const s = station(i)
            const [x, y, z] = project(
              s.x + [0.86, 0.77, 0.1, 0.132, 0, 0.19, 0.27, 0.29][i] * s.side,
              [3.27, 2.84, 2.96, 2.89, 2.78, 2.76, 3.01, 2.93][i],
              s.z + 1.83 * s.side,
            )
            return { node, i, x: x - shift[0], y: y - shift[1], z }
          })
          .sort((a, b) => b.z - a.z)
        /* 지금 서 있는 장비의 조작 화면 아래에 단추 하나 */
        const tag = readTag.current,
          m = monitors[+(tag?.dataset.bay ?? -1)]
        if (tag && m) {
          const [x, y, z] = project(m[0], m[1] - 0.44, m[2]),
            mx = x - shift[0],
            px = cap(mx, 60, w - 60),
            py = y - shift[1],
            on = z > 0.1 && mx > 8 && mx < w - 8 && py > 88 && py < h - 190
          /* 휴대폰의 둥근 조작 원과 겹치면 숨겨요 */
          const pad = tag.parentElement?.parentElement?.querySelector<HTMLElement>('.ov-stick')
          const hit = !!pad && pad.offsetWidth > 0 && Math.abs(px - pad.offsetLeft - pad.offsetWidth / 2) < pad.offsetWidth / 2 + 48 && Math.abs(py - pad.offsetTop - pad.offsetHeight / 2) < pad.offsetHeight / 2 + 32
          tag.style.visibility = on && !hit ? 'inherit' : 'hidden'
          if (on) tag.style.transform = `translate(-50%,-50%) translate(${px}px,${py}px)`
        }
        const used: { x: number; y: number; w: number }[] = []
        for (const { node, i, x, y, z } of points) {
          if (!node) continue
          const scale = cap(z * 3.94, 0.72, 1.04),
            half = 64 * scale
          const visible =
            z > 0.048 &&
            z < 0.99 &&
            x > half &&
            x < w - half &&
            y > 88 &&
            y < h - 200 &&
            !used.some((u) => Math.abs(u.x - x) < u.w + half + 10 && Math.abs(u.y - y) < 56)
          node.style.display = visible ? 'flex' : 'none'
          if (visible) {
            node.style.transform =
              'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'
            used.push({ x, y, w: half })
          }
        }
        if (!k.size && !flight.current && !follow.current && operating.current < 0 && access < 0 && c !== cam && cam && Math.abs(c.yaw - cam.yaw) > 0.0001) {
          const candidates = points.filter((p) => p.z > 0.085 && Math.abs(p.x - w / 2) < w * 0.39)
          const best = candidates.sort(
            (a, b) => Math.abs(a.x - w / 2) + 20 / a.z - Math.abs(b.x - w / 2) - 20 / b.z,
          )[0]
          if (best) focus(best.i)
        }
      }
      cam = c
    }
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      closed = true
      quiet()
      ray.dispose()
      front.getContext('2d')?.clearRect(0, 0, front.width, front.height)
      stable.removeEventListener('webglcontextlost', fallback)
      gpu?.dispose()
      engine.current = null
    }
  }, [world, useGPU, useGPU ? 0 : quality])
  /* 좁은 화면에서도 지금 공정 이름이 잘리지 않게 줄을 옮겨요 */
  useEffect(() => {
    const bar = namesBar.current,
      el = bar?.children[near] as HTMLElement | undefined
    if (bar && el)
      bar.scrollTo({ left: el.offsetLeft - bar.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' })
  }, [near, following])
  const title = (i: number) => (list[i] === order[i] ? profiles[i].name : get(list[i]).name)
  const full = active === 8
  /* 옆 판은 처음 열릴 때만 미끄러져 들어와요 */
  const shown = useRef(false)
  useEffect(() => {
    shown.current = active >= 0
    fabHost.onPanel?.(active >= 0)
  }, [active])
  return (
    <div className="walkApp" data-panel={active >= 0 || undefined} data-follow={following || undefined}>
      <div className={'walkscreen' + (following ? ' noTags' : '')} ref={root}>
        <canvas
          key={String(useGPU)}
          ref={base}
          className="walkbase"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            pointer.current = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY }
          }}
          onWheel={(e) => {
            if (follow.current) {
              zoomBy(Math.exp(-e.deltaY * 0.001))
              return
            }
            halt()
            const c = camera.current
            camera.current = { ...c, zoom: cap(c.zoom * Math.exp(-e.deltaY * 0.001), 0.65, 2.7) }
          }}
          onPointerMove={(e) => {
            const a = pointer.current
            if (!a || (a.x === e.clientX && a.y === e.clientY)) {
              if (!a && e.pointerType === 'mouse') {
                const r = e.currentTarget.getBoundingClientRect(),
                  key = pick.current((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
                e.currentTarget.style.cursor = key && (list.includes(key) || key.startsWith('SCREEN:')) ? 'pointer' : ''
              }
              return
            }
            const fo = follow.current
            if (fo) {
              /* 따라가는 중에는 살짝 둘러보고, 놓으면 다시 통으로 돌아와요 */
              fo.dx = cap(fo.dx - (e.clientX - a.x) * 0.0036, -0.9, 0.9)
              fo.dy = cap(fo.dy + (e.clientY - a.y) * 0.0036, -0.5, 0.5)
              a.x = e.clientX
              a.y = e.clientY
              return
            }
            if (Math.hypot(e.clientX - a.startX, e.clientY - a.startY) > 4) halt()
            const c = camera.current
            camera.current = {
              ...c,
              yaw: c.yaw - (e.clientX - a.x) * 0.0043,
              pitch: cap(c.pitch + (e.clientY - a.y) * 0.0043, -1.33, 1.22),
            }
            a.x = e.clientX
            a.y = e.clientY
            if (operating.current >= 0) return
            const j = cap(Math.round(c.at[0] / 5.5 + 1.5), 0, 3)
            focus(Math.cos(camera.current.yaw) > 0 ? j : 7 - j)
          }}
          onPointerCancel={() => (pointer.current = null)}
          onPointerUp={(e) => {
            const p = pointer.current
            pointer.current = null
            if (!p || Math.hypot(e.clientX - p.startX, e.clientY - p.startY) > 4) return
            const r = e.currentTarget.getBoundingClientRect()
            choose(pick.current((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height))
          }}
        />
        <canvas className="precise" aria-hidden="true" ref={precision} />
        <canvas className="walkcar" ref={foreground} />
        {names.map((n, i) => (
          <button
            key={i}
            ref={(el) => {
              plate.current[i] = el
            }}
            className={'wName' + (near === i ? ' atBay' : '')}
            onClick={() => launch(i)}
            aria-label={n + ' 보기'}
          >
            {i + 1} {n}
          </button>
        ))}
        {active < 0 && !following && access < 0 && monitors[near] && list[near] === order[near] && (
          <button ref={readTag} data-bay={near} className="wScreen" style={{ visibility: 'hidden' }} onClick={() => setReading(near)}>
            화면 읽기
          </button>
        )}
      </div>
      {!following && (
        <Stick
          onMove={(x, y) => {
            stick.current = { x, y }
          }}
        />
      )}
      {following ? (
        <>
          <Micro now={zoomed} next={soonZoom} />
          <section className="ov-story" aria-label="웨이퍼 통 운반">
            <div key={scene.step + '-' + scene.beat + '-' + scene.part} className="ov-says" aria-live="polite">
              <small>
                {scene.step + 1}. {names[scene.step]}
                {scene.part >= 0 && ' · 웨이퍼 속 크게 보기'}
              </small>
              <h1>{story(scene.step, scene.beat, scene.part).title}</h1>
              <p>{story(scene.step, scene.beat, scene.part).body}</p>
            </div>
            <PlayBar k={scene.step} sync={gauge} parts={beatSpans(scene.step)} paused={paused} toggle={() => pause(!paused)} seek={seek} speed={speed} changeSpeed={changeSpeed} leave={leaveChase} />
          </section>
        </>
      ) : (
        <div className="ov-foot" data-short="">
          <div className="ov-head">
            <div className="ov-copy" aria-live="polite">
              <small>
                {near + 1}. {names[near]}
              </small>
              <h1>{title(near)}</h1>
              <p>{intro[near]}</p>
            </div>
            {active < 0 && (
              <div className="ov-act">
                {/* 누르기 전에 무엇을 배우는지 알 수 있게 이름 아래에 한 줄씩 적어요 */}
                <button className="ov-pick" data-main="" onClick={() => launch(near)}>
                  <b>공정 배우기</b>
                  <span>{learnWhat[near]}</span>
                </button>
                <button className="ov-pick" onClick={() => study()}>
                  <b>장비 배우기</b>
                  <span>{list[near] === order[near] ? `부품 ${keyParts[near].length}개가 하는 일` : '부품이 하는 일'}</span>
                </button>
                <button className="ov-pick" onClick={chaseOn}>
                  <b>운반 보기</b>
                  <span>웨이퍼 속까지 따라가기</span>
                </button>
              </div>
            )}
          </div>
          {active < 0 && <PlanMap camera={camera} near={near} go={jump} />}
          <div className="ov-row">
            <div className="ov-names" ref={namesBar}>
              {names.map((n, i) => (
                <button key={i} className="ov-txt" onClick={() => jump(i)} aria-current={near === i ? 'location' : undefined}>
                  {n}
                </button>
              ))}
            </div>
            <DutyIcon key={busy ? 1 : 0} open={tablet} />
            <SoundButton />
            <button className="ov-ic" data-tip="축소" aria-label="축소" onClick={() => zoomBy(1 / 1.3)}>
              <Minus size={20} />
            </button>
            <button className="ov-ic" data-tip="확대" data-edge="" aria-label="확대" onClick={() => zoomBy(1.3)}>
              <Plus size={20} />
            </button>
          </div>
        </div>
      )}
      {reading >= 0 && <ScreenSheet k={reading} name={profiles[reading].name} close={() => setReading(-1)} />}
      {active >= 0 && (
        <ProcessHMI
          lesson={lesson}
          key={active}
          slide={!shown.current}
          bay={full ? 0 : active}
          full={full}
          close={closeProcess}
          onBay={(k) => {
            if (full) jump(k)
          }}
          change={(i) => launch(i)}
        />
      )}
    </div>
  )
}
