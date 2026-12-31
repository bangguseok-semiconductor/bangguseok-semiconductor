/* 라인을 걸어 다닐 때의 화면. 예전에는 멈췄을 때만 정밀 렌더러(lens.wasm)가 그린 그림을 덮었는데,
   그 계산식(구운 간접광·모서리 굴림·바닥 타일·유리와 금속 반사·색 보정)을 그대로 셰이더로 옮겨서
   움직이는 동안에도 같은 화질로 보여요. */
import * as T from 'three'
import { lighting } from './optical.ts'
import { fingerprint } from './surfaces.ts'
import type { Model, Shape, View } from './mesh.ts'
import type { Camera } from './render.ts'

const TEXELS = 12,
  PER_ROW = 170,
  NODE_ROW = 512
const METAL = [3488319, 3754076, 6450291, 7437698, 8425882, 9016730, 10837036, 10989490, 11975614, 14781257]
const GLASS = [2504505, 2571844, 4348516, 6767393, 9917709]
const POD = [7951132, 9786893, 10975287, 11231506, 13206571, 13735468]
/** 재질 표: [반사율, 거칠기, 표시] — 표시 1 금속 · 2 유리 · 4 웨이퍼 통(FOUP) · 8 스스로 빛남 */
function finishOf(c: number): [number, number, number] {
  if (c === 16580607 || c === 13755370) return [0, 0.5, 8]
  if (c === 978824 || c === 4652972) return [0.018, 0.17, 8]
  if (METAL.includes(c)) return c === 9016730 ? [0.433, 0.14, 1] : [c === 3488319 ? 0.148 : 0.273, 0.29, 1]
  if (GLASS.includes(c)) return [c === 9917709 ? 0.097 : 0.128, 0.105, 2]
  if (POD.includes(c)) return [0.077, 0.153, 4]
  if ([13686487, 14014937, 15329764, 15264488].includes(c)) return [0.036, 0.32, 0]
  if (c === 1449250 || c === 1975595) return [0.018, 0.25, 0]
  return [0.024, 0.48, 0]
}
const kind = (p: Shape) => (p.geo.type === 'BoxGeometry' ? 0 : p.geo.type === 'CylinderGeometry' ? 1 : 2)

