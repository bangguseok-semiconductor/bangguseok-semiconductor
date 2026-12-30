import{M as oe,W as Pe,y as le,N as He,E as ke,$ as se,a0 as fe,a1 as ue,a2 as Ae,a3 as de,a4 as me,q as he,p as Fe,Y as Re,X as Le,a5 as Se,a6 as pe,a7 as Te,o as De,m as xe,a8 as Ne,V as Ue,G as Ce,a9 as Ee,aa as Ie,ab as Ge,ac as ie,ad as We,ae as Be}from"./index-C_Aevr4H.js";import{x as Xe,y as je,z as Ye,A as Oe,B as _e}from"./render-BlpX4i7h.js";const qe=(e,s,l)=>[e,s,...l.at,Math.sin(l.yaw),Math.cos(l.yaw),Math.sin(l.pitch),Math.cos(l.pitch),l.zoom];async function Ze(){const e=new Blob([await oe("irradiance.bin")]).stream().pipeThrough(new DecompressionStream("gzip")),s=new Uint8Array(await new Response(e).arrayBuffer()),l=await createImageBitmap(new Blob([await oe("markings.png")],{type:"image/png"})),a=document.createElement("canvas");a.width=a.height=2048;const r=a.getContext("2d");r.drawImage(l,0,0),l.close();const w=new Uint8Array(r.getImageData(0,0,2048,2048).data.buffer),x=Xe(je());if(x.height>3200)throw Error("Outdated light map");return Oe({ambient:s,prints:w,layout:x}),{ambient:s,prints:w,layout:x,bmp:a}}let Ve;function ye(){return Ve??=Ze()}function it(e,s,l,a,r){const w=[],x=new Set,y=e.getContext("2d",{alpha:!1});let u=!1,o,t,A=-1,d=0,f=!1,U=!1,G="",D=!1,k;const Q=Math.max(2,Math.min(6,(navigator.hardwareConcurrency||5)-1)),j=()=>{for(const m of w)m.terminate();w.length=0,x.clear(),G&&URL.revokeObjectURL(G),G=""},H=()=>{e.style.opacity="0",u=!1,o=void 0,t=void 0,clearTimeout(d)};function C(){f||U||(U=!0,H(),j(),r("기본 화질"))}function W(m){const h=t?.tiles.pop();if(!h||!t){x.add(m);return}x.delete(m);const{w:F,h:N,c:R,id:g,samples:E}=t,[M,z,Y,I]=h;m.postMessage({type:"tile",camera:qe(F,N,R),id:g,x:M,y:z,w:Y,h:I,samples:E})}function v(){if(!D||!k||f||U||t||o)return;const{width:m,height:h,c:F}=k,N=Math.min(a===2?Math.max(1.5,Math.min(devicePixelRatio,2)):Math.min(1.4,Math.max(1,devicePixelRatio)),(a===2?3200:2304)/m,Math.sqrt((a===2?54e5:292e4)/(m*h))),R=Math.max(1,Math.round(m*N)),g=Math.max(1,Math.round(h*N)),E=[];for(let M=0;M<g;M+=80)for(let z=0;z<R;z+=96)E.push([z,M,Math.min(96,R-z),Math.min(80,g-M)]);t={c:F,width:m,height:h,w:R,h:g,z:new Float32Array(R*g),parts:new Uint16Array(R*g),pixels:new Uint8ClampedArray(R*g*4),id:++A,tiles:E,pending:E.length,samples:a===2?4:2},r("조명 계산 중");for(const M of[...x])W(M)}function Z(m){e.width=m.w,e.height=m.h;const h=new ImageData(m.pixels,m.w,m.h);y.putImageData(h,0,0);const{width:F,height:N,c:R,z:g,w:E,h:M,parts:z}=m;o={width:F,height:N,c:R,z:g,w:E,h:M,parts:z},t=void 0,u=!0}function p(m,h){const F=h.data;if(!(f||U)){if(t&&F.id===t.id){const{x:N,y:R,w:g,h:E,z:M,parts:z,rgba:Y}=F;for(let I=0;I<E;I++){const O=N+(I+R)*t.w;t.z.set(M.subarray(I*g,I*g+g),O),t.parts.set(z.subarray(I*g,I*g+g),O),t.pixels.set(Y.subarray(4*I*g,4*(I*g+g)),4*O)}--t.pending===0&&Z(t)}W(m)}}async function B(){const[m,h]=await Promise.all([ye(),oe("lens.wasm").then(M=>WebAssembly.compile(M))]);if(f)return;const F=h,{prints:N,ambient:R,layout:g}=m;D=!0;const E=Ye(s,g,l);for(let M=0;M<Q;M++){const z=new Worker(new URL(""+new URL("trace-worker-lE5TAQp_.js",import.meta.url).href,import.meta.url),{type:"module"});w.push(z),z.onerror=()=>C(),z.onmessage=Y=>p(z,Y),z.postMessage({type:"start",binary:F,prints:N,ambient:R}),z.postMessage({type:"update",scene:E})}k&&(clearTimeout(d),d=window.setTimeout(v,340))}return a?(r("이동 중"),B().catch(C)):r("기본 화질"),{move(m,h,F){!a||U||(H(),k={c:m,width:h,height:F},r("이동 중"),d=window.setTimeout(v,380))},present(){return u&&o&&(u=!1,e.style.opacity="1",r(a===2?"초고화질":"고화질")),o?{depth:o.z,w:o.w,h:o.h}:void 0},active:()=>!!o,hit(m,h){if(!o)return"";const F=Math.floor(m*o.w)+o.w*Math.floor(h*o.h);return s.pieces[o.parts[F]-1]?.key||""},dispose(){f=!0,j(),H()}}}const q=12,$=170,ee=512,$e=[3488319,3754076,6450291,7437698,8425882,9016730,10837036,10989490,11975614,14781257],Qe=[2504505,2571844,4348516,6767393,9917709],Je=[7951132,9786893,10975287,11231506,13206571,13735468];function we(e){return e===16580607||e===13755370?[0,.5,8]:e===978824||e===4652972?[.018,.17,8]:$e.includes(e)?e===9016730?[.433,.14,1]:[e===3488319?.148:.273,.29,1]:Qe.includes(e)?[e===9917709?.097:.128,.105,2]:Je.includes(e)?[.077,.153,4]:[13686487,14014937,15329764,15264488].includes(e)?[.036,.32,0]:e===1449250||e===1975595?[.018,.25,0]:[.024,.48,0]}const te=e=>e.geo.type==="BoxGeometry"?0:e.geo.type==="CylinderGeometry"?1:2;function ve(e,s,l,a,r){const w=l.mat.elements,x=te(l),y=s*q*4;e[y]=w[12],e[y+1]=w[13],e[y+2]=w[14],e[y+3]=x;const u=x===0?[.5,.5,.5]:x===1?[1,.5,1]:[1.046,1.046,.046];for(let f=0;f<3;f++){const U=w[f*4],G=w[f*4+1],D=w[f*4+2],k=Math.hypot(U,G,D)||1e-9;e[y+4+f*4]=U/k,e[y+5+f*4]=G/k,e[y+6+f*4]=D/k,e[y+7+f*4]=Math.max(k*u[f],1e-6)}const o=a&&l.key==="PART:"+a?1234152:l.color,[t,A,d]=we(o);e[y+16]=o,e[y+17]=l.finish||0,e[y+18]=t,e[y+19]=A;for(let f=0;f<24;f++)e[y+20+f]=0;e[y+44]=d}function Ke(e){const s=e.mat.elements,l=te(e),a=l===0?[.5,.5,.5]:l===1?[1,.5,1]:[1.046,1.046,.046],r=[0,1,2].map(w=>Math.abs(s[w])*a[0]+Math.abs(s[4+w])*a[1]+Math.abs(s[8+w])*a[2]);return[s[12]-r[0],s[13]-r[1],s[14]-r[2],s[12]+r[0],s[13]+r[1],s[14]+r[2]]}function et(e){const s=e.map(Ke),l=e.map((u,o)=>o),a=[],r=(u,o)=>{const t=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let A=u;A<o;A++)for(let d=0;d<3;d++)t[d]=Math.min(t[d],s[l[A]][d]),t[d+3]=Math.max(t[d+3],s[l[A]][d+3]);return t},w=u=>{const o=u[3]-u[0],t=u[4]-u[1],A=u[5]-u[2];return o*t+t*A+A*o};function x(u,o,t){if(o-u<=3||t>20)return-(u*64+Math.min(63,o-u))-1;let A=1/0,d=u+o>>1;const f=l.slice(u,o);let U=f;for(let H=0;H<3;H++){const C=f.slice().sort((p,B)=>s[p][H]+s[p][H+3]-s[B][H]-s[B][H+3]),W=[];let v=[1e9,1e9,1e9,-1e9,-1e9,-1e9];const Z=p=>{v=[Math.min(v[0],p[0]),Math.min(v[1],p[1]),Math.min(v[2],p[2]),Math.max(v[3],p[3]),Math.max(v[4],p[4]),Math.max(v[5],p[5])]};for(let p=C.length-1;p>0;p--)Z(s[C[p]]),W[p]=w(v);v=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let p=1;p<C.length;p++){Z(s[C[p-1]]);const B=w(v)*p+W[p]*(C.length-p);B<A&&(t<12||p===C.length>>1)&&(A=B,d=u+p,U=C)}}for(let H=u;H<o;H++)l[H]=U[H-u];const G=a.length;a.push([]);const D=r(u,d),k=r(d,o),Q=x(u,d,t+1),j=x(d,o,t+1);return a[G]=[D[0],D[1],D[2],Q,D[3],D[4],D[5],j,k[0],k[1],k[2],0,k[3],k[4],k[5],0],G}return x(0,l.length,0)<0&&a.push([1e9,1e9,1e9,-1,1e9,1e9,1e9,-1,1e9,1e9,1e9,0,1e9,1e9,1e9,0]),{order:l,nodes:a}}function ne(e,s,l){const a=new se(l,e,s,Ce,Ee);return a.minFilter=a.magFilter=Ie,a.generateMipmaps=!1,a.needsUpdate=!0,a}const ge=`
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
}`,tt=`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP; flat in int vId; out vec4 outColor;
uniform sampler2D uSelf, uPieces, uNodes, uLight, uFloor;
uniform sampler2DArray uPrints;
uniform vec3 uEye; uniform vec2 uSize; uniform float uPix, uPlane; uniform bool uMirror, uLit, uPrinted; uniform int uTrace;
#define sat(x) clamp(x, 0.0, 1.0)
struct Hit { vec3 n; vec3 rgb; float f0, rough, ao; bool glow; };
vec4 grab(sampler2D t, int id, int k){ return texelFetch(t, ivec2((id % ${$}) * ${q} + k, id / ${$}), 0); }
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
      ivec2 q = ivec2((node % ${ee/4}) * 4, node / ${ee/4});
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
}`;function nt(e,s,l,a){const r=new Pe({canvas:e,antialias:!0,powerPreference:"high-performance",alpha:!1,stencil:!1});if(r.capabilities.maxTextureSize<3200)throw r.dispose(),Error("Texture size");r.outputColorSpace=le,r.toneMapping=He,r.setClearColor(new ke().setRGB(189/255,201/255,211/255,le)),r.info.autoReset=!1;const w=Math.min(innerWidth,innerHeight)<600;let x=w?Math.min(devicePixelRatio||1,2):Math.min(2,Math.max(devicePixelRatio||1,1.5)),y=w?1:2;const{order:u,nodes:o}=et(s.pieces),t=u.map(i=>s.pieces[i]),A=Math.ceil(t.length/$),d=new Float32Array($*q*A*4);t.forEach((i,c)=>ve(d,c,i,a.part));const f=ne($*q,A,d),U=Math.ceil(o.length/(ee/4)),G=new Float32Array(ee*U*4);o.forEach((i,c)=>G.set(i,c*16));const D=ne(ee,U,G),k=1020,Q=new Float32Array($*q*6*4),j=ne($*q,6,Q),H=new se(new Uint8Array([0]),1,1,fe);H.needsUpdate=!0;const C=new ue(new Uint8Array(4),1,1,1);C.needsUpdate=!0;const W=new Ae(4,4,{samples:4,depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),v={uPieces:{value:f},uNodes:{value:D},uLight:{value:H},uPrints:{value:C},uEye:{value:new Ue},uSize:{value:new xe(1,1)},uPix:{value:.001},uPlane:{value:.004},uLit:{value:!1},uPrinted:{value:!1},uTrace:{value:y}},Z=(i,c)=>new de({glslVersion:me,vertexShader:ge,fragmentShader:tt.replace("uTraceSkip()",i===f?"vId":"-1"),side:c?We:Be,uniforms:{...v,uSelf:{value:i},uFloor:{value:c?H:W.texture},uMirror:{value:c}}}),p=new de({glslVersion:me,vertexShader:ge,fragmentShader:"precision highp float; out vec4 c; void main(){ c = vec4(0); }",uniforms:{uPlane:v.uPlane,uMirror:{value:!1}},colorWrite:!1}),B=new he,m=new he,h=new Fe(64,1,.066,42);B.matrixWorldAutoUpdate=m.matrixWorldAutoUpdate=!1;const F=[new Re,new Le(1,1,1,32),new Se(1,.046,8,48)],N=[];function R(i,c){const b=Z(c,!1),n=Z(c,!0);return N.push(b,n),F.map((L,S)=>{const P=L.clone(),T=Math.max(1,i[S]),J=new Ge(new Float32Array(T),1);P.setAttribute("aId",J);const X=new ie(P,b,T),_=new ie(P,p,T),V=new ie(P,n,T);_.instanceMatrix=V.instanceMatrix=X.instanceMatrix,_.renderOrder=-1;for(const K of[X,_,V])K.frustumCulled=!1,K.matrixAutoUpdate=!1,K.count=0;return X.userData={first:_,under:V,names:[]},B.add(_,X),m.add(V),N.push(P),{mesh:X,ids:J,keys:X.userData.names}})}function g(i,c){const b=[0,0,0];c.forEach((n,L)=>{const S=te(n),P=i[S],T=b[S];T>=P.ids.count||(b[S]++,P.mesh.setMatrixAt(T,n.mat),P.ids.setX(T,L),P.keys[T]=n.key)}),i.forEach((n,L)=>{n.mesh.count=n.mesh.userData.first.count=n.mesh.userData.under.count=b[L],n.mesh.instanceMatrix.needsUpdate=n.ids.needsUpdate=!0,n.mesh.boundingSphere=null})}const E=(i,c=0)=>[0,1,2].map(b=>i.filter(n=>te(n)===b).length+c),M=R(E(t),f);g(M,t);const z=a.oht?R(E(l.pieces,40),j):[];let Y=!1;ye().then(i=>{if(Y)return;t.forEach((L,S)=>{const P=i.layout.coordinates.get(_e(L));P&&d.set(P,S*q*4+20)}),f.needsUpdate=!0;const c=new se(i.ambient,2048,3200,fe);c.minFilter=c.magFilter=pe,c.unpackAlignment=1,c.needsUpdate=!0;const b=new Uint8Array(512*256*4*29);for(let L=0;L<29;L++)for(let S=0;S<256;S++){const P=((Math.floor(L/4)*256+S)*2048+L%4*512)*4;b.set(i.prints.subarray(P,P+2048),(L*256+S)*2048)}const n=new ue(b,512,256,29);n.minFilter=Te,n.magFilter=pe,n.generateMipmaps=!0,n.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy()),n.needsUpdate=!0,N.push(c,n),v.uLight.value=c,v.uPrints.value=n,v.uLit.value=v.uPrinted.value=!0,O=!0}).catch(()=>{});const I=new De;let O=!0,ae=0,re=0,ce=0;function be(i){const c=i-ce;ce=i,!(c>250||c<1)&&(re++,c>34&&ae++,!(re<90)&&(ae>60&&(y>1?y=1:x>1.25?x=1.25:y?y=0:x=Math.max(1,x-.25)),re=ae=0))}return{ready:()=>O,lit:()=>v.uLit.value,render(i,c,b,n,L=!0,S=0,P=0){O=!1,L&&be(performance.now()),h.position.set(...i.at),h.rotation.set(-i.pitch,i.yaw,0,"YXZ"),h.aspect=b/n;const T=Math.min(b*.905,n*.735)*i.zoom;h.fov=Ne.radToDeg(2*Math.atan(n/(2*T))),S||P?h.setViewOffset(b,n,S,P,b,n):h.clearViewOffset(),h.updateProjectionMatrix(),h.updateMatrixWorld(),r.getPixelRatio()!==x&&r.setPixelRatio(x);const J=Math.floor(b*x),X=Math.floor(n*x);(e.width!==J||e.height!==X)&&r.setSize(b,n,!1);const _=Math.ceil(J*.6),V=Math.ceil(X*.6);if((W.width!==_||W.height!==V)&&W.setSize(_,V),v.uEye.value.copy(h.position),v.uSize.value.set(J,X),v.uPix.value=1/(T*x),v.uTrace.value=y,a.oht){const K=c.pieces.slice(0,k);K.forEach((Me,ze)=>ve(Q,ze,Me,a.part)),j.needsUpdate=!0,g(z,K)}r.setRenderTarget(W),r.render(m,h),r.setRenderTarget(null),r.render(B,h)},mark(i){t.forEach((c,b)=>{if(!c.key.startsWith("PART:"))return;const n=i&&c.key==="PART:"+i?1234152:c.color,[L,S,P]=we(n),T=b*q*4;d[T+16]=n,d[T+18]=L,d[T+19]=S,d[T+44]=P}),f.needsUpdate=!0,O=!0},pick(i,c){I.setFromCamera(new xe(i*2-1,1-2*c),h);const b=I.intersectObjects([...M,...z].map(n=>n.mesh),!1)[0];return b?.object.userData.names[b.instanceId||0]||""},dispose(){Y=!0;for(const i of[...M,...z])i.mesh.dispose();for(const i of[...N,...F,f,D,j,H,C,W,p])i.dispose();r.dispose()}}}export{nt as g,ye as l,it as o};
