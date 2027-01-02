/* 사진 같은 3D의 재료: 모서리를 둥글린 기본 모양과, 색 이름표를 실제 재질(금속·도장·플라스틱·유리)로 바꾸는 표.
   모형 데이터(mechanism.ts · mesh.ts)는 그대로 두고 겉모습만 바꿔요 */
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Shape } from '../mesh.ts'
/* 크기를 늘려도 모서리 둥글기는 그대로이도록, 꼭짓점마다 '안쪽으로 물러날 방향'과 '둥근 면의 방향'을 따로 담아요 */
function bevelled(core: number[], inward: number[], normal: number[], index: number[], turn = 0) {
  const g = new T.BufferGeometry(),
    n = core.length / 3
  g.setAttribute('position', new T.Float32BufferAttribute(core, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('aIn', new T.Float32BufferAttribute(inward, 3))
  g.setAttribute('aBev', new T.Float32BufferAttribute(new Array(n).fill(1), 1))
  g.setAttribute('aTurn', new T.Float32BufferAttribute(new Array(n).fill(turn), 1))
  g.setIndex(index)
  return g
}
export function roundBox() {
  const r = 0.2,
    src = new RoundedBoxGeometry(1, 1, 1, 2, r),
    p = src.attributes.position,
    nn = src.attributes.normal,
    core: number[] = [],
    inn: number[] = [],
    nor: number[] = []
  for (let i = 0; i < p.count; i++) {
    const n = [nn.getX(i), nn.getY(i), nn.getZ(i)],
      s = [p.getX(i), p.getY(i), p.getZ(i)].map((v, j) => Math.sign(v - n[j] * r) || 1)
    core.push(...s.map((v) => v / 2))
    inn.push(...s)
    nor.push(...n)
  }
  const index = src.index ? Array.from(src.index.array) : Array.from({ length: p.count }, (_, i) => i)
  src.dispose()
  return bevelled(core, inn, nor, index)
}
export function roundCylinder(seg: number) {
  const core: number[] = [],
    inn: number[] = [],
    nor: number[] = [],
    index: number[] = [],
    /* [바깥인지, 위아래, 방향 각도] : 윗면 가운데 → 윗면 끝 → 둥근 모서리 → 옆면 → 아래 */
    rows: [number, number, number][] = [
      [0, 1, 90],
      [1, 1, 90],
      [1, 1, 60],
      [1, 1, 30],
      [1, 1, 0],
      [1, -1, 0],
      [1, -1, -30],
      [1, -1, -60],
      [1, -1, -90],
      [0, -1, -90],
    ]
  for (const [out, up, deg] of rows)
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2,
        x = Math.cos(a),
        z = Math.sin(a),
        c = Math.cos((deg * Math.PI) / 180),
        s = Math.sin((deg * Math.PI) / 180)
      core.push(x * out, up / 2, z * out)
      inn.push(x * out, up, z * out)
      nor.push(x * c, s, z * c)
    }
  const w = seg + 1
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < seg; i++) {
      const a = j * w + i
      index.push(a, a + 1, a + w, a + 1, a + w + 1, a + w)
    }
  return bevelled(core, inn, nor, index, 1)
}
/** 그 밖의 모양(고리·입자)은 그대로 써요 */
export function asIs(src: T.BufferGeometry) {
  const q = (src as T.TorusGeometry).parameters as { radius: number; tube: number } | undefined,
    g = src.type === 'TorusGeometry' && q ? new T.TorusGeometry(q.radius, q.tube, 14, 72) : src.clone(),
    n = g.attributes.position.count
  g.setAttribute('aIn', new T.Float32BufferAttribute(new Float32Array(n * 3), 3))
  g.setAttribute('aBev', new T.Float32BufferAttribute(new Float32Array(n), 1))
  g.setAttribute('aTurn', new T.Float32BufferAttribute(new Float32Array(n), 1))
  return g
}
/** 불투명 · 비치는 플라스틱과 유리 · 빛나는 것 */
export type Look = { layer: 'solid' | 'clear'; color: number; metal: number; rough: number; brush: number; glow: number }
const solid = (color: number, metal: number, rough: number, brush = 0, glow = 0): Look => ({ layer: 'solid', color, metal, rough, brush, glow })
const clear = (color: number, rough: number): Look => ({ layer: 'clear', color, metal: 0, rough, brush: 0, glow: 0 })
const inox = solid(0xc9c8c4, 1, 0.3, 1),
  machined = solid(0xb4b8bb, 1, 0.38, 0.6),
  alloy = solid(0x8d9296, 1, 0.42, 0.5),
  powder = solid(0xe6e7e3, 0, 0.44),
  anodized = solid(0x23272b, 0.35, 0.46),
  rubber = solid(0x111315, 0, 0.78),
  copper = solid(0xd98a5c, 1, 0.26, 0.3)
