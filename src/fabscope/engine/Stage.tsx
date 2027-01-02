import { cutOut, carry } from './shot.ts'
import { setStageCapture } from '../../stageCapture'
import React, { useRef, useState, useLayoutEffect, useEffect, useMemo } from 'react'
import { motion, motionPieces, phases, vacuumKinds } from './motion.ts'
import { darkroom, type Darkroom } from './photo/darkroom.ts'
import { lowest } from './photo/parts.ts'
import { stickers } from './photo/stickers.ts'
import { Canvas } from '@react-three/fiber'
import { make, type Shape, type V, type View, type Model } from './mesh.ts'
import { get, utilities } from './data.ts'
import { journey, gaze } from './journey.ts'
import { fabHost } from './host.ts'
import { closeup } from './closeup.ts'
import { bake, draw, gpuGeometry, home, along, frameProjection, type Camera } from './render.ts'
const gpu = !!document.createElement('canvas').getContext('webgl2')
export function Preview({ id }: { id: string }) {
  const v: View = {
    mini: true,
    id,
    detail: false,
    part: '',
    floor: get(id).floor,
    exploded: 0,
    utility: -1,
    cut: false,
    xray: false,
    oht: false,
    removed: [],
  }
  const raw = useMemo(() => bake(make(v), v), [id])
  const geo = useMemo(() => (gpu ? gpuGeometry(raw) : undefined), [raw])
  useEffect(() => () => geo?.dispose(), [geo])
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    if (gpu || !ref.current) return
    draw(ref.current.getContext('2d')!, make(v), v, { ...home(), pitch: 0.45, yaw: 0.62 }, raw)
  }, [raw])
  if (gpu)
    return (
      <div className="gpu">
        <Canvas
          orthographic
          flat
          frameloop="demand"
          camera={{ position: [6, 5.4, 8], zoom: 28 }}
          gl={{ antialias: true, alpha: true }}
        >
          <mesh position={[0, id === 'CRYSTAL-PULLER-01' ? -2.17 : -1.49, 0]} geometry={geo}>
            <meshBasicMaterial vertexColors />
          </mesh>
        </Canvas>
      </div>
    )
  return <canvas width={540} height={356} ref={ref} />
}
/** 지금 보이는 부품마다 이름표 자리(보이는 넓이의 가운데). 서로 겹치면 넓은 부품만 남겨요 */
/** 고른 부품 하나의 이름표: 가장 크게 보이는 덩어리 바로 위에 놓아서 부품을 가리지 않아요 */
function chosenPin(r: ReturnType<typeof draw>, d: number, name: string) {
  const s = 3,
    w = Math.floor(r.w / s),
    h = Math.floor(r.h / s),
    on = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (r.keys[r.hit[y * s * r.w + x * s]] === name) on[y * w + x] = 1
  let best = { n: 0, x: 0, top: 0, score: 0 }
  for (let i = 0; i < on.length; i++) {
    if (on[i] !== 1) continue
    let n = 0,
      sx = 0,
      top = h
    const heap = [i]
    on[i] = 2
    while (heap.length) {
      const j = heap.pop()!,
        x = j % w,
        y = (j / w) | 0
      n++
      sx += x
      if (y < top) top = y
      /* 가는 고리나 관도 한 덩어리로 보게 조금 떨어진 곳까지 이어요 */
      for (let b = Math.max(0, y - 4); b <= Math.min(h - 1, y + 4); b++)
        for (let a = Math.max(0, x - 4); a <= Math.min(w - 1, x + 4); a++)
          if (on[b * w + a] === 1) {
            on[b * w + a] = 2
            heap.push(b * w + a)
          }
    }
    /* 여러 개면 화면 가운데에 가까운 것에 붙여요 */
    const score = n / (1 + 12 * Math.hypot(sx / n / w - 0.5, (top / h - 0.4) * 0.6))
    if (score > best.score) best = { n, x: sx / n, top, score }
  }
  return best.n ? [{ id: name, text: name, x: (best.x * s) / d, /* 위쪽 도구 막대 뒤로 들어가지 않게. 휴대폰은 그림 칸이 막대 아래에서 시작해요 */ y: Math.max(r.w / d < 600 && innerWidth <= 600 ? 16 : 80, (best.top * s) / d - 22) }] : []
}
function partPins(r: ReturnType<typeof draw>, d: number) {
  const sum = new Map<number, [number, number, number]>()
  for (let y = 0; y < r.h; y += 3)
    for (let x = 0; x < r.w; x += 3) {
      const k = r.hit[y * r.w + x]
      if (!r.keys[k]) continue
      const s = sum.get(k)
      if (s) {
        s[0] += x
        s[1] += y
        s[2]++
      } else sum.set(k, [x, y, 1])
    }
  const pins: { x: number; y: number; id: string; text: string }[] = []
  for (const [k, [x, y, n]] of [...sum].sort((a, b) => b[1][2] - a[1][2])) {
    if (n < 24) break
    const p = { id: r.keys[k], text: r.keys[k], x: x / n / d, y: y / n / d }
    if (pins.every((q) => q.id !== p.id && (Math.abs(q.y - p.y) > 30 || Math.abs(q.x - p.x) > 96))) pins.push(p)
  }
  return pins
}
/* 사진처럼 볼 때 눈과 장비 사이의 거리 */
const FAR = 15
type Props = {
  v: View
  model: Model
  labels: boolean
  time: React.RefObject<number>
  onPick: (id: string) => void
  camera: Camera
  setCamera: (c: Camera) => void
}
export function Stage({ v, model: m, labels, time, onPick, camera: cam, setCamera: set }: Props) {
  const seen = cam
  const box = useRef<HTMLDivElement>(null),
    base = useRef<HTMLCanvasElement>(null),
    active = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; cam: Camera; pan: boolean; moved: boolean } | null>(null)
  const [size, resize] = useState([0, 0])
  const [W, H] = size
  /* 장비 하나를 볼 때는 사진 같은 3D로 그려요. 예전 그림은 누른 부품과 이름표 자리를 찾는 데만 써요 */
  const glass = useRef<HTMLCanvasElement>(null),
    room = useRef<Darkroom | null>(null),
    last = useRef<() => void>(() => {})
  const [flat, setFlat] = useState(false)
  const photo = v.detail && !cam.walk && !flat
  const tags = useMemo(() => stickers(m.pieces), [m]),
    ground = useMemo(() => lowest(m.pieces) - 0.005, [m])
  useEffect(() => {
    if (!photo) return
    const d = darkroom(glass.current!, () => last.current())
    if (!d) {
      setFlat(true)
      return
    }
    room.current = d
    last.current()
    return () => {
      room.current = null
      d.dispose()
    }
  }, [photo])
  /* 조각을 거르는 일은 목록이 바뀔 때만 */
  const sorted = useRef<{ from: Shape[] | null; out: Shape[] }>({ from: null, out: [] })
  function shine(pieces: Shape[], c: Camera, emission?: Model['emission']) {
    if (!photo || !W || !H) return
    last.current = () => shine(pieces, c, emission)
    if (!room.current) return
    if (sorted.current.from !== pieces) sorted.current = { from: pieces, out: pieces.filter((p) => !tags.hide.has(p.mat) && !p.finish) }
    const f = frameProjection(m, v, c, W, H),
      el = glass.current!,
      /* 무대는 화면 전체에 펼치고, 장비는 패널 사이 칸의 한가운데에 둬요 */
      g = el.getBoundingClientRect(),
      b = box.current!.getBoundingClientRect(),
      u = el.clientWidth / (g.width || 1),
      w = el.clientWidth,
      h = el.clientHeight,
      cx = (b.left + b.width / 2 - g.left) * u + c.dx * W - w / 2,
      cy = (b.top + b.height / 2 - g.top) * u + c.dy * H - h / 2
    if (w < 2 || h < 2) return
    room.current.draw(
      {
        pieces: sorted.current.out,
        labels: tags.labels,
        emission,
        mark: v.part,
        yaw: c.yaw,
        pitch: c.pitch,
        at: [0, f.focus, 0],
        span: [1, 1],
        floor: ground,
        safe: [0, 0, w, h],
        exact: { k: f.k, far: FAR, shift: [cx / w, cy / h] },
        /* 가까이 다가가면 둘레까지 또렷하게 */
        lens: 0.03 / Math.max(1, c.zoom) ** 2,
      },
      w,
      h,
    )
  }
  const [pills, place] = useState<{ x: number; y: number; id: string; text: string }[]>([])
  /* 웨이퍼 여정 재생: 통과 로봇 팔, 웨이퍼까지 지금 순간의 모습으로 그려요 */
  const posed = () => {
    const f = v.play ? fabHost.flow : null
    if (!f) return null
    const live = journey(f)
    if (v.removed.length) live.pieces = live.pieces.filter((s) => !v.removed.includes(s.key))
    return { live, raw: bake(live, v) }
  }
  /* 웨이퍼를 따라 천천히 다가가는 눈. 사람이 돌리고 키운 만큼은 그 위에 그대로 더해져요 */
  const eye = useRef({ g: 0, x: 0, y: 1.5, z: 0.4, zoom: 1 })
  if (!v.play) eye.current.g = 0
  const view = (): Camera => {
    const e = eye.current,
      cam: Camera = photo ? { ...seen, far: FAR } : seen
    if (!v.play || !W || !H || e.g <= 0) return cam
    const c = { ...cam, dx: 0, dy: 0, zoom: cam.zoom * (1 + (e.zoom - 1) * e.g) },
      [X, Y] = frameProjection(m, v, c, W, H).project(e.x, e.y, e.z)
    return { ...c, dx: cam.dx + (0.5 - X / W) * e.g, dy: cam.dy + (0.5 - Y / H) * e.g }
  }
  const raster = useRef<ReturnType<typeof draw> | null>(null),
    raw = useMemo(() => bake(m, v), [m])
  const moving = useRef<HTMLCanvasElement>(null)
  const [hover, show] = useState('')
  /* 고른 부품으로 다가가고, 다 보면 보던 자리로 돌아와요. 사람이 돌리거나 키우면 바로 멈춰요 */
  const glide = useRef(0),
    before = useRef<Camera | null>(null),
    here = useRef(cam)
  here.current = cam
  const halt = () => {
    cancelAnimationFrame(glide.current)
    glide.current = 0
  }
  function fly(to: Camera) {
    halt()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return set(to)
    const from = here.current,
      t0 = performance.now(),
      mid = (a: number, b: number, k: number) => a + (b - a) * k
    function run(now: number) {
      const u = Math.min(1, Math.max(0, now - t0) / 620),
        k = u * u * (3 - 2 * u)
      glide.current = u < 1 ? requestAnimationFrame(run) : 0
      set(u < 1 ? { ...to, yaw: mid(from.yaw, to.yaw, k), pitch: mid(from.pitch, to.pitch, k), zoom: from.zoom * (to.zoom / from.zoom) ** k, dx: mid(from.dx, to.dx, k), dy: mid(from.dy, to.dy, k) } : to)
    }
    glide.current = requestAnimationFrame(run)
  }
  useEffect(() => halt, [])
  useEffect(() => {
    if (!v.detail || !W || !H || cam.walk) return
    if (v.part && !v.play) {
      const from = before.current ?? here.current,
        to = closeup(m, v, { ...from, far: photo ? FAR : undefined }, W, H)
      if (!to) return
      before.current = from
      fly({ ...to, far: undefined })
    } else if (before.current) {
      const back = before.current
      before.current = null
      if (!v.play && v.cycle === undefined) fly(back)
    }
  }, [v.part, v.id, v.exploded, v.play, !!(W && H)])
  useLayoutEffect(() => {
    const ob = new ResizeObserver(([e]) =>
      resize([Math.floor(e.contentRect.width), Math.floor(e.contentRect.height)]),
    )
    ob.observe(box.current!)
    return () => ob.disconnect()
  }, [])
  useLayoutEffect(() => {
    if (!W || !H) return
    let timer: number
    function paint(d: number) {
      const c = base.current!
      c.width = Math.floor(W * d)
      c.height = Math.floor(H * d)
      const now = posed()
      const r = (raster.current = draw(c.getContext('2d')!, now?.live ?? m, v, view(), now?.raw ?? raw))
      shine((now?.live ?? m).pieces, view(), (now?.live ?? m).emission)
      if (v.detail) {
        /* 이름표를 꺼 두어도 고른 부품의 이름은 보여 줘요 */
        place(labels ? partPins(r, d) : v.part ? chosenPin(r, d, v.part) : [])
        return
      }
      const ps = m.anchors
        .map((a) => {
          let [x, y, z] = r.project(...a.pos)
          return { ...a, x: x / d, y: y / d, z }
        })
        .filter((a) => a.z > -1e4 && a.x > 0 && a.x < W && a.y > 0 && a.y < H)
      place(ps)
    }
    const fine = photo ? Math.min(0.75, 720 / W) : Math.min(2, 1810 / W)
    paint(photo ? (drag.current || glide.current ? fine * 0.45 : fine) : drag.current || cam.walk ? 0.85 : fine)
    if (drag.current && !cam.walk && !photo) timer = window.setTimeout(() => paint(fine), 190)
    return () => clearTimeout(timer)
  }, [W, H, m, cam, labels, photo])
  useEffect(() => {
    const el = box.current!
    function wheel(e: WheelEvent) {
      e.preventDefault()
      halt()
      set({ ...cam, zoom: Math.min(6, Math.max(0.39, cam.zoom * Math.exp(-e.deltaY * 0.00145))) })
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [cam])
  useEffect(() => {
    let id = 0,
      prev = -1,
      stamp = -1,
      animStamp = -1000,
      carStamp = -1000,
      shown: unknown = null,
      sharp = true,
      quality = 2,
      eyeStamp = performance.now()
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = active.current!.getContext('2d')!,
      kind = get(v.id).kind
    function animate(now: number) {
      id = requestAnimationFrame(animate)
      const t = time.current
      const phase = v.cycle === undefined ? 12 : Math.max(0, t - v.cycle) % 20
      if (W && H && v.cycle !== undefined && prev !== t && now - animStamp > 76 && !drag.current) {
        const c = base.current!,
          d = photo ? Math.min(0.5, 480 / W) : Math.min(1.28, 1000 / W)
        if (c.width !== Math.floor(W * d)) {
          c.width = Math.floor(W * d)
          c.height = Math.floor(H * d)
        }
        raster.current = draw(c.getContext('2d')!, m, v, view(), motion(v, raw, phase))
        shine(motionPieces(v, m.pieces, phase), view(), m.emission)
        animStamp = now
      }
      if (W && H && v.play && fabHost.flow && !drag.current) {
        const e = eye.current,
          want = gaze(fabHost.flow),
          pull = calm ? 1 : 1 - Math.exp(-Math.max(0, Math.min(0.1, (now - eyeStamp) / 1000)) * 1.9)
        eyeStamp = Math.max(now, eyeStamp)
        const gap = Math.abs(1 - e.g) + Math.abs(want.zoom - e.zoom) + Math.abs(want.at[0] - e.x) + Math.abs(want.at[1] - e.y) + Math.abs(want.at[2] - e.z)
        e.g += (1 - e.g) * pull
        e.zoom += (want.zoom - e.zoom) * pull
        e.x += (want.at[0] - e.x) * pull
        e.y += (want.at[1] - e.y) * pull
        e.z += (want.at[2] - e.z) * pull
        const still = shown === fabHost.flow && gap < 0.012
        /* 움직이는 동안에도 기기가 버티는 만큼 선명하게, 멈추면 바로 가장 선명하게 */
        if (still ? !sharp && now - animStamp > 90 : now - animStamp > 33) {
          const c = base.current!,
            pose = posed()!,
            top = photo ? Math.min(0.5, 480 / W) : Math.min(2, 1810 / W),
            d = still ? top : Math.min(top, quality),
            began = performance.now()
          c.width = Math.floor(W * d)
          c.height = Math.floor(H * d)
          raster.current = draw(c.getContext('2d')!, pose.live, v, view(), pose.raw)
          shine(pose.live.pieces, view(), pose.live.emission)
          const took = performance.now() - began
          if (still) place(labels ? partPins(raster.current, d) : [])
          else if (sharp) place([])
          if (!still) quality = Math.min(top, Math.max(0.9, took > 34 ? d * 0.88 : took < 18 ? d * 1.06 : d))
          shown = fabHost.flow
          sharp = still
          animStamp = now
        }
      }
      const r = raster.current
      if (!r || !W || !H || (t === prev && stamp === r.w)) return
      prev = t
      stamp = r.w
      ctx.setTransform(2, 0, 0, 2, 0, 0)
      ctx.clearRect(0, 0, W, H)
      if (cam.walk) return
      const point = (p: V) => {
        const [x, y] = r.project(...p)
        return [(x * W) / r.w, (y * H) / r.h] as [number, number]
      }
      const k = (r.k * W) / r.w
      function dot(p: V, radius: number, col: string, glow = 0) {
        const [x, y] = point(p)
        ctx.save()
        ctx.fillStyle = ctx.shadowColor = col
        ctx.shadowBlur = glow
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      if (m.path.length && moving.current && now - carStamp > 78) {
        const c = moving.current
        const car = { ...v, car: t }
        draw(c.getContext('2d')!, m, car, cam, bake(make(car), car), r)
        carStamp = now
      }
      if (m.route.length) {
        for (let i = 0; i < 8; i++) dot(along(m.route, i / 8 + t / 5), 3, '#fff', 12)
      }
      if (!v.detail || v.play) return
      if (v.cycle !== undefined && vacuumKinds.includes(kind)) {
        for (let i = 0; i < 26; i++)
          dot(
            [((t * 0.43 + i * 0.147) % 1) * 2.39 - 0.81, 1.41 + 0.19 * Math.sin(i), Math.sin(i * 1.1) * 0.54],
            2,
            '#6eeaff',
            6,
          )
        return
      }
      if (v.cycle !== undefined && phase < 12) {
        if (phase >= 4 && phase < 8)
          for (let i = 0; i < (8 - phase) * 18; i++) {
            const f = (i * 0.41 + t * 0.61) % 1
            dot(
              [(1 - f) * Math.cos(i) * 0.7 + 1.56 * f, 1.6 - f * 0.8, 0.7 * Math.sin(i * 5) * (1 - f)],
              2,
              '#a0f0ff',
              7,
            )
          }
        if (phase >= 8)
          for (let i = 0; i < 27; i++)
            dot(
              [Math.cos((i * 6.28) / 27), 0.91, Math.sin((i * 6.28) / 27)],
              1.6 + (phase - 8) * 0.66,
              '#ff8526',
              12,
            )
        return
      }
      if (v.cycle !== undefined && phase >= 16) return
      if (
        (v.cut || v.xray || v.exploded > 0) &&
        (['cvd', 'pvd', 'etch'].includes(kind) || v.id === 'PEALD-300') &&
        !v.removed.includes('웨이퍼') &&
        /* 방이 여러 개인 장비는 가운데가 로봇 자리라서 플라즈마를 그리지 않아요 */
        !m.parts.includes('진공 이송실')
      ) {
        const y = 1.43 + v.exploded * 0.56
        const [x0, y0] = point([0, y, 0])
        const grad = ctx.createRadialGradient(x0, y0, 0, x0, y0, k * 0.99)
        grad.addColorStop(0, '#e3dfffbb')
        grad.addColorStop(0.58, '#9963ffa6')
        grad.addColorStop(1, '#5b24ec00')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.ellipse(x0, y0, k, k * (0.22 + 0.42 * Math.sin(cam.pitch)), 0, 0, Math.PI * 2)
        ctx.fill()
        for (let j = 0; j < 46; j++) {
          const a = j * 2.4 + t * 0.18,
            u = (t * 0.61 + j * 0.341) % 1,
            rad = Math.sqrt(j / 46) * 0.8
          dot(
            [rad * Math.cos(a), 1.9 + v.exploded - (0.69 + 0.57 * v.exploded) * u, rad * Math.sin(a)],
            1.8,
            j % 3 ? '#d7ddff' : '#58f9ff',
            9,
          )
        }
      }
      if (kind === 'oven' && v.cut) {
        for (let i = 0; i < 9; i++)
          dot(
            [0.72 * Math.sin(i), 0.65 + i * 0.244, 0.72 * Math.cos(i)],
            3 + 1.4 * Math.sin(t + i),
            '#ff9a40',
            15,
          )
      }
    }
    animate(0)
    return () => cancelAnimationFrame(id)
  }, [m, cam, W, H, labels, photo])
  function pick(e: React.PointerEvent) {
    const r = raster.current
    if (!r) return ''
    const b = box.current!.getBoundingClientRect()
    return (
      r.keys[
        r.hit[
          Math.floor(((e.clientX - b.left) / b.width) * r.w) +
            Math.floor(((e.clientY - b.top) / b.height) * r.h) * r.w
        ]
      ] || ''
    )
  }
  /* 길게 누르기(0.45초): 배경을 지운 장비 그림을 들어 올려요 */
  const hold = useRef(0)
  const snap = () => {
    const r = raster.current,
      el = glass.current,
      d = room.current
    if (!photo || !r || !el || !d) return null
    last.current()
    for (let i = 0; i < 20 && d.stage.refine(); i++);
    const g = el.getBoundingClientRect(),
      b = box.current!.getBoundingClientRect(),
      k = el.width / g.width
    return cutOut(el, { x: (b.left - g.left) * k, y: (b.top - g.top) * k, w: b.width * k, h: b.height * k }, { hit: r.hit, w: r.w, h: r.h, empty: (n) => !r.keys[n] })
  }
  useEffect(() => {
    if (!photo) return
    setStageCapture(snap)
    return () => {
      clearTimeout(hold.current)
      setStageCapture(null)
    }
  }, [photo])
  function down(e: React.PointerEvent) {
    halt()
    clearTimeout(hold.current)
    if (photo && e.button === 0 && e.isPrimary && pick(e)) {
      const { clientX, clientY } = e
      hold.current = window.setTimeout(() => {
        if (!drag.current || drag.current.moved) return
        const url = snap()
        if (!url) return
        drag.current = null
        show('')
        carry(url, clientX, clientY, () => {})
      }, 450)
    }
    drag.current = { x: e.clientX, y: e.clientY, cam, pan: e.button !== 0 || e.shiftKey, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: React.PointerEvent) {
    const a = drag.current
    if (!a) {
      show(pick(e))
      return
    }
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y
    if (Math.abs(dx) + Math.abs(dy) > 3) {
      a.moved = true
      clearTimeout(hold.current)
    }
    if (!a.moved) return
    show('')
    if (a.pan && !cam.walk) set({ ...a.cam, dx: a.cam.dx + dx / W, dy: a.cam.dy + dy / H })
    else
      set({
        ...a.cam,
        yaw: a.cam.yaw - dx * 0.008,
        pitch: Math.max(
          cam.walk ? -1.3 : 0.07,
          Math.min(1.53, a.cam.pitch + dy * (cam.walk ? -0.006 : 0.006)),
        ),
      })
  }
  function up(e: React.PointerEvent) {
    clearTimeout(hold.current)
    if (drag.current && !drag.current.moved) {
      /* 부품 설명이 떠 있으면, 바깥 어디를 눌러도 먼저 설명을 닫고 전체로 돌아가요 */
      const selected = v.detail && v.part ? '' : pick(e)
      if (selected || (v.detail && v.part)) onPick(selected)
    }
    drag.current = null
  }
  return (
    <div className={'stage' + (cam.walk ? ' walk' : '')} data-photo={photo || undefined} ref={box}>
      {photo && <canvas className="glass" ref={glass} />}
      <canvas
        className="baked"
        ref={base}
        onContextMenu={(e) => e.preventDefault()}
        style={{ cursor: hover ? 'pointer' : 'grab', opacity: photo ? 0 : 1 }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => show('')}
      />
      {m.path.length > 0 && (
        <canvas ref={moving} className="anim" width={Math.round(W * 1.3)} height={Math.round(H * 1.3)} />
      )}
      <canvas ref={active} className="anim" width={W * 2} height={H * 2} />
      {(labels || (v.detail && v.part)) &&
        !cam.walk &&
        pills.map((a) =>
          v.detail ? (
            <span key={a.id} className={'pin part ' + (a.id === v.part ? 'sel' : '')} style={{ left: a.x, top: a.y }}>
              {a.text}
            </span>
          ) : (
          <button
            key={a.id}
            className={'pin ' + (a.id === v.id ? 'sel' : '')}
            style={{ left: a.x, top: a.y }}
            onClick={() => onPick(a.id)}
          >
            {a.text}
          </button>
          ),
        )}
      {hover && !drag.current && (
        <div className="tip">{hover === 'utility' ? utilities[v.utility]?.[0] : hover}</div>
      )}
      {v.cycle !== undefined && (
        <div className="walktag progress">
          {vacuumKinds.includes(get(v.id).kind)
            ? '회전체 동작 · 기체 이동'
            : phases[Math.floor((Math.max(0, time.current - v.cycle) % 20) / 4)]}{' '}
          <progress max={20} value={Math.max(0, time.current - v.cycle) % 20} />
        </div>
      )}
    </div>
  )
}