function writePiece(out: Float32Array, at: number, p: Shape, part: string, rects?: number[]) {
  const m = p.mat.elements,
    type = kind(p),
    k = at * TEXELS * 4
  out[k] = m[12]
  out[k + 1] = m[13]
  out[k + 2] = m[14]
  out[k + 3] = type
  const half = type === 0 ? [0.5, 0.5, 0.5] : type === 1 ? [1, 0.5, 1] : [1.046, 1.046, 0.046]
  for (let a = 0; a < 3; a++) {
    const x = m[a * 4],
      y = m[a * 4 + 1],
      z = m[a * 4 + 2],
      len = Math.hypot(x, y, z) || 1e-9
    out[k + 4 + a * 4] = x / len
    out[k + 5 + a * 4] = y / len
    out[k + 6 + a * 4] = z / len
    out[k + 7 + a * 4] = Math.max(len * half[a], 1e-6)
  }
  const color = part && p.key === 'PART:' + part ? 0x12d4e8 : p.color
  const [f0, rough, flags] = finishOf(color)
  out[k + 16] = color
  out[k + 17] = p.finish || 0
  out[k + 18] = f0
  out[k + 19] = rough
  for (let i = 0; i < 24; i++) out[k + 20 + i] = rects ? rects[i] : 0
  out[k + 44] = flags
  out[k + 45] = p.bay || 0
}
function extent(p: Shape) {
  const m = p.mat.elements,
    t = kind(p),
    h = t === 0 ? [0.5, 0.5, 0.5] : t === 1 ? [1, 0.5, 1] : [1.046, 1.046, 0.046]
  const e = [0, 1, 2].map((r) => Math.abs(m[r]) * h[0] + Math.abs(m[4 + r]) * h[1] + Math.abs(m[8 + r]) * h[2])
  return [m[12] - e[0], m[13] - e[1], m[14] - e[2], m[12] + e[0], m[13] + e[1], m[14] + e[2]]
}
/** 반사 광선이 부딪힐 물체를 빨리 찾기 위한 상자 나무 */
function tree(pieces: Shape[]) {
  const box = pieces.map(extent),
    order = pieces.map((_, i) => i)
  const nodes: number[][] = []
  const bound = (a: number, b: number) => {
    const r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
    for (let i = a; i < b; i++)
      for (let k = 0; k < 3; k++) {
        r[k] = Math.min(r[k], box[order[i]][k])
        r[k + 3] = Math.max(r[k + 3], box[order[i]][k + 3])
      }
    return r
  }
  const area = (r: number[]) => {
    const x = r[3] - r[0],
      y = r[4] - r[1],
      z = r[5] - r[2]
    return x * y + y * z + z * x
  }
  function build(a: number, b: number, depth: number): number {
    if (b - a <= 3 || depth > 20) return -(a * 64 + Math.min(63, b - a)) - 1
    let best = Infinity,
      axis = 0,
      cut = (a + b) >> 1
    const all = order.slice(a, b)
    let chosen = all
    for (let k = 0; k < 3; k++) {
      const s = all.slice().sort((i, j) => box[i][k] + box[i][k + 3] - box[j][k] - box[j][k + 3])
      const right: number[] = []
      let r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
      const grow = (q: number[]) => {
        r = [
          Math.min(r[0], q[0]), Math.min(r[1], q[1]), Math.min(r[2], q[2]),
          Math.max(r[3], q[3]), Math.max(r[4], q[4]), Math.max(r[5], q[5]),
        ]
      }
      for (let i = s.length - 1; i > 0; i--) {
        grow(box[s[i]])
        right[i] = area(r)
      }
      r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
      for (let i = 1; i < s.length; i++) {
        grow(box[s[i - 1]])
        const cost = area(r) * i + right[i] * (s.length - i)
        // 깊이가 한도를 넘지 않게 뒤로 갈수록 반반으로 나눠요
        if (cost < best && (depth < 12 || i === s.length >> 1)) {
          best = cost
          axis = k
          cut = a + i
          chosen = s
        }
      }
    }
    void axis
    for (let i = a; i < b; i++) order[i] = chosen[i - a]
    const id = nodes.length
    nodes.push([])
    const l = bound(a, cut),
      rr = bound(cut, b),
      L = build(a, cut, depth + 1),
      R = build(cut, b, depth + 1)
    nodes[id] = [l[0], l[1], l[2], L, l[3], l[4], l[5], R, rr[0], rr[1], rr[2], 0, rr[3], rr[4], rr[5], 0]
    return id
  }
  const root = build(0, order.length, 0)
  if (root < 0) nodes.push([1e9, 1e9, 1e9, -1, 1e9, 1e9, 1e9, -1, 1e9, 1e9, 1e9, 0, 1e9, 1e9, 1e9, 0])
  return { order, nodes }
}
function floats(width: number, height: number, data: Float32Array) {
  const t = new T.DataTexture(data as Float32Array<ArrayBuffer>, width, height, T.RGBAFormat, T.FloatType)
  t.minFilter = t.magFilter = T.NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  return t
}

const VERT = /* glsl */ `
precision highp float;
in vec3 position; in mat4 instanceMatrix; in float aId;
uniform mat4 viewMatrix, projectionMatrix; uniform float uPlane; uniform bool uMirror;
out vec3 vP; flat out int vId;
invariant gl_Position;
void main(){
  vec4 w = instanceMatrix * vec4(position, 1.0);
  vP = w.xyz; vId = int(aId + .5);
  if (uMirror) w.y = 2.0 * uPlane - w.y;
  gl_Position = projectionMatrix * viewMatrix * w;
}`

