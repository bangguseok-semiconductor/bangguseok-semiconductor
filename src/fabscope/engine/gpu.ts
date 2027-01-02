/* 라인을 걸어 다닐 때의 화면. 예전에는 멈췄을 때만 정밀 렌더러(lens.wasm)가 그린 그림을 덮었는데,
   그 계산식(구운 간접광·모서리 굴림·바닥 타일·유리와 금속 반사·색 보정)을 그대로 셰이더로 옮겨서
   움직이는 동안에도 같은 화질로 보여요. */
import * as T from 'three'
import { markings } from './optical.ts'
import { daylight, hash } from './daylight.ts'
import type { Model, Shape, View } from './mesh.ts'
import type { Camera } from './render.ts'
import { station } from './line.ts'

const TEXELS = 12,
  PER_ROW = 170,
  NODE_ROW = 512,
  CAR_ROWS = 24
const METAL = [3488319, 3754076, 6450291, 7437698, 8425882, 9016730, 10837036, 10989490, 11975614, 14781257, 0xd0a85c, 0xdcb870]
const GLASS = [2504505, 2571844, 4348516, 6767393, 9917709]
const POD = [7951132, 9786893, 10975287, 11231506, 13206571, 13735468]
const HOT = [0xff8b37, 0xff773d, 0xfb9257, 0xff7326, 0xffb45e, 0x8c6bed, 0xffd98f, 0x7fd4ff]
/** 재질 표: [반사율, 거칠기, 표시] — 표시 1 금속 · 2 유리 · 4 웨이퍼 통(FOUP) · 8 스스로 빛남 */
function finishOf(c: number): [number, number, number] {
  if (c === 16580607 || c === 13755370) return [0, 0.5, 8]
  if (c === 978824 || c === 4652972) return [0.018, 0.17, 8]
  /* 뜨겁게 달아오른 부품: 스스로 빛나요 */
  if (HOT.includes(c)) return [0.02, 0.6, 16]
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
  out[k + 46] = p.data || 0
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
uniform sampler2DArray uPrints; uniform highp sampler3D uAir; uniform vec2 uAtlas; uniform vec4 uGround; uniform vec3 uGrid;
uniform vec3 uEye; uniform vec2 uSize; uniform float uPix, uPlane; uniform bool uMirror, uLit, uPrinted; uniform int uTrace;
#define sat(x) clamp(x, 0.0, 1.0)
struct Hit { vec3 n; vec3 rgb; float f0, rough, ao; bool glow; };
uniform bool uFree; uniform float uFacing; uniform vec3 uClear; uniform vec4 uLamp; uniform vec3 uLampColor;

/* 스튜디오처럼 부드러운 둘레 빛. 움직이는 장비 속은 광선을 쏘지 않고 이 빛만 비춰서 자글거리지 않아요 */
vec3 studio(vec3 r, float rough){
  float y = r.y;
  vec3 c = y > 0.0 ? mix(vec3(168, 175, 181), vec3(226, 231, 234), smoothstep(.05, .8, y)) : mix(vec3(150, 157, 163), vec3(92, 99, 107), sat(-y * 1.7));
  float side = dot(normalize(r.xz + 1e-5), vec2(.52, .854)), w = .1 + rough * .55;
  c += vec3(66, 68, 70) * smoothstep(1.0 - w * 1.6, 1.0, side) * (1.0 - abs(y) * .6);
  c -= vec3(58, 56, 53) * smoothstep(1.0 - w * 2.6, 1.0, -side) * (1.0 - abs(y) * .5);
  c += vec3(40, 41, 42) * smoothstep(1.0 - w, 1.0, dot(r.xz, vec2(-.93, .36)) / max(length(r.xz), 1e-4)) * (1.0 - abs(y));
  return c;
}
float line(float v, float w, float e){ return 1.0 - smoothstep(w - e, w + e, abs(v)); }
/* 웨이퍼 겉: 공정을 거칠수록 막의 색과 칩 무늬가 생겨요. q는 -1~1, e는 한 화소의 크기 */
vec3 wafer(int kind, vec2 q, float e, float look, float done, out float shine){
  float rr = length(q); shine = 1.0;
  vec3 film = kind == 0 ? vec3(176, 184, 190) : kind == 1 ? vec3(92, 122, 196) : kind == 2 ? vec3(196, 118, 136) : kind == 3 ? vec3(74, 116, 150) : kind == 4 ? vec3(138, 118, 206) : kind == 5 ? vec3(206, 132, 72) : vec3(120, 136, 158);
  /* 얇은 막은 보는 각도에 따라 색이 조금씩 흘러요 */
  vec3 tint = .5 + .5 * cos(6.283 * (look * 1.15 + rr * .22 + vec3(0, .33, .67)));
  vec3 c = film * (kind == 0 ? vec3(1) : mix(vec3(1), .68 + .62 * tint, .42));
  if (kind == 0) return c;
  if (kind >= 2) {
    const float N = 5.5;
    vec2 g = q * N, id = floor(g), f = fract(g); float ee = e * N;
    vec2 far = max(abs(id), abs(id + 1.0)) / N; bool whole = length(far) < .965;
    float street = max(line(min(f.x, 1.0 - f.x), .035, ee * .7), line(min(f.y, 1.0 - f.y), .035, ee * .7));
    float fine = sat(1.0 - ee * 4.0);
    if (whole) {
      vec2 a = abs(f - vec2(.33, .62)) - vec2(.17, .2), b = abs(f - vec2(.72, .66)) - vec2(.13, .18), o = abs(f - vec2(.5, .24)) - vec2(.34, .11);
      float A = 1.0 - smoothstep(-ee, ee, max(a.x, a.y)), B = 1.0 - smoothstep(-ee, ee, max(b.x, b.y)), O = 1.0 - smoothstep(-ee, ee, max(o.x, o.y));
      c = mix(c, c * 1.2 + 8.0, A * .8); c = mix(c, c * .74, B * .8); c = mix(c, c * .86 + vec3(22, 16, 2), O * .8);
      float s = .5 + .5 * sin(f.y * 90.0); c *= 1.0 + (s - .5) * .22 * O * sat(1.0 - ee * 30.0);
      if (kind == 6 && done >= 0.0) {
        vec2 z = floor((q + 1.0) * 1.5); float n = z.y * 3.0 + z.x;
        if (n < done) c = mix(c, abs(id.x - 1.0) + abs(id.y + 2.0) < .5 || abs(id.x + 3.0) + abs(id.y - 1.0) < .5 ? vec3(226, 84, 66) : vec3(54, 186, 138), .72);
      }
    } else c *= .93;
    c = mix(c, kind == 7 ? vec3(38, 44, 52) : vec3(206, 212, 216), street * (kind == 7 ? .95 : .62) * mix(.45, 1.0, fine));
  }
  return c;
}

vec4 grab(sampler2D t, int id, int k){ return texelFetch(t, ivec2((id % ${PER_ROW}) * ${TEXELS} + k, id / ${PER_ROW}), 0); }
/* 미리 계산해 둔 빛: 1.6까지 담은 그림을 펴서 읽어요 */
const float LIGHT = 1.6 * 1.2;
vec3 glowAt(vec4 r, vec2 q){ return textureLod(uLight, (clamp(q * r.zw, vec2(.5), r.zw - .5) + r.xy) / uAtlas, 0.0).rgb * LIGHT; }
vec3 baked(sampler2D t, int id, int face, vec3 l, vec3 h){
  vec4 r = grab(t, id, 5 + face);
  if (!uLit || r.w == 0.0) return vec3(.5);
  int b = face >> 1, u = (b + 1) % 3, v = (b + 2) % 3;
  return glowAt(r, sat(vec2(l[u] / (2.0 * h[u]) + .5, l[v] / (2.0 * h[v]) + .5)));
}
/* 움직이는 물건에 닿는 빛: 방 안을 0.5 m 칸으로 나눠 여섯 방향에서 재 둔 값 */
float airAt(vec3 P, vec3 n){
  vec3 g = clamp(vec3((P.x + 12.0) * 2.0, P.y / .47, (P.z + 8.0) * 2.0), vec3(0), uGrid - 1.0), w = n * n, s = vec3(uGrid.xy, uGrid.z * 6.0);
  float v = 0.0; for (int k = 0; k < 3; k++) { float f = float(k * 2 + (n[k] < 0.0 ? 1 : 0)); float e = textureLod(uAir, (vec3(g.xy, g.z + f * uGrid.z) + .5) / s, 0.0).r * LIGHT; v += e * e * w[k]; }
  return sqrt(v);
}
/* 표면의 아주 작은 흔적: 금속 결 · 도장 얼룩 · 긁힘 */
float h21(vec2 p){ p = fract(p * vec2(.1031, .1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float nick(vec2 p){ float v = 0.0; for (int i = 0; i < 2; i++) { float a = .7 + float(i) * 1.9; vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p * vec2(1.4, 1.4), c = floor(q * vec2(1.0, 8.0)), f = fract(q * vec2(1.0, 8.0)); float k = h21(c + float(i) * 17.0); v += step(.74, k) * smoothstep(.03, 0.0, abs(f.y - .2 - k * .6)) * smoothstep(0.0, .3, f.x) * smoothstep(1.0, .6, f.x); } return v; }
float dots(vec2 p, float k){ p = fract(p * k) - .5; return dot(p, p); }
Hit shade(sampler2D t, int id, vec3 P, vec3 d, float e, bool second, vec3 gx, vec3 gy){
  vec4 A = grab(t, id, 0), X = grab(t, id, 1), Y = grab(t, id, 2), Z = grab(t, id, 3), M = grab(t, id, 4);
  int type = int(A.w + .5), c = int(M.x), ta = int(M.y + .5), flags = int(grab(t, id, 11).x + .5);
  if ((flags & 16) != 0) {
    vec3 hot = vec3(float(c >> 16), float((c >> 8) & 255), float(c & 255));
    Hit G; G.n = -d; G.f0 = .02; G.rough = .6; G.ao = 1.0; G.glow = true;
    vec3 w = P - A.xyz; float face = type == 1 ? sat(-dot(normalize(w - Y.xyz * dot(w, Y.xyz) + 1e-6), d)) : second ? .7 : abs(dot(normalize(cross(gx, gy) + 1e-12), d));
    G.rgb = hot * (.62 + .46 * face) + vec3(46, 34, 20) * face * face; return G;
  }
  bool metal = (flags & 1) != 0, glass = (flags & 2) != 0, pod = (flags & 4) != 0;
  vec3 q = P - A.xyz, l = vec3(dot(q, X.xyz), dot(q, Y.xyz), dot(q, Z.xyz)), h = vec3(X.w, Y.w, Z.w), g = h - abs(l);
  float small = min(min(h.x, h.y), h.z);
  bool tile = c == 13620180 || c == 11253174;
  vec3 n = vec3(0); int ia;
  if (type == 0) {
    ia = g.x < g.y ? 0 : 1; if (g.z < g[ia]) ia = 2;
    n[ia] = l[ia] >= 0.0 ? 1.0 : -1.0;
    float b = tile ? .00125 : min(small * .46, pod ? .036 : (small > .14 ? .013 : .0055));
    if (b > .0002 && !second) { vec3 m = max(b - g, 0.0) * sign(l); if (dot(m, m) > 0.0) n = normalize(mix(n, normalize(m), sat(b / max(e, 1e-6) * .7 - .3))); }
  } else if (type == 1) {
    float r = length(l.xz); vec3 side = vec3(l.x, 0, l.z) / max(r, 1e-9), top = vec3(0, l.y > 0.0 ? 1.0 : -1.0, 0);
    float o = abs(r - h.x), b = min(.005, small * .28); bool cap = g.y < o;
    ia = cap ? 1 : (abs(l.x) > abs(l.z) ? 0 : 2); n = cap ? top : side;
    if (g.y < b && o < b && !second) n = normalize(mix(n, normalize(side * (b - o) + top * (b - g.y) + 1e-9), sat(b / max(e, 1e-6) * .7 - .3)));
  } else { vec2 r = l.xy / max(length(l.xy), 1e-9); n = normalize(vec3(l.xy - r * (h.x - h.z), l.z)); ia = 2; }
  vec3 N = X.xyz * n.x + Y.xyz * n.y + Z.xyz * n.z; if (dot(d, N) > 0.0) N = -N;
  Hit H; H.n = N; H.f0 = M.z; H.rough = M.w; H.ao = 1.0; H.glow = false;
  if (c == 16580607) { H.rgb = vec3(577, 600, 621); H.glow = true; return H; }
  if (c == 13755370) { H.rgb = vec3(310, 339, 355); H.glow = true; return H; }
  if (c == 978824 || c == 4652972) { H.rgb = vec3(93, 355, 216); return H; }
  bool lm = uLit && grab(t, id, 11).w > 0.0;
  vec3 x;
  if (!uLit) x = vec3(N.y * .131 + .85);
  else if (!uFree && P.y < .02 && N.y > .8) x = glowAt(uGround, vec2((P.x + 12.0) / 24.0, (P.z + 8.0) / 16.0));
  else if (!lm) {
    x = vec3(airAt(P + N * .12, N));
    /* 속을 연 장비는 어두운 안쪽이 아니라 열린 자리의 빛을 받아요 */
    if (uClear.z > 0.0) { vec2 k = abs(P.xz - uClear.xy); x = mix(x, vec3(N.y * .12 + N.x * .035 + (N.z * uFacing) * .05 + .845), uClear.z * smoothstep(2.9, 2.5, k.x) * smoothstep(3.1, 2.7, k.y)); }
  }
  else if (type == 0) x = baked(t, id, ia * 2 + (l[ia] < 0.0 ? 1 : 0), l, h);
  else x = n.x * n.x * baked(t, id, n.x < 0.0 ? 1 : 0, l, h) + n.y * n.y * baked(t, id, n.y < 0.0 ? 3 : 2, l, h) + n.z * n.z * baked(t, id, n.z < 0.0 ? 5 : 4, l, h);
  /* 겉면을 걷은 동안에는 닫힌 장비가 바닥에 남긴 그늘도 지워요 */
  if (uClear.z > 0.0 && P.y < .5) { vec2 k = abs(P.xz - uClear.xy); x = mix(x, max(x, vec3(.84)), uClear.z * smoothstep(2.9, 2.5, k.x) * smoothstep(3.1, 2.7, k.y)); }
  vec3 col = vec3(float(c >> 16), float((c >> 8) & 255), float(c & 255)); H.ao = min(1.0, dot(x, vec3(.3, .59, .11)));
  float side = type == 1 && ia != 1 ? 0.0 : 1.0;
  if (type == 1 && ta >= 40) {
    vec2 u = l.xz / h.x; float px = e / h.x / max(.12, abs(dot(d, N)));
    if (ta < 50 && ia == 1) {
      float shine, look = 1.0 - abs(dot(d, N)); col = wafer(ta - 40, u, px, look, grab(t, id, 11).z - 1.0, shine);
      float rr = length(u); col *= 1.0 - .3 * smoothstep(.972 - px, .972 + px, rr);
      col = mix(col, vec3(40), 1.0 - smoothstep(.026 - px, .026 + px, length(u - vec2(0, .985))));
      H.rgb = col * x; H.f0 = ta == 40 ? .3 : .17; H.rough = .2; return H;
    }
    if (ta == 60 && ia == 1) {
      /* 연마 패드: 동심원 홈과 격자 홈 */
      float r1 = length(u), k = r1 * 26.0, ek = px * 26.0;
      float a = line(abs(fract(k) - .5), .13, ek) * sat(1.3 - ek * 2.0);
      vec2 g = abs(fract(u * 4.0) - .5); float b = max(line(g.x, .018, px * 4.0), line(g.y, .018, px * 4.0));
      col *= 1.0 - .24 * a - .22 * b; col *= .94 + .08 * sin(r1 * 9.0);
    }
    if (ta == 61 && ia != 1) {
      /* 세정 브러시: 오돌토돌한 돌기 */
      float an = atan(l.z, l.x) * 7.0 / 6.283 * 2.0, yy = l.y / h.x * 2.4; vec2 g = fract(vec2(an + floor(yy) * .5, yy)) - .5;
      float ee = px * 2.4, m = 1.0 - smoothstep(.3 - ee, .34 + ee, length(g)); col *= .8 + .24 * m;
    }
  }
  if (ia == 2 && ta > 0 && ta < 40 && uPrinted) {
    vec2 uv = vec2(l.x / (2.0 * h.x) + .5, .5 - l.y / (2.0 * h.y));
    vec3 s;
    if (second) s = textureLod(uPrints, vec3(uv, float(ta - 1)), log2(max(1.0, e / (2.0 * h.x) * 512.0))).rgb;
    else s = textureGrad(uPrints, vec3(uv, float(ta - 1)), vec2(dot(gx, X.xyz) / (2.0 * h.x), -dot(gx, Y.xyz) / (2.0 * h.y)) * .7, vec2(dot(gy, X.xyz) / (2.0 * h.x), -dot(gy, Y.xyz) / (2.0 * h.y)) * .7).rgb;
    col = s * 255.0;
    if (ta <= 8) { H.rgb = col * 1.04; H.f0 = .035; H.rough = .13; return H; }
    if (ta == 29) { H.rgb = col * 1.18; H.f0 = .02; H.rough = .25; return H; }
    x = x * .6 + .32; H.f0 = .013;
  }
  if (pod) {
    if (c == 7951132 || c == 13206571) col = sat((1.0 - abs(l.z * 4.0)) * .34 + l.y * 1.15 + .38) * vec3(113, 86, 14) + vec3(113, 47, 7);
    else if (c == 13735468) col = vec3(215, 147, 43);
  }
  if (glass) { col *= sat(l.y * .95 + .35) * .72 + .49; if (c != 9917709) col += vec3(1, 10, 13); }
  if (tile && ia == 1) {
    float s = min(g.x, g.z), j = sat((.0035 - s) / max(.0018, e * .63) + .34) * -.24 + 1.0;
    col = j * vec3(176, 181, 185); H.f0 = .1; H.rough = .2;
    if (c == 11253174) {
      float w = max(e, max(length(gx.xz), length(gy.xz))), m = max(sat(e * 44.0), smoothstep(.006, .0125, w)), o = s < .024 ? 0.0 : sat((.052 - dots(P.xz, 40.0)) / (e * 26.0 + .002) + .48);
      col *= (o * (1.0 - m) + m * .156) * -.68 + .91; H.f0 = .05; H.rough = .36;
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
  if (!second && !uMirror && !tile && !(ta > 0 && ta < 40)) {
    vec2 f2 = ia == 0 ? l.zy : ia == 1 ? l.xz : l.xy; vec2 at2 = f2 + A.xz * 3.7 + A.y;
    float fine = sat(1.0 - e * 620.0), mid = sat(1.0 - e * 90.0);
    float cloud = n2(at2 * 4.3) * .6 + n2(at2 * 17.0) * .4 - .5;
    if (metal) {
      float lane = type == 1 ? (ia == 1 ? length(l.xz) : l.y) : (h[ia == 0 ? 2 : 0] > h[ia == 1 ? 2 : 1] ? f2.y : f2.x), along = type == 1 ? 3.0 : f2.x + f2.y - lane;
      /* 화면 한 칸보다 가는 결은 물결무늬로 보이므로 멀어지면 지워요 */
      float grain = (n2(vec2(lane * 430.0, along * 4.0)) - .5) * .65 * sat(1.6 - e * 1900.0) + (n2(vec2(lane * 97.0, along * 2.0)) - .5) * .35 * sat(1.6 - e * 430.0);
      col *= 1.0 + grain * .2 + cloud * .06; H.rough = clamp(H.rough + grain * .22 + cloud * .12, .05, 1.0);
      vec3 up = type == 1 ? (ia == 1 ? normalize(X.xyz * l.x + Z.xyz * l.z + 1e-6) : Y.xyz) : (ia == 1 ? Z.xyz : Y.xyz);
      H.n = normalize(H.n + up * grain * .05);
      if (type == 1 && ia != 1) H.rough = max(H.rough, .5); /* 둥근 관에 비친 천장 등은 번져 보여요 */
      float s1 = nick(at2 * 3.0) * mid; col *= 1.0 + s1 * .14; H.rough -= s1 * .1;
    } else if (!glass) {
      col *= 1.0 + cloud * .035; H.rough = clamp(H.rough + cloud * .12, .05, 1.0);
      H.n = normalize(H.n + (X.xyz * (n2(at2 * 85.0) - .5) + Y.xyz * (n2(at2 * 85.0 + 9.0) - .5)) * .012 * fine + (X.xyz * (n2(at2 * 210.0) - .5) + Y.xyz * (n2(at2 * 210.0 + 5.0) - .5)) * .03 * sat(1.2 - e * 900.0));
      /* 큰 판의 가장자리: 손때와 틈의 그늘 */
      if (type == 0 && small > .004 && max(h.x, max(h.y, h.z)) > .09) { float rim = ia == 0 ? min(g.y, g.z) : ia == 1 ? min(g.x, g.z) : min(g.x, g.y); col *= 1.0 - .13 * smoothstep(.016, .002, rim) * mid; }
      col *= 1.0 - nick(at2 * 2.3) * .05 * mid;
    }
    if (pod) { float rim2 = 1.0 - abs(dot(d, N)); col = col * (1.0 + .16 * n2(l.xy * 6.0 + 3.0)) + vec3(96, 44, 4) * rim2 * rim2; H.rough = .1; H.f0 = .06; }
  }
  if (tile && ia == 1 && !second) {
    float one = h21(floor(P.xz * 1.6667) + 5.0), scuff = n2(P.xz * 2.1) * .6 + n2(P.xz * 9.0) * .4;
    col *= .965 + .06 * one; H.rough = clamp(H.rough + (scuff - .5) * .22 + one * .04, .08, .8);
    /* 정전기 방지 타일: 잘게 박힌 회색 · 흰색 알갱이와 오래 다닌 자리의 흐린 길 */
    if (c == 13620180) {
      float near = sat(1.25 - e * 260.0);
      if (near > 0.0) { vec2 u = P.xz * 150.0; float a = n2(u), b = n2(u * 1.7 + 31.0); col *= 1.0 + near * (smoothstep(.72, .84, a) * -.085 + smoothstep(.76, .88, b) * .06); }
      col *= 1.0 - .035 * smoothstep(.45, .8, n2(P.xz * vec2(.7, 2.6) + 4.0));
    }
    /* 타일마다 아주 조금 기울어 있어서 비친 등이 칸마다 어긋나요 */
    H.n = normalize(H.n + vec3(one - .5, 0, h21(floor(P.xz * 1.6667) + 17.0) - .5) * .006);
  }
  H.rgb = col * x;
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
  c = (c + (float((r >> 24 ^ r >> 8) & 65535u) / 65535.0 - .5) * 1.6) * mix(vec3(.985, 1.0, 1.016), vec3(.998, 1.0, 1.002), clamp((c.g - 60.0) / 150.0, 0.0, 1.0));
  c = (c - 139.0) * 1.12 + 137.0;
  c *= vec3(1.004, .994, 1.006);
  float lum = dot(c, vec3(.3, .59, .11)); c = mix(vec3(lum), c, 1.03 + .1 * smoothstep(20.0, 90.0, max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))));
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
    vec4 S = grab(uSelf, vId, 0);
    if (uFree) {
      vec3 q = vP - S.xyz; m = studio(normalize(r * 2.2 + q * .55), H.rough) * mix(1.0, H.ao, .7);
      /* 선반으로 깎은 원판: 빛이 부채꼴로 번져요 */
      if (H.f0 > .1 && S.w > .5 && S.w < 1.5) {
        vec4 Y = grab(uSelf, vId, 2); vec3 flatq = q - Y.xyz * dot(q, Y.xyz);
        if (abs(dot(H.n, Y.xyz)) > .8) { vec3 u = normalize(flatq + 1e-6), w = normalize(d - Y.xyz * dot(d, Y.xyz) + 1e-6); float k = abs(dot(u, normalize(cross(w, Y.xyz) + w * .55))); m += (pow(k, 14.0) * 74.0 - 16.0) * vec3(1, 1, 1.02); }
      }
    } else if (floorHit || (uTrace > 0 && H.f0 > .05 && S.w < .5) || (uTrace > 1 && a > .48 && S.w < .5)) {
      if (floorHit) {
        vec2 fc = gl_FragCoord.xy / uSize; float wide = (.0016 + H.rough * .011) * (1.0 + 1.5 / max(t, 1.0)); m = vec3(0);
        for (int i = 0; i < 9; i++) { float an = float(i) * 2.4, rr = sqrt(float(i) / 9.0); vec3 k = texture(uFloor, fc + vec2(cos(an) * uSize.y / uSize.x, sin(an) * 1.7) * rr * wide).rgb; m += k * k; }
        m *= 640.0 / 9.0; m *= mix(vec3(1), vec3(.69), step(291.0, m.r)); }
      else {
        int id; vec3 o = vP + H.n * 4e-4; float s = march(o, r, uTraceSkip(), id);
        if (id < 0) m = vec3(194, 200, 205);
        else { m = shade(uPieces, id, o + r * s, r, uPix * (t + s), true, vec3(0), vec3(0)).rgb; if (m.r > 291.0) m *= .92; m = mix(m, studio(r, H.rough), sat(s * H.rough * .9)); }
      }
      m = mix(m, H.ao * vec3(157, 168, 177), sat(H.rough * 1.97 - .025));
    } else m = H.f0 > .1 ? studio(r, H.rough) * mix(1.0, H.ao, .75) : (sat(r.y * .5 + .5) * vec3(115, 110, 102) + vec3(98, 110, 123)) * H.ao;
    if (r.y > .04 && !(uFree && H.f0 > .1)) {
      float reach = (5.21 - vP.y) * r.z / r.y, pw = H.rough * .44 + .06, strip = sat(1.0 - abs(fract((vP.z + reach - .866) * .5 + .5) - .5) / pw);
      strip = mix(strip, min(pw, .5), H.f0 > .1 ? max(smoothstep(.34, .5, H.rough) * .88, sat(abs(reach) * .07 - .2)) : 0.0);
      m += H.ao * min(1.0, r.y * 3.0) * strip * vec3(84, 86, 87);
    }
    float F = fres + H.f0; if (H.f0 < .05) F *= .82; if (floorHit) F *= .78;
    if (H.f0 > .21) m *= vec3(.97, .991, 1.01);
    v = sqrt(max(mix(v * v, m * m, sat(F)), 0.0));
    /* 플라즈마나 달아오른 히터가 둘레를 물들여요 */
    if (uFree && uLamp.w > 0.0) { vec3 L = uLamp.xyz - vP; float q = dot(L, L); v += uLampColor * uLamp.w * (.35 + .65 * sat(dot(H.n, L) / sqrt(q + 1e-5))) / (1.0 + q * 16.0); }
  }
  outColor = vec4(grade(v), 1);
}`

/* 플라즈마 · 기체 · 빛줄기처럼 부피가 있는 빛, 그리고 석영관 같은 투명한 통 */
const FX_VERT = /* glsl */ `
precision highp float; in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uAt, uHalf; out vec3 vP;
void main(){ vP = uAt + position * uHalf * vec3(2.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`
const FX_FRAG = /* glsl */ `
precision highp float; in vec3 vP; out vec4 outColor; uniform vec3 uEye, uAt, uHalf, uTint; uniform float uPower, uTime; uniform int uKind;
#define sat(x) clamp(x, 0.0, 1.0)
void main(){
  vec3 o = (uEye - uAt) / uHalf, d = normalize(vP - uEye), D = d / uHalf;
  float a = dot(D.xz, D.xz), b = dot(o.xz, D.xz), q = b * b - a * (dot(o.xz, o.xz) - 1.0);
  if (q <= 0.0) discard;
  q = sqrt(q); float inv = 1.0 / (abs(D.y) < 1e-6 ? 1e-6 : D.y), y0 = (-1.0 - o.y) * inv, y1 = (1.0 - o.y) * inv;
  float t0 = (-b - q) / a, t1 = (q - b) / a, n = max(max(t0, min(y0, y1)), 0.0), f = min(t1, max(y0, y1));
  if (uKind == 1) {
    /* 석영: 앞뒤 벽의 가장자리만 살짝 보여요 */
    float v = 0.0;
    for (int i = 0; i < 2; i++) { float t = i == 0 ? t0 : t1; vec3 p = o + D * t; if (abs(p.y) > 1.0 || t < 0.0) continue; float c = abs(dot(normalize(vec3(p.x, 0, p.z)), d)); float e = pow(1.0 - c, 3.0); v += .055 + e * .6 + smoothstep(.965, 1.0, abs(p.y)) * .25 + smoothstep(.03, .0, abs(dot(normalize(p.xz), vec2(.76, .65)) - .97)) * .16 * float(1 - i); }
    if (v <= 0.0) discard; v = min(v, .82) * uPower; outColor = vec4(uTint * v, v); return;
  }
  if (f <= n) discard;
  float acc = 0.0, core = 0.0, step = (f - n) / 14.0;
  for (int i = 0; i < 14; i++) {
    vec3 p = o + D * (n + step * (float(i) + .5)); float r = length(p.xz), y = p.y;
    float w;
    if (uKind == 2) w = smoothstep(1.0, .2, r) * (.55 + .45 * sin(p.y * 9.0 + uTime * 7.0 + p.x * 3.0));
    else if (uKind == 3) w = smoothstep(1.0, .55, r) * (.8 + .2 * p.y);
    else w = smoothstep(1.0, .55, r) * pow(max(0.0, 1.0 - y * y), .55) * (.86 + .14 * sin(p.x * 6.0 + uTime * 2.1) * sin(p.z * 7.0 - uTime * 1.7));
    acc += w; core += w * (1.0 - r * r);
  }
  float len = length(d * step); acc *= len * 9.0; core *= len * 9.0;
  float k = 1.0 - exp(-acc * uPower), c2 = 1.0 - exp(-core * uPower * .8);
  outColor = vec4(uTint * k + vec3(.3, .26, .3) * c2 * k, k * .55);
}`
/* 부품끼리 만나는 곳의 그늘과, 위에서 내려오는 빛이 가려진 그림자 */
const QUAD = /* glsl */ `precision highp float; in vec3 position; void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`
const SHADE = /* glsl */ `
precision highp float; precision highp sampler2D; out vec4 outColor;
uniform sampler2D uDepth, uTop; uniform mat4 uInv, uView, uTopView; uniform vec2 uFull; uniform vec4 uBay; uniform float uFocal, uWide; uniform vec3 uEye;
#define sat(x) clamp(x, 0.0, 1.0)
vec3 world(vec2 uv){ float z = textureLod(uDepth, uv, 0.0).r; vec4 p = uInv * vec4(vec3(uv, z) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main(){
  vec2 px = 1.0 / uFull, uv = (floor(gl_FragCoord.xy) * 2.0 + .5) * px;
  float z0 = textureLod(uDepth, uv, 0.0).r; if (z0 >= .99999) { outColor = vec4(1); return; }
  vec3 P = world(uv), l = P - world(uv - vec2(px.x, 0)), r = world(uv + vec2(px.x, 0)) - P, b = P - world(uv - vec2(0, px.y)), t = world(uv + vec2(0, px.y)) - P;
  vec3 X = dot(l, l) < dot(r, r) ? l : r, Y = dot(b, b) < dot(t, t) ? b : t, N = normalize(cross(X, Y)); if (dot(N, uEye - P) < 0.0) N = -N;
  float dist = length(P - uEye);
  ivec2 c = ivec2(gl_FragCoord.xy) & 3; int m2 = c.x ^ c.y; float turn = float(((m2 & 1) << 3) | ((c.y & 1) << 2) | (m2 & 2) | ((c.y & 2) >> 1)) / 16.0;
  const float R = .34; float sum = 0.0, reach = min(R * uFocal / dist, uFull.y * .22);
  for (int i = 0; i < 16; i++) {
    float a = (float(i) + turn) / 16.0, th = a * 6.2832 * 5.0 + turn * 6.2832, m = a * a * .9 + a * .1;
    vec2 at = uv + vec2(cos(th), sin(th)) * m * reach * px; if (at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0) continue;
    vec3 v = world((floor(at * uFull) + .5) * px) - P; float vv = dot(v, v), vn = dot(v, N);
    float f = max(R * R - vv, 0.0); sum += f * f * f * max((vn - .006 - dist * .0012) / (vv + .0012), 0.0) / (R * R * R * R * R * R);
  }
  float ao = max(0.0, 1.0 - sum * .043);
  vec2 k = abs(P.xz - uBay.xy); float inBay = smoothstep(uBay.z + .5, uBay.z, k.x) * smoothstep(uBay.w + .7, uBay.w, k.y);
  float dark = 0.0;
  if (inBay > 0.0 && P.y < 2.7) {
    float n = 0.0;
    for (int i = 0; i < 12; i++) {
      float a = (float(i) + turn) / 12.0, th = a * 6.2832 * 3.0 + turn * 6.2832; vec2 o = vec2(cos(th), sin(th)) * sqrt(a);
      for (int j = 0; j < 2; j++) {
        vec3 Q = P + vec3(o.x, 0, o.y) * (j == 0 ? .05 : .17); vec4 g = uTopView * vec4(Q, 1); vec2 w = g.xy * .5 + .5;
        float top = textureLod(uTop, w, 0.0).r, gap = ((g.z * .5 + .5) - top) * 2.62;
        n += gap > .022 ? (j == 0 ? 1.0 / (1.0 + gap * 3.0) : .85 / (1.0 + gap * .9)) : 0.0;
      }
    }
    dark = n / 24.0 * (.25 + .75 * max(N.y, 0.0));
  }
  outColor = vec4(mix(mix(1.0, ao, uWide), ao, inBay), 1.0 - dark * inBay, 0, 1);
}`
const MIX = /* glsl */ `
precision highp float; precision highp sampler2D; out vec4 outColor; uniform sampler2D uColor, uShade, uDepth; uniform float uAmount, uWide; uniform vec2 uNearFar;
float far(float z){ return uNearFar.x * uNearFar.y / (uNearFar.y - z * (uNearFar.y - uNearFar.x)); }
void main(){
  ivec2 q = ivec2(gl_FragCoord.xy); vec3 c = texelFetch(uColor, q, 0).rgb; ivec2 h = q / 2, last = textureSize(uShade, 0) - 1;
  float z = far(texelFetch(uDepth, q, 0).r), w = 1e-4; vec2 s = vec2(1e-4);
  ivec2 big = textureSize(uDepth, 0) - 1; ivec2 base = h - 2 + (q & 1);
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    ivec2 p = clamp(base + ivec2(x, y), ivec2(0), last); float k = far(texelFetch(uDepth, min(p * 2, big), 0).r), g = max(0.0, 1.0 - abs(k - z) / (z * .05 + .01));
    s += texelFetch(uShade, p, 0).rg * g; w += g;
  }
  s /= w; float a = mix(1.0, s.x, max(uAmount, uWide)), d = mix(1.0, s.y, uAmount * .86), v = a * d;
  /* 그늘은 검정이 아니라 차가운 회색으로 */
  /* 스스로 빛나는 등에는 그늘을 얹지 않아요 */
  v = mix(v, 1.0, smoothstep(.95, 1.0, min(c.r, min(c.g, c.b))));
  c *= mix(vec3(.2, .225, .26), vec3(1), v);
  /* 먼 곳은 공기에 살짝 묻히고, 밝은 등은 둘레로 번져요 */
  c = mix(c, vec3(.845, .872, .89), (1.0 - exp(-max(z - 2.5, 0.0) * .017)) * .8);
  vec2 uv = gl_FragCoord.xy / vec2(textureSize(uColor, 0)); vec3 halo = vec3(0);
  for (int i = 0; i < 4; i++) { float L = 3.0 + float(i); vec2 o = exp2(L) * .5 / vec2(textureSize(uColor, 0)); vec3 k = textureLod(uColor, uv + o, L).rgb + textureLod(uColor, uv - o, L).rgb + textureLod(uColor, uv + vec2(o.x, -o.y), L).rgb + textureLod(uColor, uv + vec2(-o.x, o.y), L).rgb; halo += max(k * .25 - .9, 0.0); }
  c += halo * vec3(.62, .64, .66) * uWide;
  outColor = vec4(c, 1);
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
  let soft = true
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
  const CAR = PER_ROW * CAR_ROWS
  const carTable = new Float32Array(PER_ROW * TEXELS * CAR_ROWS * 4),
    carTex = floats(PER_ROW * TEXELS, CAR_ROWS, carTable)
  const blank = new T.DataTexture(new Uint8Array([0]), 1, 1, T.RedFormat)
  blank.needsUpdate = true
  const noPrints = new T.DataArrayTexture(new Uint8Array(4), 1, 1, 1)
  noPrints.needsUpdate = true
  const noAir = new T.Data3DTexture(new Uint8Array([140]), 1, 1, 1)
  noAir.format = T.RedFormat
  noAir.unpackAlignment = 1
  noAir.needsUpdate = true
  const mirror = new T.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: true, stencilBuffer: false, generateMipmaps: false })
  const shared = {
    uPieces: { value: solid },
    uNodes: { value: branch },
    uLight: { value: blank as T.Texture },
    uAir: { value: noAir as T.Texture },
    uAtlas: { value: new T.Vector2(1, 1) },
    uGround: { value: new T.Vector4(0, 0, 1, 1) },
    uGrid: { value: new T.Vector3(1, 1, 1) },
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
    uFacing: { value: 1 },
    uClear: { value: new T.Vector3() },
    uLamp: { value: new T.Vector4() },
    uLampColor: { value: new T.Vector3() },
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
        uFree: { value: self !== solid },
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
    new T.CylinderGeometry(1, 1, 1, phone ? 32 : 56),
    new T.TorusGeometry(1, 0.046, phone ? 8 : 12, phone ? 48 : 80),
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
  const car = v.oht ? groups([2300, 1900, 240], carTex) : []
  /* 속을 연 장비에만 쓰는 그늘 · 그림자 · 부피가 있는 빛 */
  for (const g of car) g.mesh.layers.enable(1)
  const heights = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: 'precision highp float; out vec4 c; void main(){ c = vec4(1); }', uniforms: { uPlane: shared.uPlane, uMirror: { value: false } } })
  const TOP = 2.72,
    above = new T.OrthographicCamera(-2.7, 2.7, 2.9, -2.9, 0.1, TOP)
  above.layers.set(1)
  above.up.set(0, 0, -1)
  const topDepth = new T.DepthTexture(4, 4, T.UnsignedIntType)
  const roof = new T.WebGLRenderTarget(phone ? 512 : 1024, phone ? 512 : 1024, { depthTexture: topDepth, generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter })
  const viewDepth = new T.DepthTexture(4, 4, T.UnsignedIntType)
  const canvasPass = new T.WebGLRenderTarget(4, 4, { samples: phone ? 2 : 4, depthTexture: viewDepth, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter })
  const shadePass = new T.WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter })
  const flat = new T.Camera(),
    paper = new T.PlaneGeometry(2, 2)
  const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>) => {
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false }),
      mesh = new T.Mesh(paper, m),
      scene = new T.Scene()
    mesh.frustumCulled = false
    scene.add(mesh)
    trash.push(m)
    return { scene, u: uniforms }
  }
  const shadeStep = pass(SHADE, { uDepth: { value: viewDepth }, uTop: { value: topDepth }, uInv: { value: new T.Matrix4() }, uView: { value: new T.Matrix4() }, uTopView: { value: new T.Matrix4() }, uFull: { value: new T.Vector2() }, uBay: { value: new T.Vector4(0, 0, 2.3, 2.4) }, uFocal: { value: 1 }, uWide: { value: 0 }, uEye: shared.uEye })
  const mixStep = pass(MIX, { uColor: { value: canvasPass.texture }, uShade: { value: shadePass.texture }, uDepth: { value: viewDepth }, uAmount: { value: 1 }, uWide: { value: 0 }, uNearFar: { value: new T.Vector2(0.066, 42) } })
  const airGeo = new T.BoxGeometry(),
    air = Array.from({ length: 6 }, () => {
      const m = new T.RawShaderMaterial({
        glslVersion: T.GLSL3, vertexShader: FX_VERT, fragmentShader: FX_FRAG, transparent: true, depthWrite: false,
        blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: { uEye: shared.uEye, uAt: { value: new T.Vector3() }, uHalf: { value: new T.Vector3(1, 1, 1) }, uTint: { value: new T.Vector3() }, uPower: { value: 1 }, uTime: { value: 0 }, uKind: { value: 0 } },
      })
      const mesh = new T.Mesh(airGeo, m)
      mesh.frustumCulled = mesh.matrixAutoUpdate = false
      mesh.visible = false
      main.add(mesh)
      trash.push(m)
      return { mesh, u: m.uniforms }
    })
  trash.push(heights, paper, airGeo, roof, canvasPass, shadePass, topDepth, viewDepth)
  let closed = false
  Promise.all([markings(), daylight()])
    .then(([data, day]) => {
      if (closed) return
      pieces.forEach((p, i) => {
        const r = day.where.get(hash(p))
        if (!r) return
        table.set(r, i * TEXELS * 4 + 20)
        table[i * TEXELS * 4 + 47] = 1
      })
      solid.needsUpdate = true
      const light = new T.Texture(day.bitmap)
      light.flipY = false
      light.generateMipmaps = false
      light.minFilter = light.magFilter = T.LinearFilter
      light.needsUpdate = true
      const [nx, ny, nz] = day.grid,
        airy = new T.Data3DTexture(day.air as Uint8Array<ArrayBuffer>, nx, ny, nz * 6)
      airy.format = T.RedFormat
      airy.minFilter = airy.magFilter = T.LinearFilter
      airy.unpackAlignment = 1
      airy.needsUpdate = true
      trash.push(airy)
      shared.uAir.value = airy
      shared.uGrid.value.set(nx, ny, nz)
      shared.uAtlas.value.set(day.width, day.height)
      shared.uGround.value.fromArray(day.floor)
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
      else if (soft) soft = false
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
      const glow = shuttleNow.glow ?? []
      shared.uLamp.value.w = 0
      air.forEach(({ mesh, u }, i) => {
        const g = glow[i]
        mesh.visible = !!g
        if (!g) return
        u.uAt.value.set(...g.at)
        u.uHalf.value.set(g.r, g.h, g.r)
        u.uTint.value.set((g.color >> 16) / 255, ((g.color >> 8) & 255) / 255, (g.color & 255) / 255)
        u.uPower.value = g.power
        u.uKind.value = g.kind
        u.uTime.value = (performance.now() / 1000) % 600
        mesh.renderOrder = g.kind === 1 ? 3 : 2
        if (g.lamp) {
          shared.uLamp.value.set(g.at[0], g.at[1], g.at[2], g.lamp)
          shared.uLampColor.value.copy(u.uTint.value).multiplyScalar(255)
        }
      })
      const bay = shared.uOpen.value,
        amount = bay ? Math.min(1, Math.max(0, (3.4 - shared.uCut.value) / 2)) : 0
      shared.uFacing.value = bay > 4 ? -1 : 1
      if (bay) shared.uClear.value.set(station(bay - 1).x, station(bay - 1).z, amount)
      else shared.uClear.value.z = 0
      gl.setRenderTarget(mirror)
      gl.render(below, camera)
      /* 그늘과 번짐은 라인 전체에. 힘든 기기와 휴대폰은 장비 속을 볼 때만 */
      const wide = soft && !phone ? 0.34 : 0
      if ((amount <= 0 && !wide) || !soft) {
        gl.setRenderTarget(null)
        gl.render(main, camera)
        return
      }
      const s = bay ? station(bay - 1) : { x: 999, z: 999 }
      if (bay) {
      above.position.set(s.x, TOP, s.z)
      above.lookAt(s.x, 0, s.z)
      above.updateMatrixWorld()
      main.overrideMaterial = heights
      gl.setRenderTarget(roof)
      gl.clear()
      gl.render(main, above)
      main.overrideMaterial = null
      }
      if (canvasPass.width !== W || canvasPass.height !== H) {
        canvasPass.setSize(W, H)
        shadePass.setSize(Math.ceil(W / 2), Math.ceil(H / 2))
      }
      gl.setRenderTarget(canvasPass)
      gl.render(main, camera)
      const u = shadeStep.u
      u.uInv.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert()
      u.uTopView.value.multiplyMatrices(above.projectionMatrix, above.matrixWorldInverse)
      u.uFull.value.set(W, H)
      u.uFocal.value = focal * ratio
      u.uBay.value.set(s.x, s.z, 2.3, 2.7)
      u.uWide.value = wide || 0.22
      gl.setRenderTarget(shadePass)
      gl.render(shadeStep.scene, flat)
      mixStep.u.uAmount.value = amount
      mixStep.u.uWide.value = wide
      gl.setRenderTarget(null)
      gl.render(mixStep.scene, flat)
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
      for (const t of [...trash, ...shapes, solid, branch, carTex, blank, noAir, noPrints, mirror]) t.dispose()
      gl.dispose()
    },
  }
}
