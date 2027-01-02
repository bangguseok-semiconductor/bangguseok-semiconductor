/* 사진 같은 3D 무대: 실제 재질(PBR) · 부드러운 그림자 · 바닥 반사 · 반투명 플라스틱 · 색 보정.
   장비 데이터(조각 목록)를 받아 그리기만 하고, 움직임은 지금까지처럼 바깥에서 정해요 */
import * as T from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import type { Model, Shape, V } from '../mesh.ts'
import { atlas, sheetQuads, type Print } from './prints.ts'
import { asset } from '../host.ts'
import { asIs, look, roundBox, roundCylinder } from './parts.ts'
export type Shot = {
  pieces: Shape[]
  /** 움직이지 않는 꾸밈 조각. 같은 배열이면 다시 만들지 않아요 */
  still?: Shape[]
  /** 라벨·화면 그림 */
  labels?: Print[]
  wafers?: { at: V; turn: number; r: number; tint: number }[]
  emission?: Model['emission']
  yaw: number
  pitch: number
  /** 한가운데에 둘 곳과, 화면에 담을 너비·높이 */
  at: V
  span: [number, number]
  floor: number
  /** 캔버스 안에서 장비를 둘 자리(왼쪽, 위, 너비, 높이) */
  safe: [number, number, number, number]
}
const WALL = 0xd3d9db
/* ---------- 재질 ---------- */
const HEAD_V = `
#ifdef USE_INSTANCING
attribute vec3 aIn; attribute float aBev; attribute vec4 aMat; varying vec4 vMat; varying vec3 vBody;
vec3 lens() { return vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); }
#endif
`
const NORMAL_V = `#include <beginnormal_vertex>
#ifdef USE_INSTANCING
  objectNormal *= mix(vec3(1.0), lens(), aBev);
#endif`
const PLACE_V = `#include <begin_vertex>
#ifdef USE_INSTANCING
  { vec3 sc = lens(); float b = min(0.011, 0.3 * min(sc.x, min(sc.y, sc.z))) * aBev;
    transformed += (normal - aIn) * b / max(sc, vec3(1e-5)); vBody = transformed * sc; vMat = aMat; }
#endif`
const NOISE = `
float h31(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
`
function bend(m: T.Material, clear = false) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>' + HEAD_V)
      .replace('#include <beginnormal_vertex>', NORMAL_V)
      .replace('#include <begin_vertex>', PLACE_V)
    if (!(m instanceof T.MeshStandardMaterial)) return
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vMat; varying vec3 vBody;' + NOISE)
      /* 결: 금속은 한 방향으로 가는 줄, 도장은 아주 약한 얼룩. 멀어지면 사라져 자글거리지 않아요 */
      .replace(
        '#include <roughnessmap_fragment>',
        `float far = clamp(1.0 - 260.0 * length(fwidth(vBody)) * 0.25, 0.0, 1.0);
         float line = n3(vec3(vBody.x * 3.0, vBody.y * 420.0, vBody.z * 420.0)) - 0.5;
         float smudge = n3(vBody * 5.0) * 0.6 + n3(vBody * 19.0) * 0.4 - 0.5;
         float roughnessFactor = clamp(vMat.y + smudge * mix(0.07, 0.035, vMat.x) + line * vMat.z * far * 0.22, 0.05, 1.0);
         diffuseColor.rgb *= 1.0 + smudge * 0.02 + line * vMat.z * far * 0.05;`,
      )
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.x;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
         { float e = n3(vBody * 90.0 + 3.1) - 0.5, g = n3(vBody * 90.0 + 11.7) - 0.5;
           normal = normalize(normal + vec3(e, g, 0.0) * 0.012 * far + vec3(0.0, line, 0.0) * 0.035 * vMat.z * far); }`,
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vMat.w;')
    if (clear)
      /* 반투명 플라스틱: 얇은 곳은 비치고 가장자리는 진하며, 속에서 빛이 번져 나와요 */
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float face = saturate(dot(normal, normalize(vViewPosition)));
         float rim = pow(1.0 - face, 2.0);
         outgoingLight += diffuseColor.rgb * (0.16 + 0.34 * rim);
         diffuseColor.a = mix(0.5, 0.94, rim);
         #include <opaque_fragment>`,
      )
  }
  m.customProgramCacheKey = () => 'photo' + clear
  return m
}
/* ---------- 조명 상자: 천장 등이 줄지어 있는 흰 방 ---------- */
function lights(gl: T.WebGLRenderer, room?: T.Texture) {
  const s = new T.Scene(),
    add = (w: number, h: number, d: number, x: number, y: number, z: number, c: number, k: number, back = false) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: back ? T.BackSide : T.FrontSide }))
      m.position.set(x, y, z)
      s.add(m)
    }
  if (room) {
    /* 실제 공장 안을 찍은 빛 지도(CC0). 제곱근으로 줄여 담은 밝기를 되돌려요 */
    const m = new T.Mesh(
      new T.SphereGeometry(22, 48, 32),
      new T.ShaderMaterial({
        side: T.BackSide,
        uniforms: { t: { value: room } },
        vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D t; varying vec3 d; void main() { vec3 n = normalize(d); vec2 u = vec2(atan(n.z, n.x) * 0.1591549 + 0.5, asin(clamp(n.y, -1.0, 1.0)) * 0.3183099 + 0.5); vec3 c = textureLod(t, u, 0.0).rgb; c = c * c * 16.0; gl_FragColor = vec4(mix(vec3(0.95, 0.98, 1.0), c * 1.5, 0.62), 1.0); }',
      }),
    )
    s.add(m)
  } else add(30, 12, 30, 0, 4, 0, 0xd3d9dc, 1.05, true)
  for (let i = -3; i <= 3; i++) add(1.1, 0.1, 22, i * 3.6, 9.6, 0, 0xffffff, i % 2 ? 7 : 10)
  add(0.1, 7, 12, -14.5, 3, 2, 0xffffff, 1.6)
  add(0.1, 5, 7, 14.5, 3, 4, 0xfff3e2, 1.5)
  if (!room) add(30, 0.1, 30, 0, -1.9, 0, 0xc9cac8, 0.95)
  /* 어두운 띠가 있어야 금속이 금속처럼 보여요 */
  if (!room) for (const x of [-9, 3]) add(1.2, 6, 0.2, x, 2, 14.5, 0x1b2126, 1)
  if (!room) for (const x of [-7, 1, 9]) add(1.8, 6, 0.2, x, 2, -14.5, 0x2a3238, 1)
  const p = new T.PMREMGenerator(gl),
    t = p.fromScene(s, 0.012).texture
  p.dispose()
  s.traverse((o) => {
    const m = o as T.Mesh
    if (m.isMesh) {
      m.geometry.dispose()
      ;(m.material as T.Material).dispose()
    }
  })
  return t
}
/* ---------- 웨이퍼 ---------- */
function waferShape() {
  const s = new T.Shape(),
    n = 0.022
  s.absarc(0, 0, 1, n, Math.PI * 2 - n, false)
  s.lineTo(0.965, 0)
  s.closePath()
  const g = new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelOffset: -0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 120 })
  g.rotateX(-Math.PI / 2)
  return g
}
function waferLook() {
  const m = new T.MeshPhysicalMaterial({ color: 0x6f7c90, metalness: 1, roughness: 0.13, envMapIntensity: 1.25 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW, vAx; varying vec3 vUpN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vAx = normalize(normalMatrix * vec3(1.0, 0.0, 0.0)); vUpN = normal;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW, vAx; varying vec3 vUpN;' + NOISE)
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor = roughness;
         vec2 cell = vW.xz * vec2(7.5, 9.5), id = floor(cell), q = fract(cell);
         vec2 w2 = fwidth(cell) * 0.8;
         /* 네 귀퉁이가 모두 원 안에 있는 칸만 온전한 칩이에요 */
         vec2 c0 = id / vec2(7.5, 9.5), c1 = (id + 1.0) / vec2(7.5, 9.5);
         float corner = length(max(abs(c0), abs(c1)));
         float top = step(0.5, vUpN.y) * step(corner, 0.965);
         vec2 edge = smoothstep(vec2(0.035) - w2, vec2(0.035) + w2, q) * smoothstep(vec2(0.035) - w2, vec2(0.035) + w2, 1.0 - q);
         float die = top * edge.x * edge.y;
         vec2 b = q * vec2(5.0, 4.0); float near = clamp(1.0 - 4.0 * max(w2.x, w2.y), 0.0, 1.0);
         float block = h31(vec3(floor(b), 3.0)), fine = n3(vec3(q * 60.0, 1.0));
         vec3 ink = mix(vec3(0.50, 0.58, 0.72), vec3(0.74, 0.66, 0.60), block);
         diffuseColor.rgb = mix(diffuseColor.rgb * 1.25, ink * (0.62 + 0.3 * fine * near), die);
         roughnessFactor = mix(0.16, 0.24, die);`,
      )
      /* 촘촘한 회로가 빛을 갈라 내는 무지개빛 */
      .replace(
        '#include <opaque_fragment>',
        `vec3 eye = normalize(vViewPosition), az = normalize(cross(normal, vAx));
         float u = dot(eye, vAx) * 3.1 + dot(eye, az) * 2.3 + dot(vW.xz, vec2(0.55, 0.35));
         vec3 rain = 0.5 + 0.5 * cos(6.2831 * (u + vec3(0.0, 0.33, 0.67)));
         outgoingLight += die * rain * vec3(0.11, 0.12, 0.15);
         #include <opaque_fragment>`,
      )
  }
  return m
}
/* ---------- 마지막 색 보정 ---------- */
const Grade = {
  uniforms: { tDiffuse: { value: null }, uSize: { value: new T.Vector2(1, 1) } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
  uniform sampler2D tDiffuse; uniform vec2 uSize; varying vec2 vUv;
  vec3 curve(vec3 x) { x = max(x, 0.0); return (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); }
  void main() {
    vec3 c = texture2D(tDiffuse, vUv).rgb;
    c = mix(curve(c * 0.74), 1.0 - exp(-c * 1.18), 0.45);
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, 1.1);
    /* 어두운 곳은 살짝 푸르게, 밝은 곳은 살짝 따뜻하게 */
    c += mix(vec3(-0.008, 0.0, 0.012), vec3(0.010, 0.004, -0.008), smoothstep(0.1, 0.9, l));
    c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.2);
    c = 0.018 + c * 0.982;
    vec2 d = (vUv - 0.5) * vec2(1.0, 0.8);
    c *= 1.0 - 0.2 * dot(d, d);
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
    gl_FragColor = vec4(c, 1.0);
  }`,
}
type Pool = { mesh: T.InstancedMesh; mat: T.InstancedBufferAttribute; cap: number; used: number }
export type Photo = ReturnType<typeof photoStage>
export function photoStage(canvas: HTMLCanvasElement, changed: () => void = () => {}) {
  let gl: T.WebGLRenderer
  try {
    gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.VSMShadowMap
  gl.toneMapping = T.NoToneMapping
  gl.outputColorSpace = T.LinearSRGBColorSpace
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(24, 1, 0.3, 80),
    mirrorCam = new T.PerspectiveCamera()
  scene.background = new T.Color(WALL)
  scene.fog = new T.Fog(WALL, 14, 34)
  scene.environment = lights(gl)
  scene.environmentIntensity = 0.54
  let gone = false
  new T.TextureLoader().load(asset('room-light.webp'), (t) => {
    if (gone) return t.dispose()
    t.generateMipmaps = false
    t.minFilter = T.LinearFilter
    scene.environment?.dispose()
    scene.environment = lights(gl, t)
    t.dispose()
    changed()
  })
  const sun = new T.DirectionalLight(0xfffaf2, 2.7),
    fill = new T.DirectionalLight(0xdcebff, 0.45)
  sun.position.set(-3.4, 9, 4.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 11
  sun.shadow.blurSamples = 22
  sun.shadow.bias = -0.0006
  Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 6.5, bottom: -6.5, near: 1, far: 24 })
  fill.position.set(6, 4, 5)
  scene.add(sun, sun.target, fill)

  const solid = bend(new T.MeshStandardMaterial({ color: 0xffffff })),
    clear = bend(new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, side: T.DoubleSide, envMapIntensity: 1.5 }), true)
  const shapes = new Map<string, T.BufferGeometry>()
  const shapeOf = (g: T.BufferGeometry) => {
    const id = g.type === 'BoxGeometry' ? 'box' : g.type === 'CylinderGeometry' && !(g as T.CylinderGeometry).parameters.openEnded && (g as T.CylinderGeometry).parameters.radiusTop === 1 && (g as T.CylinderGeometry).parameters.radiusBottom === 1 ? 'cyl' : g.uuid
    if (!shapes.has(id)) shapes.set(id, id === 'box' ? roundBox() : id === 'cyl' ? roundCylinder(64) : asIs(g))
    return id
  }
  const color = new T.Color()
  /* 같은 모양은 한 번에 그려요 */
  function crowd() {
    const pools = new Map<string, Pool>()
    return {
      fill(list: Shape[]) {
        const need = new Map<string, number>(),
          rows = list.map((p) => {
            const k = look(p),
              id = shapeOf(p.geo) + ':' + k.layer
            need.set(id, (need.get(id) ?? 0) + 1)
            return { p, k, id }
          })
        for (const [id, n] of need) {
          let q = pools.get(id)
          if (!q || q.cap < n) {
            if (q) {
              scene.remove(q.mesh)
              q.mesh.geometry.dispose()
              q.mesh.dispose()
            }
            const cap = Math.ceil(n * 1.3) + 4,
              geo = shapes.get(id.slice(0, id.lastIndexOf(':')))!.clone(),
              mat = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4),
              see = id.endsWith('clear')
            geo.setAttribute('aMat', mat)
            const mesh = new T.InstancedMesh(geo, see ? clear : solid, cap)
            mesh.frustumCulled = false
            /* 가는 고리의 그림자는 자글거려서 빼요 */
            mesh.castShadow = geo.type !== 'TorusGeometry'
            mesh.receiveShadow = !see
            mesh.userData.air = see || geo.type === 'TorusGeometry'
            mesh.setColorAt(0, color)
            scene.add(mesh)
            pools.set(id, (q = { mesh, mat, cap, used: 0 }))
          }
        }
        for (const q of pools.values()) q.used = 0
        for (const { p, k, id } of rows) {
          const q = pools.get(id)!,
            i = q.used++
          q.mesh.setMatrixAt(i, p.mat)
          q.mesh.setColorAt(i, color.set(k.color))
          q.mat.setXYZW(i, k.metal, k.rough, k.brush, k.glow)
        }
        for (const q of pools.values()) {
          q.mesh.count = q.used
          q.mesh.visible = q.used > 0
          q.mesh.instanceMatrix.needsUpdate = q.mat.needsUpdate = true
          if (q.mesh.instanceColor) q.mesh.instanceColor.needsUpdate = true
        }
      },
      dispose() {
        for (const q of pools.values()) {
          q.mesh.geometry.dispose()
          q.mesh.dispose()
        }
      },
    }
  }
  const moving = crowd(),
    still = crowd()
  let lastStill: Shape[] | undefined
  const sheet = atlas(),
    decalLook = new T.MeshStandardMaterial({ map: sheet, roughness: 0.38, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, emissiveMap: sheet, emissive: 0xffffff, emissiveIntensity: 1 })
  decalLook.onBeforeCompile = (m) => {
    m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLit; varying float vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = aLit;')
    m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vLit;')
  }
  let decals: T.Mesh | undefined,
    lastLabels: Print[] | undefined
  const waferGeo = waferShape(),
    waferMat = waferLook(),
    discs: T.Mesh[] = []
  /* ---------- 바닥: 구멍 뚫린 이중 바닥판 + 반사 ---------- */
  const mirror = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }),
    mirrorMat = new T.Matrix4(),
    ground = new T.MeshStandardMaterial({ color: 0xc9cdcf, roughness: 0.42, metalness: 0 })
  ground.onBeforeCompile = (s) => {
    s.uniforms.tMirror = { value: mirror.texture }
    s.uniforms.uMirror = { value: mirrorMat }
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uMirror; varying vec4 vMir; varying vec3 vAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.0)).xyz; vMir = uMirror * vec4(vAt, 1.0);')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tMirror; varying vec4 vMir; varying vec3 vAt;' + NOISE)
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor = roughness;
         vec2 tile = (vAt.xz + vec2(0.3, 0.1)) / 1.2, tq = abs(fract(tile) - 0.5);
         vec2 tw = fwidth(tile);
         float seam = max(smoothstep(0.5 - 0.006 - tw.x, 0.5 - 0.002, tq.x), smoothstep(0.5 - 0.006 - tw.y, 0.5 - 0.002, tq.y));
         vec2 hole = fract(tile * 26.0) - 0.5; float hw = max(fwidth(tile.x), fwidth(tile.y)) * 26.0;
         float inside = step(max(tq.x, tq.y), 0.43);
         float dots = inside * (1.0 - smoothstep(0.24 - hw, 0.24 + hw, length(hole)));
         dots = mix(dots, inside * 0.18, smoothstep(0.35, 0.9, hw));
         float tone = h31(vec3(floor(tile), 1.0));
         /* 구멍 무늬는 장비 가까이에서만 보이고 멀어지면 옅어져요 */
         float calm = 1.0 - smoothstep(1.8, 4.6, length(vAt.xz * vec2(0.75, 1.0)));
         dots *= calm;
         diffuseColor.rgb *= (0.985 + 0.025 * tone) * (1.0 - 0.2 * seam) * (1.0 - 0.3 * dots);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `vec2 mu = vMir.xy / vMir.w; vec3 eyeV = normalize(vViewPosition);
         float fres = 0.10 + 0.55 * pow(1.0 - saturate(dot(normal, eyeV)), 3.0);
         vec3 back = vec3(0.0); vec2 px = vec2(1.0) / vec2(textureSize(tMirror, 0));
         for (int i = 0; i < 9; i++) { float a = float(i) * 2.4, r = sqrt(float(i) / 9.0) * 7.0;
           back += textureLod(tMirror, mu + vec2(cos(a), sin(a) * 1.6) * r * px, 2.2).rgb; }
         outgoingLight = mix(outgoingLight, back / 9.0, fres * (1.0 - 0.8 * dots) * (1.0 - 0.6 * seam));
         #include <opaque_fragment>`,
      )
  }
  const floor = new T.Mesh(new T.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), ground)
  floor.receiveShadow = true
  scene.add(floor)
  /* 플라즈마: 시선을 따라 지나는 길이만큼 빛나는 타원 덩어리 */
  const plasma = new T.Mesh(
    new T.SphereGeometry(1, 40, 24),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { uPower: { value: 0 } },
      vertexShader: 'varying vec3 vN, vE; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vE = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform float uPower; varying vec3 vN, vE; void main() { float d = pow(saturate(dot(normalize(vN), normalize(vE))), 1.6); gl_FragColor = vec4(mix(vec3(0.45, 0.16, 1.0), vec3(0.95, 0.72, 1.0), d * 0.7) * d * uPower, 1.0); }'.replace('saturate', 'abs'),
    }),
  )
  plasma.visible = false
  plasma.userData.air = true
  const spark = new T.PointLight(0x9a62ff, 0, 1.1, 2)
  scene.add(plasma, spark)

  const target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }),
    chain = new EffectComposer(gl, target),
    ao = new GTAOPass(scene, camera, 4, 4),
    bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.2, 0.45, 2.6),
    grade = new ShaderPass(Grade)
  const aoAny = ao as unknown as { normalMaterial: T.Material; _overrideVisibility: () => void; _visibilityCache: T.Object3D[] }
  aoAny.normalMaterial = bend(new T.MeshNormalMaterial({ blending: T.NoBlending }))
  aoAny._overrideVisibility = () =>
    scene.traverse((o) => {
      if (!o.userData.air || !o.visible) return
      o.visible = false
      aoAny._visibilityCache.push(o)
    })
  ao.updateGtaoMaterial({ radius: 0.26, distanceExponent: 1.5, thickness: 1, scale: 1.15, samples: 12 })
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, rings: 2, samples: 16 })
  chain.addPass(new RenderPass(scene, camera))
  chain.addPass(ao)
  chain.addPass(bloom)
  chain.addPass(grade)
  let size = '',
    tier = 0,
    slow = 0,
    last = 0
  const eye = new T.Vector3(),
    at = new T.Vector3(),
    v = new T.Vector3(),
    caster = new T.Raycaster()
  return {
    draw(o: Shot, w: number, h: number) {
      /* 기기가 힘들어하면 그늘 → 해상도 → 번짐 순서로 줄여요 */
      const now = performance.now(),
        gap = now - last
      last = now
      if (gap < 220) slow = gap > 75 ? slow + 1 : Math.max(0, slow - 0.5)
      if (slow > 20 && tier < 3) {
        tier++
        slow = 0
        size = ''
      }
      const id = w + 'x' + h
      if (id !== size) {
        size = id
        const r = Math.min(devicePixelRatio || 1, tier > 1 ? 1 : 2, Math.sqrt((tier ? 1.8e6 : 3.4e6) / (w * h)))
        gl.setPixelRatio(r)
        gl.setSize(w, h, false)
        chain.setPixelRatio(r)
        chain.setSize(w, h)
        mirror.setSize(Math.max(2, Math.round((w * r) / 2)), Math.max(2, Math.round((h * r) / 2)))
        ao.enabled = tier < 1
        bloom.enabled = tier < 3
      }
      if (o.still !== lastStill) still.fill((lastStill = o.still) ?? [])
      moving.fill(o.pieces)
      if (o.labels !== lastLabels) {
        lastLabels = o.labels
        if (decals) {
          scene.remove(decals)
          decals.geometry.dispose()
        }
        decals = new T.Mesh(sheetQuads(o.labels ?? []), decalLook)
        decals.receiveShadow = true
        decals.userData.air = true
        scene.add(decals)
      }
      const wafers = o.wafers ?? []
      while (discs.length < wafers.length) {
        const m = new T.Mesh(waferGeo, waferMat)
        m.castShadow = m.receiveShadow = true
        discs.push(m)
        scene.add(m)
      }
      discs.forEach((m, i) => {
        const q = wafers[i]
        m.visible = !!q
        if (!q) return
        m.position.set(...q.at)
        m.rotation.y = -q.turn
        m.scale.setScalar(q.r)
      })
      plasma.visible = !!o.emission && o.emission.intensity > 0.01
      spark.intensity = 0
      if (o.emission && plasma.visible) {
        const e = o.emission
        plasma.position.set(...e.center)
        plasma.scale.set(e.radius, e.half, e.radius)
        ;(plasma.material as T.ShaderMaterial).uniforms.uPower.value = e.intensity * 1.5
        spark.position.set(...e.center)
        spark.intensity = e.intensity * 0.5
      }
      floor.position.y = o.floor
      /* 카메라: 장비가 비어 있는 자리 한가운데에 꽉 차게 */
      const [sx, sy, sw, sh] = o.safe,
        half = Math.tan((camera.fov * Math.PI) / 360),
        far = Math.max(o.span[1] / (2 * half * (sh / h)), o.span[0] / (2 * half * (sw / h)))
      at.set(...o.at)
      eye.set(Math.sin(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), Math.cos(o.yaw) * Math.cos(o.pitch)).multiplyScalar(far).add(at)
      if (eye.y < o.floor + 0.25) eye.y = o.floor + 0.25
      camera.aspect = w / h
      camera.near = Math.max(0.05, far * 0.1)
      camera.far = far + 60
      camera.position.copy(eye)
      camera.lookAt(at)
      camera.setViewOffset(w, h, w / 2 - (sx + sw / 2), h / 2 - (sy + sh / 2), w, h)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      const fog = scene.fog as T.Fog
      fog.near = far + 4
      fog.far = far + 22
      sun.target.position.copy(at)
      sun.position.set(at.x - 3.4, at.y + 8, at.z + 4.4)
      /* 바닥에 비친 모습 먼저 */
      if (tier < 2) {
        mirrorCam.position.set(eye.x, 2 * o.floor - eye.y, eye.z)
        mirrorCam.up.set(0, -1, 0)
        mirrorCam.lookAt(at.x, 2 * o.floor - at.y, at.z)
        mirrorCam.up.set(0, 1, 0)
        mirrorCam.projectionMatrix.copy(camera.projectionMatrix)
        mirrorCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
        mirrorCam.updateMatrixWorld()
        mirrorMat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse)
        floor.visible = false
        gl.setRenderTarget(mirror)
        gl.clear()
        gl.render(scene, mirrorCam)
        gl.setRenderTarget(null)
        floor.visible = true
        gl.shadowMap.autoUpdate = false
      }
      chain.render()
      gl.shadowMap.autoUpdate = true
      return (p: V) => {
        v.set(...p).project(camera)
        return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h]
      }
    },
    /** 캔버스 안의 자리(0~1)에서 보이는 곳으로 뻗는 시선 */
    ray(x: number, y: number) {
      caster.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), camera)
      return caster.ray
    },
    dispose() {
      gone = true
      decals?.geometry.dispose()
      decalLook.dispose()
      sheet.dispose()
      moving.dispose()
      still.dispose()
      shapes.forEach((g) => g.dispose())
      ;[solid, clear, waferMat, ground, aoAny.normalMaterial, plasma.material as T.Material].forEach((m) => m.dispose())
      ;[waferGeo, floor.geometry, plasma.geometry].forEach((g) => g.dispose())
      scene.environment?.dispose()
      mirror.dispose()
      chain.dispose()
      target.dispose()
      gl.dispose()
      gl.forceContextLoss()
    },
  }
}
