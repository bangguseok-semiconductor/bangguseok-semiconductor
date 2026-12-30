import {useEffect,useRef,useState,type ReactNode} from 'react';
import type {GownScene,Stage} from './scene';
import {Icon} from '../Icon';
import {ConceptPanel} from '../ConceptPanel';
import {cleanroomConcepts} from '../conceptTopics';
import {StudyHub} from '../StudyHub';
import {readLessonNote,writeLessonNote} from '../lessonNoteStore';
import './gown.css';

/* 팹 둘러보기: 1인칭으로 방진복을 입고 → 에어샤워를 지나 → 8대 공정 라인에 들어가요. */
const GOWN=[
 {name:'헤어캡',josa:'을',text:'머리카락과 비듬이 떨어지지 않게 머리를 감싸요.'},
 {name:'마스크',josa:'를',text:'숨 쉴 때 나오는 침방울을 막아요.'},
 {name:'방진복',josa:'을',text:'다리, 팔 순서로 입고 지퍼를 끝까지 올려요. 먼지가 덜 나고 정전기가 잘 쌓이지 않는 옷이에요.'},
 {name:'후드',josa:'를',text:'머리부터 어깨까지 덮어 목 틈을 막아요.'},
 {name:'장갑',josa:'을',text:'소매 끝을 덮게 껴서 손목 틈을 없애요.'},
 {name:'부츠',josa:'를',text:'바지 밑단을 덮게 신어 발목 틈을 막아요.'},
];
const STEPS=['방진복','에어샤워','8대 공정 라인'];
const isReduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function GownTour({onExit,onLine,menu}:{onExit:()=>void;onLine:(arrived:boolean)=>void;menu?:ReactNode}){
 const host=useRef<HTMLDivElement>(null),api=useRef<GownScene|null>(null),tag=useRef<HTMLButtonElement>(null),bar=useRef<HTMLElement>(null),left=useRef<HTMLSpanElement>(null);
 const[ready,setReady]=useState(false),[failed,setFailed]=useState(false),[worn,setWorn]=useState(0),[busy,setBusy]=useState<number|null>(null),[stage,setStage]=useState<Stage>('gown'),[auto,setAuto]=useState(false),[study,setStudy]=useState<''|'info'|'memo'>(''),[note,setNote]=useState(()=>readLessonNote('cleanroom')),[retry,setRetry]=useState(0);
 const arrive=useRef(onLine);arrive.current=onLine;
 useEffect(()=>{let dead=false,s:GownScene|null=null;setFailed(false);
  import('./scene').then(async m=>{if(dead||!host.current)return;
   s=new m.GownScene(host.current,'models/gowning/',{onReady:()=>setReady(true),onWorn:setWorn,onBusy:setBusy,onStage:st=>{setStage(st);if(st==='toAir')void import('../fabscope/FabLine').catch(()=>{})},
    onAir:p=>{if(bar.current)bar.current.style.transform=`scaleX(${p})`;if(left.current)left.current.textContent=p>=1?'완료':`${Math.max(1,Math.ceil((1-p)*8))}초`},onArrive:()=>arrive.current(true),onHover:()=>{},
    onTag:(x,y,on)=>{const e=tag.current;if(e){e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.dataset.on=String(on)}}},isReduced());
   api.current=s;if((import.meta as any).env?.DEV)(window as any).__gown=s;await s.load()}).catch(e=>{console.error(e);if(!dead)setFailed(true)});
  return()=>{dead=true;s?.dispose();api.current=null;setReady(false)}},[retry]);
 /* 한 번에 입기: 하나가 끝나면 다음을 이어 입어요 */
 useEffect(()=>{if(!auto||!ready||busy!==null||stage!=='gown')return;if(worn>5){setAuto(false);return}const id=setTimeout(()=>api.current?.wear(worn),worn>4?800:worn?350:0);return()=>clearTimeout(id)},[auto,busy,worn,ready,stage]);
 useEffect(()=>{const on=(e:KeyboardEvent)=>{if(e.key==='Escape')setStudy('')};window.addEventListener('keydown',on);return()=>window.removeEventListener('keydown',on)},[]);
 const step=stage==='gown'?0:stage==='toLine'?2:1,cur=busy??Math.min(worn,5),all=worn>5;
 const goStep=(i:number)=>{const a=api.current;if(!a||i===step)return;setAuto(false);if(i===2)onLine(false);else if(i===1)a.enterAir(true);else a.reset()};
 const title=stage==='gown'?all?'착용 완료':GOWN[cur].name:stage==='toAir'?'에어샤워로 이동':stage==='air'?'에어샤워':stage==='done'?'에어샤워 완료':'라인으로 들어가는 중';
 const text=stage==='gown'?all?'이제 에어샤워에서 옷에 묻은 먼지를 털어요.':GOWN[cur].text:stage==='toAir'?'입구문이 닫혀야 바람이 나와요.':stage==='air'?'두 팔을 들고 천천히 돌아요. 바람이 나오는 동안 두 문은 모두 잠겨 있어요.':stage==='done'?'출구문이 열렸어요. 문 너머가 8대 공정 라인이에요.':'';
 return <section className="gown-tour" aria-label="팹 둘러보기" data-stage={stage}>
  <div ref={host} className="gown-view" role="img" aria-label="1인칭 갱의실. 거울에 방진복을 입는 모습이 비쳐요."/>
  <button ref={tag} type="button" className="gown-tag" data-on="false" tabIndex={-1} aria-hidden="true" onClick={()=>api.current?.wear(worn)}><i/><span>{GOWN[Math.min(worn,5)].name}</span></button>
  <header className="gown-top">
   <button type="button" className="gown-chip" onClick={onExit}><Icon name="chevron-left"/><span>시작 화면</span></button>
   <nav className="gown-steps" aria-label="둘러보기 단계"><ol>{STEPS.map((s,i)=><li key={s}><button type="button" aria-current={i===step?'step':undefined} data-done={i<step||undefined} disabled={!ready} onClick={()=>goStep(i)}>{s}</button></li>)}</ol></nav>
   <div className="gown-right"><button type="button" className="gown-chip" aria-expanded={!!study} onClick={()=>setStudy(v=>v?'':'info')}><Icon name="book-open"/><span>학습 정보</span></button>{menu}</div>
  </header>
  <div className="gown-foot">
   <div className="gown-copy" aria-live="polite"><h1>{title}</h1><p>{text}</p>
    {stage==='air'&&<div className="gown-air"><div><i ref={bar as any}/></div><span ref={left}>8초</span></div>}</div>
   <div className="gown-act">
    {stage==='gown'&&!all&&<><button type="button" className="gown-sub" disabled={!ready} aria-pressed={auto} onClick={()=>setAuto(v=>!v)}>{auto?'멈추기':'이어서 모두 입기'}</button><button type="button" className="btn btn--primary" disabled={!ready||busy!==null} onClick={()=>api.current?.wear(worn)}>{busy!==null?'입는 중':`${GOWN[cur].name} 착용`}</button></>}
    {stage==='gown'&&all&&<><button type="button" className="gown-sub" onClick={()=>api.current?.reset()}>다시 입기</button><button type="button" className="btn btn--primary" onClick={()=>api.current?.enterAir()}>에어샤워로 이동</button></>}
    {stage==='done'&&<button type="button" className="btn btn--primary" onClick={()=>api.current?.enterLine()}>라인으로 들어가기</button>}
   </div>
  </div>
  <ol className="gown-items" aria-label="착용 순서" data-hide={stage!=='gown'||undefined}>{GOWN.map((g,i)=>{const st=busy===i?'now':i<worn?'done':i===worn?'next':'wait';return <li key={g.name}><button type="button" data-state={st} aria-current={st==='next'||st==='now'?'step':undefined} disabled={!ready||stage!=='gown'||st!=='next'||busy!==null} onClick={()=>api.current?.wear(i)}><b>{st==='done'?<Icon name="check2"/>:`0${i+1}`}</b><span>{g.name}</span></button></li>})}</ol>
  {study&&<aside className="gown-study shell-page" aria-label="학습 정보"><div className="gown-study-head"><div role="tablist" aria-label="보기">{([['info','학습 정보'],['memo','메모']] as const).map(([k,l])=><button key={k} type="button" role="tab" aria-selected={study===k} onClick={()=>setStudy(k)}>{l}</button>)}</div><button type="button" className="gown-x" aria-label="닫기" onClick={()=>setStudy('')}><Icon name="x-lg"/></button></div>
   <div className="gown-study-body">{study==='info'?<ConceptPanel topics={cleanroomConcepts}/>:<StudyHub lesson="cleanroom" primary={{label:'팹 둘러보기 메모',value:note.text,updated:note.updated,failed:note.failed,onChange:t=>setNote(writeLessonNote('cleanroom',t))}}/>}</div></aside>}
  {!ready&&<div className="gown-load" role="status">{failed?<><b>갱의실을 불러오지 못했어요</b><div><button type="button" className="gown-sub" onClick={()=>setRetry(n=>n+1)}>다시 시도</button><button type="button" className="btn btn--primary" onClick={()=>onLine(false)}>라인으로 바로 가기</button></div></>:'갱의실을 준비하고 있어요'}</div>}
 </section>;
}
