import{Q as oe,W as Pe,v as ce,N as He,z as ke,X as se,Y as ue,Z as fe,_ as Ae,o as de,n as Fe,$ as Re,a0 as Se,a1 as Le,a2 as me,a3 as Te,m as Ce,k as he,a4 as De,V as Ne,E as Ue,a5 as Ee,a6 as Oe,a7 as Ie,a8 as ie,a9 as pe,aa as We,ab as Be,ac as ve}from"./index-Ds7pGvCa.js";import{x as Ge,y as Xe,z as je,A as Ye,B as _e}from"./render-8IO5tetz.js";const $e=(e,c,s)=>[e,c,...s.at,Math.sin(s.yaw),Math.cos(s.yaw),Math.sin(s.pitch),Math.cos(s.pitch),s.zoom];async function Ze(){const e=new Blob([await oe("irradiance.bin")]).stream().pipeThrough(new DecompressionStream("gzip")),c=new Uint8Array(await new Response(e).arrayBuffer()),s=await createImageBitmap(new Blob([await oe("markings.png")],{type:"image/png"})),t=document.createElement("canvas");t.width=t.height=2048;const p=t.getContext("2d");p.drawImage(s,0,0),s.close();const u=new Uint8Array(p.getImageData(0,0,2048,2048).data.buffer),v=Ge(Xe());if(v.height>3200)throw Error("Outdated light map");return Ye({ambient:c,prints:u,layout:v}),{ambient:c,prints:u,layout:v,bmp:t}}let qe;function ye(){return qe??=Ze()}function it(e,c,s,t,p){const u=[],v=new Set,M=e.getContext("2d",{alpha:!1});let f=!1,r,l,w=-1,m=0,h=!1,E=!1,W="",O=!1,P;const q=Math.max(2,Math.min(6,(navigator.hardwareConcurrency||5)-1)),X=()=>{for(const i of u)i.terminate();u.length=0,v.clear(),W&&URL.revokeObjectURL(W),W=""},H=()=>{e.style.opacity="0",f=!1,r=void 0,l=void 0,clearTimeout(m)};function S(){h||E||(E=!0,H(),X(),p("기본 화질"))}function x(i){const k=l?.tiles.pop();if(!k||!l){v.add(i);return}v.delete(i);const{w:A,h:I,c:L,id:g,samples:U}=l,[b,z,_,T]=k;i.postMessage({type:"tile",camera:$e(A,I,L),id:g,x:b,y:z,w:_,h:T,samples:U})}function N(){if(!O||!P||h||E||l||r)return;const{width:i,height:k,c:A}=P,I=Math.min(t===2?Math.max(1.5,Math.min(devicePixelRatio,2)):Math.min(1.4,Math.max(1,devicePixelRatio)),(t===2?3200:2304)/i,Math.sqrt((t===2?54e5:292e4)/(i*k))),L=Math.max(1,Math.round(i*I)),g=Math.max(1,Math.round(k*I)),U=[];for(let b=0;b<g;b+=80)for(let z=0;z<L;z+=96)U.push([z,b,Math.min(96,L-z),Math.min(80,g-b)]);l={c:A,width:i,height:k,w:L,h:g,z:new Float32Array(L*g),parts:new Uint16Array(L*g),pixels:new Uint8ClampedArray(L*g*4),id:++w,tiles:U,pending:U.length,samples:t===2?4:2},p("조명 계산 중");for(const b of[...v])x(b)}function J(i){e.width=i.w,e.height=i.h;const k=new ImageData(i.pixels,i.w,i.h);M.putImageData(k,0,0);const{width:A,height:I,c:L,z:g,w:U,h:b,parts:z}=i;r={width:A,height:I,c:L,z:g,w:U,h:b,parts:z},l=void 0,f=!0}function d(i,k){const A=k.data;if(!(h||E)){if(l&&A.id===l.id){const{x:I,y:L,w:g,h:U,z:b,parts:z,rgba:_}=A;for(let T=0;T<U;T++){const V=I+(T+L)*l.w;l.z.set(b.subarray(T*g,T*g+g),V),l.parts.set(z.subarray(T*g,T*g+g),V),l.pixels.set(_.subarray(4*T*g,4*(T*g+g)),4*V)}--l.pending===0&&J(l)}x(i)}}async function B(){const[i,k]=await Promise.all([ye(),oe("lens.wasm").then(b=>WebAssembly.compile(b))]);if(h)return;const A=k,{prints:I,ambient:L,layout:g}=i;O=!0;const U=je(c,g,s);for(let b=0;b<q;b++){const z=new Worker(new URL(""+new URL("trace-worker-lE5TAQp_.js",import.meta.url).href,import.meta.url),{type:"module"});u.push(z),z.onerror=()=>S(),z.onmessage=_=>d(z,_),z.postMessage({type:"start",binary:A,prints:I,ambient:L}),z.postMessage({type:"update",scene:U})}P&&(clearTimeout(m),m=window.setTimeout(N,340))}return t?(p("이동 중"),B().catch(S)):p("기본 화질"),{move(i,k,A){!t||E||(H(),P={c:i,width:k,height:A},p("이동 중"),m=window.setTimeout(N,380))},present(){return f&&r&&(f=!1,e.style.opacity="1",p(t===2?"초고화질":"고화질")),r?{depth:r.z,w:r.w,h:r.h}:void 0},active:()=>!!r,hit(i,k){if(!r)return"";const A=Math.floor(i*r.w)+r.w*Math.floor(k*r.h);return c.pieces[r.parts[A]-1]?.key||""},dispose(){h=!0,X(),H()}}}const Y=12,G=170,te=512,Ve=[3488319,3754076,6450291,7437698,8425882,9016730,10837036,10989490,11975614,14781257],Qe=[2504505,2571844,4348516,6767393,9917709],Je=[7951132,9786893,10975287,11231506,13206571,13735468];function we(e){return e===16580607||e===13755370?[0,.5,8]:e===978824||e===4652972?[.018,.17,8]:Ve.includes(e)?e===9016730?[.433,.14,1]:[e===3488319?.148:.273,.29,1]:Qe.includes(e)?[e===9917709?.097:.128,.105,2]:Je.includes(e)?[.077,.153,4]:[13686487,14014937,15329764,15264488].includes(e)?[.036,.32,0]:e===1449250||e===1975595?[.018,.25,0]:[.024,.48,0]}const ae=e=>e.geo.type==="BoxGeometry"?0:e.geo.type==="CylinderGeometry"?1:2;function xe(e,c,s,t,p){const u=s.mat.elements,v=ae(s),M=c*Y*4;e[M]=u[12],e[M+1]=u[13],e[M+2]=u[14],e[M+3]=v;const f=v===0?[.5,.5,.5]:v===1?[1,.5,1]:[1.046,1.046,.046];for(let h=0;h<3;h++){const E=u[h*4],W=u[h*4+1],O=u[h*4+2],P=Math.hypot(E,W,O)||1e-9;e[M+4+h*4]=E/P,e[M+5+h*4]=W/P,e[M+6+h*4]=O/P,e[M+7+h*4]=Math.max(P*f[h],1e-6)}const r=t&&s.key==="PART:"+t?1234152:s.color,[l,w,m]=we(r);e[M+16]=r,e[M+17]=s.finish||0,e[M+18]=l,e[M+19]=w;for(let h=0;h<24;h++)e[M+20+h]=0;e[M+44]=m,e[M+45]=s.bay||0}function Ke(e){const c=e.mat.elements,s=ae(e),t=s===0?[.5,.5,.5]:s===1?[1,.5,1]:[1.046,1.046,.046],p=[0,1,2].map(u=>Math.abs(c[u])*t[0]+Math.abs(c[4+u])*t[1]+Math.abs(c[8+u])*t[2]);return[c[12]-p[0],c[13]-p[1],c[14]-p[2],c[12]+p[0],c[13]+p[1],c[14]+p[2]]}function et(e){const c=e.map(Ke),s=e.map((f,r)=>r),t=[],p=(f,r)=>{const l=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let w=f;w<r;w++)for(let m=0;m<3;m++)l[m]=Math.min(l[m],c[s[w]][m]),l[m+3]=Math.max(l[m+3],c[s[w]][m+3]);return l},u=f=>{const r=f[3]-f[0],l=f[4]-f[1],w=f[5]-f[2];return r*l+l*w+w*r};function v(f,r,l){if(r-f<=3||l>20)return-(f*64+Math.min(63,r-f))-1;let w=1/0,m=f+r>>1;const h=s.slice(f,r);let E=h;for(let H=0;H<3;H++){const S=h.slice().sort((d,B)=>c[d][H]+c[d][H+3]-c[B][H]-c[B][H+3]),x=[];let N=[1e9,1e9,1e9,-1e9,-1e9,-1e9];const J=d=>{N=[Math.min(N[0],d[0]),Math.min(N[1],d[1]),Math.min(N[2],d[2]),Math.max(N[3],d[3]),Math.max(N[4],d[4]),Math.max(N[5],d[5])]};for(let d=S.length-1;d>0;d--)J(c[S[d]]),x[d]=u(N);N=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let d=1;d<S.length;d++){J(c[S[d-1]]);const B=u(N)*d+x[d]*(S.length-d);B<w&&(l<12||d===S.length>>1)&&(w=B,m=f+d,E=S)}}for(let H=f;H<r;H++)s[H]=E[H-f];const W=t.length;t.push([]);const O=p(f,m),P=p(m,r),q=v(f,m,l+1),X=v(m,r,l+1);return t[W]=[O[0],O[1],O[2],q,O[3],O[4],O[5],X,P[0],P[1],P[2],0,P[3],P[4],P[5],0],W}return v(0,s.length,0)<0&&t.push([1e9,1e9,1e9,-1,1e9,1e9,1e9,-1,1e9,1e9,1e9,0,1e9,1e9,1e9,0]),{order:s,nodes:t}}function ne(e,c,s){const t=new se(s,e,c,Ue,Ee);return t.minFilter=t.magFilter=Oe,t.generateMipmaps=!1,t.needsUpdate=!0,t}const ge=`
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
}`,be=`uniform float uOpen, uCut;
bool peeled(sampler2D t){
  if (uOpen <= 0.0) return false;
  float b = texelFetch(t, ivec2((vId % ${G}) * ${Y} + 11, vId / ${G}), 0).y;
  return b == uOpen ? vP.y > uCut : b == 99.0 && vP.y < uCut;
}`,tt=`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP; flat in int vId; out vec4 outColor;
${be}
uniform sampler2D uSelf, uPieces, uNodes, uLight, uFloor;
uniform sampler2DArray uPrints;
uniform vec3 uEye; uniform vec2 uSize; uniform float uPix, uPlane; uniform bool uMirror, uLit, uPrinted; uniform int uTrace;
#define sat(x) clamp(x, 0.0, 1.0)
struct Hit { vec3 n; vec3 rgb; float f0, rough, ao; bool glow; };
vec4 grab(sampler2D t, int id, int k){ return texelFetch(t, ivec2((id % ${G}) * ${Y} + k, id / ${G}), 0); }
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
      ivec2 q = ivec2((node % ${te/4}) * 4, node / ${te/4});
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
}`;function nt(e,c,s){const t=new Pe({canvas:e,antialias:!0,powerPreference:"high-performance",alpha:!1,stencil:!1});if(t.capabilities.maxTextureSize<3200)throw t.dispose(),Error("Texture size");t.outputColorSpace=ce,t.toneMapping=He,t.setClearColor(new ke().setRGB(189/255,201/255,211/255,ce)),t.info.autoReset=!1;const p=Math.min(innerWidth,innerHeight)<600;let u=p?Math.min(devicePixelRatio||1,2):Math.min(2,Math.max(devicePixelRatio||1,1.5)),v=p?1:2;const{order:M,nodes:f}=et(c.pieces),r=M.map(a=>c.pieces[a]),l=Math.ceil(r.length/G),w=new Float32Array(G*Y*l*4);r.forEach((a,n)=>xe(w,n,a,s.part));const m=ne(G*Y,l,w),h=Math.ceil(f.length/(te/4)),E=new Float32Array(te*h*4);f.forEach((a,n)=>E.set(a,n*16));const W=ne(te,h,E),O=G*12,P=new Float32Array(G*Y*12*4),q=ne(G*Y,12,P),X=new se(new Uint8Array([0]),1,1,ue);X.needsUpdate=!0;const H=new fe(new Uint8Array(4),1,1,1);H.needsUpdate=!0;const S=new Ae(4,4,{samples:4,depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),x={uPieces:{value:m},uNodes:{value:W},uLight:{value:X},uPrints:{value:H},uEye:{value:new Ne},uSize:{value:new he(1,1)},uPix:{value:.001},uPlane:{value:.004},uLit:{value:!1},uPrinted:{value:!1},uTrace:{value:v},uOpen:{value:0},uCut:{value:9}},N=(a,n)=>new pe({glslVersion:ve,vertexShader:ge,fragmentShader:tt.replace("uTraceSkip()",a===m?"vId":"-1"),side:n?We:Be,uniforms:{...x,uSelf:{value:a},uFloor:{value:n?X:S.texture},uMirror:{value:n}}}),J=a=>new pe({glslVersion:ve,vertexShader:ge,fragmentShader:`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP; flat in int vId; out vec4 c; uniform sampler2D uSelf;
${be}
void main(){ if (peeled(uSelf)) discard; c = vec4(0); }`,uniforms:{uPlane:x.uPlane,uMirror:{value:!1},uSelf:{value:a},uOpen:x.uOpen,uCut:x.uCut},colorWrite:!1}),d=new de,B=new de,i=new Fe(64,1,.066,42);d.matrixWorldAutoUpdate=B.matrixWorldAutoUpdate=!1;const k=[new Re,new Se(1,1,1,32),new Le(1,.046,8,48)],A=[];function I(a,n){const y=N(n,!1),o=N(n,!0),F=J(n);return A.push(y,o,F),k.map((C,D)=>{const R=C.clone(),$=Math.max(1,a[D]),K=new Ie(new Float32Array($),1);R.setAttribute("aId",K);const j=new ie(R,y,$),Z=new ie(R,F,$),Q=new ie(R,o,$);Z.instanceMatrix=Q.instanceMatrix=j.instanceMatrix,Z.renderOrder=-1;for(const ee of[j,Z,Q])ee.frustumCulled=!1,ee.matrixAutoUpdate=!1,ee.count=0;return j.userData={first:Z,under:Q,names:[]},d.add(Z,j),B.add(Q),A.push(R),{mesh:j,ids:K,keys:j.userData.names}})}function L(a,n){const y=[0,0,0];n.forEach((o,F)=>{const C=ae(o),D=a[C],R=y[C];R>=D.ids.count||(y[C]++,D.mesh.setMatrixAt(R,o.mat),D.ids.setX(R,F),D.keys[R]=o.key)}),a.forEach((o,F)=>{o.mesh.count=o.mesh.userData.first.count=o.mesh.userData.under.count=y[F],o.mesh.instanceMatrix.needsUpdate=o.ids.needsUpdate=!0,o.mesh.boundingSphere=null})}const U=I(((a,n=0)=>[0,1,2].map(y=>a.filter(o=>ae(o)===y).length+n))(r),m);L(U,r);const b=s.oht?I([1300,900,60],q):[];let z=!1;ye().then(a=>{if(z)return;r.forEach((F,C)=>{const D=a.layout.coordinates.get(_e(F));D&&w.set(D,C*Y*4+20)}),m.needsUpdate=!0;const n=new se(a.ambient,2048,3200,ue);n.minFilter=n.magFilter=me,n.unpackAlignment=1,n.needsUpdate=!0;const y=new Uint8Array(512*256*4*29);for(let F=0;F<29;F++)for(let C=0;C<256;C++){const D=((Math.floor(F/4)*256+C)*2048+F%4*512)*4;y.set(a.prints.subarray(D,D+2048),(F*256+C)*2048)}const o=new fe(y,512,256,29);o.minFilter=Te,o.magFilter=me,o.generateMipmaps=!0,o.anisotropy=Math.min(8,t.capabilities.getMaxAnisotropy()),o.needsUpdate=!0,A.push(n,o),x.uLight.value=n,x.uPrints.value=o,x.uLit.value=x.uPrinted.value=!0,T=!0}).catch(()=>{});const _=new Ce;let T=!0,V=0,re=0,le=0;function Me(a){const n=a-le;le=a,!(n>250||n<1)&&(re++,n>34&&V++,!(re<90)&&(V>60&&(v>1?v=1:u>1.25?u=1.25:v?v=0:u=Math.max(1,u-.25)),re=V=0))}return{ready:()=>T,lit:()=>x.uLit.value,peel(a,n){x.uOpen.value===a&&x.uCut.value===n||(x.uOpen.value=a,x.uCut.value=n,T=!0)},render(a,n,y,o,F=!0,C=0,D=0){T=!1,F&&Me(performance.now()),i.position.set(...a.at),i.rotation.set(-a.pitch,a.yaw,0,"YXZ"),i.aspect=y/o;const R=Math.min(y*.905,o*.735)*a.zoom;i.fov=De.radToDeg(2*Math.atan(o/(2*R))),C||D?i.setViewOffset(y,o,C,D,y,o):i.clearViewOffset(),i.updateProjectionMatrix(),i.updateMatrixWorld(),t.getPixelRatio()!==u&&t.setPixelRatio(u);const $=Math.floor(y*u),K=Math.floor(o*u);(e.width!==$||e.height!==K)&&t.setSize(y,o,!1);const j=Math.ceil($*.6),Z=Math.ceil(K*.6);if((S.width!==j||S.height!==Z)&&S.setSize(j,Z),x.uEye.value.copy(i.position),x.uSize.value.set($,K),x.uPix.value=1/(R*u),x.uTrace.value=v,s.oht){const Q=n.pieces.slice(0,O);Q.forEach((ee,ze)=>xe(P,ze,ee,s.part)),q.needsUpdate=!0,L(b,Q)}t.setRenderTarget(S),t.render(B,i),t.setRenderTarget(null),t.render(d,i)},mark(a){r.forEach((n,y)=>{if(!n.key.startsWith("PART:"))return;const o=a&&n.key==="PART:"+a?1234152:n.color,[F,C,D]=we(o),R=y*Y*4;w[R+16]=o,w[R+18]=F,w[R+19]=C,w[R+44]=D}),m.needsUpdate=!0,T=!0},pick(a,n){_.setFromCamera(new he(a*2-1,1-2*n),i);const y=_.intersectObjects([...U,...b].map(o=>o.mesh),!1)[0];return y?.object.userData.names[y.instanceId||0]||""},dispose(){z=!0;for(const a of[...U,...b])a.mesh.dispose();for(const a of[...A,...k,m,W,q,X,H,S])a.dispose();t.dispose()}}}export{nt as g,ye as l,it as o};