/* 겉면 걷어 내기: uOpen번 장비는 uCut 높이 위쪽을 지우고, 그 자리에 속을 연 장비(표시 99)를 보여 줘요 */
const PEEL = /* glsl */ `uniform float uOpen, uCut;
bool peeled(sampler2D t){
  if (uOpen <= 0.0) return false;
  float b = texelFetch(t, ivec2((vId % ${PER_ROW}) * ${TEXELS} + 11, vId / ${PER_ROW}), 0).y;
  return b == uOpen ? vP.y > uCut : b == 99.0 && vP.y < uCut;
}`
const FRAG = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP; flat in int vId; out vec4 outColor;
${PEEL}
uniform sampler2D uSelf, uPieces, uNodes, uLight, uFloor;
uniform sampler2DArray uPrints;
uniform vec3 uEye; uniform vec2 uSize; uniform float uPix, uPlane; uniform bool uMirror, uLit, uPrinted; uniform int uTrace;
#define sat(x) clamp(x, 0.0, 1.0)
struct Hit { vec3 n; vec3 rgb; float f0, rough, ao; bool glow; };
vec4 grab(sampler2D t, int id, int k){ return texelFetch(t, ivec2((id % ${PER_ROW}) * ${TEXELS} + k, id / ${PER_ROW}), 0); }
float baked(sampler2D t, int id, int face, vec3 l, vec3 h){
  vec4 r = grab(t, id, 5 + face);
  if (!uLit || r.w == 0.0) return .867;
  int b = face >> 1, u = (b + 1) % 3, v = (b + 2) % 3;
  vec2 q = vec2(l[u] / (2.0 * h[u]) + .5, l[v] / (2.0 * h[v]) + .5);
  q = clamp(sat(q) * r.zw - .5, vec2(0), r.zw - 1.0) + r.xy + .5;
  return textureLod(uLight, q / vec2(2048., 3200.), 0.0).r * 255.0 * .005051;
}
float dots(vec2 p, float k){ p = fract(p * k) - .5; return dot(p, p); }
Hit shade(sampler2D t, int id, vec3 P, vec3 d, float e, bool second, vec3 gx, vec3 gy){
  vec4 A = grab(t, id, 0), X = grab(t, id, 1), Y = grab(t, id, 2), Z = grab(t, id, 3), M = grab(t, id, 4);
  int type = int(A.w + .5), c = int(M.x), ta = int(M.y + .5), flags = int(grab(t, id, 11).x + .5);
  bool metal = (flags & 1) != 0, glass = (flags & 2) != 0, pod = (flags & 4) != 0;
  vec3 q = P - A.xyz, l = vec3(dot(q, X.xyz), dot(q, Y.xyz), dot(q, Z.xyz)), h = vec3(X.w, Y.w, Z.w), g = h - abs(l);
  float small = min(min(h.x, h.y), h.z);
  bool tile = c == 13620180 || c == 11253174;
  vec3 n = vec3(0); int ia;
  if (type == 0) {
    ia = g.x < g.y ? 0 : 1; if (g.z < g[ia]) ia = 2;
    n[ia] = l[ia] >= 0.0 ? 1.0 : -1.0;
    float b = tile ? .00125 : min(small * .46, pod ? .036 : (small > .14 ? .013 : .0055));
    if (b > .0002 && !second) { vec3 m = max(b - g, 0.0) * sign(l); if (dot(m, m) > 0.0) n = normalize(m); }
  } else if (type == 1) {
    float r = length(l.xz); vec3 side = vec3(l.x, 0, l.z) / max(r, 1e-9), top = vec3(0, l.y > 0.0 ? 1.0 : -1.0, 0);
    float o = abs(r - h.x), b = min(.005, small * .28); bool cap = g.y < o;
    ia = cap ? 1 : (abs(l.x) > abs(l.z) ? 0 : 2); n = cap ? top : side;
    if (g.y < b && o < b) n = normalize(side * (b - o) + top * (b - g.y) + 1e-9);
  } else { vec2 r = l.xy / max(length(l.xy), 1e-9); n = normalize(vec3(l.xy - r * (h.x - h.z), l.z)); ia = 2; }
  vec3 N = X.xyz * n.x + Y.xyz * n.y + Z.xyz * n.z; if (dot(d, N) > 0.0) N = -N;
  Hit H; H.n = N; H.f0 = M.z; H.rough = M.w; H.ao = 1.0; H.glow = false;
  if (c == 16580607) { H.rgb = vec3(577, 600, 621); H.glow = true; return H; }
  if (c == 13755370) { H.rgb = vec3(310, 339, 355); H.glow = true; return H; }
  if (c == 978824 || c == 4652972) { H.rgb = vec3(93, 355, 216); return H; }
  bool lm = uLit && grab(t, id, 5).w > 0.0;
  float x;
  if (!lm) x = N.y * .131 + .85;
  else if (type == 0) x = baked(t, id, ia * 2 + (l[ia] < 0.0 ? 1 : 0), l, h);
  else x = n.x * n.x * baked(t, id, n.x < 0.0 ? 1 : 0, l, h) + n.y * n.y * baked(t, id, n.y < 0.0 ? 3 : 2, l, h) + n.z * n.z * baked(t, id, n.z < 0.0 ? 5 : 4, l, h);
  vec3 col = vec3(float(c >> 16), float((c >> 8) & 255), float(c & 255)); H.ao = x;
  if (ia == 2 && ta > 0 && uPrinted) {
    vec2 uv = vec2(l.x / (2.0 * h.x) + .5, .5 - l.y / (2.0 * h.y));
    vec3 s;
    if (second) s = textureLod(uPrints, vec3(uv, float(ta - 1)), log2(max(1.0, e / (2.0 * h.x) * 512.0))).rgb;
    else s = textureGrad(uPrints, vec3(uv, float(ta - 1)), vec2(dot(gx, X.xyz) / (2.0 * h.x), -dot(gx, Y.xyz) / (2.0 * h.y)) * .7, vec2(dot(gy, X.xyz) / (2.0 * h.x), -dot(gy, Y.xyz) / (2.0 * h.y)) * .7).rgb;
    col = s * 255.0; H.ao = 1.0;
    if (ta <= 8) { H.rgb = col * 1.04; H.f0 = .035; H.rough = .13; return H; }
    if (ta == 29) { H.rgb = col * 1.18; H.f0 = .02; H.rough = .25; return H; }
    H.ao = min(1.0, x * .17 + .81); H.f0 = .013;
  }
  if (pod) {
    if (c == 7951132 || c == 13206571) col = sat((1.0 - abs(l.z * 4.0)) * .34 + l.y * 1.15 + .38) * vec3(113, 86, 14) + vec3(113, 47, 7);
    else if (c == 13735468) col = vec3(215, 147, 43);
  }
  if (glass) { col *= sat(l.y * .95 + .35) * .72 + .49; if (c != 9917709) col += vec3(1, 10, 13); }
  if (tile && ia == 1) {
    float s = min(g.x, g.z), j = sat((.0035 - s) / max(.0018, e * .63) + .34) * -.24 + 1.0;
    col = j * vec3(172, 177, 180); H.f0 = .082; H.rough = .32;
    if (c == 11253174) {
      float w = max(e, max(length(gx.xz), length(gy.xz))), m = max(sat(e * 44.0), smoothstep(.006, .0125, w)), o = s < .024 ? 0.0 : sat((.052 - dots(P.xz, 40.0)) / (e * 26.0 + .002) + .48);
      col *= (o * (1.0 - m) + m * .156) * -.68 + .91; H.f0 = .038; H.rough = .46;
    }
    if (max(g.x, g.z) < .066) {
      float r = length(g.xz - .032), w = max(e, .0004);
      float far = sat(e * 60.0);
      col *= mix(1.0, .74, sat((.011 - r) / w + .5) * (1.0 - far)); col *= mix(1.0, .486, sat((.005 - r) / w + .5) * (1.0 - far));
    }
  } else if (c == 15134193 || (c == 13686487 && P.y > 5.12))
    col *= sat((.051 - dots(P.xz, 63.0)) / (e * 54.0 + .01) + .26) * -.26 + .92;
  if (metal) {
    float j = sat(abs(fract(N.y * .567 + N.x * .44 + N.z * .876 + .67) - .5) * -4.0 + 1.0) * .21 + sat(N.y + .67) * .16 + .86;
    col *= j * (H.f0 * -.34 + 1.055);
  }
  if (type == 0 && !tile && ta == 0) col *= max(0.0, N.z * .195 - N.x * .28 + N.y * .65) * .083 + .984;
  if (!lm) col *= max(N.y, 0.0) * .13 + .965 + min(N.y, 0.0) * .114;
  H.rgb = col * H.ao;
  return H;
}
float slab(vec3 o, vec3 i, vec3 a, vec3 b, float far){
  vec3 u = (a - o) * i, v = (b - o) * i, s = min(u, v), t = max(u, v);
  float n = max(max(s.x, s.y), max(s.z, 0.0)), f = min(min(t.x, t.y), t.z);
  return f >= n && n < far ? n : 1e8;
}
float strike(int id, vec3 o, vec3 d, float far){
  vec4 A = grab(uPieces, id, 0), X = grab(uPieces, id, 1), Y = grab(uPieces, id, 2), Z = grab(uPieces, id, 3);
  vec3 q = o - A.xyz, p = vec3(dot(q, X.xyz), dot(q, Y.xyz), dot(q, Z.xyz)), r = vec3(dot(d, X.xyz), dot(d, Y.xyz), dot(d, Z.xyz)), h = vec3(X.w, Y.w, Z.w);
  vec3 inv = 1.0 / (r + vec3(equal(r, vec3(0))) * 1e-9);
  if (uOpen > 0.0 && grab(uPieces, id, 11).y == uOpen && (o + d * .02).y > uCut) return 1e8;
  if (A.w < .5) { float k = slab(p, inv, -h, h, far); return k > 3e-5 ? k : 1e8; }
  if (A.w < 1.5) {
    float a = dot(r.xz, r.xz), b = dot(p.xz, r.xz), D = b * b - a * (dot(p.xz, p.xz) - h.x * h.x);
    if (D < 0.0 || a < 1e-9) return 1e8;
    float s = sqrt(D), y1 = (-h.y - p.y) * inv.y, y2 = (h.y - p.y) * inv.y, n = max((-b - s) / a, min(y1, y2)), f = min((s - b) / a, max(y1, y2));
    return n <= f && n > 3e-5 ? n : 1e8;
  }
  return 1e8;
}
float march(vec3 o, vec3 d, int skip, out int found){
  vec3 inv = 1.0 / (d + vec3(equal(d, vec3(0))) * 1e-9);
  int stack[24]; int top = 0, node = 0; float far = 31.0; found = -1;
  for (int k = 0; k < 160; k++) {
    if (node >= 0) {
      ivec2 q = ivec2((node % ${NODE_ROW / 4}) * 4, node / ${NODE_ROW / 4});
      vec4 a = texelFetch(uNodes, q, 0), b = texelFetch(uNodes, q + ivec2(1, 0), 0), e = texelFetch(uNodes, q + ivec2(2, 0), 0), f = texelFetch(uNodes, q + ivec2(3, 0), 0);
      float s = slab(o, inv, a.xyz, b.xyz, far), t = slab(o, inv, e.xyz, f.xyz, far);
      int L = int(a.w), R = int(b.w);
      if (s < 1e7 && t < 1e7) { if (top < 23) stack[top++] = s < t ? R : L; node = s < t ? L : R; continue; }
      if (s < 1e7) { node = L; continue; }
      if (t < 1e7) { node = R; continue; }
    } else {
      int code = -node - 1, start = code / 64, n = code % 64;
      for (int i = start; i < start + n; i++) { if (i == skip) continue; float s = strike(i, o, d, far); if (s < far) { far = s; found = i; } }
    }
    if (top == 0) break;
    node = stack[--top];
  }
  return far;
}
vec3 grade(vec3 c){
  vec2 f = gl_FragCoord.xy / uSize - .5;
  c *= dot(f, f) * -.2772 + 1.018;
  uint r = uint(gl_FragCoord.x) + uint(gl_FragCoord.y) * 8192u; r = (r >> 16 ^ r) * 2146121005u; r = (r >> 15 ^ r) * 2620285027u;
  c = (c + (float((r >> 24 ^ r >> 8) & 65535u) / 65535.0 - .5) * 1.6) * vec3(.993, 1.0, 1.009);
  c = (c - 139.0) * 1.07 + 139.0;
  vec3 hi = (1.0 - 1.0 / (max(c - 223.0, 0.0) / 35.0 + 1.0)) * 32.0 + 223.0;
  return mix(c, hi, step(223.0, c)) / 255.0;
}
void main(){
  if (peeled(uSelf)) discard;
  vec3 eye = uEye; if (uMirror) { eye.y = 2.0 * uPlane - eye.y; if (vP.y < uPlane + .012) discard; }
  vec3 ray = vP - eye; float t = length(ray); vec3 d = ray / t;
  Hit H = shade(uSelf, vId, vP, d, uPix * t, uMirror, dFdx(vP), dFdy(vP));
  if (uMirror) { outColor = vec4(sqrt(max(H.rgb, 0.0) / 640.0), 1); return; }
  vec3 v = H.rgb;
  if (!H.glow) {
    float dn = dot(d, H.n), a = sat(1.0 - min(1.0, -dn)), fres = a * a * a * a * a * (1.0 - H.f0) * (1.0 - .61 * H.rough);
    bool floorHit = vP.y < .018 && H.n.y > .8;
    vec3 r = d - 2.0 * dn * H.n, m;
    if (floorHit || (uTrace > 0 && H.f0 > .05) || (uTrace > 1 && a > .48)) {
      if (floorHit) { m = texture(uFloor, gl_FragCoord.xy / uSize).rgb; m = m * m * 640.0; m *= mix(vec3(1), vec3(.69), step(291.0, m.r)); }
      else {
        int id; vec3 o = vP + H.n * 4e-4; float s = march(o, r, uTraceSkip(), id);
        if (id < 0) m = vec3(194, 200, 205);
        else { m = shade(uPieces, id, o + r * s, r, uPix * (t + s), true, vec3(0), vec3(0)).rgb; if (m.r > 291.0) m *= .92; }
      }
      m = mix(m, H.ao * vec3(157, 168, 177), sat(H.rough * 1.97 - .025));
    } else m = (sat(r.y * .5 + .5) * vec3(115, 110, 102) + vec3(98, 110, 123)) * H.ao;
    if (r.y > .04) m += H.ao * min(1.0, r.y * 3.0) * sat(1.0 - abs(fract((vP.z + (5.21 - vP.y) * r.z / r.y - .866) * .5 + .5) - .5) / (H.rough * .44 + .06)) * vec3(84, 86, 87);
    float F = fres + H.f0; if (H.f0 < .05) F *= .64; if (floorHit) F *= .574;
    if (H.f0 > .21) m *= vec3(.97, .991, 1.01);
    v = sqrt(max(mix(v * v, m * m, sat(F)), 0.0));
  }
  outColor = vec4(grade(v), 1);
}`

export function gpuWalk(canvas: HTMLCanvasElement, model: Model, v: View) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
    stencil: false,
  })
  if (gl.capabilities.maxTextureSize < 3200) {
    gl.dispose()
    throw Error('Texture size')
  }
  gl.outputColorSpace = T.LinearSRGBColorSpace
  gl.toneMapping = T.NoToneMapping
  gl.setClearColor(new T.Color().setRGB(189 / 255, 201 / 255, 211 / 255, T.LinearSRGBColorSpace))
  gl.info.autoReset = false
  const phone = Math.min(innerWidth, innerHeight) < 600
  // 화면 배율은 처음 한 번 정하고, 움직인다고 낮추지 않아요
  let ratio = phone ? Math.min(devicePixelRatio || 1, 2) : Math.min(2, Math.max(devicePixelRatio || 1, 1.5)),
    trace = phone ? 1 : 2
  const { order, nodes } = tree(model.pieces)
  const pieces = order.map((i) => model.pieces[i])
  const rows = Math.ceil(pieces.length / PER_ROW)
  const table = new Float32Array(PER_ROW * TEXELS * rows * 4)
  pieces.forEach((p, i) => writePiece(table, i, p, v.part))
  const solid = floats(PER_ROW * TEXELS, rows, table)
  const nodeRows = Math.ceil(nodes.length / (NODE_ROW / 4)),
    nodeData = new Float32Array(NODE_ROW * nodeRows * 4)
  nodes.forEach((n, i) => nodeData.set(n, i * 16))
  const branch = floats(NODE_ROW, nodeRows, nodeData)
  const CAR = PER_ROW * 12
  const carTable = new Float32Array(PER_ROW * TEXELS * 12 * 4),
    carTex = floats(PER_ROW * TEXELS, 12, carTable)
  const blank = new T.DataTexture(new Uint8Array([0]), 1, 1, T.RedFormat)
  blank.needsUpdate = true
  const noPrints = new T.DataArrayTexture(new Uint8Array(4), 1, 1, 1)
  noPrints.needsUpdate = true
  const mirror = new T.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: true, stencilBuffer: false, generateMipmaps: false })
  const shared = {
    uPieces: { value: solid },
    uNodes: { value: branch },
    uLight: { value: blank as T.Texture },
    uPrints: { value: noPrints as T.Texture },
    uEye: { value: new T.Vector3() },
    uSize: { value: new T.Vector2(1, 1) },
    uPix: { value: 0.001 },
    uPlane: { value: 0.004 },
    uLit: { value: false },
    uPrinted: { value: false },
    uTrace: { value: trace },
    uOpen: { value: 0 },
    uCut: { value: 9 },
  }
  const material = (self: T.Texture, mirrored: boolean) =>
    new T.RawShaderMaterial({
      glslVersion: T.GLSL3,
      vertexShader: VERT,
      // 자기 자신에게 반사되지 않게 번호를 건너뛰어요 (움직이는 반송차는 나무에 없어서 -1)
      fragmentShader: FRAG.replace('uTraceSkip()', self === solid ? 'vId' : '-1'),
      side: mirrored ? T.BackSide : T.FrontSide,
      uniforms: {
        ...shared,
        uSelf: { value: self },
        uFloor: { value: mirrored ? blank : mirror.texture },
        uMirror: { value: mirrored },
      },
    })
  const depthOnly = (self: T.Texture) =>
    new T.RawShaderMaterial({
      glslVersion: T.GLSL3,
      vertexShader: VERT,
      fragmentShader: `precision highp float; precision highp int; precision highp sampler2D; in vec3 vP; flat in int vId; out vec4 c; uniform sampler2D uSelf;
