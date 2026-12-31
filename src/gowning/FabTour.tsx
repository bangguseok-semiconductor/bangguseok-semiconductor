import {lazy,Suspense,useEffect,useRef,useState,type ReactNode} from 'react';
import '../overlay.css';
import './gown.css';
import type {GownScene,Stage} from './scene';
import {GownTour} from './GownTour';
import {TourTabs} from './TourTabs';
import {GuideList} from './Guide';
import {fabHost} from '../fabscope/engine/host.ts';
import type {LineStart} from '../fabscope/FabLine';
import {ConceptPanel} from '../ConceptPanel';
import {cleanroomConcepts} from '../conceptTopics';
import {StudyHub} from '../StudyHub';
import {readLessonNote,writeLessonNote} from '../lessonNoteStore';
import {Icon} from '../Icon';

/* 방진복 → 에어샤워 → 8대 공정을 한 화면으로 이어요. 두 3D 화면을 같이 띄워 두고, 문을 지나는 순간 바꿔서 끊기지 않아요. */
const FabLine=lazy(()=>import('../fabscope/FabLine'));
type P={solo?:boolean;/** 학습 화면이 위에 떠 있는 동안 쉬어요. 보던 자리는 그대로 남아요 */away?:boolean;start?:'gown'|'line';lineStart?:LineStart;menu?:ReactNode;onExit?:()=>void;onLesson?:(bay:number)=>void;onDiagnosis?:(code:string,name:string)=>void};
export function FabTour({solo,away=false,start='gown',lineStart='line',menu,onExit,onLesson,onDiagnosis}:P){
 const[view,setView]=useState(start),[gownOn,setGownOn]=useState(start==='gown'),[lineOn,setLineOn]=useState(start==='line'),[stage,setStage]=useState<Stage>('gown'),[going,setGoing]=useState<number|null>(null),[guide,setGuide]=useState(0),[list,setList]=useState(false),[walkView,setWalkView]=useState(true),[panel,setPanel]=useState(false),[follow,setFollow]=useState(false),[wait,setWait]=useState(false),[study,setStudy]=useState<''|'info'|'memo'>(''),[note,setNote]=useState(()=>readLessonNote('cleanroom'));
 const scene=useRef<GownScene|null>(null),gownReady=useRef(false),back=useRef<'gown'|'air'|null>(null),lineRef=useRef(lineOn);lineRef.current=lineOn;
 fabHost.solo=!!solo;fabHost.asleep=view!=='line'||away;fabHost.onWalkView=setWalkView;fabHost.onPanel=setPanel;fabHost.onFollow=setFollow;
 useEffect(()=>()=>{fabHost.asleep=false;fabHost.ready=false;fabHost.onWalkView=fabHost.onPanel=fabHost.onFollow=undefined;fabHost.solo=false},[]);
 const needLine=()=>{if(!lineRef.current){lineRef.current=true;setLineOn(true)}};
 /* 갱의실이 뜨고 나면 라인을 뒤에서 미리 준비해요. 휴대폰은 다 입은 뒤에 */
 const preload=()=>{const phone=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;if(!phone)setTimeout(needLine,1200)};
 const toGown=()=>{const to=back.current;if(!to||!gownReady.current||!scene.current)return;back.current=null;setWait(false);setView('gown');scene.current.paused=false;scene.current.comeBack(to);setGoing(null)};
 const go=(i:number)=>{const a=scene.current;setList(false);
  if(view==='line'){back.current=i===1?'air':'gown';setGoing(i);setGownOn(true);if(!gownReady.current)setWait(true);if(fabHost.leave)fabHost.leave(toGown);else toGown();return}
  if(!a)return;if(i===2){needLine();setGoing(2);a.toLine()}else if(i===1)a.enterAir();else a.comeBack('gown',true)};
 const at=going??(view==='line'||stage==='toLine'||stage==='express'?2:stage==='gown'||stage==='back'&&scene.current?.backGoal==='gown'?0:1);
 const tabs=view==='gown'||walkView&&!follow;
 return <div className="fab-tour" data-panel={panel&&view==='line'||undefined} style={away?{visibility:'hidden'}:undefined}>
  {lineOn&&<div className="fab-layer" style={view==='line'&&!away?undefined:{visibility:'hidden'}} aria-hidden={view!=='line'||away||undefined}><Suspense fallback={view==='line'?<div className="gown-load" role="status">라인을 준비하고 있어요</div>:null}><FabLine start={lineStart} onExit={onExit??(()=>go(0))} onLesson={onLesson??(()=>{})} onDiagnosis={onDiagnosis??(()=>{})}/></Suspense></div>}
  {gownOn&&<GownTour hidden={view!=='gown'||away} guide={guide} onApi={a=>{scene.current=a;if(!a)gownReady.current=false}} onReady={()=>{gownReady.current=true;if(view==='line'&&scene.current)scene.current.paused=true;preload();toGown()}} onStage={s=>{setStage(s);if(s!=='gown'&&s!=='back')needLine()}} onWorn={n=>{if(n>5)needLine()}}
   lineReady={()=>{needLine();const ok=!!fabHost.ready;setWait(!ok);return ok}} onArrive={()=>{setWait(false);setGoing(null);setView('line');if(scene.current)scene.current.paused=true;fabHost.asleep=false;fabHost.enter?.()}} onSkipToLine={()=>{needLine();setView('line')}}/>}
  {tabs&&<header className="ov-top">
   <div className="ov-side">{view==='line'&&!solo&&<div className="ov-links ov-hide">{([['studio','설비 관찰'],['map','3D 전경'],['learn','공정 학습'],['trouble','이상 진단'],['analysis','데이터 분석'],['tools','설비 사전']] as const).map(([k,l])=><button key={k} type="button" className="ov-txt" onClick={()=>fabHost.nav?.(k)}>{l}</button>)}</div>}
    {view==='gown'&&onExit&&<button type="button" className="ov-txt ov-hide" onClick={onExit}>실습 선택</button>}</div>
   <TourTabs at={at} disabled={going!==null&&view==='line'} onGo={go}/>
   <div className="ov-side">{view==='gown'&&!solo&&<button type="button" className="ov-txt ov-hide" aria-pressed={!!study} onClick={()=>setStudy(v=>v?'':'info')}>학습 정보</button>}<button type="button" className="ov-white" onClick={()=>setList(true)}>조작 방법</button>{menu}</div>
  </header>}
  {wait&&<div className="gown-hint" role="status">{view==='line'?'갱의실을 불러오고 있어요':'라인을 불러오고 있어요'}</div>}
  {list&&<GuideList line={view==='line'} onClose={()=>setList(false)} onReplay={view==='gown'&&stage==='gown'?()=>{setList(false);setGuide(n=>n+1)}:undefined}/>}
  {study&&view==='gown'&&<aside className="gown-study shell-page" aria-label="학습 정보"><div className="gown-study-head"><div role="tablist" aria-label="보기">{([['info','학습 정보'],['memo','메모']] as const).map(([k,l])=><button key={k} type="button" role="tab" aria-selected={study===k} onClick={()=>setStudy(k)}>{l}</button>)}</div><button type="button" className="gown-x" aria-label="닫기" onClick={()=>setStudy('')}><Icon name="x-lg"/></button></div>
   <div className="gown-study-body">{study==='info'?<ConceptPanel topics={cleanroomConcepts}/>:<StudyHub lesson="cleanroom" primary={{label:'팹 둘러보기 메모',value:note.text,updated:note.updated,failed:note.failed,onChange:t=>setNote(writeLessonNote('cleanroom',t))}}/>}</div></aside>}
 </div>;
}
