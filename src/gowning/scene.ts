import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {loadPack,type Pack} from './data';
import {CloseUp,CLIP} from './closeup';

/* 1인칭 갱의실 → 에어샤워 → 라인 입구. 라인(1인칭)과 같은 재질 색·톤매핑·화각을 써요.
   좌표: 1m 단위, 사람은 원점에서 +z(거울)를 보고, 에어샤워는 오른손 쪽(-x)이에요. */
export const ITEMS=['cap','mask','suit','hood','glove','boot'] as const;
export type Item=typeof ITEMS[number];
export type Stage='gown'|'toAir'|'air'|'done'|'toLine'|'express'|'back';
type Hooks={onReady:()=>void;onWorn:(n:number)=>void;onBusy:(i:number|null)=>void;onStage:(s:Stage)=>void;onAir:(p:number)=>void;onArrive:()=>void;onTag:(x:number,y:number,show:boolean,edge?:number|null)=>void;onHover:(on:boolean)=>void;onRun:(on:boolean)=>void;
 /* 걷기·둘러보기 양(첫 안내에서 써요), 짧은 알림, 라인으로 넘어가도 되는지 */
 onWalk?:(m:number,run:boolean)=>void;onLook?:(rad:number)=>void;onHint?:(t:string)=>void;lineReady?:()=>boolean;onBack?:()=>void;onZoom?:()=>void;onLoad?:(u:number)=>void};
export type Signal='look'|'walk'|'run'|'wear'|'space'|'zoom';
/* 옷마다 살짝 다가갔다가 빠져나와요: [얼마나 다가갈지, 바라볼 높낮이] */
const NEAR:Record<Item,[number,number]>={cap:[.50,-.01],mask:[.56,-.02],suit:[.26,-.17],hood:[.46,-.03],glove:[.40,-.30],boot:[.42,-.37]};
/* 장갑은 손만 크게 보여 주는 장면: 다가가기 → 손 클로즈업 → 빠져나오기 */
const GLOVE={in:.42,out:.55,len:.42+CLIP+.55};
const DOOR_Z=-.35,EYE=1.64,BLOW=8,AIR_EYE=[-2.82,1.64,-.35].map(v=>v.toFixed(3)),AIR_LIGHT=.62;
/* 갱의실에서 걸을 수 있는 곳: [x0,x1,z0,z1] 가구는 못 지나가요 (몸 반지름 .2m) */
const ROOM=[-2.0,2.40,-2.0,1.955],SOLID=[[.27,.98,.28,.68],[-.90,-.78,.10,.62],[-.86,-.20,.33,.39],[1.86,2.40,-.58,1.58],[.54,2.40,-2,-1.54],[1.03,1.97,1.66,2],[1.14,1.42,.36,.64]] as const,BODY=.2;
const canWalk=(x:number,z:number)=>{if(x<-1.78&&Math.abs(z-DOOR_Z)<.24)return x>-3.2;return x>ROOM[0]+BODY&&x<ROOM[1]-BODY&&z>ROOM[2]+BODY&&z<ROOM[3]-BODY&&!SOLID.some(([a,b,c,d])=>x>a-BODY&&x<b+BODY&&z>c-BODY&&z<d+BODY)};
const AX=new THREE.Vector3(1,0,0),AY=new THREE.Vector3(0,1,0),ONE=new THREE.Vector3(1,1,1);
const PIP=new THREE.Color(0xe9edef);
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
/* 차례마다 누를 물건 자리 */
const TAGS:[number,number,number][]=[[.40,1.13,.39],[.36,1.10,.50],[-.50,1.20,.36],[.67,1.45,.59],[.60,1.10,.34],[0,.30,.32]];
const clamp=THREE.MathUtils.clamp,smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* 라인 렌더러와 같은 화각 식 */
export const lineFov=(w:number,h:number)=>THREE.MathUtils.radToDeg(2*Math.atan(h/2/(Math.min(w*.905,h*.735)*1.27)));
/* 뼈 무게의 합을 딱 1로. 0.4%만 어긋나도 1.5m 높이에서 6mm씩 튀어서 표면이 울퉁불퉁해져요 */
const weights=(a:Uint8Array,si?:Uint8Array,half?:number[][])=>{
 if(si&&half)for(let i=0;i<a.length;i+=4)for(const [A,B,E] of half){let x=-1,y=-1;for(let k=i;k<i+4;k++)if(a[k]){if(si[k]===A)x=k;else if(si[k]===B)y=k}if(x<0||y<0)continue;const m=Math.min(a[x],a[y]),lo=a[x]<=a[y]?x:y,hi=lo===x?y:x;a[hi]-=m;si[lo]=E;a[lo]=Math.min(255,2*m)}
 for(let i=0;i<a.length;i+=4){let m=i,s=0;for(let k=i;k<i+4;k++){s+=a[k];if(a[k]>a[m])m=k}a[m]+=255-s}return new THREE.BufferAttribute(a,4,true)};
