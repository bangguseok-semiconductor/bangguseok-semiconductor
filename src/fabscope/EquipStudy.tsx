import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import '../glb-lesson.css';
import '../lesson-workbench.css';
import './fab-lesson.css';
import './equip-study.css';
import {StudyHub} from '../StudyHub';
import {readLessonNote,writeLessonNote} from '../lessonNoteStore';
import {LessonTitle} from '../LessonTitle';
import {useLessonShell,setShellPanels,PanelToggle,ShellChips} from '../LessonShell';
import {Icon} from '../Icon';
import {LessonNav,type NavLesson} from '../lessonNav';
import {ModelCanvas} from './engine/ProcessHMI.tsx';
import {RobotCell} from './engine/RobotCell.tsx';
import {Supplement} from './engine/Progress.tsx';
import {frameAt} from './engine/sequence.ts';
import {profiles} from './engine/process.ts';
import {fabHost,type Equip} from './engine/host.ts';
import {bayLessons} from './fabLessons';
import {equipLesson} from './equipSteps';

/* 장비 하나를 보면서 바로 공부하는 화면. 가운데 3D 장비와 위아래 도구 막대는 라인 엔진이 그리고,
   여기서는 양옆 패널만 얹어요. 왼쪽: 공정 단계 · 구성 부품, 오른쪽: 메모 · AI.
   단계를 누르면 왼쪽 그림과 가운데 장비가 같은 시계로 그 단계만 한 번 움직이고 멈춰요. */
const reduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const BACK='라인으로 돌아가기';

function Notes({id,name,profile,onQuiz}:{id:string;name:string;profile:ReactNode;onQuiz?:()=>void}){
 const[note,setNote]=useState(()=>readLessonNote(id));
 return <aside id="shell-panel-right" className="lesson-notes shell-right" aria-label="학습 도우미"><div className="lesson-notes-head">{profile}<div className="shell-actions">{onQuiz&&<button type="button" className="shell-quiz" onClick={onQuiz}>퀴즈 풀기</button>}<PanelToggle side="right"/></div></div>
  <StudyHub lesson={id} primary={{label:`${name} 메모`,value:note.text,updated:note.updated,failed:note.failed,onChange:text=>setNote(writeLessonNote(id,text))}}/></aside>;
}