${PEEL}
void main(){ if (peeled(uSelf)) discard; c = vec4(0); }`,
      uniforms: { uPlane: shared.uPlane, uMirror: { value: false }, uSelf: { value: self }, uOpen: shared.uOpen, uCut: shared.uCut },
      colorWrite: false,
    })
  const main = new T.Scene(),
    below = new T.Scene(),
    camera = new T.PerspectiveCamera(64, 1, 0.066, 42)
  main.matrixWorldAutoUpdate = below.matrixWorldAutoUpdate = false
  const shapes = [
    new T.BoxGeometry(),
    new T.CylinderGeometry(1, 1, 1, 32),
    new T.TorusGeometry(1, 0.046, 8, 48),
  ]
  type Group = { mesh: T.InstancedMesh; ids: T.InstancedBufferAttribute; keys: string[] }
  const trash: { dispose: () => void }[] = []
  function groups(count: number[], self: T.Texture) {
    const look = material(self, false),
      flip = material(self, true),
      early = depthOnly(self)
    trash.push(look, flip, early)
    return shapes.map((shape, k): Group => {
      const geo = shape.clone(),
        n = Math.max(1, count[k]),
        ids = new T.InstancedBufferAttribute(new Float32Array(n), 1)
      geo.setAttribute('aId', ids)
      const mesh = new T.InstancedMesh(geo, look, n)
      const first = new T.InstancedMesh(geo, early, n),
        under = new T.InstancedMesh(geo, flip, n)
      first.instanceMatrix = under.instanceMatrix = mesh.instanceMatrix
      first.renderOrder = -1
      for (const m of [mesh, first, under]) {
        m.frustumCulled = false
        m.matrixAutoUpdate = false
        m.count = 0
      }
      mesh.userData = { first, under, names: [] }
      main.add(first, mesh)
      below.add(under)
      trash.push(geo)
      return { mesh, ids, keys: mesh.userData.names }
    })
  }
  function fill(set: Group[], list: Shape[]) {
    const used = [0, 0, 0]
    list.forEach((p, i) => {
      const k = kind(p),
        g = set[k],
        j = used[k]
      if (j >= g.ids.count) return
      used[k]++
      g.mesh.setMatrixAt(j, p.mat)
      g.ids.setX(j, i)
      g.keys[j] = p.key
    })
    set.forEach((g, k) => {
      g.mesh.count = g.mesh.userData.first.count = g.mesh.userData.under.count = used[k]
      g.mesh.instanceMatrix.needsUpdate = g.ids.needsUpdate = true
      g.mesh.boundingSphere = null
    })
  }
  const tally = (list: Shape[], spare = 0) => [0, 1, 2].map((k) => list.filter((p) => kind(p) === k).length + spare)
  const fixed = groups(tally(pieces), solid)
  fill(fixed, pieces)
  const car = v.oht ? groups([1300, 900, 60], carTex) : []
  let closed = false
  lighting()
    .then((data) => {
      if (closed) return
      pieces.forEach((p, i) => {
        const r = data.layout.coordinates.get(fingerprint(p))
        if (r) table.set(r, i * TEXELS * 4 + 20)
      })
      solid.needsUpdate = true
      const light = new T.DataTexture(data.ambient as Uint8Array<ArrayBuffer>, 2048, 3200, T.RedFormat)
      light.minFilter = light.magFilter = T.LinearFilter
      light.unpackAlignment = 1
      light.needsUpdate = true
      // 표지·화면 그림 29장을 한 장씩 떼어서, 멀리서도 글자가 자글거리지 않게 축소본을 만들어요
      const sheets = new Uint8Array(512 * 256 * 4 * 29)
      for (let i = 0; i < 29; i++)
        for (let y = 0; y < 256; y++) {
          const from = ((Math.floor(i / 4) * 256 + y) * 2048 + (i % 4) * 512) * 4
          sheets.set(data.prints.subarray(from, from + 2048), (i * 256 + y) * 2048)
        }
      const prints = new T.DataArrayTexture(sheets, 512, 256, 29)
      prints.minFilter = T.LinearMipmapLinearFilter
      prints.magFilter = T.LinearFilter
      prints.generateMipmaps = true
      prints.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
      prints.needsUpdate = true
      trash.push(light, prints)
      shared.uLight.value = light
      shared.uPrints.value = prints
      shared.uLit.value = shared.uPrinted.value = true
      dirty = true
    })
    .catch(() => {})
  const pointer = new T.Raycaster()
  let dirty = true,
    slow = 0,
    seen = 0,
    before = 0
  /* 기기가 못 따라오면 한 단계만 가볍게 하고 그대로 둬요. 멈춤·움직임에 따라 오르내리지 않아요. */
  function pace(now: number) {
    const gap = now - before
    before = now
    if (gap > 250 || gap < 1) return
    seen++
    if (gap > 34) slow++
    if (seen < 90) return
    if (slow > 60) {
      if (trace > 1) trace = 1
      else if (ratio > 1.25) ratio = 1.25
      else if (trace) trace = 0
      else ratio = Math.max(1, ratio - 0.25)
    }
    seen = slow = 0
  }
  return {
    ready: () => dirty,
    /** 구운 조명까지 준비됐는지 */
    lit: () => shared.uLit.value,
    /** bay번(1~8) 장비의 겉면을 cut 높이까지 걷어 내요. 0이면 모두 닫힌 상태 */
    peel(bay: number, cut: number) {
      if (shared.uOpen.value === bay && shared.uCut.value === cut) return
      shared.uOpen.value = bay
      shared.uCut.value = cut
      dirty = true
    },
    render(c: Camera, shuttleNow: Model, w: number, h: number, moved = true, sx = 0, sy = 0) {
      dirty = false
      if (moved) pace(performance.now())
      camera.position.set(...c.at)
      camera.rotation.set(-c.pitch, c.yaw, 0, 'YXZ')
      camera.aspect = w / h
      const focal = Math.min(w * 0.905, h * 0.735) * c.zoom
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(h / (2 * focal)))
      if (sx || sy) camera.setViewOffset(w, h, sx, sy, w, h)
      else camera.clearViewOffset()
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      if (gl.getPixelRatio() !== ratio) gl.setPixelRatio(ratio)
      const W = Math.floor(w * ratio),
        H = Math.floor(h * ratio)
      if (canvas.width !== W || canvas.height !== H) gl.setSize(w, h, false)
      const mw = Math.ceil(W * 0.6),
        mh = Math.ceil(H * 0.6)
      if (mirror.width !== mw || mirror.height !== mh) mirror.setSize(mw, mh)
      shared.uEye.value.copy(camera.position)
      shared.uSize.value.set(W, H)
      shared.uPix.value = 1 / (focal * ratio)
      shared.uTrace.value = trace
      if (v.oht) {
        const list = shuttleNow.pieces.slice(0, CAR)
        list.forEach((p, i) => writePiece(carTable, i, p, v.part))
        carTex.needsUpdate = true
        fill(car, list)
      }
      gl.setRenderTarget(mirror)
      gl.render(below, camera)
      gl.setRenderTarget(null)
      gl.render(main, camera)
    },
    /** 고른 부품만 색을 바꿔요. 장면을 다시 만들지 않아서 화면이 끊기지 않아요 */
    mark(part: string) {
      pieces.forEach((p, i) => {
        if (!p.key.startsWith('PART:')) return
        const color = part && p.key === 'PART:' + part ? 0x12d4e8 : p.color,
          [f0, rough, flags] = finishOf(color),
          k = i * TEXELS * 4
        table[k + 16] = color
        table[k + 18] = f0
        table[k + 19] = rough
        table[k + 44] = flags
      })
      solid.needsUpdate = true
      dirty = true
    },
    pick(x: number, y: number) {
      pointer.setFromCamera(new T.Vector2(x * 2 - 1, 1 - 2 * y), camera)
      const res = pointer.intersectObjects(
        [...fixed, ...car].map((g) => g.mesh),
        false,
      )[0]
      return res?.object.userData.names[res.instanceId || 0] || ''
    },
    dispose() {
      closed = true
      for (const g of [...fixed, ...car]) {
        g.mesh.dispose()
      }
      for (const t of [...trash, ...shapes, solid, branch, carTex, blank, noPrints, mirror]) t.dispose()
      gl.dispose()
    },
  }
}