/* 면 방향과 주름 골 깊이를 같이 구해요. 옆 점들의 평균이 바깥쪽에 있으면 오목한 골이에요 */
let lap=new Float32Array(0),cnt=new Float32Array(0),cav2=new Float32Array(0);
function relief(a:Float32Array,ix:ArrayLike<number>,nn:Float32Array,cv:Float32Array){
 const L=a.length,V=L/3;if(lap.length<L){lap=new Float32Array(L);cnt=new Float32Array(V);cav2=new Float32Array(V)}lap.fill(0);cnt.fill(0);nn.fill(0);
 for(let i=0;i<ix.length;i+=3){const p=ix[i],q=ix[i+1],r=ix[i+2],A=p*3,B=q*3,C=r*3,ax=a[B]-a[A],ay=a[B+1]-a[A+1],az=a[B+2]-a[A+2],bx=a[C]-a[A],by=a[C+1]-a[A+1],bz=a[C+2]-a[A+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;nn[A]+=x;nn[A+1]+=y;nn[A+2]+=z;nn[B]+=x;nn[B+1]+=y;nn[B+2]+=z;nn[C]+=x;nn[C+1]+=y;nn[C+2]+=z;
  lap[A]+=ax+bx;lap[A+1]+=ay+by;lap[A+2]+=az+bz;lap[B]+=bx-2*ax;lap[B+1]+=by-2*ay;lap[B+2]+=bz-2*az;lap[C]+=ax-2*bx;lap[C+1]+=ay-2*by;lap[C+2]+=az-2*bz;cnt[p]+=2;cnt[q]+=2;cnt[r]+=2}
 for(let i=0;i<V;i++){const o=i*3,l=Math.hypot(nn[o],nn[o+1],nn[o+2])||1;nn[o]/=l;nn[o+1]/=l;nn[o+2]/=l;cv[i]=clamp((lap[o]*nn[o]+lap[o+1]*nn[o+1]+lap[o+2]*nn[o+2])/(cnt[i]||1)*260,-1.2,1.2)}
 /* 골이 넓게 번지게 두 번 펴기 */
 for(let k=0;k<2;k++){cav2.fill(0);for(let i=0;i<ix.length;i+=3){const p=ix[i],q=ix[i+1],r=ix[i+2],t=cv[p]+cv[q]+cv[r];cav2[p]+=t;cav2[q]+=t;cav2[r]+=t}for(let i=0;i<V;i++)if(cnt[i])cv[i]=cav2[i]/(cnt[i]*1.5)*1.15}
}
type Clip={q:Int16Array;r:Float32Array;frames:number;fps:number;n:number};
type Garment={k:number;frames:number;n:number;P:Int8Array;C:Float32Array;mu:Float32Array;play:THREE.Mesh;worn:THREE.SkinnedMesh;cv:Uint8Array|null;last:number};
const MAT:Record<string,[string,number,number]>={White:['#e9e9e6',.5,0],White2:['#dfe2e2',.55,0],Silver:['#a7afb2',.36,.45],Steel:['#b9c0c3',.3,.6],Dark:['#34424a',.45,.1],Black:['#1e252b',.5,0],Navy:['#485d70',.5,0],Glass:['#1f2f32',.08,0],Floor:['#c3c9ca',.38,0],Floor2:['#b3bcbd',.38,0],Yellow:['#d9a436',.5,0],Blue:['#5b83a8',.6,0],Cloth:['#d3d7da',.85,0],Mat:['#86aecb',.7,0],Sign:['#ffffff',.6,0]};

export class GownScene{
 renderer:THREE.WebGLRenderer;scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(56,1,.03,40);
 private raf=0;private dead=false;private pack!:Pack;private clips:Record<string,Clip>={};private g={} as Record<Item,Garment>;
 private bones:THREE.Bone[]=[];private skel!:THREE.Skeleton;private avatar=new THREE.Group();private bodyMeshes:THREE.SkinnedMesh[]=[];private hair!:THREE.SkinnedMesh;
 private cov={value:new Float32Array(11)};private flat={value:0};private push={value:0};private wind={value:0};private time={value:0};
 private mirror!:Reflector;private floor:Reflector|null=null;private sun!:THREE.DirectionalLight;private blob!:THREE.Mesh;
 private doors:{leaf:THREE.Group;led:THREE.MeshBasicMaterial;open:number;goal:number}[]=[];
 private jets!:THREE.Mesh;private dust!:THREE.Points;private portalU:any;
 worn=0;stage:Stage='gown';private playing:{i:number;t:number}|null=null;private stageT=0;private showerT=-1;private clock=0;private prev=0;
 private look={x:0,y:0,tx:0,ty:0};private eye=new THREE.Vector3(0,EYE,.1);private dirY=0;private dirP=-.19;private pose={q:new Float32Array(0),r:new Float32Array(3)};private par:number[]=[];private len:THREE.Vector3[]=[];
 private hot=false;private bootU=0;private ro:ResizeObserver;private quality=1;private slow=0;private close:CloseUp|null=null;private near=0;private aimW=0;private aim=0;private zoom=1;private zoomTo=1;private baseFov=56;private from=new THREE.Vector3();paused=false;
 /* 걷기: 키·조이스틱 입력, 지금 자리와 몸 방향, 걸음 */
 keys=new Set<string>();stick={x:0,y:0};private at=new THREE.Vector3();private body3=0;private walkAmt=0;private walkPh=0;private home=true;private blockT=0;backGoal:'gown'|'air'='gown';private backTo:'gown'|'air'='gown';private hotDoor=false;
 /* 재생: run=지금 흐르는 중, cont=끝나면 다음 순서로 이어서 */
 speed=1;private run=true;private cont=false;private held=false;private lens:number[]=[];
 constructor(private el:HTMLElement,private base:string,private hooks:Hooks,private reduced:boolean){
  this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  const r=this.renderer;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
  r.domElement.className='gown-canvas';r.domElement.setAttribute('aria-hidden','true');el.appendChild(r.domElement);this.scene.background=new THREE.Color(0xe1e5e6);
  this.cam.layers.set(0);this.scene.add(this.avatar);
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(el);this.resize();this.input();this.keyboard();
 }
 private resize(){const w=this.el.clientWidth||1,h=this.el.clientHeight||1;const phone=w<700;this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)*this.quality);this.renderer.setSize(w,h,false);this.cam.aspect=w/h;this.baseFov=lineFov(w,h);this.cam.fov=this.baseFov;this.cam.updateProjectionMatrix();this.close?.resize(w*this.renderer.getPixelRatio(),h*this.renderer.getPixelRatio());if(this.portalU)this.portalFit()}
 async load(){
  const tl=new THREE.TextureLoader(),tex=(n:string,srgb=true)=>tl.loadAsync(this.base+n).then(t=>{t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=4;return t});
  const got=[0,0],all=[62e5,105e4],tell=(i:number)=>(g:number,t:number)=>{got[i]=g;all[i]=t;this.hooks.onLoad?.((got[0]+got[1])/(all[0]+all[1]))};
  const [pack,room,body,head,hair,arm,eye,bn,hn,an,signs,lmR,air]=await Promise.all([loadPack(this.base+'gown',tell(0)),loadPack(this.base+'room',tell(1)),tex('body.webp'),tex('head.webp'),tex('hair.webp'),tex('arm.webp'),tex('eye.webp'),tex('body_n.webp',false),tex('head_n.webp',false),tex('arm_n.webp',false),tex('signs.webp'),tex('lm_room.webp',false),this.cube(['px','nx','py','ny','pz','nz'].map(n=>this.base+'air_'+n+'.webp'))]);
  if(this.dead)return;this.pack=pack;
  this.buildRoom(room,signs,{room:lmR},air);this.buildDoors();this.buildFx();
  /* 당장 안 보이는 것(라인 창, 장갑 클로즈업)은 화면을 띄운 뒤에 받아요 */
  this.buildPortal(tl).catch(()=>{});CloseUp.load(this.base+'glove').then(c=>{if(this.dead)c?.dispose();else{this.close=c;this.resize()}}).catch(()=>{});this.resize();
  this.buildEnv();this.buildBody({body,head,hair,arm,eye,body_n:bn,head_n:hn,arm_n:an});this.buildGarments();this.buildMirror();
  this.lens=ITEMS.map(it=>{const c=this.clips[it];return it==='glove'?GLOVE.len:(c.frames-1)/c.fps+.3});this.setPose(0);this.renderer.compile(this.scene,this.cam);this.prev=performance.now();this.hooks.onReady();this.loop(this.prev);
 }
 /* ---------- 정적 공간: 구운 빛 + 반사만 실시간 */
 private cube(u:string[]){return Promise.all(u.map(x=>new THREE.ImageLoader().loadAsync(x))).then(i=>{const t=new THREE.CubeTexture(i as any);t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;return t})}
 /* 에어샤워 안: 눈높이에서 미리 계산한 빛과 반사를 모형 위에 그대로 비춰요. 그 자리에 서면 계산한 그림과 똑같이 보여요 */
 private panoMat(t:THREE.CubeTexture,mx:number){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{tC:{value:t},uM:{value:mx*AIR_LIGHT}},vertexShader:'attribute float aSteel;varying vec3 vP;varying float vS;void main(){vP=position;vS=aSteel;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform samplerCube tC;uniform float uM;varying vec3 vP;varying float vS;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 c=textureCube(tC,vP-vec3(${AIR_EYE.join(',')})).rgb;c=c*c*uM;
    /* 가까이서 보이는 가는 결 */
    if(vS>.5){vec3 g=abs(normalize(cross(dFdx(vP),dFdy(vP))));float l=g.y>.7?vP.z:vP.y,a=g.x>.7?vP.z:vP.x,w=fwidth(l)*1500.;float d=(n(vec2(a*7.,l*1500.))-.5)*smoothstep(1.6,.4,w)+(n(vec2(a*3.,l*520.))-.5)*.8*smoothstep(1.6,.4,w*.35);c*=1.+d*.085;}
    gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`})}
 private buildRoom(p:Pack,signs:THREE.Texture,lm:Record<string,THREE.Texture>,air:THREE.CubeTexture){
  for(const part of p.json.parts as {k:string;g:string;m:string}[]){
   if(part.g==='pano'){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p.vec(part.k+'.pos'),3));g.setAttribute('aSteel',new THREE.BufferAttribute(p.raw(part.k+'.steel'),1,true));g.setIndex(new THREE.BufferAttribute(p.raw(part.k+'.idx'),1));const m=new THREE.Mesh(g,this.panoMat(air,p.json.scale.pano));m.matrixAutoUpdate=false;this.scene.add(m);continue}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p.vec(part.k+'.pos'),3));geo.setAttribute('normal',new THREE.BufferAttribute(p.raw(part.k+'.nor'),3,true));geo.setAttribute('uv1',new THREE.BufferAttribute(p.raw(part.k+'.lm'),2,true));const irr=p.has(part.k+'.irr');if(irr)geo.setAttribute('aIrr',new THREE.BufferAttribute(p.raw(part.k+'.irr'),3,true));if(p.has(part.k+'.uv'))geo.setAttribute('uv',new THREE.BufferAttribute(p.raw(part.k+'.uv'),2,true));geo.setIndex(new THREE.BufferAttribute(p.raw(part.k+'.idx'),1));
   let mat:THREE.Material;
   if(part.m==='Light')mat=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.99,.97).multiplyScalar(2.6)});
   else if(part.m==='Green')mat=new THREE.MeshBasicMaterial({color:0x46ffac});
   else{const [c,ro,me]=MAT[part.m]??MAT.White,sm=new THREE.MeshStandardMaterial({color:c,roughness:ro,metalness:me,envMapIntensity:part.m==='Glass'?.9:.75});sm.lightMap=lm[part.g];lm[part.g].channel=1;sm.lightMapIntensity=Math.PI*(p.json.scale[part.g] as number)*(part.g==='air'?1.95:.80);if(part.m==='Sign')sm.map=signs;this.baked(sm,part.m==='Floor2',irr);mat=sm}
   const mesh=new THREE.Mesh(geo,mat);mesh.name=part.k;mesh.matrixAutoUpdate=false;this.scene.add(mesh);
  }
 }
 private baked(m:THREE.MeshStandardMaterial,perf:boolean,irr=false){
  m.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vWn;'+(irr?'attribute vec3 aIrr;varying vec3 vIrr;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;vWn=normal;'+(irr?'vIrr=aIrr;':''));
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying vec3 vWn;'+(irr?'varying vec3 vIrr;':''))
    .replace('#include <lights_fragment_maps>',THREE.ShaderChunk.lights_fragment_maps.replace('texture2D( lightMap, vLightMapUv )',irr?'vec4(vIrr,1.)':'texture2D( lightMap, vLightMapUv )').replace('vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;','vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapTexel.rgb * lightMapIntensity;').replace(/iblIrradiance \+= getIBLIrradiance\([^;]*;/,''))
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);');
   /* 타공 바닥판: 라인 바닥과 같은 구멍 무늬 */
   if(perf)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    if(vWn.y>.9){vec2 q=fract(vWp.xz/.03)-.5;float w=length(fwidth(vWp.xz))/.03;float d=smoothstep(.27+w*.7,.27-w*.7,length(q));diffuseColor.rgb*=1.-.55*mix(d,.23,smoothstep(.35,.9,w));}`);
  };
  m.customProgramCacheKey=()=>'baked'+perf+irr;
 }
 private buildEnv(){
  const rt=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),cc=new THREE.CubeCamera(.05,30,rt);cc.position.set(0,1.35,.1);this.scene.add(cc);
  const tm=this.renderer.toneMapping;this.renderer.toneMapping=THREE.NoToneMapping;cc.update(this.renderer,this.scene);this.renderer.toneMapping=tm;
  const pm=new THREE.PMREMGenerator(this.renderer);this.scene.environment=pm.fromCubemap(rt.texture).texture;pm.dispose();this.scene.remove(cc);rt.dispose();
  const s=this.sun=new THREE.DirectionalLight(0xfff6ea,2.05);s.position.set(1.1,3.4,1.5);s.target.position.set(0,.9,0);s.castShadow=true;s.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?1024:2048);const c=s.shadow.camera;c.left=-1.1;c.right=1.1;c.top=1.25;c.bottom=-1.25;c.near=.5;c.far=6;s.shadow.bias=-.0006;s.shadow.normalBias=.012;s.layers.enable(2);this.scene.add(s,s.target);
  const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d')!,gr=x.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(20,28,34,.55)');gr.addColorStop(.45,'rgba(20,28,34,.28)');gr.addColorStop(1,'rgba(20,28,34,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);
  this.blob=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,toneMapped:false}));this.blob.rotation.x=-Math.PI/2;this.blob.position.y=.0095;this.avatar.add(this.blob);
  /* 선반 위 물건 밑에 드리운 그늘 */
  for(const [x,z,w,d,o] of [[.42,.41,.30,.26,.9],[.72,.52,.42,.34,.9],[.36,.55,.24,.16,.6],[.60,.36,.30,.18,.6]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w*1.35,d*1.35),(this.blob.material as THREE.MeshBasicMaterial).clone());m.material.opacity=o;m.rotation.x=-Math.PI/2;m.position.set(x,1.0135,z);this.scene.add(m)}
 }
 /* ---------- 사람 */
 private buildBody(t:Record<string,THREE.Texture>){
  const p=this.pack,rest=[...p.json.rest] as number[][],nb=rest.length;{const J=p.json.bones as string[];this.half=[['L UpperArm','L Forearm'],['R UpperArm','R Forearm'],['L Thigh','L Calf'],['R Thigh','R Calf']].map(([a,b],i)=>[J.indexOf(a),J.indexOf(b),nb+i]);for(const h of this.half)rest.push(rest[h[1]])}
  this.bones=rest.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false;return b});
  this.skel=new THREE.Skeleton(this.bones,rest.map(r=>new THREE.Matrix4().makeTranslation(-r[0],-r[1],-r[2])));
  for(const n of ['idle','shower','walk','run',...ITEMS]){const q=p.raw(n+'.q') as Int16Array,c=p.json.clips[n];this.clips[n]={q,r:p.raw(n+'.r'),frames:c.frames,fps:c.fps,n:nb}}
  this.pose={q:new Float32Array(nb*4),r:new Float32Array(3)};this.par=p.json.parent;this.len=p.json.rest.map((v:number[],i:number)=>{const o=p.json.parent[i]<0?[0,0,0]:rest[p.json.parent[i]];return new THREE.Vector3(v[0]-o[0],v[1]-o[1],v[2]-o[2])});
  const at=(n:string,k:number,norm=false)=>new THREE.BufferAttribute(p.raw(n),k,norm),head=(p.json.bones as string[]).indexOf('Head');
  const add=(g:THREE.BufferGeometry,m:THREE.Material,mirrorOnly:boolean,shade:boolean)=>{const me=new THREE.SkinnedMesh(g,m);me.bindMode=THREE.DetachedBindMode;me.bind(this.skel,new THREE.Matrix4());me.frustumCulled=false;me.castShadow=shade;me.receiveShadow=true;if(mirrorOnly)me.layers.set(1);me.layers.enable(2);this.avatar.add(me);this.bodyMeshes.push(me);return me};
  for(const [name,texName] of p.json.groups as [string,string,number][]){
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p.vec(name+'.pos'),3));g.setAttribute('uv',new THREE.BufferAttribute(p.vec(name+'.uv'),2));g.setAttribute('normal',at(name+'.nor',3,true));g.setAttribute('skinIndex',at(name+'.si',4));g.setAttribute('skinWeight',weights(p.raw(name+'.sw'),p.raw(name+'.si'),this.half));g.setAttribute('aShr',at(name+'.shr',3,true));g.setAttribute('aPart',at(name+'.part',4));g.setIndex(new THREE.BufferAttribute(p.raw(name+'.idx'),1));
   /* 옷깃 속 목덜미: 고개를 숙이면 뒤로 튀어나와서 안쪽으로 조금 넣어 둬요 */
   if(name==='head'){const v=g.getAttribute('position'),c=rest[(p.json.bones as string[]).indexOf('Neck')];for(let i=0;i<v.count;i++){const y=v.getY(i),z=v.getZ(i);if(z<c[2])v.setZ(i,c[2]+(z-c[2])*(1-.42*(1-smooth(c[1]-.02,c[1]+.075,y))))}}
   /* 소매 속에 있는 팔은 소매보다 뒤에 그려서 뚫고 나오지 않게 */
   if(name==='arm'){const v=g.getAttribute('position'),J=p.json.bones as string[],k=new Float32Array(v.count*2);for(const S of['L','R']){const a=rest[J.indexOf(S+' UpperArm')],b=rest[J.indexOf(S+' Forearm')],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=d[0]**2+d[1]**2+d[2]**2;for(let i=0;i<v.count;i++)if(v.getX(i)*a[0]>0){const t=((v.getX(i)-a[0])*d[0]+(v.getY(i)-a[1])*d[1]+(v.getZ(i)-a[2])*d[2])/q;k[i*2]=1-smooth(.46,.53,t);const h=rest[J.indexOf(S+' Hand')],dx=v.getX(i)-h[0],dy=v.getY(i)-h[1],dz=v.getZ(i)-h[2],e=[h[0]-b[0],h[1]-b[1],h[2]-b[2]],el=Math.hypot(e[0],e[1],e[2]);k[i*2+1]=smooth(.035,.075,-(dx*e[0]+dy*e[1]+dz*e[2])/el)*(1-k[i*2])}}g.setAttribute('aIn',new THREE.BufferAttribute(k,2))}
   const skin=name==='head'||name==='arm',m=new THREE.MeshStandardMaterial(name==='lash'?{color:0x0d0a09,roughness:.9,side:THREE.DoubleSide}:{map:t[texName],normalMap:t[texName+'_n']??null,roughness:name==='eye'?.12:name==='arm'?.54:name==='head'?.48:.82,envMapIntensity:name==='body'?.8:.72});
   if(skin){m.normalScale.setScalar(name==='head'?.75:.9);m.color.setRGB(1.42,1.46,1.54)}if(name==='body'){m.alphaTest=.5;m.side=THREE.DoubleSide;m.shadowSide=THREE.FrontSide}if(name==='eye')m.color.set('#e4dfda');
   m.onBeforeCompile=s=>{s.uniforms.uCov=this.cov;s.uniforms.uPush=this.push;s.vertexShader=(name==='arm'?s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aIn;').replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.xyz*=1.+(.034*aIn.x+min(.022,uPush)*aIn.y)/max(.3,length(mvPosition.xyz));gl_Position=projectionMatrix*mvPosition;'):name==='body'?s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.xyz*=1.+uPush*smoothstep(.21,.17,abs(position.x))*smoothstep(1.47,1.42,position.y)/max(.3,length(mvPosition.xyz));gl_Position=projectionMatrix*mvPosition;'):s.vertexShader).replace('#include <common>','#include <common>\nattribute vec3 aShr;attribute vec4 aPart;uniform float uCov[11];uniform float uPush;varying float vCov;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCov=(uCov[int(aPart.x)]*aPart.z+uCov[int(aPart.y)]*aPart.w)/max(1.,aPart.z+aPart.w);transformed+=aShr*.08*vCov;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vCov;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vCov>.985)discard;');
    /* 살: 빛이 살 속에서 번져 그늘 경계가 붉고 부드러워요 */
    if(skin)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float dotNL = saturate( dot( geometryNormal, directLight.direction ) );vec3 wrapNL=clamp((vec3(dot(geometryNormal,directLight.direction))+vec3(.34,.14,.08))/vec3(1.34,1.14,1.08),0.,1.);').replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert','reflectedLight.directDiffuse += wrapNL*directLight.color * BRDF_Lambert'));
    if(skin)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(.030,.006,.002);\n#include <opaque_fragment>')};
   m.customProgramCacheKey=()=>'body'+name;
   add(g,m,name==='head'||name==='eye'||name==='lash',name!=='lash');
  }
  /* 머리카락: 저장해 둔 가닥 중심선을 얇은 띠로 펼쳐요 */
  {const n=p.json.hair as number,mid=p.vec('hair.mid'),nor=p.raw('hair.nor') as Int8Array,sd=p.raw('hair.side') as Int8Array,wd=p.raw('hair.w') as Uint8Array,col=p.raw('hair.c') as Uint8Array,P=new Float32Array(n*30),N=new Float32Array(n*30),U=new Float32Array(n*20),C=new Float32Array(n*30),R=new Float32Array(n*30),I=new Uint16Array(n*24),si=new Uint8Array(n*40),sw=new Uint8Array(n*40);
   for(let i=0;i<n;i++)for(let k=0;k<5;k++){const u=k/4,w=wd[i]/20000*(1-.75*u*u)*.5,m=(i*5+k)*3;
    for(let q=0;q<2;q++){const v=i*10+k*2+q,o=v*3,sg=q?1:-1;for(let a=0;a<3;a++){const s1=sd[i*3+a]/127;P[o+a]=mid[m+a]+s1*w*sg;N[o+a]=nor[m+a]/127+s1*sg*.22;R[o+a]=mid[i*15+a]}const c=col[i]/100*(.55+.45*u);C[o]=C[o+1]=C[o+2]=c;U[v*2]=((i*37)%8+(q?1:0))/8;U[v*2+1]=1-u;si[v*4]=head;sw[v*4]=255}
    if(k<4){const b=i*10+k*2;I.set([b,b+1,b+3,b,b+3,b+2],i*24+k*6)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aRoot',new THREE.BufferAttribute(R,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));g.setIndex(new THREE.BufferAttribute(I,1));
   const m=new THREE.MeshStandardMaterial({map:t.hair,vertexColors:true,roughness:.78,envMapIntensity:.55,side:THREE.DoubleSide,alphaTest:.42});m.alphaToCoverage=true;
   m.onBeforeCompile=s=>{s.uniforms.uFlat=this.flat;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aRoot;uniform float uFlat;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=mix(transformed,aRoot+(transformed-aRoot)*vec3(.25),uFlat);');
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
   this.hair=add(g,m,true,false)}
 }
 private clothMat(item:Item){
  const look:Record<Item,[string,number,number]>={cap:['#c3d2da',.9,0],mask:['#b9d0de',.9,0],suit:['#ccd1d5',.8,1],hood:['#ccd1d5',.8,1],glove:['#b4cbd9',.5,0],boot:['#cad0d3',.75,1]};const [c,r,grid]=look[item];
  const m=new THREE.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.62,side:THREE.DoubleSide,vertexColors:item==='hood'||item==='boot'});m.shadowSide=THREE.FrontSide;
  m.onBeforeCompile=s=>{s.uniforms.uWind=this.wind;s.uniforms.uT=this.time;
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aRest;attribute vec3 aRn;attribute float aCav;varying float vCav;varying vec3 vRest;varying vec3 vRn;uniform float uWind,uT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=aRest;vRn=aRn;vCav=aCav;transformed+=objectNormal*uWind*(.0035*sin(aRest.y*46.+uT*31.+aRest.x*20.)+.003*sin(aRest.x*63.-uT*43.+aRest.z*30.));');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vCav;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    {float o=clamp(1.-vCav,.42,1.12);reflectedLight.indirectDiffuse*=o*mix(vec3(.90,.95,1.02),vec3(1.),o);reflectedLight.indirectSpecular*=o;reflectedLight.directDiffuse*=mix(1.,o,.45);if(!gl_FrontFacing){reflectedLight.indirectDiffuse*=.74;reflectedLight.directDiffuse*=.6;}}`);
   if(grid)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;varying vec3 vRn;').replace('#include <color_fragment>',`#include <color_fragment>
    {vec3 a=abs(normalize(vRn));vec3 q=abs(fract(vRest/.02)-.5)*.02;vec3 w=fwidth(vRest)+1e-5;vec3 l=clamp((.0100-q-.0092)/w+.5,0.,1.)*clamp(.0012/w,0.,1.);float e=max(l.y*(1.-a.y),max(l.x*(1.-a.x),l.z*(1.-a.z)));diffuseColor.rgb*=1.-.17*e;}`)};
  m.customProgramCacheKey=()=>'cloth'+grid;return m;
 }
 private buildGarments(){
  const p=this.pack;
  for(const it of ITEMS){
   const J=p.json.garments[it],mat=this.clothMat(it),idx=new THREE.BufferAttribute(p.raw(it+'.idx'),1),rest=p.vec(it+'.rest'),g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.BufferAttribute(rest,3));g.setIndex(idx);{const N=new THREE.BufferAttribute(new Float32Array(J.n*3),3),K=new THREE.BufferAttribute(new Float32Array(J.n),1);relief(rest,idx.array,N.array as Float32Array,K.array as Float32Array);g.setAttribute('normal',N);g.setAttribute('aCav',K)}const rn=g.getAttribute('normal');g.setAttribute('aRest',g.getAttribute('position'));g.setAttribute('aRn',rn);g.setAttribute('skinIndex',new THREE.BufferAttribute(p.raw(it+'.si'),4));g.setAttribute('skinWeight',weights(p.raw(it+'.sw'),p.raw(it+'.si'),this.half));
   const d=new THREE.BufferGeometry();d.setIndex(idx);d.setAttribute('position',new THREE.BufferAttribute(new Float32Array(J.n*3),3).setUsage(THREE.DynamicDrawUsage));d.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(J.n*3),3).setUsage(THREE.DynamicDrawUsage));d.setAttribute('aCav',new THREE.BufferAttribute(new Float32Array(J.n),1).setUsage(THREE.DynamicDrawUsage));d.setAttribute('aRest',g.getAttribute('position'));d.setAttribute('aRn',rn);
   if(p.has(it+'.tint')){const t=p.raw(it+'.tint') as Uint8Array,c=new Float32Array(J.n*3),n=new THREE.Color('#56708a'),s=new THREE.Color('#7c8b95');for(let i=0;i<J.n;i++){const col=!t[i]?null:it==='boot'&&rest[i*3+1]<.05?s:n;c[i*3]=col?col.r:1;c[i*3+1]=col?col.g:1;c[i*3+2]=col?col.b:1}const a=new THREE.BufferAttribute(c,3);g.setAttribute('color',a);d.setAttribute('color',a)}
   const play=new THREE.Mesh(d,mat),worn=new THREE.SkinnedMesh(g,mat);worn.bindMode=THREE.DetachedBindMode;worn.bind(this.skel,new THREE.Matrix4());
   for(const m of [play,worn]){m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true}this.scene.add(play);this.avatar.add(worn);play.userData.item=ITEMS.indexOf(it);worn.visible=false;
   if(it==='cap'||it==='mask'||it==='hood')worn.layers.set(1);worn.layers.enable(2);
   this.g[it]={k:J.k,frames:J.frames,n:J.n,P:p.raw(it+'.P'),C:p.raw(it+'.C'),mu:p.vec(it+'.mu'),play,worn,cv:p.has(it+'.cv')?p.raw(it+'.cv'):null,last:-1};this.shape(it,0);
  }
 }
 private shape(it:Item,f:number){
  const g=this.g[it];if(g.last===f)return;g.last=f;const i0=Math.min(g.frames-1,Math.floor(f)),i1=Math.min(g.frames-1,i0+1),u=f-i0,k=g.k,L=g.n*3,geo=g.play.geometry as THREE.BufferGeometry,pos=geo.getAttribute('position') as THREE.BufferAttribute,a=pos.array as Float32Array;a.set(g.mu);
  for(let j=0;j<k;j++){const c=(g.C[i0*k+j]*(1-u)+g.C[i1*k+j]*u)/127;if(Math.abs(c)<1e-5)continue;const P=g.P,o=j*L;for(let i=0;i<L;i++)a[i]+=P[o+i]*c}
  pos.needsUpdate=true;const n=geo.getAttribute('normal') as THREE.BufferAttribute,cv=geo.getAttribute('aCav') as THREE.BufferAttribute;relief(a,geo.index!.array,n.array as Float32Array,cv.array as Float32Array);n.needsUpdate=cv.needsUpdate=true;
 }
 /* 두 동작을 섞어 뼈에 넣기 */
 /* 재생 시간 → 몸동작 시간 (장갑은 클로즈업 길이에 맞춰 빨라져요) */
 private body(i:number,t:number){const c=this.clips[ITEMS[i]];return i===4?t*((c.frames-1)/c.fps+.3)/GLOVE.len:t}
 private setPose(dt:number){
  const sample=(c:Clip,f:number,loop:boolean,w:number)=>{
   if(w<=0)return;f=loop?((f%c.frames)+c.frames)%c.frames:clamp(f,0,c.frames-1);const a=Math.floor(f),b=loop?(a+1)%c.frames:Math.min(a+1,c.frames-1),u=f-a,{q,r}=this.pose,v=[0,0,0,0];
   for(let i=0;i<c.n;i++){const o=i*4,A=(a*c.n+i)*4,B=(b*c.n+i)*4;let s=0,d=0;for(let j=0;j<4;j++)s+=c.q[A+j]*c.q[B+j];const sg=s<0?-1:1;for(let j=0;j<4;j++){v[j]=(c.q[A+j]*(1-u)+c.q[B+j]*u*sg)/32767;d+=v[j]*q[o+j]}const s2=w<1&&d<0?-1:1;for(let j=0;j<4;j++)q[o+j]=q[o+j]*(1-w)+v[j]*s2*w}
   for(let j=0;j<3;j++)r[j]=r[j]*(1-w)+(c.r[a*3+j]*(1-u)+c.r[b*3+j]*u)*w;
  };
  const C=this.clips;sample(C.idle,this.clock*C.idle.fps,true,1);
  /* 걸음은 실제로 움직인 거리만큼 넘어가서 발이 미끄러지지 않아요 */
  sample(C.walk,this.walkPh*C.walk.frames,true,this.walkAmt);sample(C.run,this.walkPh*C.run.frames,true,this.walkAmt*this.runAmt);
  if(this.playing){const c=C[ITEMS[this.playing.i]],T=(c.frames-1)/c.fps,t=this.body(this.playing.i,this.playing.t);sample(c,t*c.fps,false,smooth(0,.3,t)*(1-smooth(T-.05,T+.3,t)))}
  if(this.showerT>=0)sample(C.shower,Math.min(this.showerT,9.6)*C.shower.fps,false,1);
  const q=this.tq,v=this.tv,Q=this.bq;
  /* 고개는 보는 쪽으로 조금 따라가요 */
  const nod=this.stage==='gown'&&!this.playing?clamp(-(this.dirP+this.look.y+.1)*.55,-.3,.35):0,side=this.stage==='gown'&&!this.playing?clamp(wrap(this.dirY+this.look.x-this.body3),-.9,.9):0,nm=this.pack.json.bones as string[];
  this.bones.forEach((b,i)=>{const h=this.half[i-nm.length];if(h){q.copy(Q[h[0]]).slerp(Q[h[1]],.5);b.matrixWorld.compose(this.bp[h[1]],q,ONE);return}const n=nm[i];q.fromArray(this.pose.q,i*4).normalize();const k=n==='Head'?.62:n==='Neck'?.26:n==='Spine2'?.12:0;if(k){q.premultiply(this.tr.setFromAxisAngle(AX,nod*(n==='Head'?.75:.25)));q.premultiply(this.tr.setFromAxisAngle(AY,side*k))}
   (Q[i]??=new THREE.Quaternion()).copy(q);const p=this.par[i],P=this.bp[i]??=new THREE.Vector3();if(p<0)P.fromArray(this.pose.r);else P.copy(v.copy(this.len[i]).applyQuaternion(Q[p])).add(this.bp[p]);b.matrixWorld.compose(P,q,ONE)});
 }
 private tq=new THREE.Quaternion();private tr=new THREE.Quaternion();private tv=new THREE.Vector3();private bq:THREE.Quaternion[]=[];private bp:THREE.Vector3[]=[];private runAmt=0;private half:number[][]=[];
 /* 움직인 거리 → 걸음 한 바퀴(두 걸음)의 몇 분의 몇 */
 private pace(m:number,run:boolean,back=false){const S=this.pack.json.stride;this.runAmt+=((run?1:0)-this.runAmt)*.12;this.walkPh+=(back?-1:1)*m/(S.walk*(1-this.runAmt)+S.run*this.runAmt)}
 private buildMirror(){
  const w=1.24,h=1.96,MR=matchMedia('(pointer:coarse)').matches?900:1400;this.mirror=new Reflector(new THREE.PlaneGeometry(w,h),{textureWidth:MR,textureHeight:Math.round(MR*h/w),multisample:4,clipBias:.002,shader:{name:'mirror',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:'uniform mat4 textureMatrix;varying vec4 vUv;void main(){vUv=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;varying vec4 vUv;void main(){gl_FragColor=vec4(texture2DProj(tDiffuse,vUv).rgb*vec3(.955,.97,.965),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}});
  /* 바닥: 비스듬히 볼수록 또렷하게 비쳐요. 거울 안에서는 다시 그리지 않아요 */
  if(!matchMedia('(pointer:coarse)').matches){const f=this.floor=new Reflector(new THREE.PlaneGeometry(4.35,3.95),{textureWidth:720,textureHeight:450,multisample:0,clipBias:.001,shader:{name:'floor',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:'uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vP;void main(){vUv=textureMatrix*vec4(position,1.);vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D tDiffuse;varying vec4 vUv;varying vec3 vP;void main(){vec3 v=cameraPosition-vP;float c=normalize(v).y,D=length(v);vec2 u=vUv.xy/vUv.w;vec3 s=vec3(0.);float t=0.;for(int i=-2;i<=2;i++)for(int j=-3;j<=3;j++){float g=exp(-float(i*i)*.30-float(j*j)*.16);s+=texture2D(tDiffuse,u+vec2(float(i)*.0016,float(j)*.0034)*(1.+D*.35)).rgb*g;t+=g;}float f=.045+.62*pow(1.-c,3.2);gl_FragColor=vec4(s/t,f*.78);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}});
   const fm=f.material as THREE.ShaderMaterial;fm.transparent=true;fm.depthWrite=false;f.rotation.x=-Math.PI/2;f.position.set(.13,.0065,0);f.layers.set(3);(f as any).camera.layers.enable(1);f.renderOrder=-1;this.scene.add(f);this.cam.layers.enable(3)}
  this.mirror.layers.set(4);this.cam.layers.enable(4);
  const m=this.mirror as any;m.camera.layers.enable(1);m.position.set(0,1.12,1.985);m.rotation.y=Math.PI;this.scene.add(m);
 }
 private buildDoors(){
  const alu=new THREE.MeshStandardMaterial({color:'#c9cecf',roughness:.38,metalness:.25,envMapIntensity:.95}),steel=new THREE.MeshStandardMaterial({color:'#c4c9cb',roughness:.2,metalness:.95,envMapIntensity:1.15}),rubber=new THREE.MeshStandardMaterial({color:'#15181b',roughness:.75}),glass=new THREE.MeshStandardMaterial({color:'#0c1a1c',roughness:.03,metalness:0,transparent:true,opacity:.16,envMapIntensity:1.6}),tint=new THREE.MeshStandardMaterial({color:'#0e1214',roughness:.12});
  const add=(g:THREE.Group,geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number)=>{const e=new THREE.Mesh(geo,m);e.position.set(x,y,z);g.add(e);return e},box=(g:THREE.Group,x:number,y:number,z:number,a:number,b:number,c:number,m:THREE.Material,rr=.004)=>add(g,new RoundedBoxGeometry(a,b,c,2,Math.min(rr,Math.min(a,b,c)*.45)),m,x,y,z);
  for(const X of [-2.126,-4.086]){const g=new THREE.Group(),W=.95,H=2.05,sW=.092;for(const s of[-1,1])box(g,0,H/2,s*(W/2-sW/2),.034,H,sW,alu);box(g,0,H-.05,0,.034,.10,W-sW*2,alu);box(g,0,.17,0,.034,.34,W-sW*2,alu);
   const y0=.34,y1=H-.10,zw=W-sW*2;box(g,0,(y0+y1)/2,0,.010,y1-y0,zw,glass,.001);
   /* 유리 둘레: 검은 테두리와 고무 */
   for(const s of[-1,1]){box(g,0,(y0+y1)/2,s*(zw/2-.011),.013,y1-y0,.022,tint,.001);box(g,0,(y0+y1)/2,s*(zw/2+.001),.024,y1-y0,.007,rubber,.003);box(g,0,s>0?y1-.011:y0+.011,0,.013,.022,zw,tint,.001);box(g,0,s>0?y1+.001:y0-.001,0,.024,.007,zw,rubber,.003);
    box(g,s*.0185,.17,0,.003,.25,W-.05,steel,.001);
    const hx=s*.062,hz=W/2-.045;add(g,new THREE.CylinderGeometry(.0135,.0135,.46,28),steel,hx,1.10,hz);for(const e of[-1,1]){const p=add(g,new THREE.CylinderGeometry(.0085,.0085,.048,18),steel,s*.040,1.10+e*.17,hz);p.rotation.z=Math.PI/2;const c=add(g,new THREE.SphereGeometry(.0135,20,12),steel,hx,1.10+e*.23,hz);c.scale.y=.5;const q=add(g,new THREE.CylinderGeometry(.017,.017,.004,24),steel,s*.019,1.10+e*.17,hz);q.rotation.z=Math.PI/2}}
   const led=new THREE.MeshBasicMaterial({color:0x46ffac});for(const s of[-1,1])box(g,s*.0180,1.995,0,.002,.014,.24,led as any,.001);g.position.set(X,.004,DOOR_Z);this.scene.add(g);this.doors.push({leaf:g,led,open:0,goal:0})}
 }
 private buildFx(){
  /* 노즐 자리마다 한 줄기. 카메라를 보게 돌려 세운 납작한 판에 흐르는 무늬를 넣어요 */
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3));g.setIndex([0,1,2,0,2,3]);const O:number[]=[],D:number[]=[],S:number[]=[],W=(1.85-.16)/3;
  const NZ=[[.28,.52],[.72,.77],[.28,1.02],[.72,1.27],[.28,1.52],[.72,1.77]];
  for(let k=0;k<18;k++)for(const q of[0,1]){const i=k*2+q,side=q?1:-1,[u,y]=NZ[k%6],d=new THREE.Vector3(Math.sin(i*7.1)*.24,Math.sin(i*3.3)*.16-.10,-side).normalize();O.push(-3.98+Math.floor(k/6)*W+W*u+d.x*.03,y+d.y*.03,DOOR_Z+side*.572);D.push(d.x,d.y,d.z);S.push((i*.618)%1)}
  g.setAttribute('aO',new THREE.InstancedBufferAttribute(new Float32Array(O),3));g.setAttribute('aD',new THREE.InstancedBufferAttribute(new Float32Array(D),3));g.setAttribute('aS',new THREE.InstancedBufferAttribute(new Float32Array(S),1));g.instanceCount=36;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:this.time,uW:this.wind},vertexShader:`attribute vec3 aO,aD;attribute float aS;uniform float uT,uW;varying vec2 vU;varying float vS,vF;
   void main(){float x=position.x,l=(.40+.10*fract(aS*7.))*uW;vec3 p=aO+aD*x*l;vec3 v=normalize(cameraPosition-p);vec3 s=normalize(cross(aD,v));float w=mix(.020,.17,pow(x,.65));p+=s*position.y*w;p.y+=sin(uT*9.+aS*40.+x*3.)*.012*x;vU=vec2(x,position.y);vS=aS;vF=smoothstep(.22,.62,distance(cameraPosition,p));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float uT,uW;varying vec2 vU;varying float vS,vF;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){float x=vU.x,y=vU.y;float t=uT*4.2+vS*57.;vec2 q=vec2(x*2.2-t,y*(.9+x*1.6)+vS*31.);q.y+=(n(q*1.3+4.)-.5)*1.1*x;float a=n(q*vec2(1.2,1.6))*.55+n(q*vec2(2.7,3.4)+7.)*.30+n(q*vec2(6.,7.)+3.)*.15;a=smoothstep(.34,.86,a);
    float edge=1.-smoothstep(.15,1.,abs(y)+(n(vec2(x*5.-t*1.4,vS*9.+y))-.5)*.7*x);float puff=.55+.45*sin(uT*7.+vS*50.-x*5.);float along=smoothstep(0.,.05,x)*pow(1.-x,1.25);gl_FragColor=vec4(vec3(.985,1.,1.),min(.5,a*edge*along*puff*1.75)*vF*uW);}`});
  this.jets=new THREE.Mesh(g,m);this.jets.frustumCulled=false;this.jets.visible=false;this.scene.add(this.jets);
  const n=260,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([-3.1+(Math.random()-.5)*.9,.3+Math.random()*1.5,DOOR_Z+(Math.random()-.5)*.8],i*3);const d=new THREE.BufferGeometry();d.setAttribute('position',new THREE.BufferAttribute(a,3));this.dust=new THREE.Points(d,new THREE.PointsMaterial({color:0x6e7a80,size:.0042,transparent:true,opacity:0,depthWrite:false}));this.dust.visible=false;this.dust.frustumCulled=false;this.scene.add(this.dust);
 }
 /* 출구 너머: 라인 입구 시점을 그대로 보여 주는 창. 걸어 들어가면 실제 라인 화면과 겹쳐요 */
 private async buildPortal(tl:THREE.TextureLoader){
  const tall=this.el.clientWidth<this.el.clientHeight*.8,t=await tl.loadAsync(this.base+(tall?'line_tall.webp':'line_wide.webp'));t.colorSpace=THREE.SRGBColorSpace;
  this.portalU={map:{value:t},uTan:{value:new THREE.Vector2()},ar:tall?1000/2360:2520/1080,cw:tall?1000:2520,ch:tall?2360:1080};this.portalFit();
  const m=new THREE.ShaderMaterial({uniforms:this.portalU,vertexShader:'varying vec3 vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vD=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform sampler2D map;uniform vec2 uTan;varying vec3 vD;void main(){vec3 d=normalize(vD);float f=max(-d.x,.05);vec2 q=vec2(-d.z,d.y)/f;/* 사진보다 아래를 보면: 바닥의 그 자리를 타일 몇 장만큼 앞으로 옮겨서 읽어요. 그래야 아래쪽이 늘어나지 않고 타일이 이어져요 */float low=-uTan.y*.985;if(q.y<low){float h=1.62,F=h/-q.y,need=h/-low,G=F+ceil((need-F)/1.2)*1.2;q=vec2(q.x*F/G,-h/G);}vec2 uv=q/uTan*.5+.5;uv=1.-abs(1.-mod(uv,2.));gl_FragColor=texture2D(map,clamp(uv,vec2(.002),vec2(.998)));\n#include <colorspace_fragment>\n}',toneMapped:false,side:THREE.DoubleSide});
  if(this.dead)return;const p=new THREE.Mesh(new THREE.PlaneGeometry(9,9),m);p.position.set(-5.6,1.5,DOOR_Z);p.rotation.y=Math.PI/2;p.name='portal';this.scene.add(p);
 }
 private portalFit(){const p=this.portalU,f=THREE.MathUtils.degToRad(lineFov(p.cw,p.ch))/2;p.uTan.value.set(Math.tan(f)*p.ar,Math.tan(f))}
 /* ---------- 조작 */
 private input(){
  const c=this.renderer.domElement;let d:{x:number;y:number;m:number}|null=null;const ray=new THREE.Raycaster();
  /* 누를 수 있는 것: 차례가 된 옷, 에어샤워 문 */
  const hit=(e:PointerEvent):''|'item'|'door'=>{if(this.playing||!this.g.boot||this.stage!=='gown'&&this.stage!=='done')return'';const r=c.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),this.cam);
   if(this.stage==='gown'&&this.worn<6){const m=this.g[ITEMS[this.worn]].play;m.geometry.boundingSphere=null;if(ray.intersectObject(m).length)return'item'}
   return ray.intersectObject(this.doors[this.stage==='done'?1:0].leaf,true).length||this.stage==='done'?'door':''};
  c.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,m:0};c.setPointerCapture?.(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!d){if(e.pointerType==='mouse'){const h=hit(e);if((h==='item')!==this.hot||(h==='door')!==this.hotDoor){this.hot=h==='item';this.hotDoor=h==='door';c.style.cursor=h?'pointer':'grab';this.hooks.onHover(this.hot);this.glow()}}return}const k=this.cam.fov/this.el.clientHeight*Math.PI/180*1.1,dx=e.clientX-d.x,dy=e.clientY-d.y;d.m+=Math.abs(dx)+Math.abs(dy);d.x=e.clientX;d.y=e.clientY;this.hooks.onLook?.(Math.hypot(dx,dy)*k);this.look.tx=this.free()||this.stage==='done'?this.look.tx+dx*k*1.5:clamp(this.look.tx+dx*k,-1.5,1.5);this.look.ty=clamp(this.look.ty+dy*k,-.85,.6)});
  c.addEventListener('wheel',e=>{e.preventDefault();this.zoomBy(Math.exp(-e.deltaY*.0012))},{passive:false});c.addEventListener('dblclick',()=>{this.zoomTo=1});
  let pinch=0;const gap=(e:TouchEvent)=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  c.addEventListener('touchstart',e=>{if(e.touches.length===2){pinch=gap(e);d=null}},{passive:true});c.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch){const g=gap(e);this.zoomBy(g/pinch);pinch=g;d=null}},{passive:true});c.addEventListener('touchend',()=>{pinch=0},{passive:true});
  const up=(e:PointerEvent)=>{if(d&&d.m<7){const h=hit(e);if(h==='item')this.wear(this.worn);else if(h==='door'){if(this.stage==='done')this.enterLine();else if(this.worn>5)this.enterAir();else this.hooks.onHint?.('방진복을 다 입어야 문이 열려요')}}d=null};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{d=null});
 }
 /* 걷는 키. 재생·이동 중에는 받지 않아요 */
 private onKey=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(this.paused||/INPUT|TEXTAREA|SELECT/.test(t?.tagName??'')||t?.isContentEditable||e.ctrlKey||e.metaKey||e.altKey){this.keys.clear();return}const k=/^Key[WASD]$/.test(e.code)?e.code.slice(3).toLowerCase():e.key.startsWith('Arrow')?({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'} as Record<string,string>)[e.key]:e.key==='Shift'?'shift':'';if(!k)return;if(t?.getAttribute?.('role')==='slider'&&k!=='shift')return;if(e.type==='keyup')this.keys.delete(k);else{e.preventDefault();this.keys.add(k)}};
 private blur=()=>{this.keys.clear();this.stick.x=this.stick.y=0};
 private keyboard(){window.addEventListener('keydown',this.onKey);window.addEventListener('keyup',this.onKey);window.addEventListener('blur',this.blur)}
 free(){return this.stage==='gown'&&!this.playing}
 private glow(){const it=ITEMS[this.worn];for(const k of ITEMS){const m=this.g[k]?.play.material as THREE.MeshStandardMaterial;if(m)m.emissive.setScalar(this.hot&&k===it?.16:0)}for(const [i,d] of this.doors.entries())d.leaf.children.forEach(c=>{const m=(c as THREE.Mesh).material as THREE.MeshStandardMaterial;if(m.emissive)m.emissive.setScalar(this.hotDoor&&i===(this.stage==='done'?1:0)?.10:0)})}
 wear(i:number){if(this.playing||this.stage!=='gown'||i!==this.worn||i===5&&this.bootU<1||i>5||!this.g.boot)return;this.playing={i,t:0};this.goHome();this.setRun(true);this.hooks.onBusy(i)}
 /* 거울 앞으로 돌아가요. 도착해야 옷 입는 동작이 시작돼요 */
 private goHome(){this.home=this.at.length()<.03&&Math.abs(wrap(this.body3))<.05;this.dirY=wrap(this.dirY+this.look.x);this.look.x=this.look.tx=0;this.dirP+=this.look.y;this.look.y=this.look.ty=0;this.hot=this.hotDoor=false;this.glow()}
 zoomBy(k:number){this.hooks.onZoom?.();this.zoomTo=clamp(this.zoomTo*k,1,2.6)}
 /* ---------- 재생 바 */
 get lengths(){return this.lens}
 private setRun(on:boolean){if(this.run!==on){this.run=on}this.hooks.onRun(on&&(!!this.playing||this.cont))}
 play(){if(this.stage!=='gown'||!this.lens.length)return;if(this.worn>5)this.seek(0,0);this.cont=true;this.setRun(true)}
 resume(){if(this.playing)this.setRun(true)}
 pause(){this.cont=false;this.setRun(false)}
 /* 끌어서 찾는 동안은 시간이 흐르지 않아요 */
 hold(on:boolean){this.held=on}
 /* i번째 순서의 u(0~1) 지점으로. 앞 순서는 입은 상태, 뒤 순서는 아직 걸려 있는 상태가 돼요 */
 seek(i:number,u:number){
  if(this.stage!=='gown'||!this.lens.length)return;i=clamp(i,0,5);const t=clamp(u,0,.999)*this.lens[i];
  if(this.playing?.i!==i){
   this.cov.value.fill(0);this.flat.value=0;this.hair.visible=true;for(const it of ITEMS){const g=this.g[it];g.play.visible=true;g.worn.visible=false;g.play.layers.set(0);this.shape(it,0)}
   this.goHome();for(let k=0;k<i;k++)this.put(ITEMS[k]);this.bootU=i>4?1:0;this.worn=i;this.playing={i,t};this.hooks.onWorn(i);this.hooks.onBusy(i)}
  else this.playing.t=t;
 }
 skipGown(){if(this.stage!=='gown'||!this.g.boot)return;this.cont=false;this.wearAll();this.setRun(false)}
 skipAir(){
  if(this.stage!=='toAir'&&this.stage!=='air')return;this.wind.value=0;this.hooks.onAir(1);this.showerT=-1;this.avatar.visible=false;this.eye.set(-2.82,EYE,DOOR_Z);this.dirY=-Math.PI/2;this.dirP=0;
  this.doors[0].goal=this.doors[0].open=0;this.doors[1].goal=1;this.setStage('done');
 }
 wearAll(){for(const it of ITEMS){this.g[it].play.layers.set(0);this.put(it)}this.worn=6;this.playing=null;this.hooks.onWorn(6);this.hooks.onBusy(null)}
 private put(it:Item){const g=this.g[it];g.play.visible=false;g.worn.visible=true;if(it==='cap')this.hair.visible=false;if(it==='hood')this.g.cap.worn.visible=false;const n=ITEMS.indexOf(it);if(g.cv)this.cover(it,g.frames-1);if(n>=2)[0,1,2,3,4,5].forEach(k=>this.cov.value[k]=1);if(n===4)this.cov.value[6]=this.cov.value[7]=1;if(n===5)this.cov.value[9]=this.cov.value[10]=1}
 private cover(it:Item,f:number){const g=this.g[it];if(!g.cv)return;const a=Math.floor(f)*11,v=this.cov.value;for(let k=0;k<11;k++){let x=g.cv[a+k]/255;if(it==='suit'&&f<g.frames-3)x=Math.min(x,.97);v[k]=x}}
 reset(){this.worn=0;this.playing=null;this.cont=false;this.setRun(true);this.wind.value=0;this.showerT=-1;this.cov.value.fill(0);this.flat.value=0;this.hair.visible=true;for(const it of ITEMS){this.g[it].play.visible=true;this.g[it].worn.visible=false;this.g[it].play.layers.set(0);this.g[it].last=-1;this.shape(it,0)}this.doors.forEach(d=>{d.goal=d.open=0});this.avatar.visible=true;this.at.set(0,0,0);this.body3=0;this.home=true;this.setStage('gown');this.eye.set(0,EYE,.1);this.dirY=0;this.dirP=-.08;this.look.tx=this.look.ty=0;this.hooks.onWorn(0);this.hooks.onBusy(null)}
 private setStage(s:Stage){this.stage=s;this.zoomTo=1;this.stageT=this.t0=0;this.from.copy(this.eye);this.dirY=wrap(this.dirY+this.look.x);this.dirP=clamp(this.dirP+this.look.y,-1.2,1);this.fromY=this.dirY;this.fromP=this.dirP;this.look.x=this.look.y=this.look.tx=this.look.ty=0;this.hooks.onStage(s)}
 private t0=0;private fromY=0;private fromP=0;
 enterAir(jump=false){if(this.stage!=='gown')return;this.cont=false;if(this.worn<6||this.playing){this.wearAll();this.setRun(false)}this.setStage('toAir');if(jump||this.reduced)this.stageT=99}
 enterLine(){if(this.stage==='done')this.setStage('toLine')}
 /* 지금 있는 곳에서 라인까지 멈추지 않고 걸어가요 */
 toLine(){if(this.stage==='toLine'||this.stage==='express')return;if(this.stage==='done'){this.enterLine();return}this.cont=false;this.wind.value=0;this.showerT=-1;if(this.worn<6||this.playing)this.wearAll();this.setStage('express')}
 /* 라인에서 뒤로 걸어 나와요 */
 comeBack(to:'gown'|'air',inside=false){this.backTo=this.backGoal=to;this.sent=false;this.wind.value=0;this.showerT=-1;this.wearAll();this.setRun(false);this.avatar.visible=false;if(inside){this.setStage('back');this.stageT=1.42;return}this.eye.set(-4.8,EYE,DOOR_Z);this.dirY=-Math.PI/2;this.dirP=0;this.look.x=this.look.y=0;this.doors[1].open=this.doors[1].goal=1;this.doors[0].open=this.doors[0].goal=0;this.setStage('back')}
 /* 조작 안내에서 옷 쪽을 보게 */
 faceItems(){if(this.free()){this.goHome();this.facing=true}}
 private facing=false;
 /* ---------- 매 프레임 */
 private loop=(now:number)=>{if(this.dead)return;this.raf=requestAnimationFrame(this.loop);const raw=Math.max(0,(now-this.prev)/1000);this.prev=now;if(document.hidden||this.paused)return;this.step(Math.min(raw,.1)*(this.stage==='toLine'?1:this.speed));
  /* 느린 기기: 해상도를 낮춰 부드러움을 지켜요 */
  if(raw<.3){this.slow=this.slow*.97+raw*.03;if(this.slow>.042&&this.clock>4&&this.quality>.8){this.quality=Math.max(.8,this.quality*.9);this.slow=.02;this.resize();const rt=(this.mirror as any).getRenderTarget?.();rt?.setSize(Math.round(900*this.quality),Math.round(900*1.96/1.24*this.quality))}}
 };
 step(dt:number){
  this.clock+=dt;this.time.value=this.clock;this.stageT+=dt;
  if(this.playing){const P=this.playing,it=ITEMS[P.i],g=this.g[it],c=this.clips[it],T=(c.frames-1)/c.fps;if(this.run&&!this.held&&this.home)P.t+=dt;const f=Math.min(this.body(P.i,P.t)*c.fps,g.frames-1);this.shape(it,f);this.cover(it,f);
   if(it==='glove'){const on=P.t>GLOVE.in+CLIP-.2;g.play.visible=!on;g.worn.visible=on;if(on)this.cov.value[6]=this.cov.value[7]=1}
   /* 머리 위를 지나는 동안은 거울에서만 보여요 */
   g.play.layers.set(it==='cap'&&P.t>1.95||it==='hood'&&P.t>2.1||it==='mask'&&P.t>2?1:0);
   if(it==='cap'){this.flat.value=smooth(2.55,3.05,P.t)*.8;this.hair.visible=P.t<3.4}if(it==='hood')this.g.cap.worn.visible=P.t<=3.6;
   if(P.t>=this.lens[P.i]&&this.run&&!this.held&&this.home){this.put(it);g.play.layers.set(0);this.playing=null;this.worn=P.i+1;this.hooks.onWorn(this.worn);this.hooks.onBusy(null);if(this.worn>5)this.cont=false;this.setRun(this.cont)}}
  if(this.cont&&this.run&&!this.playing&&!this.held&&this.stage==='gown'&&this.worn<6)this.wear(this.worn);
  /* 부츠는 선반 아래에 있다가 차례가 되면 발 앞으로 */
  if(this.worn<5)this.bootU=0;else this.bootU=Math.min(1,this.bootU+dt*1.6);{const u=1-smooth(0,1,this.bootU);this.g.boot.play.position.set(.625*u,0,.19*u)}
  this.push.value=this.worn>2||this.playing?.i===2?.03:0;
  if(this.showerT>=0)this.showerT+=dt;
  this.walk(dt);if(this.avatar.visible)this.setPose(dt);this.camera(dt);this.fx(dt);
  for(const d of this.doors){d.open+=clamp(d.goal-d.open,-dt*1.25,dt*1.25);d.leaf.position.z=DOOR_Z+smooth(0,1,d.open)*.935;d.led.color.setHex(d.goal>.5?0x46ffac:0xff6a4d)}
  this.mirror.visible=this.stage==='gown'||this.stage==='toAir'&&this.stageT<3||this.stage==='express'&&this.stageT<2||this.stage==='back'&&this.stageT>1.2;
  if(this.floor)this.floor.visible=this.quality>.95&&(this.stage==='gown'||this.stage==='toAir'&&this.stageT<4||this.stage==='express'&&this.stageT<3||this.stage==='back');
  this.draw();this.tag();
 }
 private draw(){
  const P=this.playing,c=this.close;
  if(c&&P?.i===4&&this.stage==='gown'&&this.out<.5){const t=P.t-GLOVE.in,k=smooth(-.24,.16,t)*(1-smooth(CLIP-.20,CLIP+.22,t));
   c.sync(clamp(t,0,CLIP-.02),this.run&&!this.held&&!this.paused&&t>=0&&t<CLIP-.05,this.speed);
   if(k>.001){c.render(this.renderer,this.scene,this.cam,k,clamp(t/CLIP,0,1),this.zoom);return}}
  else c?.sync(0,false,1);
  this.drawPip();this.renderer.render(this.scene,this.cam);
 }
 /* 에어샤워 동안 내 모습을 밖에서 본 작은 화면. 자리는 화면의 .gown-pip 상자가 정해요 */
 pip:HTMLCanvasElement|null=null;private pipCam=new THREE.PerspectiveCamera(30,1,.1,8);
 private drawPip(){
  const el=this.pip,R=this.renderer;if(!el||this.stage!=='air')return;const r=Math.min(devicePixelRatio||1,2),w=el.clientWidth,h=el.clientHeight,k=R.getPixelRatio(),W=Math.round(w*r),H=Math.round(h*r);if(!w||!this.el.clientWidth)return;if(el.width!==W||el.height!==H){el.width=W;el.height=H}
  /* 큰 화면을 그리기 전에 한쪽 구석에 그려서 작은 그림판으로 옮겨요 */
  const C=this.pipCam,A=this.avatar.position,an=-Math.PI/2+(this.reduced?.3:Math.sin(this.stageT*.62)*.85)+this.avatar.rotation.y+Math.PI/2,vw=w*r/k,vh=h*r/k;C.layers.set(2);C.aspect=w/h;C.position.set(A.x+Math.sin(an)*4.3,1.35,A.z+Math.cos(an)*4.3);C.lookAt(A.x,.99,A.z);C.updateProjectionMatrix();
  const bg=this.scene.background;this.scene.background=PIP;R.setViewport(0,0,vw,vh);R.setScissor(0,0,vw,vh);R.setScissorTest(true);R.render(this.scene,C);R.setScissorTest(false);R.setViewport(0,0,this.el.clientWidth,this.el.clientHeight);this.scene.background=bg;
  const c=R.domElement;el.getContext('2d')!.drawImage(c,0,c.height-H,W,H,0,0,W,H);
 }
 private sent=false;
 /* 옷을 다시 걸어 두기 */
 private undress(){this.worn=0;this.playing=null;this.cov.value.fill(0);this.flat.value=0;this.hair.visible=true;for(const it of ITEMS){const g=this.g[it];g.play.visible=true;g.worn.visible=false;g.play.layers.set(0);g.last=-1;this.shape(it,0)}this.hooks.onWorn(0);this.hooks.onBusy(null)}
 private walk(dt:number){
  let mx=0,mz=0,run=false;const K=this.keys,S=this.stick,L=this.look;
  if(this.stage==='gown'&&!this.playing){
   mx=+K.has('d')-+K.has('a')+S.x;mz=+K.has('w')-+K.has('s')+S.y;const n=Math.hypot(mx,mz);if(n>.08)this.facing=false;run=K.has('shift')||n>1.35&&!K.size;
   if(this.facing)this.homeward(dt);
   else if(n>.08){const k=Math.min(1,n)/n,v=(run?3.1:1.7)*dt,h=this.dirY+L.x,sx=(Math.sin(h)*mz-Math.cos(h)*mx)*k*v,sz=(Math.cos(h)*mz+Math.sin(h)*mx)*k*v,x0=this.at.x,z0=this.at.z;
    const wall=x0+sx<-1.72&&Math.abs(this.at.z-DOOR_Z)<.3,shut=wall&&this.doors[0].open<.7;
    if(!shut&&canWalk(x0+sx,z0))this.at.x+=sx;if(canWalk(this.at.x,z0+sz))this.at.z+=sz;
    const moved=Math.hypot(this.at.x-x0,this.at.z-z0);this.pace(moved,run,mz<-.1);this.walkAmt+=((moved>1e-4?1:0)-this.walkAmt)*Math.min(1,dt*8);if(moved>1e-4)this.hooks.onWalk?.(moved,run);
    if(shut&&this.worn<6&&this.clock>this.blockT){this.blockT=this.clock+3;this.hooks.onHint?.('방진복을 다 입어야 문이 열려요')}
    this.home=false}
   else this.walkAmt+=(0-this.walkAmt)*Math.min(1,dt*9);
   if(!this.facing){const tilt=n>.08?Math.atan2(-mx,Math.max(.35,Math.abs(mz)))*(mz<-.1?-.6:.6):0,h=wrap(this.dirY+L.x+tilt-this.body3);if(Math.abs(h)>.7||n>.08)this.body3+=h*Math.min(1,dt*7)}
   /* 다 입고 문 앞에 서면 문이 열리고, 들어서면 에어샤워가 시작돼요 */
   if(!this.facing)this.doors[0].goal=this.worn>5&&this.at.x<-.95&&Math.abs(this.at.z-DOOR_Z)<.55?1:0;
   if(this.at.x<-2.35){this.setStage('toAir');this.stageT=this.t0=4.15;this.from.set(-1.35,EYE,DOOR_Z)}
  }else if(this.stage==='gown'){if(!this.home)this.homeward(dt);else this.walkAmt+=(0-this.walkAmt)*Math.min(1,dt*9)}
  else{this.walkAmt*=1-Math.min(1,dt*8);if(this.stage==='done'&&this.stageT>.9&&(K.has('w')||S.y>.4))this.enterLine()}
  if(this.stage==='gown'||this.stage==='toAir'&&this.stageT<2||this.stage==='express'){this.avatar.position.set(this.at.x,0,this.at.z);this.avatar.rotation.y=this.body3}
 }
 private homeward(dt:number){
  const d=Math.hypot(this.at.x,this.at.z),v=Math.min(d,dt*(this.reduced?99:Math.max(1.4,d*2.6)));if(d>1e-4){this.at.x-=this.at.x/d*v;this.at.z-=this.at.z/d*v}this.pace(v,d>1.4);this.walkAmt+=((d>.05?1:0)-this.walkAmt)*Math.min(1,dt*9);this.body3+=wrap(-this.body3)*Math.min(1,dt*7);
  if(d<.02&&Math.abs(wrap(this.body3))<.04){this.at.set(0,0,0);this.body3=0;this.home=true}
 }
 /* 갱의실 시점: 1인칭 · 뒤에서 · 앞에서. 밖에서 볼 때 끌면 몸을 가운데 두고 돌아요 */
 view:'first'|'third'|'front'='first';private out=0;private spot=new THREE.Vector3(0,1.5,-1.6);private gaze=new THREE.Vector3(0,1.1,0);
 setView(v:'first'|'third'|'front'){if(this.view===v)return;this.view=v;this.look.x=this.look.y=this.look.tx=this.look.ty=0}
 private outside(dt:number){
  const on=this.stage==='gown'&&this.view!=='first';this.out+=((on?1:0)-this.out)*(this.reduced?1:1-Math.exp(-dt*6));if(this.stage!=='gown')this.out=0;
  /* 머리와 모자는 거울 속에만 그려요. 밖에서 볼 때는 같이 그려요 */
  if(this.out>.4)this.cam.layers.enable(1);else this.cam.layers.disable(1);
  if(this.out<.004)return;
  const back=this.view==='third',a=this.body3+(back?Math.PI-.32:.0)-this.look.x,tall=this.cam.aspect<1,d=back?(tall?1.72:1.5):(tall?1.8:1.62),y=clamp((back?1.72:1.32)-this.look.y*1.1,.35,2.15);
  const to=new THREE.Vector3(clamp(this.at.x+Math.sin(a)*d,-2,2),y,clamp(this.at.z+Math.cos(a)*d,-1.8,1.84)),see=new THREE.Vector3(this.at.x+(back?Math.sin(this.body3)*.35:0),back?1.2:1.12,this.at.z+(back?Math.cos(this.body3)*.35:0)),k=this.reduced?1:1-Math.exp(-dt*9);
  this.spot.lerp(to,k);this.gaze.lerp(see,k);
  const u=smooth(0,1,this.out),dir=new THREE.Vector3();this.cam.getWorldDirection(dir);const p=this.cam.position.clone().lerp(this.spot,u),g=this.cam.position.clone().addScaledVector(dir,1.5).lerp(this.gaze,u);this.cam.position.copy(p);this.cam.lookAt(g);
  const fov=THREE.MathUtils.lerp(this.cam.fov,tall?72:back?62:67,u)/Math.max(1,1+(this.zoom-1)*u);this.cam.fov=fov;this.cam.updateProjectionMatrix();
 }
 private camera(dt:number){
  /* 입는 부위로 다가갔다가 빠져나오기 + 직접 확대 */
  {const P=this.playing;let n=0,a=0;if(P&&this.stage==='gown'&&!this.reduced){const it=ITEMS[P.i],L=this.lens[P.i],e=it==='glove'?.45:.9,w=smooth(0,e,P.t)*(1-smooth(L-Math.min(.8,e+.1),L,P.t));n=NEAR[it][0]*w;a=w;this.aim=NEAR[it][1]}
   const k=1-Math.exp(-dt*10);this.near+=(n-this.near)*k;this.zoom+=(this.zoomTo-this.zoom)*k;this.aimW+=(a-this.aimW)*k;
   const fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(this.baseFov)/2)*(1-this.near)/this.zoom));if(Math.abs(fov-this.cam.fov)>.002){this.cam.fov=fov;this.cam.updateProjectionMatrix()}}
  const L=this.look,k=1-Math.exp(-dt*9);L.x+=(L.tx-L.x)*k;L.y+=(L.ty-L.y)*k;const goal=new THREE.Vector3(),damp=1-Math.exp(-dt*7);let yaw=0,pitch=-.08,rate=damp;
  if(this.stage==='gown'){
   const h=(this.pack.json.bones as string[]).indexOf('Head'),r=this.pack.json.rest[h],m=this.bones[h].matrixWorld,f=new THREE.Vector3(0,0,1).transformDirection(m);
   const c=Math.cos(this.body3),q=Math.sin(this.body3),put=()=>{const x=goal.x,z=goal.z;goal.set(this.at.x+x*c+z*q,goal.y,this.at.z-x*q+z*c)};
   if(this.playing||this.facing){goal.set(0-r[0],1.675-r[1],.10-r[2]).applyMatrix4(m);const hy=Math.atan2(f.x,f.z),hp=Math.asin(clamp(f.y,-1,1));yaw=hy*.22;pitch=(this.cam.aspect<1?-.12:-.19)+(this.playing?clamp(hp,-.9,.3)*.07:-.10);{const a=this.aimW;yaw*=1-a*.6;pitch+=(this.aim-pitch)*a*.75}if(!this.home){yaw=0;pitch=-.12}else if(this.facing){const g=TAGS[Math.min(this.worn,5)];yaw=Math.atan2(g[0],g[2]-.1);pitch=-Math.atan2(EYE-g[1],Math.hypot(g[0],g[2]-.1))}put();rate=1-Math.exp(-dt*(this.home?6:9));
    if(this.facing&&this.home&&Math.abs(wrap(yaw-this.dirY))<.02)this.facing=false}
   else{goal.set(0,EYE+Math.sin(this.walkPh*Math.PI*4)*.014*this.walkAmt,.10);put();yaw=this.dirY;pitch=this.dirP;rate=1-Math.exp(-dt*22)}
  }else if(this.stage==='toAir'){
   /* 돌아서 → 문 앞 → 안으로 */
   const t=this.stageT,a=this.t0?smooth(this.t0,this.t0+.7,t):smooth(.1,1.7,t),b=smooth(.9,2.9,t),c=smooth(3.0,4.9,t);yaw=this.fromY+wrap(-Math.PI/2-this.fromY)*a;pitch=THREE.MathUtils.lerp(this.fromP,-.04,a);goal.set(THREE.MathUtils.lerp(THREE.MathUtils.lerp(this.from.x,-1.35,b),-2.82,c),EYE,THREE.MathUtils.lerp(this.from.z,DOOR_Z,smooth(.4,2.4,t)));const v=(b>0&&b<1||c>0&&c<1)?1:0;goal.y+=Math.sin(t*9.2)*.012*v;goal.z+=Math.sin(t*4.6)*.010*v;rate=1-Math.exp(-dt*12);
   if(t>.9)this.avatar.visible=false;this.doors[0].goal=t>1.7&&t<4.7?1:0;
   if(t>5){if(t>50){this.eye.set(-2.82,EYE,DOOR_Z);this.dirY=-Math.PI/2;this.doors[0].open=0}this.at.set(0,0,0);this.body3=0;this.avatar.visible=true;this.avatar.position.set(-2.72,0,DOOR_Z);this.avatar.rotation.y=-Math.PI/2;this.blob.visible=true;this.showerT=0;this.setStage('air')}
  }else if(this.stage==='air'){
   const t=this.stageT,w=smooth(.8,1.6,t)*(1-smooth(BLOW+.6,BLOW+1.4,t)),turn=this.reduced?0:Math.sin((t-1)*.75)*.55*w;yaw=-Math.PI/2+turn;pitch=-.10*w-.04;this.avatar.rotation.y=-Math.PI/2+turn*.8;goal.set(-2.82,EYE-.01,DOOR_Z);if(!this.reduced&&w>0){goal.y+=Math.sin(t*37)*.0011*w;goal.z+=Math.sin(t*29)*.0011*w}
   this.wind.value=w;this.hooks.onAir(clamp((t-1)/BLOW,0,1));if(t>BLOW+1.6){this.doors[1].goal=1;this.wind.value=0;this.setStage('done')}
  }else if(this.stage==='done'){yaw=-Math.PI/2;pitch=-.0;goal.set(-2.82,EYE,DOOR_Z);if(this.stageT>1&&this.showerT>9)this.avatar.visible=false}
  else if(this.stage==='express'){
   /* 문 두 개를 지나 라인까지 한 번에 */
   const t=this.stageT,a=smooth(0,1.1,t),x0=this.from.x,b=smooth(.5,2.0,t),X=x0>-1.4?THREE.MathUtils.lerp(x0,-1.4,b):x0,go=smooth(1.7,4.6,t);yaw=this.fromY+wrap(-Math.PI/2-this.fromY)*a;pitch=THREE.MathUtils.lerp(this.fromP,0,a);goal.set(THREE.MathUtils.lerp(X,-4.80,go),EYE+Math.sin(t*9.2)*.012*(go<1?1:0),THREE.MathUtils.lerp(this.from.z,DOOR_Z,smooth(.3,1.8,t)));rate=1-Math.exp(-dt*14);
   if(t>.6)this.avatar.visible=false;this.doors[0].goal=goal.x>-3.1&&t>.5?1:0;this.doors[1].goal=t>1.5?1:0;if(t>4.75&&this.hooks.lineReady?.()!==false&&!this.sent){this.sent=true;this.hooks.onArrive()}}
  else if(this.stage==='back'){
   const t=this.stageT,toAir=this.backTo==='air',c=smooth(0,toAir?1.8:2.6,t);
   if(toAir){yaw=-Math.PI/2;pitch=0;goal.set(THREE.MathUtils.lerp(-4.8,-2.82,c),EYE+Math.sin(t*8)*.008*(c<1?1:0),DOOR_Z);this.doors[1].goal=t>1.1?0:1;rate=1-Math.exp(-dt*14);if(t>2.3){this.avatar.visible=true;this.avatar.position.set(-2.72,0,DOOR_Z);this.avatar.rotation.y=-Math.PI/2;this.showerT=0;this.setStage('air')}}
   else{const g=smooth(2.0,3.8,t);yaw=-Math.PI/2+Math.PI/2*smooth(1.9,3.7,t);pitch=-.10*g;goal.set(THREE.MathUtils.lerp(THREE.MathUtils.lerp(-4.8,-1.35,c),0,g),EYE+Math.sin(t*8)*.008*(t<3.7?1:0),THREE.MathUtils.lerp(DOOR_Z,.1,g));this.doors[0].goal=t>.2&&t<3.2?1:0;this.doors[1].goal=t>1?0:1;rate=1-Math.exp(-dt*14);
    if(t>1.1&&this.worn>5)this.undress();if(t>1.4){this.avatar.visible=true;this.at.set(0,0,0);this.body3=0}if(t>4.0){this.home=true;this.setStage('gown');this.hooks.onBack?.()}}}
  else{const t=this.stageT,c=smooth(0,2.1,t);this.avatar.visible=false;yaw=-Math.PI/2;pitch=0;goal.set(-2.82-c*1.98,EYE+Math.sin(t*9.2)*.010*(c>0&&c<1?1:0),DOOR_Z);rate=1-Math.exp(-dt*14);if(t>1.9&&this.hooks.lineReady?.()!==false&&!this.sent){this.sent=true;this.hooks.onArrive()}}
  if(this.stage!=='toLine'&&this.stage!=='express')this.sent=false;this.eye.lerp(goal,rate);if(this.stage==='toAir'||this.stage==='express'||this.stage==='back'){this.dirY=yaw;this.dirP=pitch}else if(!(this.stage==='gown'&&!this.playing&&!this.facing)){this.dirY+=wrap(yaw-this.dirY)*damp;this.dirP+=(pitch-this.dirP)*damp}
  const y=this.dirY+L.x,p=clamp(this.dirP+L.y,-1.3,1.1);this.cam.position.copy(this.eye);this.cam.lookAt(this.eye.x+Math.sin(y)*Math.cos(p),this.eye.y+Math.sin(p),this.eye.z+Math.cos(y)*Math.cos(p));
  this.outside(dt);
  this.sun.position.set(this.avatar.position.x+1.1,3.4,this.avatar.position.z+1.5);this.sun.target.position.set(this.avatar.position.x,.9,this.avatar.position.z);
 }
 private fx(dt:number){
  const w=this.wind.value;this.jets.visible=this.dust.visible=w>.01;if(w<=.01)return;(this.dust.material as THREE.PointsMaterial).opacity=.5*w*(1-smooth(5,9,this.stageT));
  const a=this.dust.geometry.getAttribute('position') as THREE.BufferAttribute;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.5+i%7*.09);if(y<.02)y=.4+Math.random()*1.4;a.setXYZ(i,a.getX(i)+Math.sin(this.clock*5+i)*dt*.12,y,a.getZ(i)+Math.cos(this.clock*6+i*2)*dt*.14)}a.needsUpdate=true;
 }
 private tagP=new THREE.Vector3();
 private tag(){
  if(this.stage!=='gown'||this.playing||this.worn>5){this.hooks.onTag(0,0,false);return}
if(this.worn===5&&this.bootU<1){this.hooks.onTag(0,0,false);return}const v=this.tagP.fromArray(TAGS[this.worn]).applyMatrix4(this.cam.matrixWorldInverse),W=this.el.clientWidth,H=this.el.clientHeight,behind=v.z>-.05,k=1/Math.max(.05,Math.abs(v.z)),t=Math.tan(this.cam.fov*Math.PI/360);
  /* 화면 밖에 있으면 가장자리에 붙어서 어느 쪽인지 알려 줘요 */
  let x=v.x*k/t/this.cam.aspect,y=v.y*k/t;if(behind){const m=Math.max(Math.abs(x),Math.abs(y),.01);x=x/m*3;y=-Math.abs(y/m)-.6}
  const px=(x*.5+.5)*W,py=(.5-y*.5)*H,phone=W<700,bx=clamp(px,phone?56:72,W-(phone?56:72)),by=clamp(py,phone?120:136,H-(phone?424:px>W*.42?Math.min(148,H*.3):Math.min(288,H*.42)));this.hooks.onTag(bx,by,true,Math.abs(bx-px)+Math.abs(by-py)>2?Math.atan2(py-by,px-bx):null);
 }
 dispose(){this.close?.dispose();this.dead=true;window.removeEventListener('keydown',this.onKey);window.removeEventListener('keyup',this.onKey);window.removeEventListener('blur',this.blur);cancelAnimationFrame(this.raf);this.ro.disconnect();this.scene.traverse(o=>{const m=o as THREE.Mesh;m.geometry?.dispose?.();const a=m.material;(Array.isArray(a)?a:a?[a]:[]).forEach((x:any)=>{for(const k of['map','normalMap','lightMap'])x[k]?.dispose?.();x.dispose?.()})});this.scene.environment?.dispose();(this.mirror as any)?.dispose?.();(this.floor as any)?.dispose?.();this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove()}
}
