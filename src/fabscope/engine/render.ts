import * as T from 'three'
import { fingerprint, type LightMap } from './surfaces.ts'
type SurfaceData = { ambient: Uint8Array; prints: Uint8Array; layout: LightMap }
let surfaces: SurfaceData | undefined
export function installSurfaces(data: SurfaceData) {
  surfaces = data
}
type Decal = { index: number; u0: number; u1: number; u2: number; v0: number; v1: number; v2: number }
import type { Model, View, V } from './mesh.ts'
export type Camera = {
  yaw: number
  pitch: number
  zoom: number
  dx: number
  dy: number
  walk: boolean
  at: V
  /** 있으면 이 거리에서 보는 원근으로 그려요(사진 같은 3D와 자리를 맞출 때) */
  far?: number
}
export const home = (): Camera => ({
  yaw: 0.637,
  pitch: 0.61,
  zoom: 1,
  dx: 0,
  dy: 0,
  walk: false,
  at: [0, 1.65, 5.9],
})
export type Bake = ReturnType<typeof bake>
const tmp = new T.Vector3(),
  l = new T.Vector3(-0.46, 0.82, 0.39).normalize()
export function bake(m: Model, v: View) {
  const keys = [''],
    tri: number[] = [],
    colors: number[] = [],
    ids: number[] = [],
    norms: number[] = []
  const decals: Decal[] = []
  const sheets = v.fp ? surfaces : undefined
  for (const p of m.pieces) {
    if (p.finish && !sheets) continue
    const lightRect =
      sheets && m.pieces.length > 250 && !p.finish && !p.shine && p.geo.type === 'BoxGeometry'
        ? sheets.layout.coordinates.get(fingerprint(p))
        : undefined
    const { geo, mat, color, key } = p
    let ix = keys.indexOf(key)
    if (ix === -1) ix = keys.push(key) - 1
    const pos = geo.attributes.position,
      idx = geo.index
    let coords: number[] = []
    for (let j = 0; j < pos.count; j++) {
      tmp.fromBufferAttribute(pos, j).applyMatrix4(mat)
      coords.push(tmp.x, tmp.y, tmp.z)
    }
    // Particle meshes may store triangle vertices directly, with no index buffer.
    for (let i = 0; i < (idx?.count ?? pos.count); i += 3) {
      const a = (idx ? idx.getX(i) : i) * 3,
        b = (idx ? idx.getX(i + 1) : i + 1) * 3,
        c = (idx ? idx.getX(i + 2) : i + 2) * 3
      const x = coords[a],
        y = coords[a + 1],
        z = coords[a + 2],
        x1 = coords[b],
        y1 = coords[b + 1],
        z1 = coords[b + 2],
        x2 = coords[c],
        y2 = coords[c + 1],
        z2 = coords[c + 2]
      const u = x1 - x,
        r = y1 - y,
        s = z1 - z,
        f = x2 - x,
        g = y2 - y,
        h = z2 - z
      tmp.set(r * h - s * g, s * f - u * h, u * g - r * f).normalize()
      let light = 0.644 + 0.142 * tmp.y + 0.35 * tmp.dot(l)
      if (v.fp) light = 0.862 + 0.097 * tmp.y + 0.079 * tmp.dot(l) + 0.041 * Math.abs(tmp.z)
      if (p.shine) light = 1.17
      if (sheets && lightRect) {
        // Three BoxGeometry indices enumerate two triangles for each signed face.
        const r4 = 4 * Math.floor(i / 6),
          ix = lightRect[r4],
          iy = lightRect[r4 + 1],
          w = lightRect[r4 + 2],
          h = lightRect[r4 + 3]
        const avg = (u: number, v: number) =>
          sheets.ambient[ix + Math.floor(w * u) + (iy + Math.floor(h * v)) * 2048]
        const k =
          (avg(0.22, 0.22) + avg(0.78, 0.22) + avg(0.22, 0.78) + avg(0.78, 0.78) + avg(0.5, 0.5)) / 990
        light = light * 0.45 + 0.55 * Math.min(1.12, k + 0.023)
      }
      if (sheets && p.finish && Math.abs(geo.attributes.normal.getZ(a / 3)) > 0.999) {
        const id = p.finish - 1,
          u = (i: number) => 0.5 + pos.getX(i / 3),
          v = (i: number) => 0.5 - pos.getY(i / 3)
        decals[ids.length] = {
          index: ((id % 4) * 512 + Math.floor(id / 4) * 256 * 2048) * 4,
          u0: u(a),
          u1: u(b),
          u2: u(c),
          v0: v(a),
          v1: v(b),
          v2: v(c),
        }
      }
      const selected =
        (!v.fp || key.startsWith('PART:')) &&
        key !== '' &&
        key === (v.fp ? 'PART:' + v.part : v.detail ? v.part : v.id) &&
        !v.mini
      let red = (color >> 16) * light,
        green = ((color >> 8) & 255) * (light + 0.027),
        blue = (color & 255) * (light + (v.fp ? 0.041 : 0.085))
      if (selected) {
        red *= v.detail ? 0.38 : 0.79
        green = green * 0.88 + (v.detail ? 92 : 39)
        blue = blue * 0.88 + (v.detail ? 109 : 44)
      }
      if (v.xray && !v.detail && key !== v.id) {
        red *= 0.32
        green *= 0.57
        blue *= 0.77
      }
      if (v.xray && v.detail && !selected) {
        red *= 0.51
        green *= 0.82
        blue *= 1.1
      }
      tri.push(x, y, z, x1, y1, z1, x2, y2, z2)
      colors.push(
        Math.min(255, Math.max(0, red)),
        Math.min(255, Math.max(0, green)),
        Math.min(255, Math.max(0, blue)),
      )
      ids.push(ix)
      norms.push(tmp.x, tmp.y, tmp.z)
    }
  }
  return {
    decals,
    textured: !!sheets,
    tri: new Float32Array(tri),
    colors: new Uint8ClampedArray(colors),
    ids: new Uint16Array(ids),
    norms: new Float32Array(norms),
    keys,
  }
}
export function gpuGeometry(a: Bake) {
  const geom = new T.BufferGeometry(),
    col = new Float32Array(a.tri.length)
  for (let i = 0; i < a.colors.length; i += 3) {
    const c = new T.Color().setRGB(
      a.colors[i] / 255,
      a.colors[i + 1] / 255,
      a.colors[i + 2] / 255,
      T.SRGBColorSpace,
    )
    for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], i * 3 + j * 3)
  }
  geom.setAttribute('position', new T.BufferAttribute(a.tri, 3))
  geom.setAttribute('color', new T.BufferAttribute(col, 3))
  geom.computeVertexNormals()
  return geom
}
export function frameProjection(m: Model, v: View, cam: Camera, w: number, h: number) {
  const a = Math.sin(cam.yaw),
    c = Math.cos(cam.yaw),
    p = Math.sin(cam.pitch),
    q = Math.cos(cam.pitch)
  let k =
    (m.w === 24 ? 0.903 : 0.943) *
    Math.min(w / (m.w * 0.82 + m.h * 0.61 + 0.9), h / (m.w * 0.61 * 0.568 + m.h * 0.82 * 0.568 + 4.28))
  if (v.detail || v.mini)
    k =
      Math.min(
        w / (6.37 + v.exploded * 2.72),
        h / ((v.id === 'CRYSTAL-PULLER-01' ? 6.42 : 5.75) + v.exploded * 2.58),
      ) * (v.mini ? 1.04 : 1.01)
  k *= cam.zoom
  const y =
    v.mini || v.detail
      ? (v.id === 'CRYSTAL-PULLER-01' ? 2.15 : 1.49) + v.exploded * 0.26
      : m.w === 24
        ? 1.28
        : 1.18
  const ox = w * (0.5 + cam.dx),
    oy = h * (0.5 + cam.dy) + y * q * k
  const v0 = (n: number) => n - y
  function project(x: number, y: number, z: number): V {
    if (cam.walk) {
      x -= cam.at[0]
      y -= cam.at[1]
      z -= cam.at[2]
      const d = -((x * a + z * c) * q + y * p)
      const f = Math.min(w * 0.905, h * 0.735) * cam.zoom
      return [
        w / 2 + ((x * c - z * a) * f) / Math.max(d, 0.012),
        h / 2 + (((x * a + z * c) * p - y * q) * f) / Math.max(d, 0.012),
        d < 0.035 ? -1e7 : 1 / d,
      ]
    }
    if (cam.far) {
      const Y = v0(y),
        d = (x * a + z * c) * q + Y * p,
        s = cam.far / Math.max(0.2, cam.far - d)
      return [ox + (x * c - z * a) * k * s, h * (0.5 + cam.dy) + ((x * a + z * c) * p - Y * q) * k * s, cam.far * (s - 1)]
    }
    return [ox + (x * c - z * a) * k, oy + ((x * a + z * c) * p - y * q) * k, (x * a + z * c) * q + y * p]
  }
  return { project, k, ox, oy, focus: y }
}
// Reuse depth, selection and pixel buffers only on the moving foreground.
const rolling = new WeakMap<
  CanvasRenderingContext2D,
  { img: ImageData; depth: Float32Array; hit: Uint16Array; w: number; h: number; lo: number; hi: number }
