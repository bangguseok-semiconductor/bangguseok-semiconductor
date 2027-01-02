import{am as Se,Q as ot,a4 as Ge,a6 as rt,a9 as it,an as Te,ao as Ye,ap as je,aq as pe,_ as Me,Z as nt,ar as We,as as st,at as lt,au as ue,av as fe,Y as ct,aw as Ve,ax as Xe,ay as te,az as ut,aA as ft,V as ne,aB as dt,aC as vt,aD as mt,aE as _e,aF as Ze,aG as pt,X as ht,K as he,aH as xt,aI as $e,ab as yt,aJ as gt,aK as wt,aL as Pe,aM as bt,aN as zt,aj as ke}from"./index-BV_8L1cb.js";import{x as Mt,y as Pt,z as kt,A as Ht,B as Ft,k as He}from"./render-CEveGdlh.js";const At=(e,c,s)=>[e,c,...s.at,Math.sin(s.yaw),Math.cos(s.yaw),Math.sin(s.pitch),Math.cos(s.pitch),s.zoom];async function Ct(){const e=new Blob([await Se("irradiance.bin")]).stream().pipeThrough(new DecompressionStream("gzip")),c=new Uint8Array(await new Response(e).arrayBuffer()),s=await createImageBitmap(new Blob([await Se("markings.png")],{type:"image/png"})),t=document.createElement("canvas");t.width=t.height=2048;const d=t.getContext("2d");d.drawImage(s,0,0),s.close();const b=new Uint8Array(d.getImageData(0,0,2048,2048).data.buffer),h=Mt(Pt());if(h.height>3200)throw Error("Outdated light map");return Ht({ambient:c,prints:b,layout:h}),{ambient:c,prints:b,layout:h,bmp:t}}let St;function Qe(){return St??=Ct()}function Wt(e,c,s,t,d){const b=[],h=new Set,y=e.getContext("2d",{alpha:!1});let v=!1,l,n,C=-1,m=0,f=!1,E=!1,I="",q=!1,F;const ae=Math.max(2,Math.min(6,(navigator.hardwareConcurrency||5)-1)),K=()=>{for(const p of b)p.terminate();b.length=0,h.clear(),I&&URL.revokeObjectURL(I),I=""},k=()=>{e.style.opacity="0",v=!1,l=void 0,n=void 0,clearTimeout(m)};function O(){f||E||(E=!0,k(),K(),d("기본 화질"))}function U(p){const u=n?.tiles.pop();if(!u||!n){h.add(p);return}h.delete(p);const{w:S,h:A,c:T,id:w,samples:G}=n,[M,z,Q,B]=u;p.postMessage({type:"tile",camera:At(S,A,T),id:w,x:M,y:z,w:Q,h:B,samples:G})}function r(){if(!q||!F||f||E||n||l)return;const{width:p,height:u,c:S}=F,A=Math.min(t===2?Math.max(1.5,Math.min(devicePixelRatio,2)):Math.min(1.4,Math.max(1,devicePixelRatio)),(t===2?3200:2304)/p,Math.sqrt((t===2?54e5:292e4)/(p*u))),T=Math.max(1,Math.round(p*A)),w=Math.max(1,Math.round(u*A)),G=[];for(let M=0;M<w;M+=80)for(let z=0;z<T;z+=96)G.push([z,M,Math.min(96,T-z),Math.min(80,w-M)]);n={c:S,width:p,height:u,w:T,h:w,z:new Float32Array(T*w),parts:new Uint16Array(T*w),pixels:new Uint8ClampedArray(T*w*4),id:++C,tiles:G,pending:G.length,samples:t===2?4:2},d("조명 계산 중");for(const M of[...h])U(M)}function ee(p){e.width=p.w,e.height=p.h;const u=new ImageData(p.pixels,p.w,p.h);y.putImageData(u,0,0);const{width:S,height:A,c:T,z:w,w:G,h:M,parts:z}=p;l={width:S,height:A,c:T,z:w,w:G,h:M,parts:z},n=void 0,v=!0}function x(p,u){const S=u.data;if(!(f||E)){if(n&&S.id===n.id){const{x:A,y:T,w,h:G,z:M,parts:z,rgba:Q}=S;for(let B=0;B<G;B++){const Y=A+(B+T)*n.w;n.z.set(M.subarray(B*w,B*w+w),Y),n.parts.set(z.subarray(B*w,B*w+w),Y),n.pixels.set(Q.subarray(4*B*w,4*(B*w+w)),4*Y)}--n.pending===0&&ee(n)}U(p)}}async function N(){const[p,u]=await Promise.all([Qe(),Se("lens.wasm").then(M=>WebAssembly.compile(M))]);if(f)return;const S=u,{prints:A,ambient:T,layout:w}=p;q=!0;const G=kt(c,w,s);for(let M=0;M<ae;M++){const z=new Worker(new URL(""+new URL("trace-worker-lE5TAQp_.js",import.meta.url).href,import.meta.url),{type:"module"});b.push(z),z.onerror=()=>O(),z.onmessage=Q=>x(z,Q),z.postMessage({type:"start",binary:S,prints:A,ambient:T}),z.postMessage({type:"update",scene:G})}F&&(clearTimeout(m),m=window.setTimeout(r,340))}return t?(d("이동 중"),N().catch(O)):d("기본 화질"),{move(p,u,S){!t||E||(k(),F={c:p,width:u,height:S},d("이동 중"),m=window.setTimeout(r,380))},present(){return v&&l&&(v=!1,e.style.opacity="1",d(t===2?"초고화질":"고화질")),l?{depth:l.z,w:l.w,h:l.h}:void 0},active:()=>!!l,hit(p,u){if(!l)return"";const S=Math.floor(p*l.w)+l.w*Math.floor(u*l.h);return c.pieces[l.parts[S]-1]?.key||""},dispose(){f=!0,K(),k()}}}const $=12,X=170,de=512,Fe=24,Tt=[3488319,3754076,6450291,7437698,8425882,9016730,10837036,10989490,11975614,14781257,13674588,14465136],Dt=[2504505,2571844,4348516,6767393,9917709],Rt=[7951132,9786893,10975287,11231506,13206571,13735468],Lt=[16747319,16742205,16486999,16741158,16757854,9202669,16767375,8377599];function Je(e){return e===16580607||e===13755370?[0,.5,8]:e===978824||e===4652972?[.018,.17,8]:Lt.includes(e)?[.02,.6,16]:Tt.includes(e)?e===9016730?[.433,.14,1]:[e===3488319?.148:.273,.29,1]:Dt.includes(e)?[e===9917709?.097:.128,.105,2]:Rt.includes(e)?[.077,.153,4]:[13686487,14014937,15329764,15264488].includes(e)?[.036,.32,0]:e===1449250||e===1975595?[.018,.25,0]:[.024,.48,0]}const xe=e=>e.geo.type==="BoxGeometry"?0:e.geo.type==="CylinderGeometry"?1:2;function Ke(e,c,s,t,d){const b=s.mat.elements,h=xe(s),y=c*$*4;e[y]=b[12],e[y+1]=b[13],e[y+2]=b[14],e[y+3]=h;const v=h===0?[.5,.5,.5]:h===1?[1,.5,1]:[1.046,1.046,.046];for(let f=0;f<3;f++){const E=b[f*4],I=b[f*4+1],q=b[f*4+2],F=Math.hypot(E,I,q)||1e-9;e[y+4+f*4]=E/F,e[y+5+f*4]=I/F,e[y+6+f*4]=q/F,e[y+7+f*4]=Math.max(F*v[f],1e-6)}const l=t&&s.key==="PART:"+t?1234152:s.color,[n,C,m]=Je(l);e[y+16]=l,e[y+17]=s.finish||0,e[y+18]=n,e[y+19]=C;for(let f=0;f<24;f++)e[y+20+f]=0;e[y+44]=m,e[y+45]=s.bay||0,e[y+46]=s.data||0}function Nt(e){const c=e.mat.elements,s=xe(e),t=s===0?[.5,.5,.5]:s===1?[1,.5,1]:[1.046,1.046,.046],d=[0,1,2].map(b=>Math.abs(c[b])*t[0]+Math.abs(c[4+b])*t[1]+Math.abs(c[8+b])*t[2]);return[c[12]-d[0],c[13]-d[1],c[14]-d[2],c[12]+d[0],c[13]+d[1],c[14]+d[2]]}function qt(e){const c=e.map(Nt),s=e.map((v,l)=>l),t=[],d=(v,l)=>{const n=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let C=v;C<l;C++)for(let m=0;m<3;m++)n[m]=Math.min(n[m],c[s[C]][m]),n[m+3]=Math.max(n[m+3],c[s[C]][m+3]);return n},b=v=>{const l=v[3]-v[0],n=v[4]-v[1],C=v[5]-v[2];return l*n+n*C+C*l};function h(v,l,n){if(l-v<=3||n>20)return-(v*64+Math.min(63,l-v))-1;let C=1/0,m=v+l>>1;const f=s.slice(v,l);let E=f;for(let k=0;k<3;k++){const O=f.slice().sort((x,N)=>c[x][k]+c[x][k+3]-c[N][k]-c[N][k+3]),U=[];let r=[1e9,1e9,1e9,-1e9,-1e9,-1e9];const ee=x=>{r=[Math.min(r[0],x[0]),Math.min(r[1],x[1]),Math.min(r[2],x[2]),Math.max(r[3],x[3]),Math.max(r[4],x[4]),Math.max(r[5],x[5])]};for(let x=O.length-1;x>0;x--)ee(c[O[x]]),U[x]=b(r);r=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let x=1;x<O.length;x++){ee(c[O[x-1]]);const N=b(r)*x+U[x]*(O.length-x);N<C&&(n<12||x===O.length>>1)&&(C=N,m=v+x,E=O)}}for(let k=v;k<l;k++)s[k]=E[k-v];const I=t.length;t.push([]);const q=d(v,m),F=d(m,l),ae=h(v,m,n+1),K=h(m,l,n+1);return t[I]=[q[0],q[1],q[2],ae,q[3],q[4],q[5],K,F[0],F[1],F[2],0,F[3],F[4],F[5],0],I}return h(0,s.length,0)<0&&t.push([1e9,1e9,1e9,-1,1e9,1e9,1e9,-1,1e9,1e9,1e9,0,1e9,1e9,1e9,0]),{order:s,nodes:t}}function Ae(e,c,s){const t=new Te(s,e,c,yt,gt);return t.minFilter=t.magFilter=te,t.generateMipmaps=!1,t.needsUpdate=!0,t}const Ce=`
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
}`,et=`uniform float uOpen, uCut;
bool peeled(sampler2D t){
  if (uOpen <= 0.0) return false;
  float b = texelFetch(t, ivec2((vId % ${X}) * ${$} + 11, vId / ${X}), 0).y;
  return b == uOpen ? vP.y > uCut : b == 99.0 && vP.y < uCut;
}`,Et=`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP; flat in int vId; out vec4 outColor;
${et}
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

vec4 grab(sampler2D t, int id, int k){ return texelFetch(t, ivec2((id % ${X}) * ${$} + k, id / ${X}), 0); }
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
      ivec2 q = ivec2((node % ${de/4}) * 4, node / ${de/4});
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
    vec4 S = grab(uSelf, vId, 0);
    if (uFree) {
      vec3 q = vP - S.xyz; m = studio(normalize(r * 2.2 + q * .55), H.rough) * mix(1.0, H.ao, .7);
      /* 선반으로 깎은 원판: 빛이 부채꼴로 번져요 */
      if (H.f0 > .1 && S.w > .5 && S.w < 1.5) {
        vec4 Y = grab(uSelf, vId, 2); vec3 flatq = q - Y.xyz * dot(q, Y.xyz);
        if (abs(dot(H.n, Y.xyz)) > .8) { vec3 u = normalize(flatq + 1e-6), w = normalize(d - Y.xyz * dot(d, Y.xyz) + 1e-6); float k = abs(dot(u, normalize(cross(w, Y.xyz) + w * .55))); m += (pow(k, 14.0) * 74.0 - 16.0) * vec3(1, 1, 1.02); }
      }
    } else if (floorHit || (uTrace > 0 && H.f0 > .05 && S.w < .5) || (uTrace > 1 && a > .48 && S.w < .5)) {
      if (floorHit) { m = texture(uFloor, gl_FragCoord.xy / uSize).rgb; m = m * m * 640.0; m *= mix(vec3(1), vec3(.69), step(291.0, m.r)); }
      else {
        int id; vec3 o = vP + H.n * 4e-4; float s = march(o, r, uTraceSkip(), id);
        if (id < 0) m = vec3(194, 200, 205);
        else { m = shade(uPieces, id, o + r * s, r, uPix * (t + s), true, vec3(0), vec3(0)).rgb; if (m.r > 291.0) m *= .92; m = mix(m, studio(r, H.rough), sat(s * H.rough * .9)); }
      }
      m = mix(m, H.ao * vec3(157, 168, 177), sat(H.rough * 1.97 - .025));
    } else m = H.f0 > .1 ? studio(r, H.rough) * mix(1.0, H.ao, .75) : (sat(r.y * .5 + .5) * vec3(115, 110, 102) + vec3(98, 110, 123)) * H.ao;
    if (r.y > .04 && !(uFree && H.f0 > .1)) m += H.ao * min(1.0, r.y * 3.0) * sat(1.0 - abs(fract((vP.z + (5.21 - vP.y) * r.z / r.y - .866) * .5 + .5) - .5) / (H.rough * .44 + .06)) * vec3(84, 86, 87);
    float F = fres + H.f0; if (H.f0 < .05) F *= .64; if (floorHit) F *= .574;
    if (H.f0 > .21) m *= vec3(.97, .991, 1.01);
    v = sqrt(max(mix(v * v, m * m, sat(F)), 0.0));
    /* 플라즈마나 달아오른 히터가 둘레를 물들여요 */
    if (uFree && uLamp.w > 0.0) { vec3 L = uLamp.xyz - vP; float q = dot(L, L); v += uLampColor * uLamp.w * (.35 + .65 * sat(dot(H.n, L) / sqrt(q + 1e-5))) / (1.0 + q * 16.0); }
  }
  outColor = vec4(grade(v), 1);
}`,Ot=`
precision highp float; in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uAt, uHalf; out vec3 vP;
void main(){ vP = uAt + position * uHalf * vec3(2.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,Bt=`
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
}`,It="precision highp float; in vec3 position; void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }",Ut=`
precision highp float; precision highp sampler2D; out vec4 outColor;
uniform sampler2D uDepth, uTop; uniform mat4 uInv, uView, uTopView; uniform vec2 uFull; uniform vec4 uBay; uniform float uFocal; uniform vec3 uEye;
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
  outColor = vec4(mix(mix(1.0, ao, .22), ao, inBay), 1.0 - dark * inBay, 0, 1);
}`,Gt=`
precision highp float; precision highp sampler2D; out vec4 outColor; uniform sampler2D uColor, uShade, uDepth; uniform float uAmount; uniform vec2 uNearFar;
float far(float z){ return uNearFar.x * uNearFar.y / (uNearFar.y - z * (uNearFar.y - uNearFar.x)); }
void main(){
  ivec2 q = ivec2(gl_FragCoord.xy); vec3 c = texelFetch(uColor, q, 0).rgb; ivec2 h = q / 2, last = textureSize(uShade, 0) - 1;
  float z = far(texelFetch(uDepth, q, 0).r), w = 1e-4; vec2 s = vec2(1e-4);
  ivec2 big = textureSize(uDepth, 0) - 1; ivec2 base = h - 2 + (q & 1);
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    ivec2 p = clamp(base + ivec2(x, y), ivec2(0), last); float k = far(texelFetch(uDepth, min(p * 2, big), 0).r), g = max(0.0, 1.0 - abs(k - z) / (z * .05 + .01));
    s += texelFetch(uShade, p, 0).rg * g; w += g;
  }
  s /= w; float a = mix(1.0, s.x, uAmount), d = mix(1.0, s.y, uAmount * .86), v = a * d;
  /* 그늘은 검정이 아니라 차가운 회색으로 */
  outColor = vec4(c * mix(vec3(.2, .225, .26), vec3(1), v), 1);
}`;function Vt(e,c,s){const t=new ot({canvas:e,antialias:!0,powerPreference:"high-performance",alpha:!1,stencil:!1});if(t.capabilities.maxTextureSize<3200)throw t.dispose(),Error("Texture size");t.outputColorSpace=Ge,t.toneMapping=rt,t.setClearColor(new it().setRGB(189/255,201/255,211/255,Ge)),t.info.autoReset=!1;const d=Math.min(innerWidth,innerHeight)<600;let b=!0,h=d?Math.min(devicePixelRatio||1,2):Math.min(2,Math.max(devicePixelRatio||1,1.5)),y=d?1:2;const{order:v,nodes:l}=qt(c.pieces),n=v.map(a=>c.pieces[a]),C=Math.ceil(n.length/X),m=new Float32Array(X*$*C*4);n.forEach((a,o)=>Ke(m,o,a,s.part));const f=Ae(X*$,C,m),E=Math.ceil(l.length/(de/4)),I=new Float32Array(de*E*4);l.forEach((a,o)=>I.set(a,o*16));const q=Ae(de,E,I),F=X*Fe,ae=new Float32Array(X*$*Fe*4),K=Ae(X*$,Fe,ae),k=new Te(new Uint8Array([0]),1,1,Ye);k.needsUpdate=!0;const O=new je(new Uint8Array(4),1,1,1);O.needsUpdate=!0;const U=new pe(4,4,{samples:4,depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),r={uPieces:{value:f},uNodes:{value:q},uLight:{value:k},uPrints:{value:O},uEye:{value:new ne},uSize:{value:new he(1,1)},uPix:{value:.001},uPlane:{value:.004},uLit:{value:!1},uPrinted:{value:!1},uTrace:{value:y},uOpen:{value:0},uCut:{value:9},uFacing:{value:1},uClear:{value:new ne},uLamp:{value:new $e},uLampColor:{value:new ne}},ee=(a,o)=>new ue({glslVersion:fe,vertexShader:Ce,fragmentShader:Et.replace("uTraceSkip()",a===f?"vId":"-1"),side:o?bt:zt,uniforms:{...r,uSelf:{value:a},uFloor:{value:o?k:U.texture},uMirror:{value:o},uFree:{value:a!==f}}}),x=a=>new ue({glslVersion:fe,vertexShader:Ce,fragmentShader:`precision highp float; precision highp int; precision highp sampler2D; in vec3 vP; flat in int vId; out vec4 c; uniform sampler2D uSelf;
${et}
void main(){ if (peeled(uSelf)) discard; c = vec4(0); }`,uniforms:{uPlane:r.uPlane,uMirror:{value:!1},uSelf:{value:a},uOpen:r.uOpen,uCut:r.uCut},colorWrite:!1}),N=new Me,p=new Me,u=new nt(64,1,.066,42);N.matrixWorldAutoUpdate=p.matrixWorldAutoUpdate=!1;const S=[new We,new st(1,1,1,d?32:56),new lt(1,.046,d?8:12,d?48:80)],A=[];function T(a,o){const g=ee(o,!1),i=ee(o,!0),P=x(o);return A.push(g,i,P),S.map((D,R)=>{const H=D.clone(),j=Math.max(1,a[R]),W=new wt(new Float32Array(j),1);H.setAttribute("aId",W);const _=new Pe(H,g,j),J=new Pe(H,P,j),re=new Pe(H,i,j);J.instanceMatrix=re.instanceMatrix=_.instanceMatrix,J.renderOrder=-1;for(const V of[_,J,re])V.frustumCulled=!1,V.matrixAutoUpdate=!1,V.count=0;return _.userData={first:J,under:re,names:[]},N.add(J,_),p.add(re),A.push(H),{mesh:_,ids:W,keys:_.userData.names}})}function w(a,o){const g=[0,0,0];o.forEach((i,P)=>{const D=xe(i),R=a[D],H=g[D];H>=R.ids.count||(g[D]++,R.mesh.setMatrixAt(H,i.mat),R.ids.setX(H,P),R.keys[H]=i.key)}),a.forEach((i,P)=>{i.mesh.count=i.mesh.userData.first.count=i.mesh.userData.under.count=g[P],i.mesh.instanceMatrix.needsUpdate=i.ids.needsUpdate=!0,i.mesh.boundingSphere=null})}const M=T(((a,o=0)=>[0,1,2].map(g=>a.filter(i=>xe(i)===g).length+o))(n),f);w(M,n);const z=s.oht?T([2300,1900,240],K):[];for(const a of z)a.mesh.layers.enable(1);const Q=new ue({glslVersion:fe,vertexShader:Ce,fragmentShader:"precision highp float; out vec4 c; void main(){ c = vec4(1); }",uniforms:{uPlane:r.uPlane,uMirror:{value:!1}}}),B=2.72,Y=new ct(-2.7,2.7,2.9,-2.9,.1,B);Y.layers.set(1),Y.up.set(0,0,-1);const ye=new Ve(4,4,Xe),De=new pe(d?512:1024,d?512:1024,{depthTexture:ye,generateMipmaps:!1,minFilter:te,magFilter:te}),ve=new Ve(4,4,Xe),oe=new pe(4,4,{samples:d?2:4,depthTexture:ve,generateMipmaps:!1,minFilter:te,magFilter:te}),me=new pe(4,4,{depthBuffer:!1,generateMipmaps:!1,minFilter:te,magFilter:te}),Re=new ut,Le=new ft(2,2),Ne=(a,o)=>{const g=new ue({glslVersion:fe,vertexShader:It,fragmentShader:a,uniforms:o,depthTest:!1,depthWrite:!1}),i=new _e(Le,g),P=new Me;return i.frustumCulled=!1,P.add(i),A.push(g),{scene:P,u:o}},qe=Ne(Ut,{uDepth:{value:ve},uTop:{value:ye},uInv:{value:new ke},uView:{value:new ke},uTopView:{value:new ke},uFull:{value:new he},uBay:{value:new $e(0,0,2.3,2.4)},uFocal:{value:1},uEye:r.uEye}),Ee=Ne(Gt,{uColor:{value:oe.texture},uShade:{value:me.texture},uDepth:{value:ve},uAmount:{value:1},uNearFar:{value:new he(.066,42)}}),Oe=new We,tt=Array.from({length:6},()=>{const a=new ue({glslVersion:fe,vertexShader:Ot,fragmentShader:Bt,transparent:!0,depthWrite:!1,blending:mt,blendSrc:vt,blendDst:dt,uniforms:{uEye:r.uEye,uAt:{value:new ne},uHalf:{value:new ne(1,1,1)},uTint:{value:new ne},uPower:{value:1},uTime:{value:0},uKind:{value:0}}}),o=new _e(Oe,a);return o.frustumCulled=o.matrixAutoUpdate=!1,o.visible=!1,N.add(o),A.push(a),{mesh:o,u:a.uniforms}});A.push(Q,Le,Oe,De,oe,me,ye,ve);let Be=!1;Qe().then(a=>{if(Be)return;n.forEach((P,D)=>{const R=a.layout.coordinates.get(Ft(P));R&&m.set(R,D*$*4+20)}),f.needsUpdate=!0;const o=new Te(a.ambient,2048,3200,Ye);o.minFilter=o.magFilter=Ze,o.unpackAlignment=1,o.needsUpdate=!0;const g=new Uint8Array(512*256*4*29);for(let P=0;P<29;P++)for(let D=0;D<256;D++){const R=((Math.floor(P/4)*256+D)*2048+P%4*512)*4;g.set(a.prints.subarray(R,R+2048),(P*256+D)*2048)}const i=new je(g,512,256,29);i.minFilter=pt,i.magFilter=Ze,i.generateMipmaps=!0,i.anisotropy=Math.min(8,t.capabilities.getMaxAnisotropy()),i.needsUpdate=!0,A.push(o,i),r.uLight.value=o,r.uPrints.value=i,r.uLit.value=r.uPrinted.value=!0,se=!0}).catch(()=>{});const Ie=new ht;let se=!0,ge=0,we=0,Ue=0;function at(a){const o=a-Ue;Ue=a,!(o>250||o<1)&&(we++,o>34&&ge++,!(we<90)&&(ge>60&&(y>1?y=1:h>1.25?h=1.25:b&&r.uOpen.value?b=!1:y?y=0:h=Math.max(1,h-.25)),we=ge=0))}return{ready:()=>se,lit:()=>r.uLit.value,peel(a,o){r.uOpen.value===a&&r.uCut.value===o||(r.uOpen.value=a,r.uCut.value=o,se=!0)},render(a,o,g,i,P=!0,D=0,R=0){se=!1,P&&at(performance.now()),u.position.set(...a.at),u.rotation.set(-a.pitch,a.yaw,0,"YXZ"),u.aspect=g/i;const H=Math.min(g*.905,i*.735)*a.zoom;u.fov=xt.radToDeg(2*Math.atan(i/(2*H))),D||R?u.setViewOffset(g,i,D,R,g,i):u.clearViewOffset(),u.updateProjectionMatrix(),u.updateMatrixWorld(),t.getPixelRatio()!==h&&t.setPixelRatio(h);const j=Math.floor(g*h),W=Math.floor(i*h);(e.width!==j||e.height!==W)&&t.setSize(g,i,!1);const _=Math.ceil(j*.6),J=Math.ceil(W*.6);if((U.width!==_||U.height!==J)&&U.setSize(_,J),r.uEye.value.copy(u.position),r.uSize.value.set(j,W),r.uPix.value=1/(H*h),r.uTrace.value=y,s.oht){const ce=o.pieces.slice(0,F);ce.forEach((Z,ze)=>Ke(ae,ze,Z,s.part)),K.needsUpdate=!0,w(z,ce)}const re=o.glow??[];r.uLamp.value.w=0,tt.forEach(({mesh:ce,u:Z},ze)=>{const L=re[ze];ce.visible=!!L,L&&(Z.uAt.value.set(...L.at),Z.uHalf.value.set(L.r,L.h,L.r),Z.uTint.value.set((L.color>>16)/255,(L.color>>8&255)/255,(L.color&255)/255),Z.uPower.value=L.power,Z.uKind.value=L.kind,Z.uTime.value=performance.now()/1e3%600,ce.renderOrder=L.kind===1?3:2,L.lamp&&(r.uLamp.value.set(L.at[0],L.at[1],L.at[2],L.lamp),r.uLampColor.value.copy(Z.uTint.value).multiplyScalar(255)))});const V=r.uOpen.value,be=V?Math.min(1,Math.max(0,(3.4-r.uCut.value)/2)):0;if(r.uFacing.value=V>4?-1:1,V?r.uClear.value.set(He(V-1).x,He(V-1).z,be):r.uClear.value.z=0,t.setRenderTarget(U),t.render(p,u),be<=0||!b){t.setRenderTarget(null),t.render(N,u);return}const ie=He(V-1);Y.position.set(ie.x,B,ie.z),Y.lookAt(ie.x,0,ie.z),Y.updateMatrixWorld(),N.overrideMaterial=Q,t.setRenderTarget(De),t.clear(),t.render(N,Y),N.overrideMaterial=null,(oe.width!==j||oe.height!==W)&&(oe.setSize(j,W),me.setSize(Math.ceil(j/2),Math.ceil(W/2))),t.setRenderTarget(oe),t.render(N,u);const le=qe.u;le.uInv.value.multiplyMatrices(u.projectionMatrix,u.matrixWorldInverse).invert(),le.uTopView.value.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),le.uFull.value.set(j,W),le.uFocal.value=H*h,le.uBay.value.set(ie.x,ie.z,2.3,2.7),t.setRenderTarget(me),t.render(qe.scene,Re),Ee.u.uAmount.value=be,t.setRenderTarget(null),t.render(Ee.scene,Re)},mark(a){n.forEach((o,g)=>{if(!o.key.startsWith("PART:"))return;const i=a&&o.key==="PART:"+a?1234152:o.color,[P,D,R]=Je(i),H=g*$*4;m[H+16]=i,m[H+18]=P,m[H+19]=D,m[H+44]=R}),f.needsUpdate=!0,se=!0},pick(a,o){Ie.setFromCamera(new he(a*2-1,1-2*o),u);const g=Ie.intersectObjects([...M,...z].map(i=>i.mesh),!1)[0];return g?.object.userData.names[g.instanceId||0]||""},dispose(){Be=!0;for(const a of[...M,...z])a.mesh.dispose();for(const a of[...A,...S,f,q,K,k,O,U])a.dispose();t.dispose()}}}export{Vt as g,Qe as l,Wt as o};
