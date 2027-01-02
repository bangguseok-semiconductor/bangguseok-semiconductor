import{ao as Be,Y as xt,a6 as $e,a8 as pt,ab as ht,ap as Ie,aq as Ke,ar as Qe,as as he,a0 as Te,$ as yt,at as Ge,au as ct,av as gt,aw as ue,ax as fe,_ as wt,ay as Je,az as et,aA as de,aB as Re,aC as tt,aD as bt,aE as zt,V as $,aF as Mt,aG as Pt,aH as Ht,aI as at,Z as kt,Q as ye,aJ as Ft,aK as ot,ad as Ct,aL as St,aM as At,aN as De,G as ze,aO as Lt,aP as Tt,aQ as Rt,aR as it}from"./index-nUz0WfEe.js";import{x as Dt,y as Nt,z as Et,A as Ot,B as Bt,i as Me}from"./render-CNzzRqZv.js";const It=(r,c,s)=>[r,c,...s.at,Math.sin(s.yaw),Math.cos(s.yaw),Math.sin(s.pitch),Math.cos(s.pitch),s.zoom];async function Gt(){const r=new Blob([await Be("irradiance.bin")]).stream().pipeThrough(new DecompressionStream("gzip")),c=new Uint8Array(await new Response(r).arrayBuffer()),s=await createImageBitmap(new Blob([await Be("markings.png")],{type:"image/png"})),i=document.createElement("canvas");i.width=i.height=2048;const p=i.getContext("2d");p.drawImage(s,0,0),s.close();const H=new Uint8Array(p.getImageData(0,0,2048,2048).data.buffer),g=Dt(Nt());if(g.height>3200)throw Error("Outdated light map");return Ot({ambient:c,prints:H,layout:g}),{ambient:c,prints:H,layout:g,bmp:i}}let Ut;function ut(){return Ut??=Gt()}function na(r,c,s,i,p){const H=[],g=new Set,P=r.getContext("2d",{alpha:!1});let y=!1,m,u,N=-1,w=0,h=!1,U=!1,W="",O=!1,T;const _=Math.max(2,Math.min(6,(navigator.hardwareConcurrency||5)-1)),k=()=>{for(const d of H)d.terminate();H.length=0,g.clear(),W&&URL.revokeObjectURL(W),W=""},e=()=>{r.style.opacity="0",y=!1,m=void 0,u=void 0,clearTimeout(w)};function a(){h||U||(U=!0,e(),k(),p("기본 화질"))}function o(d){const v=u?.tiles.pop();if(!v||!u){g.add(d);return}g.delete(d);const{w:C,h:S,c:A,id:b,samples:q}=u,[R,L,te,Y]=v;d.postMessage({type:"tile",camera:It(C,S,A),id:b,x:R,y:L,w:te,h:Y,samples:q})}function t(){if(!O||!T||h||U||u||m)return;const{width:d,height:v,c:C}=T,S=Math.min(i===2?Math.max(1.5,Math.min(devicePixelRatio,2)):Math.min(1.4,Math.max(1,devicePixelRatio)),(i===2?3200:2304)/d,Math.sqrt((i===2?54e5:292e4)/(d*v))),A=Math.max(1,Math.round(d*S)),b=Math.max(1,Math.round(v*S)),q=[];for(let R=0;R<b;R+=80)for(let L=0;L<A;L+=96)q.push([L,R,Math.min(96,A-L),Math.min(80,b-R)]);u={c:C,width:d,height:v,w:A,h:b,z:new Float32Array(A*b),parts:new Uint16Array(A*b),pixels:new Uint8ClampedArray(A*b*4),id:++N,tiles:q,pending:q.length,samples:i===2?4:2},p("조명 계산 중");for(const R of[...g])o(R)}function z(d){r.width=d.w,r.height=d.h;const v=new ImageData(d.pixels,d.w,d.h);P.putImageData(v,0,0);const{width:C,height:S,c:A,z:b,w:q,h:R,parts:L}=d;m={width:C,height:S,c:A,z:b,w:q,h:R,parts:L},u=void 0,y=!0}function n(d,v){const C=v.data;if(!(h||U)){if(u&&C.id===u.id){const{x:S,y:A,w:b,h:q,z:R,parts:L,rgba:te}=C;for(let Y=0;Y<q;Y++){const j=S+(Y+A)*u.w;u.z.set(R.subarray(Y*b,Y*b+b),j),u.parts.set(L.subarray(Y*b,Y*b+b),j),u.pixels.set(te.subarray(4*Y*b,4*(Y*b+b)),4*j)}--u.pending===0&&z(u)}o(d)}}async function M(){const[d,v]=await Promise.all([ut(),Be("lens.wasm").then(R=>WebAssembly.compile(R))]);if(h)return;const C=v,{prints:S,ambient:A,layout:b}=d;O=!0;const q=Et(c,b,s);for(let R=0;R<_;R++){const L=new Worker(new URL(""+new URL("trace-worker-lE5TAQp_.js",import.meta.url).href,import.meta.url),{type:"module"});H.push(L),L.onerror=()=>a(),L.onmessage=te=>n(L,te),L.postMessage({type:"start",binary:C,prints:S,ambient:A}),L.postMessage({type:"update",scene:q})}T&&(clearTimeout(w),w=window.setTimeout(t,340))}return i?(p("이동 중"),M().catch(a)):p("기본 화질"),{move(d,v,C){!i||U||(e(),T={c:d,width:v,height:C},p("이동 중"),w=window.setTimeout(t,380))},present(){return y&&m&&(y=!1,r.style.opacity="1",p(i===2?"초고화질":"고화질")),m?{depth:m.z,w:m.w,h:m.h}:void 0},active:()=>!!m,hit(d,v){if(!m)return"";const C=Math.floor(d*m.w)+m.w*Math.floor(v*m.h);return c.pieces[m.parts[C]-1]?.key||""},dispose(){h=!0,k(),e()}}}const ee=12,K=170,ve=512,Ne=24,Wt=[3488319,3754076,6450291,7437698,8425882,9016730,10837036,10989490,11975614,14781257,13674588,14465136],qt=[2504505,2571844,4348516,6767393,9917709],Yt=[7951132,9786893,10975287,11231506,13206571,13735468],jt=[16747319,16742205,16486999,16741158,16757854,9202669,16767375,8377599];function ft(r){return r===16580607||r===13755370?[0,.5,8]:r===978824||r===4652972?[.018,.17,8]:jt.includes(r)?[.02,.6,16]:Wt.includes(r)?r===9016730?[.433,.14,1]:[r===3488319?.148:.273,.29,1]:qt.includes(r)?[r===9917709?.097:.128,.105,2]:Yt.includes(r)?[.077,.153,4]:[13686487,14014937,15329764,15264488].includes(r)?[.036,.32,0]:r===1449250||r===1975595?[.018,.25,0]:[.024,.48,0]}const Pe=r=>r.geo.type==="BoxGeometry"?0:r.geo.type==="CylinderGeometry"?1:2;function rt(r,c,s,i,p){const H=s.mat.elements,g=Pe(s),P=c*ee*4;r[P]=H[12],r[P+1]=H[13],r[P+2]=H[14],r[P+3]=g;const y=g===0?[.5,.5,.5]:g===1?[1,.5,1]:[1.046,1.046,.046];for(let h=0;h<3;h++){const U=H[h*4],W=H[h*4+1],O=H[h*4+2],T=Math.hypot(U,W,O)||1e-9;r[P+4+h*4]=U/T,r[P+5+h*4]=W/T,r[P+6+h*4]=O/T,r[P+7+h*4]=Math.max(T*y[h],1e-6)}const m=i&&s.key==="PART:"+i?1234152:s.color,[u,N,w]=ft(m);r[P+16]=m,r[P+17]=s.finish||0,r[P+18]=u,r[P+19]=N;for(let h=0;h<24;h++)r[P+20+h]=0;r[P+44]=w,r[P+45]=s.bay||0,r[P+46]=s.data||0}function Vt(r){const c=r.mat.elements,s=Pe(r),i=s===0?[.5,.5,.5]:s===1?[1,.5,1]:[1.046,1.046,.046],p=[0,1,2].map(H=>Math.abs(c[H])*i[0]+Math.abs(c[4+H])*i[1]+Math.abs(c[8+H])*i[2]);return[c[12]-p[0],c[13]-p[1],c[14]-p[2],c[12]+p[0],c[13]+p[1],c[14]+p[2]]}function Xt(r){const c=r.map(Vt),s=r.map((y,m)=>m),i=[],p=(y,m)=>{const u=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let N=y;N<m;N++)for(let w=0;w<3;w++)u[w]=Math.min(u[w],c[s[N]][w]),u[w+3]=Math.max(u[w+3],c[s[N]][w+3]);return u},H=y=>{const m=y[3]-y[0],u=y[4]-y[1],N=y[5]-y[2];return m*u+u*N+N*m};function g(y,m,u){if(m-y<=3||u>20)return-(y*64+Math.min(63,m-y))-1;let N=1/0,w=y+m>>1;const h=s.slice(y,m);let U=h;for(let e=0;e<3;e++){const a=h.slice().sort((n,M)=>c[n][e]+c[n][e+3]-c[M][e]-c[M][e+3]),o=[];let t=[1e9,1e9,1e9,-1e9,-1e9,-1e9];const z=n=>{t=[Math.min(t[0],n[0]),Math.min(t[1],n[1]),Math.min(t[2],n[2]),Math.max(t[3],n[3]),Math.max(t[4],n[4]),Math.max(t[5],n[5])]};for(let n=a.length-1;n>0;n--)z(c[a[n]]),o[n]=H(t);t=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let n=1;n<a.length;n++){z(c[a[n-1]]);const M=H(t)*n+o[n]*(a.length-n);M<N&&(u<12||n===a.length>>1)&&(N=M,w=y+n,U=a)}}for(let e=y;e<m;e++)s[e]=U[e-y];const W=i.length;i.push([]);const O=p(y,w),T=p(w,m),_=g(y,w,u+1),k=g(w,m,u+1);return i[W]=[O[0],O[1],O[2],_,O[3],O[4],O[5],k,T[0],T[1],T[2],0,T[3],T[4],T[5],0],W}return g(0,s.length,0)<0&&i.push([1e9,1e9,1e9,-1,1e9,1e9,1e9,-1,1e9,1e9,1e9,0,1e9,1e9,1e9,0]),{order:s,nodes:i}}function Ee(r,c,s){const i=new Ie(s,r,c,Ct,St);return i.minFilter=i.magFilter=de,i.generateMipmaps=!1,i.needsUpdate=!0,i}const Oe=`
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
}`,mt=`uniform float uOpen, uCut;
bool peeled(sampler2D t){
  if (uOpen <= 0.0) return false;
  float b = texelFetch(t, ivec2((vId % ${K}) * ${ee} + 11, vId / ${K}), 0).y;
  return b == uOpen ? vP.y > uCut : b == 99.0 && vP.y < uCut;
}`,_t=`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP; flat in int vId; out vec4 outColor;
${mt}
uniform sampler2D uSelf, uPieces, uNodes, uLight, uFloor;
uniform sampler2DArray uPrints;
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

vec4 grab(sampler2D t, int id, int k){ return texelFetch(t, ivec2((id % ${K}) * ${ee} + k, id / ${K}), 0); }
float baked(sampler2D t, int id, int face, vec3 l, vec3 h){
  vec4 r = grab(t, id, 5 + face);
  if (!uLit || r.w == 0.0) return .867;
  int b = face >> 1, u = (b + 1) % 3, v = (b + 2) % 3;
  vec2 q = vec2(l[u] / (2.0 * h[u]) + .5, l[v] / (2.0 * h[v]) + .5);
  q = clamp(sat(q) * r.zw - .5, vec2(0), r.zw - 1.0) + r.xy + .5;
  return textureLod(uLight, q / vec2(2048., 3200.), 0.0).r * 255.0 * .005051;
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
  bool lm = uLit && grab(t, id, 5).w > 0.0;
  float x;
  if (!lm) x = uFree ? N.y * .12 + N.x * .035 + (N.z * uFacing) * .05 + .845 : N.y * .131 + .85;
  else if (type == 0) x = baked(t, id, ia * 2 + (l[ia] < 0.0 ? 1 : 0), l, h);
  else x = n.x * n.x * baked(t, id, n.x < 0.0 ? 1 : 0, l, h) + n.y * n.y * baked(t, id, n.y < 0.0 ? 3 : 2, l, h) + n.z * n.z * baked(t, id, n.z < 0.0 ? 5 : 4, l, h);
  /* 겉면을 걷은 동안에는 닫힌 장비가 바닥에 남긴 그늘도 지워요 */
  if (lm && tile && uClear.z > 0.0) { vec2 k = abs(P.xz - uClear.xy); x = mix(x, max(x, .84), uClear.z * smoothstep(2.9, 2.5, k.x) * smoothstep(3.1, 2.7, k.y)); }
  vec3 col = vec3(float(c >> 16), float((c >> 8) & 255), float(c & 255)); H.ao = x;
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
      H.n = normalize(H.n + (X.xyz * (n2(at2 * 85.0) - .5) + Y.xyz * (n2(at2 * 85.0 + 9.0) - .5)) * .012 * fine);
      /* 큰 판의 가장자리: 손때와 틈의 그늘 */
      if (type == 0 && small > .004 && max(h.x, max(h.y, h.z)) > .09) { float rim = ia == 0 ? min(g.y, g.z) : ia == 1 ? min(g.x, g.z) : min(g.x, g.y); col *= 1.0 - .13 * smoothstep(.016, .002, rim) * mid; }
      col *= 1.0 - nick(at2 * 2.3) * .05 * mid;
    }
    if (pod) { float rim2 = 1.0 - abs(dot(d, N)); col = col * (1.0 + .16 * n2(l.xy * 6.0 + 3.0)) + vec3(96, 44, 4) * rim2 * rim2; H.rough = .1; H.f0 = .06; }
  }
  if (tile && ia == 1 && !second) {
    float one = h21(floor(P.xz * 1.6667) + 5.0), scuff = n2(P.xz * 2.1) * .6 + n2(P.xz * 9.0) * .4;
    col *= .975 + .04 * one; H.rough = clamp(H.rough + (scuff - .5) * .34, .12, .8);
  }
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
      ivec2 q = ivec2((node % ${ve/4}) * 4, node / ${ve/4});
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
}`,Zt=`
precision highp float; in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uAt, uHalf; out vec3 vP;
void main(){ vP = uAt + position * uHalf * vec3(2.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,$t=`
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
}`,Kt="precision highp float; in vec3 position; void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }",Qt=`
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
}`,Jt=`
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
}`;function sa(r,c,s){const i=new xt({canvas:r,antialias:!0,powerPreference:"high-performance",alpha:!1,stencil:!1});if(i.capabilities.maxTextureSize<3200)throw i.dispose(),Error("Texture size");i.outputColorSpace=$e,i.toneMapping=pt,i.setClearColor(new ht().setRGB(189/255,201/255,211/255,$e)),i.info.autoReset=!1;const p=Math.min(innerWidth,innerHeight)<600;let H=!0,g=p?Math.min(devicePixelRatio||1,2):Math.min(2,Math.max(devicePixelRatio||1,1.5)),P=p?1:2;const{order:y,nodes:m}=Xt(c.pieces),u=y.map(l=>c.pieces[l]),N=Math.ceil(u.length/K),w=new Float32Array(K*ee*N*4);u.forEach((l,f)=>rt(w,f,l,s.part));const h=Ee(K*ee,N,w),U=Math.ceil(m.length/(ve/4)),W=new Float32Array(ve*U*4);m.forEach((l,f)=>W.set(l,f*16));const O=Ee(ve,U,W),T=K*Ne,_=new Float32Array(K*ee*Ne*4),k=Ee(K*ee,Ne,_),e=new Ie(new Uint8Array([0]),1,1,Ke);e.needsUpdate=!0;const a=new Qe(new Uint8Array(4),1,1,1);a.needsUpdate=!0;const o=new he(4,4,{samples:4,depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),t={uPieces:{value:h},uNodes:{value:O},uLight:{value:e},uPrints:{value:a},uEye:{value:new $},uSize:{value:new ye(1,1)},uPix:{value:.001},uPlane:{value:.004},uLit:{value:!1},uPrinted:{value:!1},uTrace:{value:P},uOpen:{value:0},uCut:{value:9},uFacing:{value:1},uClear:{value:new $},uLamp:{value:new ot},uLampColor:{value:new $}},z=(l,f)=>new ue({glslVersion:fe,vertexShader:Oe,fragmentShader:_t.replace("uTraceSkip()",l===h?"vId":"-1"),side:f?Lt:Tt,uniforms:{...t,uSelf:{value:l},uFloor:{value:f?e:o.texture},uMirror:{value:f},uFree:{value:l!==h}}}),n=l=>new ue({glslVersion:fe,vertexShader:Oe,fragmentShader:`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP; flat in int vId; out vec4 c; uniform sampler2D uSelf;
${mt}
void main(){ if (peeled(uSelf)) discard; c = vec4(0); }`,uniforms:{uPlane:t.uPlane,uMirror:{value:!1},uSelf:{value:l},uOpen:t.uOpen,uCut:t.uCut},colorWrite:!1}),M=new Te,d=new Te,v=new yt(64,1,.066,42);M.matrixWorldAutoUpdate=d.matrixWorldAutoUpdate=!1;const C=[new Ge,new ct(1,1,1,p?32:56),new gt(1,.046,p?8:12,p?48:80)],S=[];function A(l,f){const F=z(f,!1),x=z(f,!0),D=n(f);return S.push(F,x,D),C.map((B,I)=>{const E=B.clone(),V=Math.max(1,l[I]),Z=new At(new Float32Array(V),1);E.setAttribute("aId",Z);const Q=new De(E,F,V),ae=new De(E,D,V),ie=new De(E,x,V);ae.instanceMatrix=ie.instanceMatrix=Q.instanceMatrix,ae.renderOrder=-1;for(const X of[Q,ae,ie])X.frustumCulled=!1,X.matrixAutoUpdate=!1,X.count=0;return Q.userData={first:ae,under:ie,names:[]},M.add(ae,Q),d.add(ie),S.push(E),{mesh:Q,ids:Z,keys:Q.userData.names}})}function b(l,f){const F=[0,0,0];f.forEach((x,D)=>{const B=Pe(x),I=l[B],E=F[B];E>=I.ids.count||(F[B]++,I.mesh.setMatrixAt(E,x.mat),I.ids.setX(E,D),I.keys[E]=x.key)}),l.forEach((x,D)=>{x.mesh.count=x.mesh.userData.first.count=x.mesh.userData.under.count=F[D],x.mesh.instanceMatrix.needsUpdate=x.ids.needsUpdate=!0,x.mesh.boundingSphere=null})}const R=A(((l,f=0)=>[0,1,2].map(F=>l.filter(x=>Pe(x)===F).length+f))(u),h);b(R,u);const L=s.oht?A([2300,1900,240],k):[];for(const l of L)l.mesh.layers.enable(1);const te=new ue({glslVersion:fe,vertexShader:Oe,fragmentShader:"precision highp float; out vec4 c; void main(){ c = vec4(1); }",uniforms:{uPlane:t.uPlane,uMirror:{value:!1}}}),Y=2.72,j=new wt(-2.7,2.7,2.9,-2.9,.1,Y);j.layers.set(1),j.up.set(0,0,-1);const He=new Je(4,4,et),Ue=new he(p?512:1024,p?512:1024,{depthTexture:He,generateMipmaps:!1,minFilter:de,magFilter:de}),xe=new Je(4,4,et),oe=new he(4,4,{samples:p?2:4,depthTexture:xe,generateMipmaps:!0,minFilter:tt,magFilter:Re}),pe=new he(4,4,{depthBuffer:!1,generateMipmaps:!1,minFilter:de,magFilter:de}),We=new bt,qe=new zt(2,2),Ye=(l,f)=>{const F=new ue({glslVersion:fe,vertexShader:Kt,fragmentShader:l,uniforms:f,depthTest:!1,depthWrite:!1}),x=new at(qe,F),D=new Te;return x.frustumCulled=!1,D.add(x),S.push(F),{scene:D,u:f}},je=Ye(Qt,{uDepth:{value:xe},uTop:{value:He},uInv:{value:new ze},uView:{value:new ze},uTopView:{value:new ze},uFull:{value:new ye},uBay:{value:new ot(0,0,2.3,2.4)},uFocal:{value:1},uWide:{value:0},uEye:t.uEye}),ke=Ye(Jt,{uColor:{value:oe.texture},uShade:{value:pe.texture},uDepth:{value:xe},uAmount:{value:1},uWide:{value:0},uNearFar:{value:new ye(.066,42)}}),Ve=new Ge,dt=Array.from({length:6},()=>{const l=new ue({glslVersion:fe,vertexShader:Zt,fragmentShader:$t,transparent:!0,depthWrite:!1,blending:Ht,blendSrc:Pt,blendDst:Mt,uniforms:{uEye:t.uEye,uAt:{value:new $},uHalf:{value:new $(1,1,1)},uTint:{value:new $},uPower:{value:1},uTime:{value:0},uKind:{value:0}}}),f=new at(Ve,l);return f.frustumCulled=f.matrixAutoUpdate=!1,f.visible=!1,M.add(f),S.push(l),{mesh:f,u:l.uniforms}});S.push(te,qe,Ve,Ue,oe,pe,He,xe);let Xe=!1;ut().then(l=>{if(Xe)return;u.forEach((D,B)=>{const I=l.layout.coordinates.get(Bt(D));I&&w.set(I,B*ee*4+20)}),h.needsUpdate=!0;const f=new Ie(l.ambient,2048,3200,Ke);f.minFilter=f.magFilter=Re,f.unpackAlignment=1,f.needsUpdate=!0;const F=new Uint8Array(512*256*4*29);for(let D=0;D<29;D++)for(let B=0;B<256;B++){const I=((Math.floor(D/4)*256+B)*2048+D%4*512)*4;F.set(l.prints.subarray(I,I+2048),(D*256+B)*2048)}const x=new Qe(F,512,256,29);x.minFilter=tt,x.magFilter=Re,x.generateMipmaps=!0,x.anisotropy=Math.min(8,i.capabilities.getMaxAnisotropy()),x.needsUpdate=!0,S.push(f,x),t.uLight.value=f,t.uPrints.value=x,t.uLit.value=t.uPrinted.value=!0,le=!0}).catch(()=>{});const _e=new kt;let le=!0,Fe=0,Ce=0,Ze=0;function vt(l){const f=l-Ze;Ze=l,!(f>250||f<1)&&(Ce++,f>34&&Fe++,!(Ce<90)&&(Fe>60&&(P>1?P=1:g>1.25?g=1.25:H?H=!1:P?P=0:g=Math.max(1,g-.25)),Ce=Fe=0))}return{ready:()=>le,lit:()=>t.uLit.value,peel(l,f){t.uOpen.value===l&&t.uCut.value===f||(t.uOpen.value=l,t.uCut.value=f,le=!0)},render(l,f,F,x,D=!0,B=0,I=0){le=!1,D&&vt(performance.now()),v.position.set(...l.at),v.rotation.set(-l.pitch,l.yaw,0,"YXZ"),v.aspect=F/x;const E=Math.min(F*.905,x*.735)*l.zoom;v.fov=Ft.radToDeg(2*Math.atan(x/(2*E))),B||I?v.setViewOffset(F,x,B,I,F,x):v.clearViewOffset(),v.updateProjectionMatrix(),v.updateMatrixWorld(),i.getPixelRatio()!==g&&i.setPixelRatio(g);const V=Math.floor(F*g),Z=Math.floor(x*g);(r.width!==V||r.height!==Z)&&i.setSize(F,x,!1);const Q=Math.ceil(V*.6),ae=Math.ceil(Z*.6);if((o.width!==Q||o.height!==ae)&&o.setSize(Q,ae),t.uEye.value.copy(v.position),t.uSize.value.set(V,Z),t.uPix.value=1/(E*g),t.uTrace.value=P,s.oht){const ce=f.pieces.slice(0,T);ce.forEach((J,Le)=>rt(_,Le,J,s.part)),k.needsUpdate=!0,b(L,ce)}const ie=f.glow??[];t.uLamp.value.w=0,dt.forEach(({mesh:ce,u:J},Le)=>{const G=ie[Le];ce.visible=!!G,G&&(J.uAt.value.set(...G.at),J.uHalf.value.set(G.r,G.h,G.r),J.uTint.value.set((G.color>>16)/255,(G.color>>8&255)/255,(G.color&255)/255),J.uPower.value=G.power,J.uKind.value=G.kind,J.uTime.value=performance.now()/1e3%600,ce.renderOrder=G.kind===1?3:2,G.lamp&&(t.uLamp.value.set(G.at[0],G.at[1],G.at[2],G.lamp),t.uLampColor.value.copy(J.uTint.value).multiplyScalar(255)))});const X=t.uOpen.value,Se=X?Math.min(1,Math.max(0,(3.4-t.uCut.value)/2)):0;t.uFacing.value=X>4?-1:1,X?t.uClear.value.set(Me(X-1).x,Me(X-1).z,Se):t.uClear.value.z=0,i.setRenderTarget(o),i.render(d,v);const Ae=H&&!p?.7:0;if(Se<=0&&!Ae||!H){i.setRenderTarget(null),i.render(M,v);return}const re=X?Me(X-1):{x:999,z:999};X&&(j.position.set(re.x,Y,re.z),j.lookAt(re.x,0,re.z),j.updateMatrixWorld(),M.overrideMaterial=te,i.setRenderTarget(Ue),i.clear(),i.render(M,j),M.overrideMaterial=null),(oe.width!==V||oe.height!==Z)&&(oe.setSize(V,Z),pe.setSize(Math.ceil(V/2),Math.ceil(Z/2))),i.setRenderTarget(oe),i.render(M,v);const ne=je.u;ne.uInv.value.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse).invert(),ne.uTopView.value.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),ne.uFull.value.set(V,Z),ne.uFocal.value=E*g,ne.uBay.value.set(re.x,re.z,2.3,2.7),ne.uWide.value=Ae||.22,i.setRenderTarget(pe),i.render(je.scene,We),ke.u.uAmount.value=Se,ke.u.uWide.value=Ae,i.setRenderTarget(null),i.render(ke.scene,We)},mark(l){u.forEach((f,F)=>{if(!f.key.startsWith("PART:"))return;const x=l&&f.key==="PART:"+l?1234152:f.color,[D,B,I]=ft(x),E=F*ee*4;w[E+16]=x,w[E+18]=D,w[E+19]=B,w[E+44]=I}),h.needsUpdate=!0,le=!0},pick(l,f){_e.setFromCamera(new ye(l*2-1,1-2*f),v);const F=_e.intersectObjects([...R,...L].map(x=>x.mesh),!1)[0];return F?.object.userData.names[F.instanceId||0]||""},dispose(){Xe=!0;for(const l of[...R,...L])l.mesh.dispose();for(const l of[...S,...C,h,O,k,e,a,o])l.dispose();i.dispose()}}}const ea=new Ge,nt=new ct(1,1,1,24),ta=new $(0,1,0),st=15329764,se=11975614,ge=9016730,me=3488319,we=1449250,be=3108784,aa=11740702,oa=14723100,lt=r=>{const c=r.mat.elements,s=r.geo.type==="BoxGeometry"?[.5,.5,.5]:r.geo.type==="CylinderGeometry"?[1,.5,1]:[1.05,1.05,1.05],i=[0,1,2].map(p=>Math.abs(c[p])*s[0]+Math.abs(c[4+p])*s[1]+Math.abs(c[8+p])*s[2]);return[c[12]-i[0],c[13]-i[1],c[14]-i[2],c[12]+i[0],c[13]+i[1],c[14]+i[2]]};function la(r){const c=[];for(let s=1;s<=8;s++){const i=Me(s-1),p=r.pieces.filter(e=>e.bay===s),H=p[0]?.key??"",g=p.map(lt),P=[...g,...r.pieces.filter(e=>!e.bay).map(lt).filter(e=>e[3]>i.x-2.8&&e[0]<i.x+2.8&&e[1]<4.9)];if(!g.length)continue;const y=(e,a,o,t,z,n,M,d,v=new it)=>{c.push({geo:e,key:H,color:d,shine:!1,bay:s,mat:new ze().compose(new $(a,o,t),v,new $(z,n,M))})},m=(e,a,o,t,z,n,M)=>y(ea,e,a,o,t,z,n,M),u=(e,a,o,t,z,n)=>y(nt,e,a,o,t,z,t,n),N=(e,a,o,t)=>{const z=a.clone().sub(e),n=z.length();n>1e-4&&y(nt,(e.x+a.x)/2,(e.y+a.y)/2,(e.z+a.z)/2,o,n+o*.5,o,t,new it().setFromUnitVectors(ta,z.normalize()))},w=(e,a,o,t=14)=>{const z=new Rt(e.map(n=>new $(...n)),!1,"centripetal").getPoints(t);for(let n=1;n<z.length;n++)N(z[n-1],z[n],a,o)},h=(e,a)=>{let o=0;for(const t of g)t[4]<3.6&&t[0]<e&&t[3]>e&&t[2]<a&&t[5]>a&&(t[3]-t[0])*(t[5]-t[2])>.35&&(o=Math.max(o,t[4]));return o},U=P.filter(e=>e[1]>3.1&&e[4]<3.7&&e[3]-e[0]>1.4&&e[3]-e[0]<1.7&&e[5]-e[2]<.08),W=(e,a,o)=>o>1&&U.some(t=>e>t[0]-.2&&e<t[3]+.2&&Math.abs(a)<Math.abs(t[2])+.25),O=e=>!P.some(a=>a[0]<e[3]&&a[3]>e[0]&&a[1]<e[4]&&a[4]>e[1]&&a[2]<e[5]&&a[5]>e[2]),T=[],_=(e,a,o,t,z=.01)=>{for(let n=0;n<420;n++){const M=(n*.618+t)%1*2-1,d=(n*.7549+t*.5)%1*2-1,v=i.x+M*1.9,C=i.z+d*1.9+i.side*.2,S=h(v,C);if(S<1.7||W(v,C,o)||[[-1,-1],[1,-1],[-1,1],[1,1]].some(([b,q])=>Math.abs(h(v+b*e/2,C+q*a/2)-S)>.01))continue;const A=[v-e/2,S+z,C-a/2,v+e/2,S+o,C+a/2];if(!(!O(A)||T.some(b=>b[0]<A[3]+.06&&b[3]>A[0]-.06&&b[2]<A[5]+.06&&b[5]>A[2]-.06)))return T.push(A),{x:v,y:S,z:C}}return null};for(let e=0;e<2;e++){const a=_(.34,.34,2.4,.13+e*.37+s*.071,.03);if(!a)continue;const o=4.95,t=.1;m(a.x,a.y+.02,a.z,.32,.04,.32,se);for(const z of[-1,1])for(const n of[-1,1])u(a.x+z*.13,a.y+.046,a.z+n*.13,.012,.014,me);u(a.x,(a.y+o)/2,a.z,t,o-a.y,se);for(let z=a.y+.12;z<o;z+=.16)u(a.x,z,a.z,t*1.09,.03,ge);u(a.x,a.y+.5,a.z,t*1.28,.05,me)}for(let e=0;e<2;e++){let a=1,o=_(.62,.62,.3,.41+e*.29+s*.053);for(const t of[.8,.62])o||(o=_(.62*(a=t),.62*t,.3,.41+e*.29+s*.053));if(o){m(o.x,o.y+.07,o.z,.6*a,.14,.6*a,st),m(o.x,o.y+.143,o.z,.5*a,.008,.5*a,me);for(let t=-6;t<=6;t++)m(o.x+t*.038*a,o.y+.152,o.z,.012,.014,.5*a,ge);m(o.x,o.y+.156,o.z,.5*a,.012,.014,se),w([[o.x+.3*a,o.y+.07,o.z+.1],[o.x+.4,o.y+.1,o.z+.12],[o.x+.44,o.y+.02,o.z+.2]],.011,we,6)}}const k=_(.3,.2,1.6,.77+s*.03,.03);k&&(m(k.x,k.y+.04,k.z,.3,.08,.16,me),[we,we,be,we,oa].forEach((e,a)=>{const o=(a-2)*.05;w([[k.x+o,k.y+.06,k.z],[k.x+o*1.1,k.y+.5,k.z+.01*a],[k.x+o*1.6+.08,k.y+1.2,k.z+.05],[k.x+o*.6+.02,4.1,k.z+.02*a],[k.x+o*.5,4.95,k.z]],.013+a%2*.005,e)}));for(const e of[-1,1]){const a=i.z+i.side*.55;let o=-1/0;for(const n of g)n[1]<.9&&n[4]>1.75&&n[2]<a-.34&&n[5]>a+.34&&n[5]-n[2]>.7&&(o=Math.max(o,e>0?n[3]:-n[0]));if(!Number.isFinite(o))continue;const t=e*o,z=[Math.min(t+e*.012,t+e*.17),.75,a-.33,Math.max(t+e*.012,t+e*.17),1.8,a+.33];if(O(z)){m(t+e*.012,1.28,a,.024,.98,.62,se);for(let n=0;n<4;n++){const M=a-.22+n*.145,d=t+e*.07;u(d,1.3,M,.013,1.02,ge),m(d,1.5,M,.05,.055,.05,se),u(d+e*.001,1.55,M,.024,.05,ge),u(d,1.59,M,.027,.03,[be,be,aa,be][n]),m(d+e*.01,1.2,M,.075,.16,.06,st),m(d+e*.01,1.295,M,.06,.03,.05,me),u(d,.95,M,.022,.03,se)}}}}return c.length?{...r,pieces:[...r.pieces,...c]}:r}export{la as d,sa as g,ut as l,na as o};
