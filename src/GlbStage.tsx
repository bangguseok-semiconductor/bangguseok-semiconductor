import {useEffect,useRef,useState} from 'react';
import {uiZoom} from './uiZoom';
import {setStageCapture} from './stageCapture';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createCameraRig} from './viewOptions';
import {createPartFrames,pickAt} from './partFrames';
import {normName,type GlbPart,type Interaction} from './glbLessons';
import {photoStage} from './fabscope/engine/photo/stage';
import {weather} from './fabscope/engine/photo/weather';

/* 블렌더 단계별 모형(.glb) 캔버스
   - 단계(src)를 바꿔도 캔버스는 그대로 두고 모형만 갈아 끼워요
   - 애니메이션: once = 한 번 재생 후 마지막 장면 유지 · loop = 되풀이 · none = 정지 장면
   - 부품을 누르면 이름표 + 주황 강조, 왼쪽 패널에 설명(onPick)
   - 회로 학습(interact)은 예시 애니메이션 대신 스위치를 직접 눌러 상태를 바꿔요 */
export type PlayState='loading'|'playing'|'paused'|'done'|'static'|'error';
export type CircuitState={closed:boolean;high:boolean;a:boolean;b:boolean};
export type CircuitKey=keyof CircuitState;
type Props={src:string;label:string;play:'once'|'loop'|'none';paused:boolean;replay:number;reset:number;parts:GlbPart[];
 interact?:Interaction;circuit?:CircuitState;demo?:number;clear?:number;focus?:{part:GlbPart;n:number}|null;onParts?:(p:GlbPart[])=>void;onShot?:(part:GlbPart,url:string)=>void;onToggle?:(k:CircuitKey)=>void;onState?:(s:PlayState)=>void;progress?:{current:HTMLElement|null};seek?:{current:((p:number)=>void)|null};onPick?:(p:GlbPart|null)=>void};

const Q_ON=new THREE.Quaternion(0,0,0,1),Q_OFF=new THREE.Quaternion(0,0,0.3193088,0.9476507);
const LEVERS:Record<string,CircuitKey>={'switch a lever':'closed','signal switch lever':'high','input a lever':'a','input b lever':'b'};
const ACCENT=new THREE.Color(0xf2862b);

type Live={root:THREE.Object3D|null;mixer:THREE.AnimationMixer|null;actions:THREE.AnimationAction[];play:Props['play'];demo:boolean;size:number;
 partOf:Map<THREE.Object3D,GlbPart>;groups:Map<GlbPart,THREE.Object3D[]>;nodes:Map<string,THREE.Object3D>;hover:GlbPart|null;sel:GlbPart|null;tinted:{mesh:THREE.Mesh;mat:THREE.Material|THREE.Material[]}[]};

