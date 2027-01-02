import{E as ze,W as gt,L as at,N as wt,n as bt,F as mt,G as Oe,H as ot,I as rt,J as ke,S as Ie,P as zt,K as Xe,Q as vt,X as Mt,Y as ve,Z as de,O as Pt,$ as it,a0 as nt,a1 as ge,a2 as He,a3 as st,a4 as kt,a5 as Ht,V as $,a6 as Ft,a7 as At,a8 as Ct,a9 as lt,aa as Lt,d as pe,ab as Ue,e as St,ac as Tt,q as Dt,ad as Rt,ae as Nt,af as Be,M as we,ag as Et,ah as Gt,ai as Ot,aj as We,ak as It}from"./index-D9X-qBxj.js";import{A as Ut,B as Bt,C as Wt,D as Yt,E as qt,s as Ce}from"./render-Dyhq643D.js";const jt=(o,l,n)=>[o,l,...n.at,Math.sin(n.yaw),Math.cos(n.yaw),Math.sin(n.pitch),Math.cos(n.pitch),n.zoom];async function Xt(){const o=await createImageBitmap(new Blob([await ze("markings.png")],{type:"image/png"})),l=document.createElement("canvas");l.width=l.height=2048;const n=l.getContext("2d");return n.drawImage(o,0,0),o.close(),{prints:new Uint8Array(n.getImageData(0,0,2048,2048).data.buffer),bmp:l}}let Vt;const dt=()=>Vt??=Xt();async function _t(){const o=new Blob([await ze("irradiance.bin")]).stream().pipeThrough(new DecompressionStream("gzip")),l=new Uint8Array(await new Response(o).arrayBuffer()),{prints:n,bmp:e}=await dt(),c=Bt(Wt());if(c.height>3200)throw Error("Outdated light map");return Yt({ambient:l,prints:n,layout:c}),{ambient:l,prints:n,layout:c,bmp:e}}let $t;function Zt(){return $t??=_t()}function ya(o,l,n,e,c){const y=[],z=new Set,x=o.getContext("2d",{alpha:!1});let h=!1,u,s,k=-1,M=0,b=!1,G=!1,B="",O=!1,L;const Z=Math.max(2,Math.min(6,(navigator.hardwareConcurrency||5)-1)),V=()=>{for(const m of y)m.terminate();y.length=0,z.clear(),B&&URL.revokeObjectURL(B),B=""},w=()=>{o.style.opacity="0",h=!1,u=void 0,s=void 0,clearTimeout(M)};function t(){b||G||(G=!0,w(),V(),c("기본 화질"))}function i(m){const H=s?.tiles.pop();if(!H||!s){z.add(m);return}z.delete(m);const{w:g,h:R,c:C,id:F,samples:T}=s,[N,D,Q,j]=H;m.postMessage({type:"tile",camera:jt(g,R,C),id:F,x:N,y:D,w:Q,h:j,samples:T})}function r(){if(!O||!L||b||G||s||u)return;const{width:m,height:H,c:g}=L,R=Math.min(e===2?Math.max(1.5,Math.min(devicePixelRatio,2)):Math.min(1.4,Math.max(1,devicePixelRatio)),(e===2?3200:2304)/m,Math.sqrt((e===2?54e5:292e4)/(m*H))),C=Math.max(1,Math.round(m*R)),F=Math.max(1,Math.round(H*R)),T=[];for(let N=0;N<F;N+=80)for(let D=0;D<C;D+=96)T.push([D,N,Math.min(96,C-D),Math.min(80,F-N)]);s={c:g,width:m,height:H,w:C,h:F,z:new Float32Array(C*F),parts:new Uint16Array(C*F),pixels:new Uint8ClampedArray(C*F*4),id:++k,tiles:T,pending:T.length,samples:e===2?4:2},c("조명 계산 중");for(const N of[...z])i(N)}function a(m){o.width=m.w,o.height=m.h;const H=new ImageData(m.pixels,m.w,m.h);x.putImageData(H,0,0);const{width:g,height:R,c:C,z:F,w:T,h:N,parts:D}=m;u={width:g,height:R,c:C,z:F,w:T,h:N,parts:D},s=void 0,h=!0}function f(m,H){const g=H.data;if(!(b||G)){if(s&&g.id===s.id){const{x:R,y:C,w:F,h:T,z:N,parts:D,rgba:Q}=g;for(let j=0;j<T;j++){const ne=R+(j+C)*s.w;s.z.set(N.subarray(j*F,j*F+F),ne),s.parts.set(D.subarray(j*F,j*F+F),ne),s.pixels.set(Q.subarray(4*j*F,4*(j*F+F)),4*ne)}--s.pending===0&&a(s)}i(m)}}async function p(){const[m,H]=await Promise.all([Zt(),ze("lens.wasm").then(N=>WebAssembly.compile(N))]);if(b)return;const g=H,{prints:R,ambient:C,layout:F}=m;O=!0;const T=Ut(l,F,n);for(let N=0;N<Z;N++){const D=new Worker(new URL(""+new URL("trace-worker-lE5TAQp_.js",import.meta.url).href,import.meta.url),{type:"module"});y.push(D),D.onerror=()=>t(),D.onmessage=Q=>f(D,Q),D.postMessage({type:"start",binary:g,prints:R,ambient:C}),D.postMessage({type:"update",scene:T})}L&&(clearTimeout(M),M=window.setTimeout(r,340))}return e?(c("이동 중"),p().catch(t)):c("기본 화질"),{move(m,H,g){!e||G||(w(),L={c:m,width:H,height:g},c("이동 중"),M=window.setTimeout(r,380))},present(){return h&&u&&(h=!1,o.style.opacity="1",c(e===2?"초고화질":"고화질")),u?{depth:u.z,w:u.w,h:u.h}:void 0},active:()=>!!u,hit(m,H){if(!u)return"";const g=Math.floor(m*u.w)+u.w*Math.floor(H*u.h);return l.pieces[u.parts[g]-1]?.key||""},dispose(){b=!0,V(),w()}}}const Kt=o=>{let l=2166136261;for(const n of qt(o))l=Math.imul(l^n.charCodeAt(0),16777619);return l>>>0};function Qt(o,l,n){const e=o.length/2,c=new Float32Array(e*4),y=Array.from({length:e},(u,s)=>s).filter(u=>o[u*2]);y.sort((u,s)=>o[s*2+1]-o[u*2+1]||o[s*2]-o[u*2]||u-s);let z=0,x=0,h=0;for(const u of y){const s=o[u*2]+n*2,k=o[u*2+1]+n*2;z+s>l&&(x+=h,z=h=0),c.set([z+n,x+n,s-n*2,k-n*2],u*4),h=Math.max(h,k),z+=s}return{rects:c,height:x+h}}async function Jt(){const[o,l]=await Promise.all([ze("light.bin"),ze("light.webp")]),n=await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),[e,c,y,z,x,h,u]=new Uint32Array(n,0,7),s=new Uint32Array(n,32,e),k=new Uint16Array(n,32+e*4,(e*6+1)*2),M=new Uint8Array(n,32+e*4+k.byteLength,x*h*u*6),{rects:b,height:G}=Qt(k,c,z);if(G>y)throw Error("Outdated light");const B=new Map;s.forEach((L,Z)=>B.set(L,b.subarray((Z*6+1)*4,(Z*6+7)*4)));const O=await createImageBitmap(new Blob([l],{type:"image/webp"}),{colorSpaceConversion:"none",premultiplyAlpha:"none"});return{where:B,floor:b.subarray(0,4),width:c,height:y,air:M,grid:[x,h,u],bitmap:O}}let ea;const ta=()=>ea??=Jt(),J=12,ee=170,be=512,Ye=24,aa=[3488319,3754076,6450291,7437698,8425882,9016730,10837036,10989490,11975614,14781257,13674588,14465136],oa=[2504505,2571844,4348516,6767393,9917709],ra=[7951132,9786893,10975287,11231506,13206571,13735468],ia=[16747319,16742205,16486999,16741158,16757854,9202669,16767375,8377599];function pt(o){return o===16580607||o===13755370?[0,.5,8]:o===978824||o===4652972?[.018,.17,8]:ia.includes(o)?[.02,.6,16]:aa.includes(o)?o===9016730?[.433,.14,1]:[o===3488319?.148:.273,.29,1]:oa.includes(o)?[o===9917709?.097:.128,.105,2]:ra.includes(o)?[.077,.153,4]:[13686487,14014937,15329764,15264488].includes(o)?[.036,.32,0]:o===1449250||o===1975595?[.018,.25,0]:[.024,.48,0]}const Le=o=>o.geo.type==="BoxGeometry"?0:o.geo.type==="CylinderGeometry"?1:2;function ct(o,l,n,e,c){const y=n.mat.elements,z=Le(n),x=l*J*4;o[x]=y[12],o[x+1]=y[13],o[x+2]=y[14],o[x+3]=z;const h=z===0?[.5,.5,.5]:z===1?[1,.5,1]:[1.046,1.046,.046];for(let b=0;b<3;b++){const G=y[b*4],B=y[b*4+1],O=y[b*4+2],L=Math.hypot(G,B,O)||1e-9;o[x+4+b*4]=G/L,o[x+5+b*4]=B/L,o[x+6+b*4]=O/L,o[x+7+b*4]=Math.max(L*h[b],1e-6)}const u=e&&n.key==="PART:"+e?1234152:n.color,[s,k,M]=pt(u);o[x+16]=u,o[x+17]=n.finish||0,o[x+18]=s,o[x+19]=k;for(let b=0;b<24;b++)o[x+20+b]=0;o[x+44]=M,o[x+45]=n.bay||0,o[x+46]=n.data||0}function na(o){const l=o.mat.elements,n=Le(o),e=n===0?[.5,.5,.5]:n===1?[1,.5,1]:[1.046,1.046,.046],c=[0,1,2].map(y=>Math.abs(l[y])*e[0]+Math.abs(l[4+y])*e[1]+Math.abs(l[8+y])*e[2]);return[l[12]-c[0],l[13]-c[1],l[14]-c[2],l[12]+c[0],l[13]+c[1],l[14]+c[2]]}function sa(o){const l=o.map(na),n=o.map((h,u)=>u),e=[],c=(h,u)=>{const s=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let k=h;k<u;k++)for(let M=0;M<3;M++)s[M]=Math.min(s[M],l[n[k]][M]),s[M+3]=Math.max(s[M+3],l[n[k]][M+3]);return s},y=h=>{const u=h[3]-h[0],s=h[4]-h[1],k=h[5]-h[2];return u*s+s*k+k*u};function z(h,u,s){if(u-h<=3||s>20)return-(h*64+Math.min(63,u-h))-1;let k=1/0,M=h+u>>1;const b=n.slice(h,u);let G=b;for(let w=0;w<3;w++){const t=b.slice().sort((f,p)=>l[f][w]+l[f][w+3]-l[p][w]-l[p][w+3]),i=[];let r=[1e9,1e9,1e9,-1e9,-1e9,-1e9];const a=f=>{r=[Math.min(r[0],f[0]),Math.min(r[1],f[1]),Math.min(r[2],f[2]),Math.max(r[3],f[3]),Math.max(r[4],f[4]),Math.max(r[5],f[5])]};for(let f=t.length-1;f>0;f--)a(l[t[f]]),i[f]=y(r);r=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let f=1;f<t.length;f++){a(l[t[f-1]]);const p=y(r)*f+i[f]*(t.length-f);p<k&&(s<12||f===t.length>>1)&&(k=p,M=h+f,G=t)}}for(let w=h;w<u;w++)n[w]=G[w-h];const B=e.length;e.push([]);const O=c(h,M),L=c(M,u),Z=z(h,M,s+1),V=z(M,u,s+1);return e[B]=[O[0],O[1],O[2],Z,O[3],O[4],O[5],V,L[0],L[1],L[2],0,L[3],L[4],L[5],0],B}return z(0,n.length,0)<0&&e.push([1e9,1e9,1e9,-1,1e9,1e9,1e9,-1,1e9,1e9,1e9,0,1e9,1e9,1e9,0]),{order:n,nodes:e}}function qe(o,l,n){const e=new mt(n,o,l,Dt,Rt);return e.minFilter=e.magFilter=ge,e.generateMipmaps=!1,e.needsUpdate=!0,e}const je=`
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
}`,ht=`uniform float uOpen, uCut;
bool peeled(sampler2D t){
  if (uOpen <= 0.0) return false;
  float b = texelFetch(t, ivec2((vId % ${ee}) * ${J} + 11, vId / ${ee}), 0).y;
  return b == uOpen ? vP.y > uCut : b == 99.0 && vP.y < uCut;
}`,la=`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP; flat in int vId; out vec4 outColor;
${ht}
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

vec4 grab(sampler2D t, int id, int k){ return texelFetch(t, ivec2((id % ${ee}) * ${J} + k, id / ${ee}), 0); }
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
      ivec2 q = ivec2((node % ${be/4}) * 4, node / ${be/4});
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
}`,ca=`
precision highp float; in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uAt, uHalf; out vec3 vP;
void main(){ vP = uAt + position * uHalf * vec3(2.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,ua=`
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
}`,fa="precision highp float; in vec3 position; void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }",ma=`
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
}`,va=`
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
}`;function ga(o,l,n){const e=new gt({canvas:o,antialias:!0,powerPreference:"high-performance",alpha:!1,stencil:!1});if(e.capabilities.maxTextureSize<3200)throw e.dispose(),Error("Texture size");e.outputColorSpace=at,e.toneMapping=wt,e.setClearColor(new bt().setRGB(189/255,201/255,211/255,at)),e.info.autoReset=!1;const c=Math.min(innerWidth,innerHeight)<600;let y=!0,z=c?Math.min(devicePixelRatio||1,2):Math.min(2,Math.max(devicePixelRatio||1,1.5)),x=c?1:2;const{order:h,nodes:u}=sa(l.pieces),s=h.map(v=>l.pieces[v]),k=Math.ceil(s.length/ee),M=new Float32Array(ee*J*k*4);s.forEach((v,d)=>ct(M,d,v,n.part));const b=qe(ee*J,k,M),G=Math.ceil(u.length/(be/4)),B=new Float32Array(be*G*4);u.forEach((v,d)=>B.set(v,d*16));const O=qe(be,G,B),L=ee*Ye,Z=new Float32Array(ee*J*Ye*4),V=qe(ee*J,Ye,Z),w=new mt(new Uint8Array([0]),1,1,Oe);w.needsUpdate=!0;const t=new ot(new Uint8Array(4),1,1,1);t.needsUpdate=!0;const i=new rt(new Uint8Array([140]),1,1,1);i.format=Oe,i.unpackAlignment=1,i.needsUpdate=!0;const r=new ke(4,4,{samples:4,depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),a={uPieces:{value:b},uNodes:{value:O},uLight:{value:w},uAir:{value:i},uAtlas:{value:new pe(1,1)},uGround:{value:new Ue(0,0,1,1)},uGrid:{value:new $(1,1,1)},uPrints:{value:t},uEye:{value:new $},uSize:{value:new pe(1,1)},uPix:{value:.001},uPlane:{value:.004},uLit:{value:!1},uPrinted:{value:!1},uTrace:{value:x},uOpen:{value:0},uCut:{value:9},uFacing:{value:1},uClear:{value:new $},uLamp:{value:new Ue},uLampColor:{value:new $}},f=(v,d)=>new ve({glslVersion:de,vertexShader:je,fragmentShader:la.replace("uTraceSkip()",v===b?"vId":"-1"),side:d?Et:Gt,uniforms:{...a,uSelf:{value:v},uFloor:{value:d?w:r.texture},uMirror:{value:d},uFree:{value:v!==b}}}),p=v=>new ve({glslVersion:de,vertexShader:je,fragmentShader:`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP; flat in int vId; out vec4 c; uniform sampler2D uSelf;
${ht}
void main(){ if (peeled(uSelf)) discard; c = vec4(0); }`,uniforms:{uPlane:a.uPlane,uMirror:{value:!1},uSelf:{value:v},uOpen:a.uOpen,uCut:a.uCut},colorWrite:!1}),m=new Ie,H=new Ie,g=new zt(64,1,.066,42);m.matrixWorldAutoUpdate=H.matrixWorldAutoUpdate=!1;const R=[new Xe,new vt(1,1,1,c?32:56),new Mt(1,.046,c?8:12,c?48:80)],C=[];function F(v,d){const A=f(d,!1),P=f(d,!0),q=p(d);return C.push(A,P,q),R.map((_,I)=>{const S=_.clone(),E=Math.max(1,v[I]),U=new Nt(new Float32Array(E),1);S.setAttribute("aId",U);const W=new Be(S,A,E),X=new Be(S,q,E),le=new Be(S,P,E);X.instanceMatrix=le.instanceMatrix=W.instanceMatrix,X.renderOrder=-1;for(const K of[W,X,le])K.frustumCulled=!1,K.matrixAutoUpdate=!1,K.count=0;return W.userData={first:X,under:le,names:[]},m.add(X,W),H.add(le),C.push(S),{mesh:W,ids:U,keys:W.userData.names}})}function T(v,d){const A=[0,0,0];d.forEach((P,q)=>{const _=Le(P),I=v[_],S=A[_];S>=I.ids.count||(A[_]++,I.mesh.setMatrixAt(S,P.mat),I.ids.setX(S,q),I.keys[S]=P.key)}),v.forEach((P,q)=>{P.mesh.count=P.mesh.userData.first.count=P.mesh.userData.under.count=A[q],P.mesh.instanceMatrix.needsUpdate=P.ids.needsUpdate=!0,P.mesh.boundingSphere=null})}const D=F(((v,d=0)=>[0,1,2].map(A=>v.filter(P=>Le(P)===A).length+d))(s),b);T(D,s);const Q=n.oht?F([2300,1900,240],V):[];for(const v of Q)v.mesh.layers.enable(1);const j=new ve({glslVersion:de,vertexShader:je,fragmentShader:"precision highp float; out vec4 c; void main(){ c = vec4(1); }",uniforms:{uPlane:a.uPlane,uMirror:{value:!1}}}),ne=2.72,re=new Pt(-2.7,2.7,2.9,-2.9,.1,ne);re.layers.set(1),re.up.set(0,0,-1);const Se=new it(4,4,nt),Ve=new ke(c?512:1024,c?512:1024,{depthTexture:Se,generateMipmaps:!1,minFilter:ge,magFilter:ge}),Me=new it(4,4,nt),se=new ke(4,4,{samples:c?2:4,depthTexture:Me,generateMipmaps:!0,minFilter:st,magFilter:He}),Pe=new ke(4,4,{depthBuffer:!1,generateMipmaps:!1,minFilter:ge,magFilter:ge}),_e=new kt,$e=new Ht(2,2),Ze=(v,d)=>{const A=new ve({glslVersion:de,vertexShader:fa,fragmentShader:v,uniforms:d,depthTest:!1,depthWrite:!1}),P=new lt($e,A),q=new Ie;return P.frustumCulled=!1,q.add(P),C.push(A),{scene:q,u:d}},Ke=Ze(ma,{uDepth:{value:Me},uTop:{value:Se},uInv:{value:new we},uView:{value:new we},uTopView:{value:new we},uFull:{value:new pe},uBay:{value:new Ue(0,0,2.3,2.4)},uFocal:{value:1},uWide:{value:0},uEye:a.uEye}),Te=Ze(va,{uColor:{value:se.texture},uShade:{value:Pe.texture},uDepth:{value:Me},uAmount:{value:1},uWide:{value:0},uNearFar:{value:new pe(.066,42)}}),Qe=new Xe,xt=Array.from({length:6},()=>{const v=new ve({glslVersion:de,vertexShader:ca,fragmentShader:ua,transparent:!0,depthWrite:!1,blending:Ct,blendSrc:At,blendDst:Ft,uniforms:{uEye:a.uEye,uAt:{value:new $},uHalf:{value:new $(1,1,1)},uTint:{value:new $},uPower:{value:1},uTime:{value:0},uKind:{value:0}}}),d=new lt(Qe,v);return d.frustumCulled=d.matrixAutoUpdate=!1,d.visible=!1,m.add(d),C.push(v),{mesh:d,u:v.uniforms}});C.push(j,$e,Qe,Ve,se,Pe,Se,Me);let Je=!1;Promise.all([dt(),ta()]).then(([v,d])=>{if(Je)return;s.forEach((U,W)=>{const X=d.where.get(Kt(U));X&&(M.set(X,W*J*4+20),M[W*J*4+47]=1)}),b.needsUpdate=!0;const A=new Lt(d.bitmap);A.flipY=!1,A.generateMipmaps=!1,A.minFilter=A.magFilter=He,A.needsUpdate=!0;const[P,q,_]=d.grid,I=new rt(d.air,P,q,_*6);I.format=Oe,I.minFilter=I.magFilter=He,I.unpackAlignment=1,I.needsUpdate=!0,C.push(I),a.uAir.value=I,a.uGrid.value.set(P,q,_),a.uAtlas.value.set(d.width,d.height),a.uGround.value.fromArray(d.floor);const S=new Uint8Array(512*256*4*29);for(let U=0;U<29;U++)for(let W=0;W<256;W++){const X=((Math.floor(U/4)*256+W)*2048+U%4*512)*4;S.set(v.prints.subarray(X,X+2048),(U*256+W)*2048)}const E=new ot(S,512,256,29);E.minFilter=st,E.magFilter=He,E.generateMipmaps=!0,E.anisotropy=Math.min(8,e.capabilities.getMaxAnisotropy()),E.needsUpdate=!0,C.push(A,E),a.uLight.value=A,a.uPrints.value=E,a.uLit.value=a.uPrinted.value=!0,fe=!0}).catch(()=>{});const et=new St;let fe=!0,De=0,Re=0,tt=0;function yt(v){const d=v-tt;tt=v,!(d>250||d<1)&&(Re++,d>34&&De++,!(Re<90)&&(De>60&&(x>1?x=1:z>1.25?z=1.25:y?y=!1:x?x=0:z=Math.max(1,z-.25)),Re=De=0))}return{ready:()=>fe,lit:()=>a.uLit.value,peel(v,d){a.uOpen.value===v&&a.uCut.value===d||(a.uOpen.value=v,a.uCut.value=d,fe=!0)},render(v,d,A,P,q=!0,_=0,I=0){fe=!1,q&&yt(performance.now()),g.position.set(...v.at),g.rotation.set(-v.pitch,v.yaw,0,"YXZ"),g.aspect=A/P;const S=Math.min(A*.905,P*.735)*v.zoom;g.fov=Tt.radToDeg(2*Math.atan(P/(2*S))),_||I?g.setViewOffset(A,P,_,I,A,P):g.clearViewOffset(),g.updateProjectionMatrix(),g.updateMatrixWorld(),e.getPixelRatio()!==z&&e.setPixelRatio(z);const E=Math.floor(A*z),U=Math.floor(P*z);(o.width!==E||o.height!==U)&&e.setSize(A,P,!1);const W=Math.ceil(E*.6),X=Math.ceil(U*.6);if((r.width!==W||r.height!==X)&&r.setSize(W,X),a.uEye.value.copy(g.position),a.uSize.value.set(E,U),a.uPix.value=1/(S*z),a.uTrace.value=x,n.oht){const me=d.pieces.slice(0,L);me.forEach((te,Ge)=>ct(Z,Ge,te,n.part)),V.needsUpdate=!0,T(Q,me)}const le=d.glow??[];a.uLamp.value.w=0,xt.forEach(({mesh:me,u:te},Ge)=>{const Y=le[Ge];me.visible=!!Y,Y&&(te.uAt.value.set(...Y.at),te.uHalf.value.set(Y.r,Y.h,Y.r),te.uTint.value.set((Y.color>>16)/255,(Y.color>>8&255)/255,(Y.color&255)/255),te.uPower.value=Y.power,te.uKind.value=Y.kind,te.uTime.value=performance.now()/1e3%600,me.renderOrder=Y.kind===1?3:2,Y.lamp&&(a.uLamp.value.set(Y.at[0],Y.at[1],Y.at[2],Y.lamp),a.uLampColor.value.copy(te.uTint.value).multiplyScalar(255)))});const K=a.uOpen.value,Ne=K?Math.min(1,Math.max(0,(3.4-a.uCut.value)/2)):0;a.uFacing.value=K>4?-1:1,K?a.uClear.value.set(Ce(K-1).x,Ce(K-1).z,Ne):a.uClear.value.z=0,e.setRenderTarget(r),e.render(H,g);const Ee=y&&!c?.34:0;if(Ne<=0&&!Ee||!y){e.setRenderTarget(null),e.render(m,g);return}const ce=K?Ce(K-1):{x:999,z:999};K&&(re.position.set(ce.x,ne,ce.z),re.lookAt(ce.x,0,ce.z),re.updateMatrixWorld(),m.overrideMaterial=j,e.setRenderTarget(Ve),e.clear(),e.render(m,re),m.overrideMaterial=null),(se.width!==E||se.height!==U)&&(se.setSize(E,U),Pe.setSize(Math.ceil(E/2),Math.ceil(U/2))),e.setRenderTarget(se),e.render(m,g);const ue=Ke.u;ue.uInv.value.multiplyMatrices(g.projectionMatrix,g.matrixWorldInverse).invert(),ue.uTopView.value.multiplyMatrices(re.projectionMatrix,re.matrixWorldInverse),ue.uFull.value.set(E,U),ue.uFocal.value=S*z,ue.uBay.value.set(ce.x,ce.z,2.3,2.7),ue.uWide.value=Ee||.22,e.setRenderTarget(Pe),e.render(Ke.scene,_e),Te.u.uAmount.value=Ne,Te.u.uWide.value=Ee,e.setRenderTarget(null),e.render(Te.scene,_e)},mark(v){s.forEach((d,A)=>{if(!d.key.startsWith("PART:"))return;const P=v&&d.key==="PART:"+v?1234152:d.color,[q,_,I]=pt(P),S=A*J*4;M[S+16]=P,M[S+18]=q,M[S+19]=_,M[S+44]=I}),b.needsUpdate=!0,fe=!0},pick(v,d){et.setFromCamera(new pe(v*2-1,1-2*d),g);const A=et.intersectObjects([...D,...Q].map(P=>P.mesh),!1)[0];return A?.object.userData.names[A.instanceId||0]||""},dispose(){Je=!0;for(const v of[...D,...Q])v.mesh.dispose();for(const v of[...C,...R,b,O,V,w,i,t,r])v.dispose();e.dispose()}}}const he=new Xe,ae=new vt(1,1,1,24),da=new $(0,1,0),xe=15329764,ie=11975614,ye=9016730,oe=3488319,Fe=1449250,Ae=3108784,ut=11740702,pa=14723100,ft=o=>{const l=o.mat.elements,n=o.geo.type==="BoxGeometry"?[.5,.5,.5]:o.geo.type==="CylinderGeometry"?[1,.5,1]:[1.05,1.05,1.05],e=[0,1,2].map(c=>Math.abs(l[c])*n[0]+Math.abs(l[4+c])*n[1]+Math.abs(l[8+c])*n[2]);return[l[12]-e[0],l[13]-e[1],l[14]-e[2],l[12]+e[0],l[13]+e[1],l[14]+e[2]]};function wa(o){const l=[];for(let e=1;e<=8;e++){const c=Ce(e-1),y=o.pieces.filter(t=>t.bay===e),z=y[0]?.key??"",x=y.map(ft),h=[...x,...o.pieces.filter(t=>!t.bay).map(ft).filter(t=>t[3]>c.x-2.8&&t[0]<c.x+2.8&&t[1]<4.9)];if(!x.length)continue;const u=(t,i,r,a,f,p,m,H,g=new We)=>{l.push({geo:t,key:z,color:H,shine:!1,bay:e,mat:new we().compose(new $(i,r,a),g,new $(f,p,m))})},s=(t,i,r,a,f,p,m)=>u(he,t,i,r,a,f,p,m),k=(t,i,r,a,f,p)=>u(ae,t,i,r,a,f,a,p),M=(t,i,r,a)=>{const f=i.clone().sub(t),p=f.length();p>1e-4&&u(ae,(t.x+i.x)/2,(t.y+i.y)/2,(t.z+i.z)/2,r,p+r*.5,r,a,new We().setFromUnitVectors(da,f.normalize()))},b=(t,i,r,a=14)=>{const f=new Ot(t.map(p=>new $(...p)),!1,"centripetal").getPoints(a);for(let p=1;p<f.length;p++)M(f[p-1],f[p],i,r)},G=(t,i)=>{let r=0;for(const a of x)a[4]<3.6&&a[0]<t&&a[3]>t&&a[2]<i&&a[5]>i&&(a[3]-a[0])*(a[5]-a[2])>.35&&(r=Math.max(r,a[4]));return r},B=h.filter(t=>t[1]>3.1&&t[4]<3.7&&t[3]-t[0]>1.4&&t[3]-t[0]<1.7&&t[5]-t[2]<.08),O=(t,i,r)=>r>1&&B.some(a=>t>a[0]-.2&&t<a[3]+.2&&Math.abs(i)<Math.abs(a[2])+.25),L=t=>!h.some(i=>i[0]<t[3]&&i[3]>t[0]&&i[1]<t[4]&&i[4]>t[1]&&i[2]<t[5]&&i[5]>t[2]),Z=[],V=(t,i,r,a,f=.01)=>{for(let p=0;p<420;p++){const m=(p*.618+a)%1*2-1,H=(p*.7549+a*.5)%1*2-1,g=c.x+m*1.9,R=c.z+H*1.9+c.side*.2,C=G(g,R);if(C<1.7||O(g,R,r)||[[-1,-1],[1,-1],[-1,1],[1,1]].some(([T,N])=>Math.abs(G(g+T*t/2,R+N*i/2)-C)>.01))continue;const F=[g-t/2,C+f,R-i/2,g+t/2,C+r,R+i/2];if(!(!L(F)||Z.some(T=>T[0]<F[3]+.06&&T[3]>F[0]-.06&&T[2]<F[5]+.06&&T[5]>F[2]-.06)))return Z.push(F),{x:g,y:C,z:R}}return null};for(let t=0;t<2;t++){const i=V(.34,.34,2.4,.13+t*.37+e*.071,.03);if(!i)continue;const r=4.95,a=.1;s(i.x,i.y+.02,i.z,.32,.04,.32,ie);for(const f of[-1,1])for(const p of[-1,1])k(i.x+f*.13,i.y+.046,i.z+p*.13,.012,.014,oe);k(i.x,(i.y+r)/2,i.z,a,r-i.y,ie);for(let f=i.y+.12;f<r;f+=.16)k(i.x,f,i.z,a*1.09,.03,ye);k(i.x,i.y+.5,i.z,a*1.28,.05,oe)}for(let t=0;t<2;t++){let i=1,r=V(.62,.62,.3,.41+t*.29+e*.053);for(const a of[.8,.62])r||(r=V(.62*(i=a),.62*a,.3,.41+t*.29+e*.053));if(r){s(r.x,r.y+.07,r.z,.6*i,.14,.6*i,xe),s(r.x,r.y+.143,r.z,.5*i,.008,.5*i,oe);for(let a=-6;a<=6;a++)s(r.x+a*.038*i,r.y+.152,r.z,.012,.014,.5*i,ye);s(r.x,r.y+.156,r.z,.5*i,.012,.014,ie),b([[r.x+.3*i,r.y+.07,r.z+.1],[r.x+.4,r.y+.1,r.z+.12],[r.x+.44,r.y+.02,r.z+.2]],.011,Fe,6)}}const w=V(.3,.2,1.6,.77+e*.03,.03);w&&(s(w.x,w.y+.04,w.z,.3,.08,.16,oe),[Fe,Fe,Ae,Fe,pa].forEach((t,i)=>{const r=(i-2)*.05;b([[w.x+r,w.y+.06,w.z],[w.x+r*1.1,w.y+.5,w.z+.01*i],[w.x+r*1.6+.08,w.y+1.2,w.z+.05],[w.x+r*.6+.02,4.1,w.z+.02*i],[w.x+r*.5,4.95,w.z]],.013+i%2*.005,t)}));for(const t of[-1,1]){const i=c.z+c.side*.55;let r=-1/0;for(const p of x)p[1]<.9&&p[4]>1.75&&p[2]<i-.34&&p[5]>i+.34&&p[5]-p[2]>.7&&(r=Math.max(r,t>0?p[3]:-p[0]));if(!Number.isFinite(r))continue;const a=t*r,f=[Math.min(a+t*.012,a+t*.17),.75,i-.33,Math.max(a+t*.012,a+t*.17),1.8,i+.33];if(L(f)){s(a+t*.012,1.28,i,.024,.98,.62,ie);for(let p=0;p<4;p++){const m=i-.22+p*.145,H=a+t*.07;k(H,1.3,m,.013,1.02,ye),s(H,1.5,m,.05,.055,.05,ie),k(H+t*.001,1.55,m,.024,.05,ye),k(H,1.59,m,.027,.03,[Ae,Ae,ut,Ae][p]),s(H+t*.01,1.2,m,.075,.16,.06,xe),s(H+t*.01,1.295,m,.06,.03,.05,oe),k(H,.95,m,.022,.03,ie)}}}}const n=(e,c,y,z,x,h,u,s,k)=>{l.push({geo:e,key:"ROOM",color:s,shine:!1,mat:new we().compose(new $(c,y,z),new We().setFromEuler(new It(0,0,0)),new $(x,h,u))})};for(let e=-9;e<=9;e+=6)for(const c of[-5.83,-1.83,2.17,6.17])n(ae,e,5.19,c,.045,.012,.045,xe),n(ae,e,5.15,c,.014,.08,.014,ie),n(ae,e,5.105,c,.034,.006,.034,ye);for(let e=-7;e<=7;e+=7)n(ae,e,5.17,.17,.075,.05,.075,xe),n(ae,e,5.135,.17,.05,.026,.05,oe);for(const e of[-1,1]){n(he,0,.045,e*7.66,23.4,.07,.03,ie);for(const c of[-1.75,1.75]){const y=e*11.62;n(ae,y,.36,c,.078,.44,.078,ut),n(ae,y,.62,c,.034,.09,.034,oe),n(he,y-e*.03,.68,c,.13,.03,.03,oe),n(he,y-e*.08,.37,c,.006,.16,.09,xe),n(he,y,.11,c,.2,.05,.2,oe)}}return l.length?{...o,pieces:[...o.pieces,...l]}:o}export{wa as d,ga as g,Zt as l,ya as o};