export default function EquipStudy({equip:e,profile,menu,hidden,onQuiz}:{equip:Equip;profile:ReactNode;menu?:ReactNode;hidden?:boolean;onQuiz?:(bay:number)=>void}){
 const lesson=useMemo(()=>equipLesson(e.step),[e.step]),shell=useLessonShell(),page=useRef<HTMLElement>(null);
 const[tab,setTab]=useState<'steps'|'parts'>('steps'),[step,setStep]=useState(0),[at,setAt]=useState(0),[playing,setPlaying]=useState(false);
 const clock=useRef(0),act=fabHost.equip!,cur=lesson?.steps[step],shown=lesson?tab:'parts';
 /* 처음에는 움직이지 않고 첫 단계의 마지막 모습만 보여 줘요 */
 const rest=useCallback((s?:{start:number;length:number})=>{clock.current=s?s.start+s.length*.7:0;setAt(clock.current)},[]);
 useEffect(()=>{setStep(0);setPlaying(false);setTab('steps');rest(lesson?.steps[0])},[e.id,lesson]);
 const moment=useMemo(()=>lesson?frameAt(lesson.timeline,at):null,[lesson,at]);
 useLayoutEffect(()=>{fabHost.frame=e.acts&&moment?.kind==='process'?moment.f:null},[moment,e.acts]);
 useEffect(()=>()=>{fabHost.frame=null},[]);
 const start=(i:number)=>{if(!lesson)return;const s=lesson.steps[i];setStep(i);
  if(reduced())rest(s);else{clock.current=s.start;setAt(s.start);setPlaying(true)}
  if(e.acts&&s.main){fabHost.frame=frameAt(lesson.timeline,clock.current).f;act.play()}};
 const toggle=()=>{if(playing)setPlaying(false);else if(cur&&at>=cur.start+cur.length-.05||!e.playing)start(step);else setPlaying(true)};
 useEffect(()=>{if(!playing||!cur||hidden)return;let prev=performance.now(),raf=0;const end=cur.start+cur.length-.02;
  const tick=(now:number)=>{if(now-prev>=33){const dt=document.hidden?0:Math.min(.2,(now-prev)/1000);prev=now;clock.current=Math.min(end,clock.current+dt);setAt(clock.current);if(clock.current>=end){setPlaying(false);return}}raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[playing,cur,hidden]);
 /* 3D에서 부품을 누르면 왼쪽이 구성 부품으로 바뀌어요 */
 useEffect(()=>{if(e.part){setTab('parts');setPlaying(false)}},[e.part]);
 const list=useRef<HTMLUListElement>(null);
 useEffect(()=>{if(e.part&&shown==='parts')list.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})},[e.part,shown]);

 /* 가운데 장비와 도구 막대가 패널에 가리지 않게, 남는 자리를 라인 엔진에 알려요 */
 const {left,right}=shell.collapsed;
 useLayoutEffect(()=>{const host=fabHost.root?.host as HTMLElement|undefined,el=page.current;if(!host||!el)return;
  const place=()=>{const box=(id:string)=>{const r=el.querySelector('#'+id)?.getBoundingClientRect();return r&&r.width?r:null},l=box('shell-panel-left'),r=box('shell-panel-right'),s=l??r,phone=!!s&&s.width>innerWidth*.9;
   host.style.setProperty('--eq-l',phone||!l?'0px':l.right+'px');host.style.setProperty('--eq-r',phone||!r?'0px':innerWidth-r.left+'px');host.style.setProperty('--eq-t',left?'68px':'12px');host.style.setProperty('--eq-b',phone&&s?Math.max(0,innerHeight-s.top)+'px':'0px')};
  place();const ob=new ResizeObserver(place);el.querySelectorAll('.shell-left,.shell-right').forEach(x=>ob.observe(x));window.addEventListener('resize',place);
  const later=setTimeout(place,340);return()=>{clearTimeout(later);ob.disconnect();window.removeEventListener('resize',place)}},[left,right,shell.collapsed.sheet,shell.collapsed.wl,shell.collapsed.wr,e.id]);
 useEffect(()=>{fabHost.toggleWide=()=>setShellPanels(!(left&&right));fabHost.setWide?.(left&&right);return()=>{fabHost.toggleWide=undefined}},[left,right]);

 const id=lesson?.id??'cleanroom',title=lesson?.title??e.name,p=lesson&&profiles[lesson.k];
 return <main ref={page} className="glb-page lesson-workbench shell-page equip-study" {...shell.attrs} hidden={hidden}>
  <ShellChips leftId={lesson?id:undefined} left={title} right="메모 · AI"/>
  <button type="button" className="phone-back" aria-label={BACK} onClick={()=>act.back()}><Icon name="chevron-left" size={20}/></button>
  {menu}
  <div className="glb-grid shell-grid">
   <section id="shell-panel-left" className="glb-guide shell-left">
    <div className="workbench-panel-title"><PanelToggle side="left"/><button className="shell-back" data-tip={BACK} data-tip-pos="bottom" onClick={()=>act.back()}><Icon name="chevron-left"/><span className="sr-only">{BACK}</span></button>
     {lesson?<><LessonTitle key={id} id={id} fallback={title}/><LessonNav current={id as NavLesson} area="8대 공정" onSwitch={n=>{const k=(bayLessons as readonly string[]).indexOf(n);if(k>=0)act.process(k)}}/></>:<h1 className="lesson-title">{title}</h1>}</div>
    {lesson&&<div className="glb-tabbar"><div className="glb-tabs2" role="tablist" aria-label="보기"><button type="button" role="tab" aria-selected={tab==='steps'} onClick={()=>setTab('steps')}>공정 단계</button><button type="button" role="tab" aria-selected={tab==='parts'} onClick={()=>setTab('parts')}>구성 부품</button></div></div>}
    {shown==='steps'&&lesson&&cur&&moment?<>
     <ol className="guide-items glb-steps" aria-label="공정 단계">{lesson.steps.map((s,i)=><li key={s.start}><button type="button" className={i===step?'active':''} aria-current={i===step?'step':undefined} onClick={()=>start(i)}><span>{String(i+1).padStart(2,'0')}</span>{s.title}</button></li>)}</ol>
     <article className="glb-stage-copy" aria-live="polite">
      <h2>{cur.title}</h2>
      <div className="equip-fig">{moment.robot?<RobotCell s={moment.robot} k={lesson.k}/>:moment.kind==='process'?<ModelCanvas key={lesson.k} f={moment.f} three={false} labels={false}/>:<Supplement m={moment} end={false}/>}
       <button type="button" className="equip-play" aria-label={playing?'멈추기':'이 단계 다시 보기'} onClick={toggle}><Icon name={playing?'pause-fill':'play-fill'} size={16}/></button></div>
      <p>{cur.body}</p>
      {cur.key&&<p className="glb-key"><b>핵심</b>{cur.key}</p>}
      <dl className="glb-terms">{lesson.terms.map(([t,d])=><div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
     </article>
     <details className="glb-about"><summary>이 학습에 대해</summary><p>{lesson.intro}</p>
      <p className="glb-note">교육용 가상 장비예요. 움직임과 시간은 이해를 돕기 위한 모의 값이라 실제 장비 운전에는 쓸 수 없어요.</p>
      {p&&<><p className="glb-note"><b>참고한 공개 자료의 조건</b><br/>{p.evidence}<br/>{p.caveat}</p><ul className="glb-refs"><li><a href={p.url} target="_blank" rel="noreferrer">{p.source}<Icon name="box-arrow-up-right" className="trail"/></a></li></ul></>}</details>
    </>:<div className="equip-parts" role={lesson?'tabpanel':undefined}>
     <div className="equip-id"><b>{e.id}</b>{lesson&&<span>{e.name}</span>}<p>{e.desc}</p></div>
     {e.exploded>0&&<label className="equip-gap">분해 간격<input type="range" min={.1} max={1.3} step={.1} value={e.exploded} onChange={x=>act.spread(+x.target.value)}/></label>}
     <ul ref={list} aria-label="구성 부품">{e.parts.map(n=>{const on=e.part===n,off=e.removed.includes(n);return <li key={n}><button type="button" aria-pressed={on} onClick={()=>act.part(on?'':n)}>{n}{off&&<small>떼어 냄</small>}</button>
      {on&&<div className="equip-part">{e.note&&<p>{e.note}</p>}<button type="button" className="equip-link" onClick={()=>act.detach(n)}>{off?'다시 붙이기':'떼어 보기'}</button></div>}</li>})}</ul>
     <div className="equip-links">{e.removed.length>1&&<button type="button" className="equip-link" onClick={()=>act.assemble()}>모두 다시 붙이기</button>}
      {e.cycle!==null&&<button type="button" className="equip-link" onClick={()=>act.cycle()}>{e.cycle?'움직임 멈추기':'움직이는 모습 보기'}</button>}
      {e.step===8&&<button type="button" className="equip-link" onClick={()=>act.read()}>세정 · 계측 알아보기</button>}
      {e.alert&&<button type="button" className="equip-link" onClick={()=>act.diagnose()}>{e.alert} 진단하기</button>}
      <button type="button" className="equip-link" onClick={()=>act.list()}>다른 장비 보기</button></div>
    </div>}
   </section>
   <Notes key={id} id={id} name={title} profile={profile} onQuiz={lesson&&onQuiz?()=>onQuiz(lesson.k):undefined}/>
  </div>
 </main>;
}
