import{W as be,v as le,N as Me,z as ze,J as oe,K as fe,X as ue,Y as He,Z as de,_ as me,o as he,n as Pe,G as ke,F as Fe,$ as Ae,a0 as pe,a1 as Re,m as Le,k as xe,a2 as Se,V as Te,E as De,a3 as Ne,a4 as Ue,a5 as Ce,a6 as ie,a7 as Ee,a8 as Ie}from"./index-DYoLWkPy.js";import{A as se,B as Ge,C as Be,D as We,E as Xe,F as je}from"./render-lnkTGJWE.js";const Ye=(e,n,s)=>[e,n,...s.at,Math.sin(s.yaw),Math.cos(s.yaw),Math.sin(s.pitch),Math.cos(s.pitch),s.zoom];async function _e(){const e=new Blob([await se("irradiance.bin")]).stream().pipeThrough(new DecompressionStream("gzip")),n=new Uint8Array(await new Response(e).arrayBuffer()),s=await createImageBitmap(new Blob([await se("markings.png")],{type:"image/png"})),a=document.createElement("canvas");a.width=a.height=2048;const r=a.getContext("2d");r.drawImage(s,0,0),s.close();const w=new Uint8Array(r.getImageData(0,0,2048,2048).data.buffer),p=Ge(Be());if(p.height>3200)throw Error("Outdated light map");return Xe({ambient:n,prints:w,layout:p}),{ambient:n,prints:w,layout:p,bmp:a}}let Ze;function ye(){return Ze??=_e()}function at(e,n,s,a,r){const w=[],p=new Set,y=e.getContext("2d",{alpha:!1});let l=!1,i,t,F=-1,x=0,f=!1,N=!1,G="",L=!1,k;const $=Math.max(2,Math.min(6,(navigator.hardwareConcurrency||5)-1)),j=()=>{for(const u of w)u.terminate();w.length=0,p.clear(),G&&URL.revokeObjectURL(G),G=""},z=()=>{e.style.opacity="0",l=!1,i=void 0,t=void 0,clearTimeout(x)};function U(){f||N||(N=!0,z(),j(),r("기본 화질"))}function B(u){const h=t?.tiles.pop();if(!h||!t){p.add(u);return}p.delete(u);const{w:A,h:S,c:R,id:g,samples:C}=t,[b,M,Y,E]=h;u.postMessage({type:"tile",camera:Ye(A,S,R),id:g,x:b,y:M,w:Y,h:E,samples:C})}function v(){if(!L||!k||f||N||t||i)return;const{width:u,height:h,c:A}=k,S=Math.min(a===2?Math.max(1.5,Math.min(devicePixelRatio,2)):Math.min(1.4,Math.max(1,devicePixelRatio)),(a===2?3200:2304)/u,Math.sqrt((a===2?54e5:292e4)/(u*h))),R=Math.max(1,Math.round(u*S)),g=Math.max(1,Math.round(h*S)),C=[];for(let b=0;b<g;b+=80)for(let M=0;M<R;M+=96)C.push([M,b,Math.min(96,R-M),Math.min(80,g-b)]);t={c:A,width:u,height:h,w:R,h:g,z:new Float32Array(R*g),parts:new Uint16Array(R*g),pixels:new Uint8ClampedArray(R*g*4),id:++F,tiles:C,pending:C.length,samples:a===2?4:2},r("조명 계산 중");for(const b of[...p])B(b)}function Z(u){e.width=u.w,e.height=u.h;const h=new ImageData(u.pixels,u.w,u.h);y.putImageData(h,0,0);const{width:A,height:S,c:R,z:g,w:C,h:b,parts:M}=u;i={width:A,height:S,c:R,z:g,w:C,h:b,parts:M},t=void 0,l=!0}function m(u,h){const A=h.data;if(!(f||N)){if(t&&A.id===t.id){const{x:S,y:R,w:g,h:C,z:b,parts:M,rgba:Y}=A;for(let E=0;E<C;E++){const O=S+(E+R)*t.w;t.z.set(b.subarray(E*g,E*g+g),O),t.parts.set(M.subarray(E*g,E*g+g),O),t.pixels.set(Y.subarray(4*E*g,4*(E*g+g)),4*O)}--t.pending===0&&Z(t)}B(u)}}async function W(){const[u,h]=await Promise.all([ye(),se("lens.wasm").then(b=>WebAssembly.compile(b))]);if(f)return;const A=h,{prints:S,ambient:R,layout:g}=u;L=!0;const C=We(n,g,s);for(let b=0;b<$;b++){const M=new Worker(new URL(""+new URL("trace-worker-lE5TAQp_.js",import.meta.url).href,import.meta.url),{type:"module"});w.push(M),M.onerror=()=>U(),M.onmessage=Y=>m(M,Y),M.postMessage({type:"start",binary:A,prints:S,ambient:R}),M.postMessage({type:"update",scene:C})}k&&(clearTimeout(x),x=window.setTimeout(v,340))}return a?(r("이동 중"),W().catch(U)):r("기본 화질"),{move(u,h,A){!a||N||(z(),k={c:u,width:h,height:A},r("이동 중"),x=window.setTimeout(v,380))},present(){return l&&i&&(l=!1,e.style.opacity="1",r(a===2?"초고화질":"고화질")),i?{depth:i.z,w:i.w,h:i.h}:void 0},active:()=>!!i,hit(u,h){if(!i)return"";const A=Math.floor(u*i.w)+i.w*Math.floor(h*i.h);return n.pieces[i.parts[A]-1]?.key||""},dispose(){f=!0,j(),z()}}}const q=12,V=170,ee=512,Oe=[3488319,3754076,6450291,7437698,8425882,9016730,10837036,10989490,11975614,14781257],qe=[2504505,2571844,4348516,6767393,9917709],Ve=[7951132,9786893,10975287,11231506,13206571,13735468];function $e(e){return e===16580607||e===13755370?[0,.5,8]:e===978824||e===4652972?[.018,.17,8]:Oe.includes(e)?e===9016730?[.433,.14,1]:[e===3488319?.148:.273,.29,1]:qe.includes(e)?[e===9917709?.097:.128,.105,2]:Ve.includes(e)?[.077,.153,4]:[13686487,14014937,15329764,15264488].includes(e)?[.036,.32,0]:e===1449250||e===1975595?[.018,.25,0]:[.024,.48,0]}const te=e=>e.geo.type==="BoxGeometry"?0:e.geo.type==="CylinderGeometry"?1:2;function ve(e,n,s,a,r){const w=s.mat.elements,p=te(s),y=n*q*4;e[y]=w[12],e[y+1]=w[13],e[y+2]=w[14],e[y+3]=p;const l=p===0?[.5,.5,.5]:p===1?[1,.5,1]:[1.046,1.046,.046];for(let f=0;f<3;f++){const N=w[f*4],G=w[f*4+1],L=w[f*4+2],k=Math.hypot(N,G,L)||1e-9;e[y+4+f*4]=N/k,e[y+5+f*4]=G/k,e[y+6+f*4]=L/k,e[y+7+f*4]=Math.max(k*l[f],1e-6)}const i=a&&s.key==="PART:"+a?1234152:s.color,[t,F,x]=$e(i);e[y+16]=i,e[y+17]=s.finish||0,e[y+18]=t,e[y+19]=F;for(let f=0;f<24;f++)e[y+20+f]=0;e[y+44]=x}function Je(e){const n=e.mat.elements,s=te(e),a=s===0?[.5,.5,.5]:s===1?[1,.5,1]:[1.046,1.046,.046],r=[0,1,2].map(w=>Math.abs(n[w])*a[0]+Math.abs(n[4+w])*a[1]+Math.abs(n[8+w])*a[2]);return[n[12]-r[0],n[13]-r[1],n[14]-r[2],n[12]+r[0],n[13]+r[1],n[14]+r[2]]}function Ke(e){const n=e.map(Je),s=e.map((l,i)=>i),a=[],r=(l,i)=>{const t=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let F=l;F<i;F++)for(let x=0;x<3;x++)t[x]=Math.min(t[x],n[s[F]][x]),t[x+3]=Math.max(t[x+3],n[s[F]][x+3]);return t},w=l=>{const i=l[3]-l[0],t=l[4]-l[1],F=l[5]-l[2];return i*t+t*F+F*i};function p(l,i,t){if(i-l<=3||t>20)return-(l*64+Math.min(63,i-l))-1;let F=1/0,x=l+i>>1;const f=s.slice(l,i);let N=f;for(let z=0;z<3;z++){const U=f.slice().sort((m,W)=>n[m][z]+n[m][z+3]-n[W][z]-n[W][z+3]),B=[];let v=[1e9,1e9,1e9,-1e9,-1e9,-1e9];const Z=m=>{v=[Math.min(v[0],m[0]),Math.min(v[1],m[1]),Math.min(v[2],m[2]),Math.max(v[3],m[3]),Math.max(v[4],m[4]),Math.max(v[5],m[5])]};for(let m=U.length-1;m>0;m--)Z(n[U[m]]),B[m]=w(v);v=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let m=1;m<U.length;m++){Z(n[U[m-1]]);const W=w(v)*m+B[m]*(U.length-m);W<F&&(t<12||m===U.length>>1)&&(F=W,x=l+m,N=U)}}for(let z=l;z<i;z++)s[z]=N[z-l];const G=a.length;a.push([]);const L=r(l,x),k=r(x,i),$=p(l,x,t+1),j=p(x,i,t+1);return a[G]=[L[0],L[1],L[2],$,L[3],L[4],L[5],j,k[0],k[1],k[2],0,k[3],k[4],k[5],0],G}return p(0,s.length,0)<0&&a.push([1e9,1e9,1e9,-1,1e9,1e9,1e9,-1,1e9,1e9,1e9,0,1e9,1e9,1e9,0]),{order:s,nodes:a}}function ne(e,n,s){const a=new oe(s,e,n,De,Ne);return a.minFilter=a.magFilter=Ue,a.generateMipmaps=!1,a.needsUpdate=!0,a}const ge=`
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
}`,Qe=`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP; flat in int vId; out vec4 outColor;
uniform sampler2D uSelf, uPieces, uNodes, uLight, uFloor;
uniform sampler2DArray uPrints;
uniform vec3 uEye; uniform vec2 uSize; uniform float uPix, uPlane; uniform bool uMirror, uLit, uPrinted; uniform int uTrace;
#define sat(x) clamp(x, 0.0, 1.0)
struct Hit { vec3 n; vec3 rgb; float f0, rough, ao; bool glow; };
vec4 grab(sampler2D t, int id, int k){ return texelFetch(t, ivec2((id % ${V}) * ${q} + k, id / ${V}), 0); }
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
}`;function rt(e,n,s,a){const r=new be({canvas:e,antialias:!0,powerPreference:"high-performance",alpha:!1,stencil:!1});if(r.capabilities.maxTextureSize<3200)throw r.dispose(),Error("Texture size");r.outputColorSpace=le,r.toneMapping=Me,r.setClearColor(new ze().setRGB(189/255,201/255,211/255,le)),r.info.autoReset=!1;const w=Math.min(innerWidth,innerHeight)<600;let p=w?Math.min(devicePixelRatio||1,2):Math.min(2,Math.max(devicePixelRatio||1,1.5)),y=w?1:2;const{order:l,nodes:i}=Ke(n.pieces),t=l.map(o=>n.pieces[o]),F=Math.ceil(t.length/V),x=new Float32Array(V*q*F*4);t.forEach((o,d)=>ve(x,d,o,a.part));const f=ne(V*q,F,x),N=Math.ceil(i.length/(ee/4)),G=new Float32Array(ee*N*4);i.forEach((o,d)=>G.set(o,d*16));const L=ne(ee,N,G),k=1020,$=new Float32Array(V*q*6*4),j=ne(V*q,6,$),z=new oe(new Uint8Array([0]),1,1,fe);z.needsUpdate=!0;const U=new ue(new Uint8Array(4),1,1,1);U.needsUpdate=!0;const B=new He(4,4,{samples:4,depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),v={uPieces:{value:f},uNodes:{value:L},uLight:{value:z},uPrints:{value:U},uEye:{value:new Te},uSize:{value:new xe(1,1)},uPix:{value:.001},uPlane:{value:.004},uLit:{value:!1},uPrinted:{value:!1},uTrace:{value:y}},Z=(o,d)=>new de({glslVersion:me,vertexShader:ge,fragmentShader:Qe.replace("uTraceSkip()",o===f?"vId":"-1"),side:d?Ee:Ie,uniforms:{...v,uSelf:{value:o},uFloor:{value:d?z:B.texture},uMirror:{value:d}}}),m=new de({glslVersion:me,vertexShader:ge,fragmentShader:"precision highp float; out vec4 c; void main(){ c = vec4(0); }",uniforms:{uPlane:v.uPlane,uMirror:{value:!1}},colorWrite:!1}),W=new he,u=new he,h=new Pe(64,1,.066,42);W.matrixWorldAutoUpdate=u.matrixWorldAutoUpdate=!1;const A=[new ke,new Fe(1,1,1,32),new Ae(1,.046,8,48)],S=[];function R(o,d){const P=Z(d,!1),c=Z(d,!0);return S.push(P,c),A.map((T,D)=>{const H=T.clone(),I=Math.max(1,o[D]),K=new Ce(new Float32Array(I),1);H.setAttribute("aId",K);const X=new ie(H,P,I),_=new ie(H,m,I),J=new ie(H,c,I);_.instanceMatrix=J.instanceMatrix=X.instanceMatrix,_.renderOrder=-1;for(const Q of[X,_,J])Q.frustumCulled=!1,Q.matrixAutoUpdate=!1,Q.count=0;return X.userData={first:_,under:J,names:[]},W.add(_,X),u.add(J),S.push(H),{mesh:X,ids:K,keys:X.userData.names}})}function g(o,d){const P=[0,0,0];d.forEach((c,T)=>{const D=te(c),H=o[D],I=P[D];I>=H.ids.count||(P[D]++,H.mesh.setMatrixAt(I,c.mat),H.ids.setX(I,T),H.keys[I]=c.key)}),o.forEach((c,T)=>{c.mesh.count=c.mesh.userData.first.count=c.mesh.userData.under.count=P[T],c.mesh.instanceMatrix.needsUpdate=c.ids.needsUpdate=!0,c.mesh.boundingSphere=null})}const C=(o,d=0)=>[0,1,2].map(P=>o.filter(c=>te(c)===P).length+d),b=R(C(t),f);g(b,t);const M=a.oht?R(C(s.pieces,40),j):[];let Y=!1;ye().then(o=>{if(Y)return;t.forEach((T,D)=>{const H=o.layout.coordinates.get(je(T));H&&x.set(H,D*q*4+20)}),f.needsUpdate=!0;const d=new oe(o.ambient,2048,3200,fe);d.minFilter=d.magFilter=pe,d.unpackAlignment=1,d.needsUpdate=!0;const P=new Uint8Array(512*256*4*29);for(let T=0;T<29;T++)for(let D=0;D<256;D++){const H=((Math.floor(T/4)*256+D)*2048+T%4*512)*4;P.set(o.prints.subarray(H,H+2048),(T*256+D)*2048)}const c=new ue(P,512,256,29);c.minFilter=Re,c.magFilter=pe,c.generateMipmaps=!0,c.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy()),c.needsUpdate=!0,S.push(d,c),v.uLight.value=d,v.uPrints.value=c,v.uLit.value=v.uPrinted.value=!0,O=!0}).catch(()=>{});const E=new Le;let O=!0,ae=0,re=0,ce=0;function we(o){const d=o-ce;ce=o,!(d>250||d<1)&&(re++,d>34&&ae++,!(re<90)&&(ae>60&&(y>1?y=1:p>1.25?p=1.25:y?y=0:p=Math.max(1,p-.25)),re=ae=0))}return{ready:()=>O,lit:()=>v.uLit.value,render(o,d,P,c,T=!0){O=!1,T&&we(performance.now()),h.position.set(...o.at),h.rotation.set(-o.pitch,o.yaw,0,"YXZ"),h.aspect=P/c;const D=Math.min(P*.905,c*.735)*o.zoom;h.fov=Se.radToDeg(2*Math.atan(c/(2*D))),h.updateProjectionMatrix(),h.updateMatrixWorld(),r.getPixelRatio()!==p&&r.setPixelRatio(p);const H=Math.floor(P*p),I=Math.floor(c*p);(e.width!==H||e.height!==I)&&r.setSize(P,c,!1);const K=Math.ceil(H*.6),X=Math.ceil(I*.6);if((B.width!==K||B.height!==X)&&B.setSize(K,X),v.uEye.value.copy(h.position),v.uSize.value.set(H,I),v.uPix.value=1/(D*p),v.uTrace.value=y,a.oht){const _=d.pieces.slice(0,k);_.forEach((J,Q)=>ve($,Q,J,a.part)),j.needsUpdate=!0,g(M,_)}r.setRenderTarget(B),r.render(u,h),r.setRenderTarget(null),r.render(W,h)},pick(o,d){E.setFromCamera(new xe(o*2-1,1-2*d),h);const P=E.intersectObjects([...b,...M].map(c=>c.mesh),!1)[0];return P?.object.userData.names[P.instanceId||0]||""},dispose(){Y=!0;for(const o of[...b,...M])o.mesh.dispose();for(const o of[...S,...A,f,L,j,z,U,B,m])o.dispose();r.dispose()}}}export{rt as g,ye as l,at as o};