const table: Record<number, Look> = {
  0xb1c2cd: inox, 0xb6bbbe: inox, 0xa7afb2: inox, 0xa5b4bc: solid(0xbfc2c3, 1, 0.34, 1), 0xe8eded: inox,
  0x6a8094: machined, 0x89959a: solid(0xd0d0cd, 1, 0.16, 0.2), 0x80919a: machined, 0xd0d6d7: machined, 0xd5d9d9: machined,
  0x626c73: alloy, 0x717d82: alloy,
  0xebf0ee: solid(0xeeeeea, 0, 0.3), 0xe8eae8: powder, 0xe9e9e4: powder, 0xf9f6e5: solid(0xf4f1e6, 0, 0.55),
  0x30475b: anodized, 0x34424a: anodized, 0x353a3f: anodized, 0x485d70: anodized,
  0x142332: solid(0x0d0f11, 0, 0.16), 0x1e252b: rubber, 0x161d22: rubber,
  0xe18b49: copper, 0xfb9257: { ...copper, color: 0xffa066, glow: 0.5 }, 0xa55c2c: copper,
  0xb7d4de: solid(0xf2efe6, 0, 0.35),
  0x263739: clear(0x33505a, 0.06), 0x367293: clear(0x4f8fae, 0.06), 0x97550d: clear(0xd98518, 0.12),
  0xad6416: clear(0xe0831c, 0.24), 0xf5b543: clear(0xf0982c, 0.24), 0xe49b31: clear(0xec8f22, 0.24), 0xffb947: clear(0xf0982c, 0.3),
  /* 꾸밈 부품 전용 색 */
  0xf2c200: solid(0xf0b400, 0, 0.36), 0xc8102e: solid(0xb80f24, 0, 0.3), 0x2f6fb0: solid(0x2c67a5, 0, 0.34), 0x2b4a5c: solid(0x35586b, 0.2, 0.05), 0x0f1214: solid(0x15181b, 0, 0.5), 0xdad9d2: solid(0xefeee8, 0, 0.38), 0xc0c4c6: solid(0xcfd0ce, 1, 0.2, 0.15), 0x9fa4a6: solid(0xa9acad, 1, 0.34, 0.35),
  0x1fa6d1: solid(0x1b86b8, 0, 0.32), 0xe8ab4e: solid(0xef8a2b, 0, 0.32),
  0x647786: solid(0xb3b7b9, 1, 0.34, 0.5), 0xc4d0da: inox, 0xc1d3db: solid(0xd6d6d3, 1, 0.14), 0x95a9b9: inox, 0xb4c4d3: inox, 0xb7c6cb: inox, 0x97b6be: solid(0xeeeeea, 0, 0.3),
  /* RF가 켜졌다는 표시 */
  0x8c6bed: solid(0x6d55c4, 0, 0.4, 0, 0.35),
  0x39485c: solid(0x5d6672, 1, 0.14),
}
/* 이송 장비 몸통처럼 큰 덩어리는 밝은 도장 금속으로 */
const size = (p: Shape) => {
  const e = p.mat.elements
  return Math.hypot(e[0], e[1], e[2]) * Math.hypot(e[8], e[9], e[10])
}
export function look(p: Shape): Look {
  if (p.color === 0x30475b && p.geo.type === 'BoxGeometry' && size(p) > 0.8) return solid(0xd3d6d6, 0, 0.42)
  if (p.color === 0x6a8094 && size(p) > 0.8) return solid(0xd2d3d1, 1, 0.34, 0.8)
  if (p.key === '웨이퍼') return solid(0x7d8aa0, 1, 0.13)
  if (p.shine) return solid(p.color, 0, 0.3, 0, p.color === 0xebf0ee ? 0.3 : p.color === 0xfcffff || p.color === 0xd1e3ea ? 0.7 : 2.4)
  return table[p.color] ?? solid(p.color, 0, 0.42)
}
/** 고른 부품: 재질은 남기고 주황빛을 입혀요 */
const accent = new T.Color(0xf2862b)
export const marked = (k: Look): Look => ({ ...k, layer: 'solid', color: new T.Color(k.color).lerp(accent, 0.72).getHex(), metal: k.metal * 0.35, glow: Math.max(k.glow, 0.22) })
const half = (p: Shape) => (p.geo.type === 'BoxGeometry' ? [0.5, 0.5, 0.5] : p.geo.type === 'CylinderGeometry' ? [1, 0.5, 1] : [1, 1, 1])
export function lowest(list: Shape[]) {
  let y = Infinity
  for (const p of list) {
    const e = p.mat.elements,
      h = half(p)
    y = Math.min(y, e[13] - Math.abs(e[1]) * h[0] - Math.abs(e[5]) * h[1] - Math.abs(e[9]) * h[2])
  }
  return Number.isFinite(y) ? y : 0
}
/** 시선이 처음 닿는 조각의 이름 */
export function touch(list: Shape[], ray: T.Ray) {
  const inv = new T.Matrix4(),
    r = new T.Ray(),
    hit = new T.Vector3(),
    box = new T.Box3()
  let best = Infinity,
    key = ''
  for (const p of list) {
    if (!p.key || p.geo.type === 'OctahedronGeometry') continue
    const h = half(p)
    r.copy(ray).applyMatrix4(inv.copy(p.mat).invert())
    box.min.set(-h[0], -h[1], -h[2])
    box.max.set(h[0], h[1], h[2])
    if (!r.intersectBox(box, hit)) continue
    /* 둥근 기둥의 네 귀퉁이는 빼요 */
    if (p.geo.type === 'CylinderGeometry' && Math.abs(hit.y) > 0.499 && Math.hypot(hit.x, hit.z) > 1) continue
    const d = hit.applyMatrix4(p.mat).distanceTo(ray.origin)
    if (d < best) {
      best = d
      key = p.key
    }
  }
  return key
}
