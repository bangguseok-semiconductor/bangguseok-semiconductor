import {useEffect,useRef,useState} from 'react';
import type {GownScene,Signal,Stage} from './scene';
import {Stick} from '../Stick';
import {Guide,guideSeen} from './Guide';
import './gown.css';

/* 1인칭으로 방진복을 입고 → 에어샤워를 지나요. 위쪽 메뉴와 라인 연결은 FabTour가 맡아요. */
const GOWN=[
 {name:'헤어캡',text:'머리카락과 비듬이 떨어지지 않게 머리를 감싸요.'},
 {name:'마스크',text:'숨 쉴 때 나오는 침방울을 막아요.'},
 {name:'방진복',text:'다리, 팔 순서로 입고 지퍼를 끝까지 올려요. 먼지가 덜 나고 정전기가 잘 쌓이지 않는 옷이에요.'},
 {name:'후드',text:'머리부터 어깨까지 덮어 목 틈을 막아요.'},
 {name:'장갑',text:'소매 끝을 덮게 껴서 손목 틈을 없애요.'},
 {name:'부츠',text:'바지 밑단을 덮게 신어 발목 틈을 막아요.'},
];
const isReduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
type P={hidden:boolean;guide:number;onApi:(s:GownScene|null)=>void;onReady:()=>void;onStage:(s:Stage)=>void;onArrive:()=>void;lineReady:()=>boolean;onSkipToLine:()=>void;onWorn?:(n:number)=>void;onCancel?:()=>void};
export function GownTour({hidden,guide,onApi,onReady,onStage,onArrive,lineReady,onSkipToLine,onWorn,onCancel}:P){
 const host=useRef<HTMLDivElement>(null),api=useRef<GownScene|null>(null),tag=useRef<HTMLButtonElement>(null),pip=useRef<HTMLCanvasElement>(null),load=useRef<HTMLElement>(null),left=useRef<HTMLElement>(null),signal=useRef<((s:Signal,n:number)=>void)|null>(null),act=useRef<()=>void>(()=>{});
 const[ready,setReady]=useState(false),[failed,setFailed]=useState(false),[worn,setWorn]=useState(0),[busy,setBusy]=useState<number|null>(null),[stage,setStage]=useState<Stage>('gown'),[running,setRunning]=useState(false),[aim,setAim]=useState(false),[retry,setRetry]=useState(0),[hint,setHint]=useState(''),[tips,setTips]=useState(false),[view,setView]=useState<'first'|'third'|'front'>(()=>{try{const v=localStorage.getItem('semilab.gown.view');return v==='third'||v==='front'?v:'first'}catch{return 'first'}});
 const look=(v:typeof view)=>{setView(v);try{localStorage.setItem('semilab.gown.view',v)}catch{/* 저장이 막힌 브라우저 */}};
 useEffect(()=>{api.current?.setView(view)},[view,ready]);
 const on=useRef({onReady,onStage,onArrive,lineReady,onApi,onWorn});on.current={onReady,onStage,onArrive,lineReady,onApi,onWorn};
 useEffect(()=>{let dead=false,s:GownScene|null=null;setFailed(false);
  import('./scene').then(async m=>{if(dead||!host.current)return;
   s=new m.GownScene(host.current,'models/gowning/',{onReady:()=>{setReady(true);on.current.onReady();if(!guideSeen())setTips(true)},onWorn:n=>{setWorn(n);on.current.onWorn?.(n)},onBusy:i=>{setBusy(i);if(i!==null)signal.current?.('wear',1)},onStage:st=>{setStage(st);on.current.onStage(st)},
    onAir:p=>{if(left.current)left.current.textContent=`${Math.max(1,Math.ceil((1-p)*8))}초 남음`},onArrive:()=>on.current.onArrive(),lineReady:()=>on.current.lineReady(),onHover:()=>{},onRun:setRunning,
    onLook:n=>signal.current?.('look',n),onWalk:(n,run)=>{signal.current?.('walk',n);if(run)signal.current?.('run',n)},onZoom:()=>signal.current?.('zoom',1),onHint:setHint,onLoad:u=>load.current?.style.setProperty('--u',String(Math.min(1,u))),
    onTag:(x,y,on,edge)=>{const e=tag.current;if(e){e.toggleAttribute('data-edge',edge!=null);if(edge!=null)e.style.setProperty('--dir',`${edge.toFixed(2)}rad`);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.dataset.on=String(on);e.parentElement?.style.setProperty('--tx',`${x.toFixed(0)}px`);e.parentElement?.style.setProperty('--ty',`${y.toFixed(0)}px`)}}},isReduced());
   api.current=s;on.current.onApi(s);if((import.meta as any).env?.DEV)(window as any).__gown=s;await s.load()}).catch(e=>{console.error(e);if(!dead)setFailed(true)});
  return()=>{dead=true;s?.dispose();api.current=null;on.current.onApi(null);setReady(false)}},[retry]);
 useEffect(()=>{if(api.current)api.current.pip=pip.current},[ready]);
 useEffect(()=>{if(api.current&&!(window as any).__hold)api.current.paused=hidden},[hidden,ready]);
 useEffect(()=>{if(guide&&stage==='gown'&&!busy)setTips(true)},[guide]);
 useEffect(()=>{if(!hint)return;const t=setTimeout(()=>setHint(''),2600);return()=>clearTimeout(t)},[hint]);
 useEffect(()=>{if(stage!=='gown')setTips(false)},[stage]);
 useEffect(()=>{if(!tips)setAim(false)},[tips]);
 const cur=busy??Math.min(worn,5),all=worn>5,gown=stage==='gown',air=stage==='toAir'||stage==='air';
 const title=gown?all?'착용 완료':GOWN[cur].name:stage==='toAir'?'에어샤워로 이동':stage==='air'?'에어샤워':stage==='done'?'에어샤워 완료':'';
 const text=gown?all?'이제 에어샤워에서 옷에 묻은 먼지를 털어요.':GOWN[cur].text:stage==='toAir'?'입구문이 닫혀야 바람이 나와요.':stage==='air'?'두 팔을 들고 천천히 돌아요. 바람이 나오는 동안 두 문은 모두 잠겨 있어요.':stage==='done'?'출구문이 열렸어요. 문 너머가 8대 공정이에요.':'';
 /* 스페이스바: 갱의실에서는 재생·일시정지, 그다음부터는 주황 버튼과 같아요 */
 act.current=()=>{const a=api.current;if(!a)return;if(gown&&!all){if(running)a.pause();else if(busy!==null)a.resume();else a.play()}else if(gown)a.enterAir();else if(stage==='done')a.enterLine()};
 useEffect(()=>{if(hidden)return;const on=(e:KeyboardEvent)=>{if(e.code!=='Space'||e.repeat)return;const t=e.target as HTMLElement;if(/INPUT|TEXTAREA|SELECT/.test(t?.tagName??'')||t?.isContentEditable||t?.tagName==='BUTTON')return;e.preventDefault();if(signal.current||document.querySelector('.gd')){signal.current?.('space',1);return}act.current()};window.addEventListener('keydown',on);return()=>window.removeEventListener('keydown',on)},[hidden]);
 return <section className="gown-tour" aria-label="방진복과 에어샤워" data-stage={stage} style={hidden?{visibility:'hidden'}:undefined} aria-hidden={hidden||undefined}>
  <div ref={host} className="gown-view" role="img" aria-label="1인칭 갱의실. 거울에 방진복을 입는 모습이 비쳐요."/>
  {/* 첫 안내의 '누르기' 단계에서만 어느 물건인지 점으로 알려 줘요. 평소에는 아래 주황 버튼 하나로 충분해요 */}
  {aim&&<button ref={tag} type="button" className="gown-tag" data-on="false" tabIndex={-1} aria-hidden="true" onClick={()=>api.current?.wear(worn)}><i/><em/></button>}
  {hint&&!hidden&&<div className="gown-hint" role="status">{hint}</div>}
  {ready&&<figure className="gown-pip" data-on={stage==='air'||undefined} aria-hidden={stage!=='air'||undefined}><canvas ref={pip}/><figcaption>두 팔을 어깨 위로 들어요</figcaption></figure>}
  {ready&&gown&&!tips&&<div className="gown-eye" role="group" aria-label="보는 위치">{([['first','1인칭'],['third','3인칭'],['front','정면']] as const).map(([v,n])=><button key={v} type="button" aria-pressed={view===v} onClick={()=>look(v)}>{n}</button>)}</div>}
  {ready&&title&&<div className="ov-foot" data-plain="">
   <div className="ov-head">
    <div className="ov-copy">{gown&&!all&&<small>{cur+1} / 6</small>}{stage==='air'&&<small key="left" ref={left}>8초 남음</small>}<div aria-live="polite"><h1>{title}</h1><p>{text}</p></div></div>
    <div className="ov-act">
     {gown&&!all&&busy===null&&!running&&<button type="button" className="ov-main" onClick={()=>api.current?.wear(worn)}>{`${GOWN[cur].name} 착용`}</button>}
     {gown&&!all&&busy!==null&&!running&&<button type="button" className="ov-main" onClick={()=>api.current?.resume()}>이어서 입기</button>}
     {gown&&all&&<button type="button" className="ov-main" onClick={()=>api.current?.enterAir()}>에어샤워로 이동</button>}
     {stage==='done'&&<button type="button" className="ov-main" onClick={()=>api.current?.enterLine()}>라인으로 들어가기</button>}
     {gown&&!all&&<button type="button" className="ov-txt" onClick={()=>api.current?.skipGown()}>건너뛰기</button>}
     {air&&<button type="button" className="ov-txt" onClick={()=>api.current?.skipAir()}>건너뛰기</button>}
    </div>
   </div>
  </div>}
  {ready&&!hidden&&gown&&busy===null&&<Stick onMove={(x,y)=>{const a=api.current;if(a){a.stick.x=x;a.stick.y=y}}}/>}
  {tips&&!hidden&&ready&&<Guide signal={signal} onAim={()=>{setAim(true);api.current?.faceItems()}} onDone={()=>setTips(false)}/>}
  {!ready&&!hidden&&<div className="gown-load" role="status">{failed?<><b>갱의실을 불러오지 못했어요</b><div><button type="button" className="ov-txt gown-dark" onClick={()=>setRetry(n=>n+1)}>다시 시도</button><button type="button" className="ov-main" onClick={onSkipToLine}>라인으로 바로 가기</button></div></>:<><span>갱의실을 준비하고 있어요</span><i ref={load} className="gown-bar"><b/></i>{onCancel&&<button type="button" className="ov-txt gown-dark" onClick={onCancel}>취소</button>}</>}</div>}
 </section>;
}
