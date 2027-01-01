/* 운반 보기의 '크게 보기' 무대: 빛 · 그림자 · 번짐 · 카메라.
   움직임은 모두 시각 s(0~15초)만의 함수라서, 멈추면 그대로 멈추고 언제 봐도 같아요.
   크기·색·개수는 이해를 돕기 위한 것이고, 모형은 모두 여기서 직접 만들어요 */
import * as T from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { clamp, mix, shared, type Shot, type Tag, type World } from './kit.ts'
import { makers } from './scenes.ts'
/* 아래쪽 단추가 차지하는 높이 */
const FOOT = 84
const ease = (u: number) => u * u * u * (u * (u * 6 - 15) + 10)
export function aim(shots: Shot[], s: number) {
  let i = 0
  while (i < shots.length - 2 && s > shots[i + 1][0]) i++
  const a = shots[i],
    b = shots[i + 1],
    u = ease(clamp((s - a[0]) / (b[0] - a[0])))
  return { at: a[1].map((n, j) => mix(n, b[1][j], u)) as [number, number, number], far: mix(a[2], b[2], u), turn: mix(a[3], b[3], u), down: mix(a[4], b[4], u) }
}
/** 설명판과 단추 사이 한가운데에 장면이 오도록 카메라를 놓아요 */
export function frame(camera: T.PerspectiveCamera, shots: Shot[], s: number, w: number, hgt: number, top: number) {
  const a = aim(shots, s),
    tall = w / hgt,
    /* 세로로 긴 화면에서는 물러서서 옆까지 담아요 */
    r = a.far * Math.max(1, Math.min(2.1, 0.97 / tall)) * (hgt / (hgt - top - FOOT)) * 0.72
  camera.aspect = tall
  camera.position.set(a.at[0] + r * Math.sin(a.turn) * Math.cos(a.down), a.at[1] + r * Math.sin(a.down), a.at[2] + r * Math.cos(a.turn) * Math.cos(a.down))
  camera.lookAt(...a.at)
  camera.setViewOffset(w, hgt, 0, (FOOT - top) / 2, w, hgt)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return Math.max(0, r - a.far)
}
/** 이름표 한가운데의 자리. 화면 밖이나 설명판·단추 밑으로 들어가지 않게 해요 */
export function place(x: number, y: number, line: number, half: number, w: number, hgt: number, top: number) {
  return [Math.max(half + 8, Math.min(w - half - 8, x)), Math.max(top + 4, Math.min(hgt - FOOT - 16, y - 46 * line))]
}
/* 금속과 유리에 비칠 조명 상자 */
function studio(gl: T.WebGLRenderer) {
  const s = new T.Scene(),
    box = new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x222838, side: T.BackSide }))
  s.add(box)
  const panel = (x: number, y: number, z: number, w: number, d: number, gain: number, tint = 0xffffff) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(gain), side: T.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(0, 9, 2, 12, 7, 5)
  panel(-9, 3, 4, 3, 9, 4, 0xdfe8ff)
  panel(9, 2, 3, 2, 10, 3, 0xffe9d6)
  panel(0, 2, 9.5, 14, 1.2, 1.6)
  panel(0, 4, -9, 16, 4, 1.4, 0xc9d4ff)
  const p = new T.PMREMGenerator(gl),
    t = p.fromScene(s, 0.03).texture
  p.dispose()
  return t
}
function backdrop(k: World['sky']) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const g = c.getContext('2d')!,
    l = g.createLinearGradient(0, 0, 0, 512)
  l.addColorStop(0, k.top)
  l.addColorStop(0.5, k.mid)
  l.addColorStop(1, k.low)
  g.fillStyle = l
  g.fillRect(0, 0, 512, 512)
  if (k.glow) {
    const r = g.createRadialGradient(256, 130, 0, 256, 130, 330)
    r.addColorStop(0, k.glow + '88')
    r.addColorStop(0.5, k.glow + '2c')
    r.addColorStop(1, k.glow + '00')
    g.fillStyle = r
    g.fillRect(0, 0, 512, 512)
  }
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}
export type Spot = { x: number; y: number; on: boolean }
/** scenes를 주면 그 장면을 대신 그려요(비교 그림을 미리 그려 둘 때 써요) */
export function microStage(canvas: HTMLCanvasElement, scenes = makers) {
  let gl: T.WebGLRenderer
  try {
    gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  gl.toneMapping = T.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.12
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 80)
  scene.environment = studio(gl)
  scene.environmentIntensity = 0.75
  const fill = new T.HemisphereLight(0xffffff, 0x11141c, 0.7),
    sun = new T.DirectionalLight(0xffffff, 2.6),
    back = new T.DirectionalLight(0xffffff, 0.8)
  sun.position.set(-4.5, 10, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 4
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.02
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -7, near: 1, far: 30 })
  /* 낮게 두면 넓은 겉면에 하얗게 비쳐서 눈이 부셔요 */
  back.position.set(3.5, 13, -7)
  scene.add(fill, sun, back)
  const target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }),
    chain = new EffectComposer(gl, target),
    draw3 = new RenderPass(scene, camera),
    ao = new GTAOPass(scene, camera, 4, 4),
    bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.42, 0.5, 1.15)
  ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.4, thickness: 1, scale: 1.25, samples: 12 })
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 })
  /* 빛 덩어리와 꼬리는 그늘을 만들지 않아요 */
  const veil = ao as unknown as { _overrideVisibility: () => void; _visibilityCache: T.Object3D[] }
  veil._overrideVisibility = () =>
    scene.traverse((o) => {
      if (!o.userData.air || !o.visible) return
      o.visible = false
      veil._visibilityCache.push(o)
    })
  chain.addPass(draw3)
  chain.addPass(ao)
  chain.addPass(bloom)
  chain.addPass(new OutputPass())
  const cache = new Map<number, { w: World; bg: T.Texture }>()
  const get = (k: number) => {
    let c = cache.get(k)
    if (!c) {
      const w = scenes[k]()
      cache.set(k, (c = { w, bg: backdrop(w.sky) }))
    }
    return c
  }
  let now = -1,
    size = '',
    /* 기기가 힘들어하면 그늘 계산 → 해상도 → 번짐 순서로 줄여요 */
    tier = 0,
    slow = 0,
    last = 0
  const v = new T.Vector3()
  const enter = (k: number) => {
    const { w, bg } = get(k)
    if (now >= 0) scene.remove(get(now).w.group)
    scene.add(w.group)
    scene.background = bg
    scene.fog = new T.Fog(w.sky.mid, ...w.fog)
    sun.color.set(w.key)
    back.color.set(w.fill)
    fill.color.set(w.fill).lerp(new T.Color(0xffffff), 0.45)
    now = k
    slow = 0
  }
  return {
    tags: (k: number): Tag[] => get(k).w.tags,
    /** 미리 재질을 준비해서, 들어가는 순간에 멈칫하지 않게 */
    warm(k: number) {
      if (now === k) return Promise.resolve()
      enter(k)
      get(k).w.step(0)
      gl.setRenderTarget(target)
      const done = gl.compileAsync(scene, camera)
      gl.setRenderTarget(null)
      return done
    },
    draw(k: number, s: number, w: number, hgt: number, top: number): Spot[] {
      const world = get(k).w
      if (now !== k) enter(k)
      const t = performance.now(),
        gap = t - last
      last = t
      if (gap < 120) slow = gap > 25 ? slow + 1 : Math.max(0, slow - 0.5)
      if (slow > 24 && tier < 3) {
        tier++
        slow = 0
        size = ''
      }
      const id = w + 'x' + hgt
      if (id !== size) {
        size = id
        const dpr = Math.min(devicePixelRatio || 1, tier > 1 ? 1 : 1.75, Math.sqrt((tier ? 2e6 : 3e6) / (w * hgt)))
        gl.setPixelRatio(dpr)
        gl.setSize(w, hgt, false)
        chain.setPixelRatio(dpr)
        chain.setSize(w, hgt)
        ao.enabled = tier < 1
        bloom.enabled = tier < 3
      }
      world.step(s)
      const more = frame(camera, world.shots, s, w, hgt, top),
        fog = scene.fog as T.Fog
      fog.near = world.fog[0] + more
      fog.far = world.fog[1] + more
      chain.render()
      return world.tags.map((g) => {
        v.set(...(typeof g.at === 'function' ? g.at(s) : g.at)).project(camera)
        return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * hgt, on: s >= g.from && s < g.to }
      })
    },
    dispose() {
      cache.forEach(({ w, bg }) => {
        bg.dispose()
        w.group.traverse((o) => {
          const m = o as T.Mesh
          if (m.geometry && !shared.has(m.geometry)) m.geometry.dispose()
          if (m.material) ([m.material].flat() as T.Material[]).forEach((x) => x.dispose())
        })
      })
      scene.environment?.dispose()
      chain.dispose()
      target.dispose()
      gl.dispose()
      gl.forceContextLoss()
    },
  }
}
