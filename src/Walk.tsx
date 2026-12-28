import { SoundControl, useRoom, ohtSound, quiet } from './sound.tsx'
import { ListVideo } from 'lucide-react'
import { optics, lighting } from './optical.ts'
import {
  Aperture,
  Play,
  Pause,
  Tags,
  Maximize,
  Minimize,
  Mouse,
  CircleHelp,
  X,
  MonitorPlay,
  RotateCcw,
  Footprints,
} from 'lucide-react'
import { ProcessHMI } from './ProcessHMI.tsx'
import { profiles } from './process.ts'
import React, { useRef, useState, useEffect, useMemo } from 'react'
import {
  ArrowLeft,
  Box,
  ChevronLeft,
  ChevronRight,
  Eye,
  Hand,
  MousePointer2,
  ScanLine,
  Truck,
  ZoomIn,
  Undo2,
} from 'lucide-react'
import { make, type View } from './mesh.ts'
import { get } from './data.ts'
import { station, seq, lineup, names, order, slide, carrier, period } from './line.ts'
import { gpuWalk } from './gpu.ts'
import { home, draw, bake, frameProjection, type Camera } from './render.ts'
const cap = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
const partNote: Record<string, string> = {
  FOUP: '웨이퍼 운반 용기입니다. 그리퍼가 상단 플랜지를 잡고 승강합니다.',
  '로드 포트': 'FOUP가 안착하는 장치입니다. 성장로와 본더 앞에는 시연용 독립 거치대를 두었습니다.',
  그리퍼: '용기 상부를 잡아 벨트와 함께 이동합니다.',
  '승강 벨트': '레일 위 차량과 그리퍼 사이의 거리가 바뀝니다.',
  'OHT 주행 모듈': '차량이 레일을 따라 움직이고 포트 위에서 멈춥니다.',
  OHT: '천장 주행 차량의 이동을 안내하는 레일입니다.',
  서셉터: '공정 중 웨이퍼를 지지하며 열전달에 관여합니다.',
  샤워헤드: '기체를 웨이퍼 쪽으로 분산합니다.',
  'APC 밸브': '배기 경로의 유효 단면을 조절해 챔버 압력을 제어합니다.',
  '정전척 ESC': '정전기력으로 웨이퍼를 고정합니다.',
  히터: '웨이퍼의 온도를 조절하는 발열부입니다.',
  '프로브 카드': '칩의 접점과 시험 장치를 전기적으로 연결합니다.',
  MFC: '기체의 질량 유량을 측정하고 조절합니다.',
  웨이퍼: '공정이 진행되는 얇은 원판입니다.',
  '포커스 링': '웨이퍼 가장자리 주변 플라즈마 특성에 영향을 줍니다.',
  석영관: '열처리 공간을 구성하는 내열 반응관입니다.',
  열전대: '온도 변화에 따라 달라지는 전압으로 온도를 추정합니다.',
  '웨이퍼 보트': '여러 장의 웨이퍼를 일정 간격으로 지지합니다.',
  반사경: '반사된 빛을 다음 광학 소자 쪽으로 보냅니다.',
  '투영 렌즈': '패턴을 웨이퍼 위로 축소 투영하는 렌즈의 개념 모형입니다.',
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
type Props = {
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
}
export function Walk({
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
}: Props) {
  useRoom()
  const runAudio = useRef(!paused)
  runAudio.current = !paused
  const list = useMemo(() => lineup(v.id), [v.id])
  const init = start === 'enter' ? 1 : seq(v.id)
  const [near, focus] = useState(init),
    [access, reveal] = useState(-1),
    [part, highlight] = useState(''),
    [useGPU, accelerate] = useState(() => !!document.createElement('canvas').getContext('webgl2'))
  const [quality, qualitySet] = useState(1),
    [clean, setClean] = useState(false),
    [status, report] = useState('이동 중')
  const precision = useRef<HTMLCanvasElement>(null)
  const camera = useRef(facing(init, start))
  const [active, control] = useState(-1),
    [tags, toggle] = useState(true),
    [full, expand] = useState(!!document.fullscreenElement)
  const operating = useRef(-1)
  const shortcuts = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const fs = () => expand(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', fs)
    return () => document.removeEventListener('fullscreenchange', fs)
  }, [])
  const keys = useRef(new Set<string>()),
    tr = useRef(start === 'oht' ? init * period - time.current : start === 'enter' ? 14.68 - time.current : 0)
  const root = useRef<HTMLDivElement>(null),
    base = useRef<HTMLCanvasElement>(null),
    foreground = useRef<HTMLCanvasElement>(null),
    state = useRef<HTMLSpanElement>(null),
    plate = useRef<(HTMLButtonElement | null)[]>([])
  const pick = useRef<(x: number, y: number) => string>(() => '')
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
      part,
      oht: true,
    }),
    [v, access, part],
  )
  const world = useMemo(() => make(opts), [opts])
  function jump(i: number, action = 'station') {
    focus(i)
    reveal(action === 'open' ? i : -1)
    highlight('')
    camera.current = facing(i, action)
    if (action === 'oht') {
      tr.current = i * period - time.current
      resume()
    }
  }
  function startLine() {
    keys.current.clear()
    setClean(false)
    operating.current = 8
    control(8)
  }
  function launch(i: number) {
    if (list[i] !== order[i]) {
      exit(list[i], true)
      return
    }
    keys.current.clear()
    setClean(false)
    if (i !== near || access >= 0) jump(i)
    operating.current = i
    control(i)
  }
  function closeProcess() {
    keys.current.clear()
    operating.current = -1
    control(-1)
  }
  function openDoor() {
    jump(near, access === near ? 'station' : 'open')
  }
  function choose(key: string) {
    if (!key) return
    if (key.startsWith('SCREEN:')) {
      launch(+key.slice(7))
      return
    }
    if (key.startsWith('PART:')) highlight(key.slice(5))
    else if (key.startsWith('LP:') || key.startsWith('POD:')) {
      const i = +key.split(':')[1]
      focus(i)
      highlight(key.startsWith('LP') ? '로드 포트' : 'FOUP')
    } else if (list.includes(key)) {
      const i = list.indexOf(key)
      if (access === i) jump(i)
      else jump(i, 'open')
    } else highlight(key)
  }
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (
        document.querySelector('dialog') ||
        operating.current >= 0 ||
        e.target instanceof HTMLSelectElement ||
        (e.target instanceof HTMLInputElement && e.key.startsWith('Arrow'))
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
        keys.current.add(k)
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
        if (k === 'v') setClean((v) => !v)
        if (k === 'q') qualitySet((q) => (q + 1) % 3)
        if (k === 'f') launch(near)
        if (k === 'g') startLine()
        if (k === '0') jump(1, 'enter')
        if (k === 'e') openDoor()
        if (k === 'o') jump(near, 'oht')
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
    const carModel = (sec: number) => make({ ...opts, car: sec })
    if (useGPU) {
      try {
        gpu = gpuWalk(base.current!, world, carModel(0), opts)
      } catch {
        accelerate(false)
        return
      }
    }
    let geometry = gpu ? null : bake(world, opts),
      closed = false
    const ray = optics(precision.current!, world, part, quality, report)
    let inRay = false
    let last = 0,
      prev = 0,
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
      prevH = 0
    function loop(now: number) {
      frame = requestAnimationFrame(loop)
      const dt = Math.min(0.095, (now - last) / 1000)
      last = now
      const { clientWidth: w, clientHeight: h } = root.current!
      if (!w || !h) return
      if (operating.current >= 0) {
        keys.current.clear()
        return
      }
      const k = keys.current
      if (k.size) {
        const dirX = +(k.has('d') || k.has('arrowright')) - +(k.has('a') || k.has('arrowleft')),
          dirZ = +(k.has('s') || k.has('arrowdown')) - +(k.has('w') || k.has('arrowup'))
        if (dirX || dirZ) {
          const a = camera.current.yaw,
            amount = (dt * (k.has('shift') ? 4.6 : 2.6)) / Math.hypot(dirX, dirZ),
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
            highlight('')
          }
        }
      }
      const t = access >= 0 ? ((access + 4) % 8) * 14 + 0.38 : (time.current + tr.current + 1120) % 112,
        c = camera.current
      ohtSound(t, c, runAudio.current && access < 0)
      const changed = c !== cam || prevW !== w || prevH !== h
      if (!changed && t === oldTime && inRay === ray.active()) return
      if (!changed && inRay === ray.active() && now - prev < (gpu && !inRay ? 16 : 33)) return
      prev = now
      prevW = w
      prevH = h
      oldTime = t
      const run = carrier(t)
      if (state.current)
        state.current.textContent =
          access >= 0 ? '단면 관찰 · 반송 정지' : 'OHT  ·  ' + (run.step + 1) + '번  ' + run.status
      if (changed) {
        if (inRay && gpu) front.getContext('2d')?.clearRect(0, 0, front.width, front.height)
        ray.move(c, w, h)
      }
      inRay = ray.active()
      // Present a complete background and matching foreground together in this RAF.
      const zLayer = ray.present()
      if (gpu && !zLayer) {
        try {
          gpu.render(c, carModel(t), w, h)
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
            return { node, i, x, y, z }
          })
          .sort((a, b) => b.z - a.z)
        const used: { x: number; y: number; w: number }[] = []
        for (const { node, i, x, y, z } of points) {
          if (!node) continue
          const scale = cap(z * 3.94, 0.72, 1.04),
            half = 87 * scale
          const visible =
            z > 0.048 &&
            z < 0.99 &&
            x > half &&
            x < w - half &&
            y > 55 &&
            y < h - 105 &&
            !used.some((u) => Math.abs(u.x - x) < u.w + half + 10 && Math.abs(u.y - y) < 56)
          node.style.display = visible ? 'flex' : 'none'
          if (visible) {
            node.style.transform =
              'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'
            used.push({ x, y, w: half })
          }
        }
        if (!k.size && access < 0 && c !== cam && cam && Math.abs(c.yaw - cam.yaw) > 0.0001) {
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
    }
  }, [world, useGPU, quality])
  const name = part || get(list[near]).name
  const title = (i: number) => (list[i] === order[i] ? profiles[i].name : get(list[i]).name)
  const details = () => exit(list[near], true, world.parts.includes(part) ? part : '')
  useEffect(() => {
    const dir = shortcuts.current
    if (dir && dir.scrollWidth > dir.clientWidth) {
      const target = dir.children[near + 1] as HTMLElement
      dir.scrollTo({ left: target.offsetLeft - (dir.clientWidth - target.clientWidth) / 2 })
    }
  }, [near])
  return (
    <div className={'walkApp' + (clean ? ' sceneOnly' : '')}>
      {clean && (
        <button className="restoreUi" onClick={() => setClean(false)}>
          화면 복원　V
        </button>
      )}
      <div className="tHead">
        <button className="tLogo" onClick={() => jump(1, 'enter')} title="중앙 통로">
          {' '}
          <svg viewBox="0 0 36 36" width="34" height="34">
            <path d="M2 10 18 1l16 9-16 9z" fill="#1c72ff" />
            <path d="m2 15 16 9 16-9v6l-16 9-16-9z" fill="#0753cf" />
            <path d="m2 25 16 9 16-9" fill="none" strokeWidth="2.7" stroke="#073d99" />
          </svg>
          FabScope
        </button>
        <div className="tLinks">
          <button className="isOn" onClick={() => jump(1, 'enter')}>
            1인칭 투어
          </button>
          <button onClick={() => studio(near)}>설비 관찰</button>
          <button onClick={() => exit(list[near])}>3D 전경</button>
          <button onClick={() => menu(1, near)}>공정 학습</button>
          <button onClick={() => menu(4, near)}>설비 사전</button>
        </div>
        <div className="tTools">
          <SoundControl />
          <button title="화면만 보기 (V)" onClick={() => setClean(true)}>
            <Eye size={19} />
          </button>
          <button title="조작 방법" onClick={() => menu(5, near)}>
            <CircleHelp size={20} />
          </button>
          {document.fullscreenEnabled && (
            <button
              title="전체 화면 전환"
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen().catch(() => {})
              }
            >
              {full ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
          )}
        </div>
      </div>
      <div className={'walkscreen' + (tags ? '' : ' noTags')} ref={root}>
        <canvas
          key={String(useGPU)}
          ref={base}
          className="walkbase"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            pointer.current = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY }
          }}
          onWheel={(e) => {
            const c = camera.current
            camera.current = { ...c, zoom: cap(c.zoom * Math.exp(-e.deltaY * 0.001), 0.65, 2.7) }
          }}
          onPointerMove={(e) => {
            const a = pointer.current
            if (!a || (a.x === e.clientX && a.y === e.clientY)) return
            const c = camera.current
            camera.current = {
              ...c,
              yaw: c.yaw - (e.clientX - a.x) * 0.0043,
              pitch: cap(c.pitch + (e.clientY - a.y) * 0.0043, -1.33, 1.22),
            }
            a.x = e.clientX
            a.y = e.clientY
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
            className={'floatingHMI' + (near === i ? ' atBay' : '')}
            onClick={() => launch(i)}
            aria-label={n + ' ' + (list[i] === order[i] ? '공정 실행' : '설비 상세')}
            title={title(i)}
          >
            <span>0{i + 1}</span>
            {n}
            <b>
              {list[i] === order[i] ? (
                <>
                  <Play size={11} fill="currentColor" /> HMI
                </>
              ) : (
                <Box size={14} />
              )}
            </b>
          </button>
        ))}
        <button className="playLine" title="8대 공정 연속 재생 (G)" onClick={startLine}>
          <ListVideo size={19} />
          8대 공정 시뮬 <b>6×</b>
        </button>
        <div className="wStatus">
          <span>
            <i /> <span ref={state} />
          </span>
          <button title={paused ? '반송 재생' : '반송 일시정지'} onClick={() => pause(!paused)}>
            {paused ? <Play size={15} /> : <Pause size={14} fill="currentColor" />}
          </button>
          <button title="반송 속도" onClick={changeSpeed}>
            {speed}×
          </button>
        </div>
        <div className="wOpt">
          <button
            className="qToggle"
            title="화질 변경 (Q)  ·  고정 → 고화질 → 초고화질"
            aria-label={'화질 변경 · ' + ['고정', '고화질', '초고화질'][status === '기본 화질' ? 0 : quality]}
            onClick={() => qualitySet((q) => (q + 1) % 3)}
          >
            <Aperture size={17} />
            {['고정', '고화질', '초고화질'][status === '기본 화질' ? 0 : quality]}
            <i
              className={
                status === '조명 계산 중'
                  ? 'busyLens'
                  : status === '고화질' || status === '초고화질'
                    ? 'lensOn'
                    : ''
              }
              title={status}
            />
          </button>
          <button
            title={tags ? '공중 버튼 숨기기' : '공중 버튼 표시'}
            aria-pressed={tags}
            onClick={() => toggle(!tags)}
          >
            <Tags size={18} />
          </button>
          <button title="시점 초기화" onClick={() => jump(1, 'enter')}>
            <RotateCcw size={17} />
          </button>
        </div>
        <span className="aimDot" />
        {(access >= 0 || part) && (
          <div className="wPart">
            <button aria-label="부품 정보 닫기" onClick={() => (access >= 0 ? jump(near) : highlight(''))}>
              <X size={17} />
            </button>
            <small>
              0{near + 1}　{names[near]}
            </small>
            <h3>{name}</h3>
            {part && <p>{partNote[part] || '설비 상세에서 부품을 회전하고 분리해 볼 수 있습니다.'}</p>}
            {access === near && (
              <select
                aria-label="구성 부품 선택"
                value={world.parts.includes(part) ? part : ''}
                onChange={(e) => highlight(e.target.value)}
              >
                <option value="">부품 선택</option>
                {world.parts.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            )}
            <button className="wDetail" onClick={details}>
              <Box size={16} /> 설비 상세 및 분해도
            </button>
          </div>
        )}
        <div className="wFloor">
          <div className="wLocation">
            <small>
              2F　 /　 BAY 0{near + 1}　 ·　 {names[near]}
            </small>
            <h2>{title(near)}</h2>
          </div>
          <div className="wActions">
            <button onClick={() => jump(near, 'oht')}>
              <Truck size={17} />
              FOUP 반송 <kbd>O</kbd>
            </button>
            <button onClick={openDoor}>
              <ScanLine size={17} />
              {access === near ? '외관 복원' : '내부 보기'} <kbd>E</kbd>
            </button>
            <button className="runHMI" onClick={() => launch(near)}>
              <MonitorPlay size={19} />
              {list[near] === order[near] ? '공정 실행' : '설비 상세'} <kbd>F</kbd>
            </button>
          </div>
        </div>
        <div className="arrows">
          {['w', 'a', 's', 'd'].map((n) => (
            <button
              key={n}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                keys.current.add(n)
              }}
              onPointerUp={() => keys.current.delete(n)}
              onPointerCancel={() => keys.current.delete(n)}
            >
              {n.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <div className="wLine" ref={shortcuts}>
        <button onClick={() => jump(1, 'enter')} className="wStart">
          <Footprints size={17} />
          중앙 통로
        </button>
        {names.map((n, i) => (
          <button
            key={i}
            className={near === i ? 'wOn' : ''}
            onClick={() => jump(i)}
            aria-current={near === i ? 'location' : undefined}
          >
            <b>0{i + 1}</b>
            {n}
          </button>
        ))}
      </div>
      <div className="wHelp">
        <span>
          <b>W A S D</b>이동
        </span>
        <span>
          <Mouse size={15} />
          드래그로 시선 이동
        </span>
        <span>휠 확대</span>
        <span>
          <b>1–8</b>설비 이동
        </span>
        <span>
          <b>F</b>공정 실행
        </span>
        <span>
          <b>V</b>화면만 보기
        </span>
        <span className="wSteps">G 전체 시연　 M 소리　 ·　 교육용 모델</span>
      </div>
      {active >= 0 && (
        <ProcessHMI
          key={active}
          bay={active === 8 ? 0 : active}
          full={active === 8}
          close={closeProcess}
          change={(i) => {
            jump(i)
            launch(i)
          }}
        />
      )}
    </div>
  )
}
