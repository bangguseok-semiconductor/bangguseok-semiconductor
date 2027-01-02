import {useEffect,useMemo,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import '../glb-lesson.css';
import '../lesson-workbench.css';
import './fab-lesson.css';
import './etch/etch-lab.css';
import {etchCourse} from './etch/topics.tsx';
import {useStudy,TopicHome,TopicBar,type Course} from './study/Study.tsx';
import {StudyHub} from '../StudyHub';
import {readLessonNote,writeLessonNote} from '../lessonNoteStore';
import {LessonTitle} from '../LessonTitle';
import {useLessonShell,PanelToggle,ShellChips,CanvasToolbar} from '../LessonShell';
import {Icon} from '../Icon';
import {LessonNav,LessonCompanies,type NavLesson} from '../lessonNav';
import {ModelCanvas} from './engine/ProcessHMI.tsx';
import {RobotCell} from './engine/RobotCell.tsx';
import {Supplement} from './engine/Progress.tsx';
import {route,frameAt} from './engine/sequence.ts';
import {profiles,phase,signalsAt,total,unitTime,clamp} from './engine/process.ts';
import {fabLessons,type FabLessonId,type StepCopy} from './fabLessons';

/* FabScope 공정 시뮬레이션을 방구석 반도체 학습 화면(왼쪽 단계 · 가운데 장비 · 오른쪽 메모와 AI)에 넣은 화면.
   한 시간축(position)에서 단면 · 3D · 신호가 함께 움직여요. */
/* 주제로 나눠 배우는 공정. 공정을 더하려면 여기와 study/progress.ts에 함께 넣어요 */
const courses:Partial<Record<FabLessonId,Course>>={etch:etchCourse};
type Step=StepCopy&{start:number;length:number;main:number};
const SPEEDS=[0.5,1,2,4];
const reduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const stepKey=(id:string)=>`semilab.glb.${id}.step`;
const readStep=(id:string)=>{try{const v=JSON.parse(localStorage.getItem(stepKey(id))||'null');return v?.t==='fab'&&typeof v.i==='number'?v.i as number:0}catch{return 0}};
const num=(v:number,p:number)=>v.toLocaleString('ko-KR',{minimumFractionDigits:p,maximumFractionDigits:p});

function Notes({id,name,profile,onQuiz}:{id:string;name:string;profile?:ReactNode;onQuiz:()=>void}){
 const[note,setNote]=useState(()=>readLessonNote(id));
 return <aside id="shell-panel-right" className="lesson-notes shell-right" aria-label="학습 도우미"><div className="lesson-notes-head">{profile??<b>체험 학습자</b>}<div className="shell-actions"><button type="button" className="shell-quiz" onClick={onQuiz}>퀴즈 풀기</button><PanelToggle side="right"/></div></div><StudyHub lesson={id} primary={{label:`${name} 학습 메모`,value:note.text,updated:note.updated,failed:note.failed,onChange:text=>setNote(writeLessonNote(id,text))}}/></aside>;
}

export function FabLesson({id,onExit,onMission,onSwitch,onLine,profile}:{id:FabLessonId;onExit:()=>void;onMission:()=>void;onSwitch:(id:NavLesson)=>void;onLine:()=>void;profile?:ReactNode}){
 const def=fabLessons[id],p=profiles[def.k],shell=useLessonShell();
 const timeline=useMemo(()=>route(def.k),[def.k]);
 const steps=useMemo<Step[]>(()=>timeline.clips.flatMap(c=>c.kind==='process'?def.stages.map((s,i)=>({...s,start:c.start+i*unitTime,length:unitTime,main:i})):[{...(def.extra?.[c.kind as 'in']??{title:c.title,body:''}),start:c.start,length:c.length,main:-1}]),[timeline,def]);
 const first=Math.min(readStep(id),steps.length-1);
 const[position,setPosition]=useState(()=>steps[first].start+(reduced()?steps[first].length*.52:0)),[playing,setPlaying]=useState(()=>!courses[id]&&!reduced()),[speed,setSpeed]=useState(1);
 const[three,setThree]=useState(false),[labels,setLabels]=useState(true),[tab,setTab]=useState<'steps'|'signals'|'lab'>(()=>courses[id]?'lab':'steps'),[row,setRow]=useState(0),[reset,setReset]=useState(0);
 const clock=useRef(position),heading=useRef<HTMLHeadingElement>(null);
 const end=timeline.length,done=position>=end;
 const m=useMemo(()=>frameAt(timeline,position),[timeline,position]);
 const found=steps.findIndex(s=>position<s.start+s.length),step=found<0?steps.length-1:found,cur=steps[step];
 /* 주제별 학습: 가운데 무대에 흰 종이를 펴요 */
 const course=courses[id],study=useStudy(id,course),inLab=tab==='lab';
 const openLab=()=>{setPlaying(false);setTab('lab')};
 const seek=(t:number)=>{clock.current=Math.min(end,Math.max(0,t));setPosition(clock.current)};
 const go=(i:number)=>{if(i<0||i>=steps.length)return;if(inLab)setTab('steps');seek(steps[i].start+(playing?0:steps[i].length*.52));requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))};
 const toggle=()=>{if(clock.current>=end){seek(0);setPlaying(true)}else setPlaying(v=>!v)};
 useEffect(()=>{if(!playing)return;let prev=performance.now(),raf=0;const tick=(now:number)=>{if(now-prev>=(three?54:33)){const dt=(document.hidden?0:Math.min(.45,(now-prev)/1000))*speed;prev=now;seek(clock.current+dt);if(clock.current>=end){setPlaying(false);return}}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[playing,speed,three,end]);
 /* 본 단계까지를 함께 적어 두면 학습 홈 카드가 진행을 보여 줘요 */
 useEffect(()=>{if(inLab)return;try{const old=JSON.parse(localStorage.getItem(stepKey(id))||'null');localStorage.setItem(stepKey(id),JSON.stringify({t:'fab',i:step,m:Math.max(step,old?.n===steps.length?old.m??0:0),n:steps.length,name:steps[step].title}))}catch{}},[id,step,inLab]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{const t=e.target as HTMLElement|null;if(t?.closest?.('input,textarea,select,[contenteditable=true]'))return;
  if(e.altKey&&e.key==='ArrowRight'){e.preventDefault();inLab?study.next():go(step+1)}else if(e.altKey&&e.key==='ArrowLeft'){e.preventDefault();inLab?study.back():go(step-1)}
  else if(!inLab&&e.code==='Space'&&!t?.closest?.('button,a,summary,[role=button]')){e.preventDefault();toggle()}};
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)});
 const signals=signalsAt(m.f),slot=signals[row]?row:0,which=signals[slot];
 const curve=useMemo(()=>'M'+Array.from({length:101},(_,i)=>{const s=signalsAt(phase(def.k,i/100*total))[slot];return (i*3).toFixed(1)+','+(65-56*clamp(s.value/s.max)).toFixed(1)}).join('L'),[def.k,slot]);
 const cx=m.kind==='process'?m.f.t/5*300:position<m.process.start?0:300;
 const showing=m.kind==='process';
 return <main className="glb-page lesson-workbench shell-page fab-lesson" data-lab={inLab||undefined} {...shell.attrs}>
  <ShellChips leftId={id} left={def.title} right="메모 · AI"/>
  <button type="button" className="phone-back" aria-label="학습 홈으로 나가기" onClick={onExit}><Icon name="chevron-left" size={20}/></button>
  <div className="glb-grid shell-grid">
   <section className="glb-visual shell-center fab-visual" aria-label="공정 시뮬레이션">
    {inLab?<div className="fab-lab">{study.topic?<><TopicBar study={study}/><div className="fab-lab-body" key={study.key}><div className="etLab">{study.node}</div></div>
     <div className="fab-lab-foot"><button type="button" className="fab-lab-back" onClick={study.back}>이전</button><button type="button" className="fab-lab-next" data-quiet={study.quiet||undefined} disabled={!study.ready} onClick={study.next}>{study.label}</button></div></>
     :<div className="fab-lab-body"><TopicHome id={id} name={def.name} study={study} foot={course?.foot} extra={<button type="button" className="stMore" onClick={()=>go(0)}>장비 속 단면으로 공정 단계 보기</button>}/></div>}
    </div>:<>
    <div className="fab-canvas" key={reset}>
     {m.robot?<RobotCell s={m.robot} k={def.k}/>:showing?<ModelCanvas key={def.k} f={m.f} three={three} labels={labels}/>:<Supplement m={m} end={false}/>}
    </div>
    <div className="glb-player" role="group" aria-label="단계 재생">
     <button type="button" className="glb-icon" aria-label="이전 단계" data-tip="이전 단계" data-tip-pos="bottom" disabled={step===0} onClick={()=>go(step-1)}><Icon name="chevron-left"/></button>
     <span className="glb-player-title"><b>{String(step+1).padStart(2,'0')}</b><span>{cur.title}</span></span>
     <button type="button" className="glb-icon" aria-label="다음 단계" data-tip="다음 단계" data-tip-pos="bottom" disabled={step===steps.length-1} onClick={()=>go(step+1)}><Icon name="chevron-right"/></button>
     <i className="glb-sep" aria-hidden="true"/>
     <button type="button" className="glb-icon" aria-label={done?'다시 보기':playing?'일시정지':'재생'} data-tip={done?'다시 보기':playing?'일시정지':'재생'} data-tip-pos="bottom" onClick={toggle}><Icon name={done?'arrow-repeat':playing?'pause-fill':'play-fill'}/></button>
     <button type="button" className="glb-icon fab-speed" aria-label={`재생 속도 ${speed}배`} data-tip="재생 속도" data-tip-pos="bottom" onClick={()=>setSpeed(s=>SPEEDS[(SPEEDS.indexOf(s)+1)%SPEEDS.length])}>{speed}×</button>
     <input className="fab-seek" type="range" min={0} max={end} step={.01} value={position} aria-label="재생 위치" aria-valuetext={`${cur.title} · ${Math.round(position/end*100)}%`} style={{'--fill':position/end*100+'%'} as React.CSSProperties} onChange={e=>seek(+e.target.value)}/>
    </div>
    <div className="fab-view" role="group" aria-label="보는 방법" data-off={!showing||undefined}>
     <button type="button" aria-pressed={!three} disabled={!showing} onClick={()=>setThree(false)}>공정 단면</button><button type="button" aria-pressed={three} disabled={!showing} onClick={()=>setThree(true)}>3D 동작</button>
    </div>
    <CanvasToolbar hint={three||m.robot?'끌어서 돌리고, 휠로 확대해 보세요':'단계를 눌러 원하는 장면으로 이동해 보세요'} tiles={[{id:'labels',label:labels?'이름 숨기기':'이름 보기',icon:'chat-left-text',pressed:labels,disabled:!showing||three,onClick:()=>setLabels(v=>!v)},{id:'reset',label:'초기화',icon:'arrow-counterclockwise',onClick:()=>{seek(0);setThree(false);setSpeed(1);setReset(n=>n+1)}}]}/>
    </>}
   </section>

   <section id="shell-panel-left" className="glb-guide shell-left">
    <div className="workbench-panel-title"><PanelToggle side="left"/><button className="shell-back" data-tip="학습 홈" data-tip-pos="bottom" onClick={onExit}><Icon name="chevron-left"/><span className="sr-only">학습 홈</span></button><LessonTitle id={id} fallback={def.title}/><LessonNav current={id} area="8대 공정" onSwitch={onSwitch}/></div>
    <div className="glb-tabbar"><div className="glb-tabs2" role="tablist" aria-label="학습 보기">{course&&<button type="button" role="tab" aria-selected={inLab} onClick={()=>{if(inLab)study.open(null);else openLab()}}>주제별 학습</button>}<button type="button" role="tab" aria-selected={tab==='steps'} onClick={()=>setTab('steps')}>공정 단계</button><button type="button" role="tab" aria-selected={tab==='signals'} onClick={()=>setTab('signals')}>공정 현황</button></div></div>
    {inLab?<>
     <ol className="guide-items glb-steps st-list" aria-label="주제">{study.list.map((t,i)=>{const on=study.topic===t.id;return <li key={t.id}><button type="button" className={on?'active':''} aria-current={on?'step':undefined} onClick={()=>on||study.open(t.id)}><span>{String(i+1).padStart(2,'0')}</span>{t.name}<small>{t.done?<><Icon name="check-lg" size={14}/><span className="sr-only">완료</span></>:on&&study.head?`${study.head.at}/${study.head.size}`:''}</small></button></li>})}</ol>
    </>:tab==='steps'?<>
     <ol className="guide-items glb-steps" aria-label="학습 단계">{steps.map((s,i)=><li key={s.start}><button type="button" className={i===step?'active':''} aria-current={i===step?'step':undefined} onClick={()=>go(i)}><span>{String(i+1).padStart(2,'0')}</span>{s.title}</button></li>)}</ol>
     <article className="glb-stage-copy">
      <h2 ref={heading} tabIndex={-1}>{cur.title}</h2><p>{cur.body}</p>
      {cur.key&&<p className="glb-key"><b>핵심</b>{cur.key}</p>}
      {course&&step===steps.length-1&&<button type="button" className="fab-to-lab" onClick={openLab}>주제별로 자세히 공부하기</button>}
      <dl className="glb-terms">{def.terms.map(([t,d])=><div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
     </article>
    </>:<div className="fab-signals" role="tabpanel">
     <p className="glb-note">{showing?`${def.tool}의 모의 신호예요. 항목을 누르면 그래프가 바뀌어요.`:`지금은 ${cur.title} 장면이에요. 아래 신호는 ${def.tool}가 움직일 때 바뀌어요.`}</p>
     <ul>{signals.map((s,i)=><li key={s.name}><button type="button" aria-pressed={i===slot} onClick={()=>setRow(i)}><span>{s.name}</span><b>{num(s.value,s.places)}<small>{s.unit}</small></b><em>참고 {s.ref}</em></button></li>)}</ul>
     <figure><figcaption>{which.name}<b>{num(which.value,which.places)} {which.unit}</b></figcaption>
      <svg viewBox="0 0 300 74" preserveAspectRatio="none" role="img" aria-label={`${which.name} 변화 그래프`}><path d={curve} className="is-ghost"/><clipPath id="fab-now"><rect width={cx} height="74"/></clipPath><path d={curve} className="is-now" clipPath="url(#fab-now)"/><path d={`M${cx} 0V74`} className="is-cursor"/></svg></figure>
    </div>}
    <button type="button" className="btn btn--secondary fab-line-link" onClick={onLine}><Icon name="compass" className="lead"/>8대 공정 라인에서 보기</button>
    <details className="glb-about"><summary>이 학습에 대해</summary>
     <p>{def.intro}</p><ul>{def.goals.map(g=><li key={g}>{g}</li>)}</ul>
     <p className="glb-note">움직임, 시간, 신호는 이해를 돕기 위한 모의 값이에요. 실제 장비 운전이나 공정 설정에는 쓸 수 없어요.</p>
     <p className="glb-note"><b>참고한 공개 자료의 조건</b><br/>{p.evidence}<br/>{p.caveat}</p>
     <ul className="glb-refs"><li><a href={p.url} target="_blank" rel="noreferrer">{p.source}<Icon name="box-arrow-up-right" className="trail"/></a></li></ul>
    </details>
    <LessonCompanies id={id}/>
   </section>
   <Notes id={id} name={def.name} profile={profile} onQuiz={onMission}/>
  </div>
 </main>;
}
