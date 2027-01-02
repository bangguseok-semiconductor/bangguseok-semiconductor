import {createPortal} from 'react-dom';
import {lazy,Suspense,useEffect,useRef,useState,type ReactNode} from 'react';
import '../overlay.css';
import './gown.css';
import type {GownScene,Stage} from './scene';
import {GownTour} from './GownTour';
import {TourMenu} from './TourMenu';
import {GuideList} from './Guide';
import {fabHost,type Equip} from '../fabscope/engine/host.ts';
import {ProfileBadge,usePassedCount} from '../grade';
import type {LineStart} from '../fabscope/FabLine';
import {ConceptPanel} from '../ConceptPanel';
import {cleanroomConcepts} from '../conceptTopics';
import {StudyHub} from '../StudyHub';
import {readLessonNote,writeLessonNote} from '../lessonNoteStore';
import {Icon,type IconName} from '../Icon';
import {LineHint} from './LineHint';

/* 방진복 → 에어샤워 → 8대 공정을 한 화면으로 이어요. 두 3D 화면을 같이 띄워 두고, 문을 지나는 순간 바꿔서 끊기지 않아요. */
const FabLine=lazy(()=>import('../fabscope/FabLine'));
const EquipStudy=lazy(()=>import('../fabscope/EquipStudy'));
type P={solo?:boolean;/** 퀴즈 화면이 위에 떠 있는 동안 쉬어요. 보던 자리는 그대로 남아요 */away?:boolean;start?:'gown'|'line';lineStart?:LineStart;/** 이 공정 앞에서 시작해요. 한 번 쓰면 비워요 */bay?:{current:number|null};menu?:ReactNode;onExit?:()=>void;/** 처음 고르는 화면으로 돌아가기 */onHome?:()=>void;/** 장비 화면의 학습 패널에서 퀴즈 풀기 */onQuiz?:(bay:number)=>void;/** 라인에서 배운 공정을 학습하기에서 자세히 */onStudy?:(bay:number)=>void;profile?:ReactNode;onDiagnosis?:(code:string,name:string)=>void};
export function FabTour({solo,away=false,start='gown',lineStart='line',bay,menu,onExit,onHome,onQuiz,onStudy,profile,onDiagnosis}:P){
 const[view,setView]=useState(start),[gownOn,setGownOn]=useState(start==='gown'),[lineOn,setLineOn]=useState(start==='line'),[stage,setStage]=useState<Stage>('gown'),[going,setGoing]=useState<number|null>(null),[guide,setGuide]=useState(0),[list,setList]=useState(false),[walkView,setWalkView]=useState(true),[panel,setPanel]=useState(false),[follow,setFollow]=useState(false),[equip,setEquip]=useState<Equip|null>(null),passed=usePassedCount(),[wait,setWait]=useState(false),[study,setStudy]=useState<''|'info'|'memo'>(''),[note,setNote]=useState(()=>readLessonNote('cleanroom'));
 const scene=useRef<GownScene|null>(null),gownReady=useRef(false),back=useRef<'gown'|'air'|null>(null),lineRef=useRef(lineOn);lineRef.current=lineOn;
 fabHost.solo=!!solo;fabHost.asleep=view!=='line'||away;fabHost.onWalkView=setWalkView;fabHost.onPanel=setPanel;fabHost.onFollow=setFollow;fabHost.onEquip=setEquip;
 /* 단독 페이지에는 학습 화면이 없어서 전체 사이트를 새 창으로 열어요 */
 fabHost.study=onStudy??(solo?()=>{window.open('../bangguseok-fabscope-v2/','_blank','noopener')}:undefined);
 useEffect(()=>()=>{fabHost.asleep=false;fabHost.ready=false;fabHost.onWalkView=fabHost.onPanel=fabHost.onFollow=fabHost.onEquip=fabHost.study=undefined;fabHost.solo=false},[]);
 /* 학습하기에서 '라인 보기'로 오면 그 공정 앞까지 걸어가요 */
 useEffect(()=>{const k=bay?.current;if(k==null)return;if(bay)bay.current=null;let n=0;const t=setInterval(()=>{if(fabHost.ready&&fabHost.goBay||++n>150){clearInterval(t);fabHost.goBay?.(k)}},200);return()=>clearInterval(t)},[]);
 const needLine=()=>{if(!lineRef.current){lineRef.current=true;setLineOn(true)}};
 /* 갱의실이 뜨고 나면 라인을 뒤에서 미리 준비해요. 휴대폰은 다 입은 뒤에 */
 const preload=()=>{const phone=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;if(!phone)setTimeout(needLine,1200)};
 const toGown=()=>{const to=back.current;if(!to||!gownReady.current||!scene.current)return;back.current=null;setWait(false);setView('gown');scene.current.paused=false;scene.current.comeBack(to);setGoing(null)};
 const go=(i:number)=>{const a=scene.current;setList(false);
  if(view==='line'){back.current=i===1?'air':'gown';setGoing(i);setGownOn(true);if(!gownReady.current)setWait(true);if(fabHost.leave)fabHost.leave(toGown);else toGown();return}
  if(!a)return;if(i===2){needLine();setGoing(2);a.toLine()}else if(i===1)a.enterAir();else a.comeBack('gown',true)};
 const at=going??(view==='line'||stage==='toLine'||stage==='express'?2:stage==='gown'||stage==='back'&&scene.current?.backGoal==='gown'?0:1);
 const tabs=view==='gown'||walkView&&!follow;
 const nav=(id:string,label:string)=>({id,label,onPick:()=>{if(fabHost.nav){fabHost.nav(id);return}/* 아직 불러오는 중이면 준비되자마자 열어요 */let n=0;const wait=setInterval(()=>{if(fabHost.nav||++n>100){clearInterval(wait);fabHost.nav?.(id)}},100)}});
 /* 오른쪽 위에 늘 보이는 기능 */
 const tools:{id:string;label:string;icon:IconName;onPick:()=>void}[]=view==='line'?[...(solo?[]:[{...nav('map','공장 전체 보기'),icon:'layers' as const}]),{...nav('sim','이어보기'),icon:'play' as const},...(solo?[]:[{...nav('analysis','사무실'),icon:'boxes' as const}]),...(solo?[]:[{...nav('tools','설비 사전'),icon:'book-open' as const}])]:solo?[]:[{id:'info',label:'학습 정보와 메모',icon:'journal-text',onPick:()=>setStudy('info')}];
 const[hint,setHint]=useState(()=>{try{return localStorage.getItem('semilab.fab.hint')!=='1'}catch{return false}});
 const hideHint=()=>{setHint(false);try{localStorage.setItem('semilab.fab.hint','1')}catch{/* 저장이 막힌 브라우저 */}};
 return <div className="fab-tour" data-panel={panel&&view==='line'||undefined} style={away?{visibility:'hidden'}:undefined}>
  {lineOn&&<div className="fab-layer" style={view==='line'&&!away?undefined:{visibility:'hidden'}} aria-hidden={view!=='line'||away||undefined}><Suspense fallback={view==='line'?<div className="gown-load" role="status"><span>라인을 준비하고 있어요</span>{onHome&&<button type="button" className="ov-txt gown-dark" onClick={onHome}>취소</button>}</div>:null}><FabLine start={lineStart} onExit={onExit??(()=>go(0))} onDiagnosis={onDiagnosis??(()=>{})}/></Suspense></div>}
  {gownOn&&<GownTour onCancel={onHome} hidden={view!=='gown'||away} guide={guide} onApi={a=>{scene.current=a;if(!a)gownReady.current=false}} onReady={()=>{gownReady.current=true;if(view==='line'&&scene.current)scene.current.paused=true;preload();toGown()}} onStage={s=>{setStage(s);if(s!=='gown'&&s!=='back')needLine()}} onWorn={n=>{if(n>5)needLine()}}
   lineReady={()=>{needLine();const ok=!!fabHost.ready;setWait(!ok);return ok}} onArrive={()=>{setWait(false);setGoing(null);setView('line');if(scene.current)scene.current.paused=true;fabHost.asleep=false;fabHost.enter?.()}} onSkipToLine={()=>{needLine();setView('line')}}/>}
  {tabs&&<header className="ov-top">
   <TourMenu at={at} disabled={going!==null} onGo={go} onHome={onHome}/>
   <div className="ov-side">{tools.map(t=><button key={t.id} type="button" className="ov-white ov-tool" aria-label={t.label} onClick={t.onPick}><Icon name={t.icon} size={16}/><span>{t.label}</span></button>)}<button type="button" className="ov-white ov-tool" aria-label="조작 방법" onClick={()=>setList(true)}><Icon name="mouse" size={16}/><span>조작 방법</span></button>{menu}</div>
  </header>}
  {tabs&&view==='line'&&hint&&!away&&!wait&&going===null&&<LineHint onClose={hideHint}/>}
  {equip&&createPortal(<Suspense fallback={null}><EquipStudy equip={equip} hidden={view!=='line'||away} menu={menu} profile={profile??<ProfileBadge name="" count={passed}/>} onQuiz={onQuiz}/></Suspense>,document.body)}
  {wait&&<div className="gown-hint" role="status">{view==='line'?'갱의실을 불러오고 있어요':'라인을 불러오고 있어요'}<button type="button" onClick={()=>{setWait(false);setGoing(null);back.current=null;if(view==='line')fabHost.enter?.();else scene.current?.comeBack('gown',true)}}>취소</button></div>}
  {list&&<GuideList line={view==='line'} onClose={()=>setList(false)} onReplay={view==='gown'&&stage==='gown'?()=>{setList(false);setGuide(n=>n+1)}:undefined}/>}
  {study&&view==='gown'&&<aside className="gown-study shell-page" aria-label="학습 정보"><div className="gown-study-head"><div role="tablist" aria-label="보기">{([['info','학습 정보'],['memo','메모']] as const).map(([k,l])=><button key={k} type="button" role="tab" aria-selected={study===k} onClick={()=>setStudy(k)}>{l}</button>)}</div><button type="button" className="gown-x" aria-label="닫기" onClick={()=>setStudy('')}><Icon name="x-lg"/></button></div>
   <div className="gown-study-body">{study==='info'?<ConceptPanel topics={cleanroomConcepts}/>:<StudyHub lesson="cleanroom" primary={{label:'팹 둘러보기 메모',value:note.text,updated:note.updated,failed:note.failed,onChange:t=>setNote(writeLessonNote('cleanroom',t))}}/>}</div></aside>}
 </div>;
}