>()
export function draw(
  ctx: CanvasRenderingContext2D,
  m: Model,
  v: View,
  cam: Camera,
  raw: Bake,
  back?: { depth: Float32Array; w: number; h: number },
) {
  const w = ctx.canvas.width,
    h = ctx.canvas.height,
    L = w * h
  const { project, k } = frameProjection(m, v, cam, w, h)
  let store = back ? rolling.get(ctx) : undefined
  if (!store || store.w !== w || store.h !== h) {
    store = {
      img: ctx.createImageData(w, h),
      depth: new Float32Array(L).fill(-1e6),
      hit: new Uint16Array(L),
      w,
      h,
      lo: L,
      hi: 0,
    }
    if (back) rolling.set(ctx, store)
  }
  const { img, depth, hit } = store,
    rgba = img.data
  if (back && store.lo <= store.hi) {
    const start = store.lo,
      end = store.hi + 1
    rgba.fill(0, start * 4, end * 4)
    depth.fill(-1e6, start, end)
    hit.fill(0, start, end)
  }
  const { tri: t, colors: co, ids, keys } = raw
  let minI = L,
    maxI = 0
  const aim = keys.indexOf(v.fp ? 'PART:' + v.part : v.detail ? v.part : v.id)
  const sinA = Math.sin(cam.yaw),
    cosA = Math.cos(cam.yaw),
    sinP = Math.sin(cam.pitch),
    cosP = Math.cos(cam.pitch)
  const focal = Math.min(w * 0.905, h * 0.735) * cam.zoom
  function raster(i: number, [ax, ay, az]: V, [bx, by, bz]: V, [cx, cy, cz]: V) {
    const sx = bx - ax,
      sy = by - ay,
      tx = cx - ax,
      ty = cy - ay,
      d = sx * ty - sy * tx
    if (d >= -1e-7) return
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
      x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx))),
      y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
      y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)))
    if (x0 > x1 || y0 > y1) return
    minI = Math.min(minI, y0 * w + x0)
    maxI = Math.max(maxI, y1 * w + x1)
    const d1 = ty / d,
      d2 = -sy / d,
      d3 = -tx / d,
      d4 = sx / d,
      db = bz - az,
      dc = cz - az
    const uv = raw.decals[i],
      stamps = surfaces?.prints
    for (let y = y0; y <= y1; y++) {
      let b = d1 * (x0 - ax) + d3 * (y - ay),
        c = d2 * (x0 - ax) + d4 * (y - ay),
        idx = y * w + x0
      for (let x = x0; x <= x1; x++, b += d1, c += d2, idx++) {
        if (b < -1e-6 || c < -1e-6 || b + c > 1.000001) continue
        const z = az + db * b + dc * c
        if (z <= depth[idx]) continue
        depth[idx] = z
        hit[idx] = ids[i]
        const j = idx * 4
        if (uv && stamps) {
          const a = (1 - b - c) * az,
            p = b * bz,
            q = c * cz
          const u = Math.min(511, Math.max(0, Math.floor((512 * (a * uv.u0 + p * uv.u1 + q * uv.u2)) / z)))
          const v = Math.min(255, Math.max(0, Math.floor((256 * (a * uv.v0 + p * uv.v1 + q * uv.v2)) / z)))
          const start = uv.index + 4 * (u + v * 2048)
          rgba[j] = stamps[start]
          rgba[j + 1] = stamps[start + 1]
          rgba[j + 2] = stamps[start + 2]
          rgba[j + 3] = 255
          continue
        }
        rgba[j] = co[3 * i]
        rgba[j + 1] = co[3 * i + 1]
        rgba[j + 2] = co[3 * i + 2]
        rgba[j + 3] = 255
      }
    }
  }

  // Retain the visible part of long ducts, handrails and panels crossing the camera plane.
  for (let u = 0, i = 0; u < t.length; u += 9, i++) {
    if (cam.walk) {
      const j = i * 3
      if (
        raw.norms[j] * (t[u] - cam.at[0]) +
          raw.norms[j + 1] * (t[u + 1] - cam.at[1]) +
          raw.norms[j + 2] * (t[u + 2] - cam.at[2]) >=
        0
      )
        continue
    }
    const a = project(t[u], t[u + 1], t[u + 2]),
      b = project(t[u + 3], t[u + 4], t[u + 5]),
      c = project(t[u + 6], t[u + 7], t[u + 8])
    if (a[2] > -1e5 && b[2] > -1e5 && c[2] > -1e5) {
      raster(i, a, b, c)
      continue
    }
    if (a[2] < -1e5 && b[2] < -1e5 && c[2] < -1e5) continue
    const verts: V[] = []
    const dist = (n: number) =>
      -(((t[n] - cam.at[0]) * sinA + (t[n + 2] - cam.at[2]) * cosA) * cosP + (t[n + 1] - cam.at[1]) * sinP)
    for (let j = 0; j < 3; j++) {
      const n = u + j * 3,
        m = u + ((j + 1) % 3) * 3,
        da = dist(n),
        db = dist(m)
      if (da >= 0.036) verts.push(project(t[n], t[n + 1], t[n + 2]))
      if (da >= 0.036 !== db >= 0.036) {
        const f = (0.036 - da) / (db - da)
        verts.push(
          project(
            t[n] + (t[m] - t[n]) * f,
            t[n + 1] + (t[m + 1] - t[n + 1]) * f,
            t[n + 2] + (t[m + 2] - t[n + 2]) * f,
          ),
        )
      }
    }
    for (let k = 2; k < verts.length; k++) raster(i, verts[0], verts[k - 1], verts[k])
  }
  // Short-range screen-space occlusion and highlighting, using the picking buffer.
  const R = v.fp ? Math.max(3, Math.round(h * 0.013)) : Math.max(2, Math.round(k * 0.184)),
    step = Math.max(1, Math.round(w / 600))
  const offsets = [
    -2,
    2,
    -w * 2,
    w * 2,
    -R,
    R,
    -w * R,
    w * R,
    -(w + 1) * R,
    (w + 1) * R,
    (w - 1) * R,
    -(w - 1) * R,
  ]
  for (let i = minI; i <= maxI; i++) {
    const z = depth[i]
    if (z < -1e5) continue
    const j = i * 4
    if (
      back &&
      back.depth[Math.floor((Math.floor(i / w) * back.h) / h) * back.w + Math.floor(((i % w) * back.w) / w)] >
        z + 0.018
    ) {
      rgba[j + 3] = 0
      hit[i] = 0
      continue
    }
    if (
      !v.mini &&
      aim > 0 &&
      hit[i] === aim &&
      (hit[i - step] !== aim ||
        hit[i + step] !== aim ||
        hit[i - step * w] !== aim ||
        hit[i + step * w] !== aim)
    ) {
      rgba[j] = 12
      rgba[j + 1] = 252
      rgba[j + 2] = 255
      continue
    }
    let s = 0
    const slope = v.fp ? (1.25 * z) / h : 0
    for (let a = 0; a < 12; a++) {
      const df = depth[i + offsets[a]] - z
      if (v.fp) {
        if (df > (a < 4 ? 2 : R) * slope && df < z * 1.4) s += a < 4 ? 0.066 : 0.038
      } else if (df > (a < 4 ? 0.067 : 0.24) && df < 3.4) s += a < 4 ? 0.08 : 0.055
    }
    let ao = Math.max(0.48, 1 - s)
    if (v.fp) {
      const sx = (i % w) / w - 0.5,
        sy = ((i / w) | 0) / h - 0.5
      const d = 1 / z,
        fy = (sy * h) / (Math.min(w * 0.905, h * 0.735) * cam.zoom)
      const height = cam.at[1] - (sinP + fy * cosP) * d
      const shade = height < 0.09 ? 0.055 : Math.max(0, 0.99 - height) * 0.156
      const shine = Math.max(0, 1 - 11 * Math.abs(sy + 0.23))
      ao *= 1.07 - 0.21 * (sx * sx + sy * sy) - shade + shine * 0.048
      if (height < 0.07) {
        const side = (sx * w * d) / focal,
          forward = (cosP - fy * sinP) * d
        const X = cam.at[0] + side * cosA - forward * sinA,
          Z = cam.at[2] - side * sinA - forward * cosA
        const az = Math.abs(Z)
        const aisle = Math.max(0, 2.52 - az),
          seam = Math.max(0, Math.abs(X - Math.round((X - 2.75) / 5.5) * 5.5 - 2.75) - 1.82)
        const shadow = Math.max(0, 1 - (aisle * aisle + seam * seam) * 0.7)
        const band = Math.abs(((Z + 100.89) % 2) - 1)
        ao *= 1 - 0.283 * shadow * shadow + 0.078 * Math.max(0, 1 - 3 * band)
        if (az > 0.624 && az < 1.176 && d < 5.4) {
          const hx = ((X * 29 + 480) % 1) - 0.5,
            hz = ((Z * 29 + 480) % 1) - 0.5
          ao *=
            1 - Math.max(0, Math.min(1, (0.071 - hx * hx - hz * hz) * 20)) * 0.41 * Math.max(0, 1 - d / 5.4)
        }
      }
    }
    rgba[j] *= ao
    rgba[j + 1] *= ao
    rgba[j + 2] *= ao
  }
  // Observe a luminous ellipsoid along parallel camera rays. Stop integration at solid surfaces.
  if (m.emission && !cam.walk) {
    const { center, radius, half, intensity } = m.emission
    const [cx, cy, cz] = project(...center)
    const ir = 1 / (radius * radius),
      ih = 1 / (half * half)
    const A = cosP * cosP * ir + sinP * sinP * ih
    const B = sinP * cosP * (ir - ih)
    const C = sinP * sinP * ir + cosP * cosP * ih
    const rX = k * radius,
      rY = k / Math.sqrt(C - (B * B) / A)
    const key = keys.indexOf('플라즈마')
    for (let iy = Math.max(0, Math.floor(cy - rY)); iy <= Math.min(h - 1, cy + rY); iy++) {
      const fy = (iy - cy) / k
      for (let ix = Math.max(0, Math.floor(cx - rX)); ix <= Math.min(w - 1, cx + rX); ix++) {
        const fx = (ix - cx) / k,
          i = iy * w + ix,
          j = i * 4
        const disc = 1 - fx * fx * ir - fy * fy * (C - (B * B) / A)
        if (disc <= 0) continue
        const halfRay = Math.sqrt(disc / A),
          mid = cz - (fy * B) / A
        const path = mid + halfRay - Math.max(depth[i], mid - halfRay)
        if (path <= 0) continue
        const power = intensity * path * Math.sqrt(A) * 0.5
        const alpha = Math.min(1, power * 1.4)
        rgba[j] = rgba[j] * (1 - alpha * 0.74) + (113 + 119 * power) * alpha
        rgba[j + 1] = rgba[j + 1] * (1 - alpha * 0.74) + (46 + 111 * power) * alpha
        rgba[j + 2] = rgba[j + 2] * (1 - alpha * 0.74) + 306 * alpha
        rgba[j + 3] = Math.max(rgba[j + 3], 255 * alpha)
        if (key > 0 && power > 0.2) hit[i] = key
        minI = Math.min(minI, i)
        maxI = Math.max(maxI, i)
      }
    }
  }
  if (back) {
    ctx.clearRect(0, 0, w, h)
    store.lo = minI
    store.hi = maxI
  }
  if (maxI >= minI)
    ctx.putImageData(img, 0, 0, 0, Math.floor(minI / w), w, Math.floor(maxI / w) - Math.floor(minI / w) + 1)
  return { hit, depth, keys, project, k, w, h }
}
export function along(path: V[], t: number): V {
  let len = 0,
    dist: number[] = []
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i]
    dist.push(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
    len += dist[i - 1]
  }
  let n = (t - Math.floor(t)) * len
  for (let i = 0; i < dist.length; i++) {
    if (n <= dist[i] && dist[i] > 0)
      return path[i].map((a, j) => a + ((path[i + 1][j] - a) * n) / dist[i]) as V
    n -= dist[i]
  }
  return path[0]
}