export function GlbStage(p:Props){
 const host=useRef<HTMLDivElement>(null),props=useRef(p);props.current=p;
 const[status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
 const api=useRef<{focus:(p:GlbPart)=>void;deselect:()=>void;load:(src:string)=>void;replay:()=>void;reset:()=>void;demo:()=>void;apply:()=>void;pause:(on:boolean)=>void}|null>(null);

 useEffect(()=>{
  const el=host.current;if(!el)return;
  /* 사진 같은 무대(재질 · 그림자 · 바닥 반사 · 색 보정)를 공정 화면과 함께 써요 */
  let rev=0;const canvas=document.createElement('canvas'),photo=photoStage(canvas,()=>{rev++});
  if(!photo){setStatus('error');props.current.onState?.('error');return}
  el.appendChild(canvas);const scene=photo.scene,holder=new THREE.Group();scene.add(holder);scene.traverse(o=>{if((o as THREE.Light).isLight)o.layers.enableAll()});
  const camera=new THREE.PerspectiveCamera(32,1,0.01,1000);
  const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.enablePan=true;controls.screenSpacePanning=true;
  const homeCam=new THREE.Vector3(),homeTarget=new THREE.Vector3();
  const rig=createCameraRig(camera,controls.target,()=>homeCam);let orbiting=false;
  controls.addEventListener('start',()=>{orbiting=true});controls.addEventListener('end',()=>{orbiting=false});controls.addEventListener('change',()=>{if(orbiting)rig.cancel()});
  const frames=createPartFrames(el);
  const reduce=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L:Live={root:null,mixer:null,actions:[],play:'none',demo:false,size:1,partOf:new Map(),groups:new Map(),nodes:new Map(),hover:null,sel:null,tinted:[]};
  const loader=new GLTFLoader();let loadId=0,frame=0,lastT=performance.now();
  const state=(s:PlayState)=>props.current.onState?.(s);

  /* 고른 부품을 주황빛으로 살짝 물들여요(원래 재질은 보관했다가 되돌림) */
  const untint=()=>{rev++;for(const t of L.tinted)t.mesh.material=t.mat;L.tinted=[]};
  const tint=(part:GlbPart|null)=>{untint();if(!part)return;for(const o of L.groups.get(part)??[])o.traverse(x=>{const m=x as THREE.Mesh;if(!m.isMesh)return;const orig=m.material;
   const mk=(mat:THREE.Material)=>{const c=mat.clone() as THREE.MeshStandardMaterial;c.onBeforeCompile=mat.onBeforeCompile;c.customProgramCacheKey=mat.customProgramCacheKey;c.defines={...(mat as THREE.MeshStandardMaterial).defines};if(c.emissive){c.emissive=c.emissive.clone().lerp(ACCENT,.55);c.emissiveIntensity=Math.max(c.emissiveIntensity??1,.55)}else if((c as unknown as {color?:THREE.Color}).color)(c as unknown as {color:THREE.Color}).color.lerp(ACCENT,.4);return c};
   m.material=Array.isArray(orig)?orig.map(mk):mk(orig);L.tinted.push({mesh:m,mat:orig})})};
  /* 부품만 따로 찍은 작은 이미지 (왼쪽 '기계 설명'에 보여줘요) — 레이어 1에 올려 그 부품만 그려요 */
  let shotR:THREE.WebGLRenderer|null=null,shotEnv:THREE.Texture|null=null;const shotCam=new THREE.PerspectiveCamera(30,1.4,0.01,1000);shotCam.layers.set(1);
  const shoot=(part:GlbPart)=>{const g=L.groups.get(part);if(!g?.length||!props.current.onShot)return;
   try{if(!shotR){shotR=new THREE.WebGLRenderer({antialias:true,alpha:true});shotR.setPixelRatio(1);shotR.setSize(560,400,false);shotR.outputColorSpace=THREE.SRGBColorSpace;shotR.toneMapping=THREE.ACESFilmicToneMapping;const pm=new THREE.PMREMGenerator(shotR);shotEnv=pm.fromScene(new RoomEnvironment(),0.04).texture;pm.dispose()}
    const box=new THREE.Box3();for(const o of g){o.updateMatrixWorld(true);box.expandByObject(o)}if(box.isEmpty())return;
    const c=box.getCenter(new THREE.Vector3()),r=box.getSize(new THREE.Vector3()).length()/2||1;
    const dir=camera.position.clone().sub(controls.target).normalize();const dist=r/Math.sin(THREE.MathUtils.degToRad(15))*1.05;
    shotCam.position.copy(c).addScaledVector(dir,dist);shotCam.near=dist/100;shotCam.far=dist*10;shotCam.lookAt(c);shotCam.updateProjectionMatrix();
    for(const o of g)o.traverse(x=>x.layers.enable(1));const env=scene.environment;scene.environment=shotEnv;
    shotR.render(scene,shotCam);const url=shotR.domElement.toDataURL('image/png');
    scene.environment=env;for(const o of g)o.traverse(x=>x.layers.disable(1));
    props.current.onShot(part,url)}catch{}};
  const select=(part:GlbPart|null)=>{L.sel=part;if(part)shoot(part);tint(part);props.current.onPick?.(part)};

  /* 회로: 지금 상태를 모형에 반영 (스위치 각도 · 램프 · 화살표 · 진리표) */
  const show=(name:string,on:boolean)=>{rev++;const o=L.nodes.get(name);if(o)o.scale.setScalar(on?1:0)};
  const apply=()=>{const kind=props.current.interact,c=props.current.circuit;if(!kind||!c||L.demo||!L.root)return;
   for(const [n,k] of Object.entries(LEVERS)){const o=L.nodes.get(n);if(o)o.quaternion.copy(c[k]?Q_ON:Q_OFF)}
   if(kind==='switch'){show('lamp glow',c.closed);for(const [n,o] of L.nodes)if(/^current arrow \d+ orientation$/.test(n))o.children.forEach(ch=>ch.scale.setScalar(c.closed?1:0))}
   if(kind==='signal'){show('signal high',c.high);show('signal low',!c.high)}
   if(kind==='and'){show('output y glow',c.a&&c.b);const row=(c.a?2:0)+(c.b?1:0);for(let i=0;i<4;i++)show('truth highlight '+i,i===row)}
  };

  /* 좌우 패널이 캔버스 위에 떠 있어서, 실제로 보이는 가운데 영역에 맞춰 모형을 놓아요 */
  /* 휴대폰에선 패널이 아래 시트라서, 시트 위로 보이는 영역에 맞춰 모형을 올려요 */
  let vis={l:0,r:0,b:0,t:0},visTick=0;
  const measure=()=>{const W=el.clientWidth||1,H=el.clientHeight||1;const b=el.getBoundingClientRect();
   const side=(id:string)=>{const p=document.getElementById(id);if(!p)return null;const r=p.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(p).display!=='none'?r:null};
   const lp=side('shell-panel-left'),rp=side('shell-panel-right'),z=uiZoom();
   if(window.innerWidth<=600){const p=lp??rp;return {l:0,r:0,t:112,b:p?Math.max(0,Math.min(H*.8,(b.bottom-p.top)/z)):0}}
   return {l:Math.max(0,Math.min(W/2,lp?(lp.right-b.left)/z:0)),r:Math.max(0,Math.min(W/2,rp?(b.right-rp.left)/z:0)),b:0,t:0}};
  const applyView=()=>{const W=el.clientWidth||1,H=el.clientHeight||1;const cx=vis.l+(W-vis.l-vis.r)/2;camera.setViewOffset(W,H,W/2-cx,(vis.b-vis.t)/2,W,H);camera.updateProjectionMatrix()};
  let floorY=0;
  const fit=(root:THREE.Object3D)=>{
   const box=new THREE.Box3();const grow=()=>{root.updateMatrixWorld(true);box.union(new THREE.Box3().setFromObject(root))};
   grow();if(L.mixer&&L.actions.length){const dur=Math.max(...L.actions.map(a=>a.getClip().duration));for(const a of L.actions)a.play();L.mixer.setTime(dur);grow();L.mixer.setTime(0);for(const a of L.actions)a.stop()}
   const size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),r=size.length()/2||1;L.size=r;
   vis=measure();applyView();
   const W=el.clientWidth||1,H=el.clientHeight||1,vh=THREE.MathUtils.degToRad(camera.fov/2),vw=Math.atan(Math.tan(vh)*Math.max(.4,(W-vis.l-vis.r-48)/H)),vv=Math.atan(Math.tan(vh)*Math.max(.3,(H-vis.b-vis.t-24)/H));
   const dist=r/Math.sin(Math.min(vv,vw))*1.08;
   floorY=box.min.y-.004;rev++;homeTarget.copy(center);homeCam.copy(center).add(new THREE.Vector3(0.62,0.42,0.9).normalize().multiplyScalar(dist));
   camera.near=dist/100;camera.far=dist*20;camera.updateProjectionMatrix();
   camera.position.copy(homeCam);controls.target.copy(homeTarget);controls.minDistance=r*0.25;controls.maxDistance=dist*3;controls.update();
  };
  const start=()=>{const {play}=L;if(!L.mixer||!L.actions.length||play==='none'||props.current.interact){state('static');return}
   for(const a of L.actions){a.reset();a.setLoop(play==='loop'?THREE.LoopRepeat:THREE.LoopOnce,play==='loop'?Infinity:1);a.clampWhenFinished=true;a.play()}
   if(reduce&&play==='once'){const dur=Math.max(...L.actions.map(a=>a.getClip().duration));L.mixer.setTime(dur);state('done');return}
   if(reduce){L.mixer.timeScale=0;state('paused');return}
   L.mixer.timeScale=props.current.paused?0:1;state(props.current.paused?'paused':'playing')};

  const dispose=(root:THREE.Object3D)=>{untint();root.traverse(o=>{const m=o as THREE.Mesh;m.geometry?.dispose?.();const mat=m.material as THREE.Material|THREE.Material[]|undefined;(Array.isArray(mat)?mat:mat?[mat]:[]).forEach(x=>{for(const v of Object.values(x))if(v instanceof THREE.Texture)v.dispose();x.dispose()})})};
  const load=(src:string)=>{const id=++loadId;setStatus('loading');state('loading');
   loader.load(src,gltf=>{if(id!==loadId||disposed)return;
    if(L.root){holder.remove(L.root);dispose(L.root)}L.mixer?.stopAllAction();
    /* 모형마다 크기가 달라서, 무대에 맞는 크기로 맞춰요 */
    const root=gltf.scene,raw=new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3()).length()||1;weather(root);holder.scale.setScalar(3.6/raw);L.root=root;holder.add(root);holder.updateMatrixWorld(true);L.sel=null;L.hover=null;L.tinted=[];props.current.onPick?.(null);
    /* 부품 규칙: 바깥쪽부터 내려가며 처음 맞는 규칙을 그 가지에 적용 */
    L.partOf=new Map();L.groups=new Map();L.nodes=new Map();
    const parts=props.current.parts;
    const walk=(o:THREE.Object3D,inherited:GlbPart|null)=>{const n=normName(o.name||'');if(n&&!L.nodes.has(n))L.nodes.set(n,o);
     /* 안쪽에 더 구체적인 규칙이 있으면 그쪽이 우선 (예: 덮개 안의 제어부) */
     let part=inherited;const own=n?parts.find(q=>q.match.test(n)):undefined;
     if(own&&own!==inherited){part=own;const g=L.groups.get(own)??[];g.push(o);L.groups.set(own,g)}
     if(part)L.partOf.set(o,part);o.children.forEach(c=>walk(c,part))};
    root.children.forEach(c=>walk(c,null));
    props.current.onParts?.(parts.filter(q=>L.groups.has(q)));
    L.mixer=new THREE.AnimationMixer(root);L.actions=gltf.animations.map(c=>L.mixer!.clipAction(c));L.play=props.current.play;L.demo=false;
    L.mixer.addEventListener('finished',()=>{if(L.actions.every(a=>!a.isRunning())){if(L.demo){L.demo=false;L.mixer?.stopAllAction();apply()}state('done')}});
    fit(root);apply();start();setStatus('ready');
   },undefined,()=>{if(id===loadId&&!disposed){setStatus('error');state('error')}})};

  let press:{x:number;y:number}|null=null;
  const hitPart=(e:{clientX:number;clientY:number})=>{if(!L.root)return {part:null as GlbPart|null,lever:null as CircuitKey|null};const hit=pickAt(e,canvas,camera,[L.root],true);if(!hit)return {part:null,lever:null};
   let o:THREE.Object3D|null=hit.object,lever:CircuitKey|null=null;while(o&&o!==L.root){const k=LEVERS[normName(o.name||'')];if(k){lever=k;break}o=o.parent}
   return {part:L.partOf.get(hit.object)??null,lever}};
  /* 지금 장면 찍기: 패널에 가려지지 않은 가운데 영역만 4:3으로 잘라 JPEG로 */
  const capture=()=>{if(!L.root)return null;paint();const W=el.clientWidth||1,H=el.clientHeight||1,pr=canvas.width/W;
   const vw=W-vis.l-vis.r,vh=H-vis.b-vis.t,cw=Math.min(vw,vh*4/3)*.94,ch=cw*3/4,cx=vis.l+vw/2,cy=vis.t+vh/2;
   const k=Math.min(1,720/(cw*pr)),o=document.createElement('canvas');o.width=Math.round(cw*pr*k);o.height=Math.round(ch*pr*k);const g=o.getContext('2d');if(!g)return null;
   const bg=getComputedStyle(el.closest('.shell-page')||document.body).getPropertyValue('--c-canvas').trim();g.fillStyle=bg||'#f2f3f5';g.fillRect(0,0,o.width,o.height);
   g.drawImage(canvas,(cx-cw/2)*pr,(cy-ch/2)*pr,cw*pr,ch*pr,0,0,o.width,o.height);return o.toDataURL('image/jpeg',.86)};
  setStageCapture(capture);
  /* 모형을 길게 누르면(0.45초) 장면이 사진처럼 떠오르고, 메모장으로 끌어다 놓으면 들어가요 */
  let hold:{t:number;x:number;y:number}|null=null,dragging=false;
  const cancelHold=()=>{if(hold){clearTimeout(hold.t);hold=null}};
  const startShotDrag=(x:number,y:number)=>{hold=null;const url=capture();if(!url)return;press=null;dragging=true;controls.enabled=false;rig.cancel();
   const ghost=document.createElement('div');ghost.className='shot-ghost';ghost.innerHTML=`<img alt="" src="${url}"><span>메모장에 놓기</span>`;document.body.appendChild(ghost);document.body.classList.add('is-shot-dragging');
   let target:HTMLElement|null=null;
   const pos=(px:number,py:number)=>{ghost.style.transform=`translate(${px}px,${py}px)`;const hit=document.elementFromPoint(px,py) as HTMLElement|null;const t=hit?.closest<HTMLElement>('.note-rich')?.querySelector<HTMLElement>('.note-rich-editor')??null;if(t!==target){target?.dispatchEvent(new CustomEvent('note-drop-hover',{detail:false}));target=t;target?.dispatchEvent(new CustomEvent('note-drop-hover',{detail:true}));ghost.dataset.over=target?'1':''}};
   const move=(e:PointerEvent)=>pos(e.clientX,e.clientY);
   const end=(e:PointerEvent|KeyboardEvent)=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end as (e:PointerEvent)=>void);window.removeEventListener('pointercancel',end as (e:PointerEvent)=>void);window.removeEventListener('keydown',esc);
    const ok=e.type==='pointerup'&&target;if(ok)target!.dispatchEvent(new CustomEvent('note-drop-image',{detail:{url,x:(e as PointerEvent).clientX,y:(e as PointerEvent).clientY}}));else target?.dispatchEvent(new CustomEvent('note-drop-hover',{detail:false}));
    ghost.dataset.drop=ok?'1':'0';setTimeout(()=>ghost.remove(),ok?10:180);document.body.classList.remove('is-shot-dragging');controls.enabled=true;setTimeout(()=>{dragging=false},0)};
   const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')end(e)};
   window.addEventListener('pointermove',move);window.addEventListener('pointerup',end as (e:PointerEvent)=>void);window.addEventListener('pointercancel',end as (e:PointerEvent)=>void);window.addEventListener('keydown',esc);pos(x,y)};
  canvas.addEventListener('pointerdown',e=>{press={x:e.clientX,y:e.clientY};cancelHold();if(e.button===0&&e.isPrimary){const x=e.clientX,y=e.clientY;hold={x,y,t:window.setTimeout(()=>startShotDrag(x,y),450)}}});
  canvas.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>6)cancelHold()});
  canvas.addEventListener('pointerup',cancelHold);canvas.addEventListener('pointercancel',cancelHold);
  canvas.addEventListener('contextmenu',e=>{if(dragging||hold)e.preventDefault()});
  canvas.addEventListener('pointermove',e=>{if(press)return;const h=hitPart(e);L.hover=h.part;canvas.style.cursor=h.part||(h.lever&&props.current.interact)?'pointer':''});
  canvas.addEventListener('pointerup',e=>{const s=press;press=null;if(dragging||!s||Math.hypot(e.clientX-s.x,e.clientY-s.y)>6)return;const h=hitPart(e);
   if(h.lever&&props.current.interact){props.current.onToggle?.(h.lever)}
   select(h.part)});
  canvas.addEventListener('pointerleave',()=>{L.hover=null;canvas.style.cursor=''});

  const shot={pieces:[],yaw:0,pitch:0,at:[0,0,0] as [number,number,number],span:[1,1] as [number,number],floor:0,safe:[0,0,1,1] as [number,number,number,number],eye:{from:[0,0,0] as [number,number,number],fov:32,shift:[0,0] as [number,number]},lens:.03};
  const paint=()=>{const w=el.clientWidth||1,h=el.clientHeight||1,cx=vis.l+(w-vis.l-vis.r)/2;shot.at=controls.target.toArray() as [number,number,number];shot.eye={from:camera.position.toArray() as [number,number,number],fov:camera.fov,shift:[w/2-cx,(vis.b-vis.t)/2]};shot.floor=floorY;photo.draw({...shot},w,h)};
  /* 움직일 때만 새로 그리고, 가만히 있으면 사진처럼 다듬어요 */
  let sig='',idle=0;
  const look=(now:number)=>{if(!L.root)return;let t=0;for(const a of L.actions)t+=a.time;
   const s=[...camera.position.toArray(),...controls.target.toArray()].map(n=>n.toFixed(4)).join()+'|'+t.toFixed(3)+'|'+rev+'|'+[vis.l,vis.r,vis.b,vis.t,el.clientWidth,el.clientHeight].map(Math.round).join();
   if(s!==sig){sig=s;idle=now;paint()}else if(now-idle>260&&!document.hidden)photo.refine()};
  const resize=()=>{const w=el.clientWidth||1,h=el.clientHeight||1;camera.aspect=w/h;vis=measure();applyView()};
  const ro=new ResizeObserver(resize);ro.observe(el);resize();
  let disposed=false;
  api.current={focus:part=>{if(L.groups.has(part))select(part)},deselect:()=>select(null),load,
   replay:()=>{L.demo=false;start()},
   reset:()=>{select(null);camera.position.copy(homeCam);controls.target.copy(homeTarget);controls.update();if(props.current.interact)apply();else start()},
   demo:()=>{if(!L.mixer||!L.actions.length)return;L.demo=true;for(const a of L.actions){a.reset();a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.play()}L.mixer.timeScale=1;state('playing')},
   apply,
   pause:on=>{if(!L.mixer)return;L.mixer.timeScale=on?0:1;if(L.actions.some(a=>a.isRunning()))state(on?'paused':'playing')}};
  /* 재생 막대에서 끌어 원하는 시점으로 (0~1). 일시정지 상태면 그 장면에 멈춰 있어요 */
  const seek=(p:number)=>{if(!L.mixer||!L.actions.length)return;const dur=Math.max(...L.actions.map(a=>a.getClip().duration));if(!(dur>0))return;const t=Math.min(dur-1e-4,Math.max(0,p*dur));
   for(const a of L.actions){a.enabled=true;if(!a.isScheduled())a.play();a.paused=false;a.time=Math.min(t,a.getClip().duration-1e-4)}L.mixer.update(0);if(L.mixer.timeScale===0)state('paused')};
  if(props.current.seek)props.current.seek.current=seek;
  let lastP=-2;const tick=()=>{frame=requestAnimationFrame(tick);{const pe=props.current.progress?.current;if(pe){let p=-1;if(L.mixer&&L.actions.length){const dur=Math.max(...L.actions.map(a=>a.getClip().duration));if(dur>0){const t=Math.max(...L.actions.map(a=>a.time));p=L.actions.some(a=>a.loop===THREE.LoopRepeat&&a.isRunning())?(t%dur)/dur:Math.min(1,t/dur)}}p=Math.round(p*400)/400;if(p!==lastP){lastP=p;pe.style.setProperty('--p',String(Math.max(0,p)))}}}if(++visTick%8===0){const v=measure();if(Math.abs(v.l-vis.l)>1||Math.abs(v.r-vis.r)>1||Math.abs(v.b-vis.b)>1){vis=v;applyView()}}const now=performance.now(),dt=Math.min((now-lastT)/1000,.1);lastT=now;L.mixer?.update(dt);rig.update();controls.update();look(now);
   const g=(part:GlbPart|null)=>part?{target:L.groups.get(part)??[],name:part.name}:null;
   frames.update(camera,L.hover&&L.hover!==L.sel?g(L.hover):null,g(L.sel))};
  tick();load(props.current.src);
  return()=>{disposed=true;api.current=null;cancelHold();setStageCapture(null);shotR?.dispose();shotEnv?.dispose();frames.dispose();cancelAnimationFrame(frame);ro.disconnect();controls.dispose();if(L.root)dispose(L.root);photo.dispose();canvas.remove()};
 },[]);

 const first=useRef(true);
 useEffect(()=>{if(first.current){first.current=false;return}api.current?.load(p.src)},[p.src]);
 useEffect(()=>{if(p.replay)api.current?.replay()},[p.replay]);
 useEffect(()=>{if(p.reset)api.current?.reset()},[p.reset]);
 useEffect(()=>{if(p.demo)api.current?.demo()},[p.demo]);
 useEffect(()=>{if(p.clear)api.current?.deselect()},[p.clear]);
 useEffect(()=>{if(p.focus)api.current?.focus(p.focus.part)},[p.focus?.n]);
 useEffect(()=>{api.current?.pause(p.paused)},[p.paused]);
 useEffect(()=>{api.current?.apply()},[p.circuit?.closed,p.circuit?.high,p.circuit?.a,p.circuit?.b]);

 return <div ref={host} className="model-stage glb-stage" role="img" aria-label={p.label}>{status!=='ready'&&<p className="model-stage-status" role="status" data-state={status}>{status==='loading'?'3D 모형을 불러오는 중이에요':'3D 모형을 불러오지 못했어요'}</p>}</div>;
}
