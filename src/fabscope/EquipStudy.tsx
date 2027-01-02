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
import {uiZoom} from '../uiZoom';
import {LessonNav,type NavLesson} from '../lessonNav';
import {ModelCanvas} from './engine/ProcessHMI.tsx';
import {Supplement} from './engine/Progress.tsx';
import {frameAt} from './engine/sequence.ts';
import {profiles} from './engine/process.ts';
import {fabHost,opened,type Equip} from './engine/host.ts';
import {bayLessons} from './fabLessons';
import {looks} from './engine/journey.ts';
import {jobs,keyParts,partRole} from './engine/partRole.ts';
import {equipLesson} from './equipSteps';

/* 장비 배우기: 장비 하나를 부품으로 벌려 놓고, 핵심 부품을 하나씩 눌러 하는 일을 배우는 화면. 가운데 3D 장비와 위아래 도구 막대는 라인 엔진이 그리고,
   여기서는 양옆 패널만 얹어요. 왼쪽: 부품 알아보기 · 작동 순서, 오른쪽: 메모 · AI.
   작동 순서에서는 웨이퍼가 통에서 나와 → 공정을 거쳐 → 다시 통에 담기는 흐름을 왼쪽 그림과 가운데 장비가 같은 시계로 보여 줘요. */
const reduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const BACK='라인으로 돌아가기';
/* 이번에 눌러 본 부품. 다른 장비에 다녀와도 남아 있어요 */
const looked=new Map<string,Set<string>>();

/* 통과 장비 사이를 오가는 웨이퍼 한 장 */
function PodFigure({k,out,p}:{k:number;out:boolean;p:number}){
 const u=Math.min(1,Math.max(0,out?p/.74:(p-.22)/.78)),e=u*u*(3-2*u),go=out?1-e:e,empty=k===0&&!out,lift=out?Math.max(0,(p-.74)/.26):Math.max(0,1-p/.22),full=`#${(looks[Math.max(0,out?k:k-1)]).toString(16).padStart(6,'0')}`;
 return <div className="phCanvas"><svg className="equip-pod" viewBox="0 0 300 180" role="img" aria-label={out?'장비에서 통으로 돌아가는 웨이퍼':'통에서 장비로 들어가는 웨이퍼'}>
  <path d="M0 148H300" stroke="#ffffff2e"/><rect x="172" y="44" width="104" height="104" rx="6" fill="#2f363e" stroke="#ffffff3d"/><rect x="172" y="92" width="22" height="10" fill="#14181c"/>
  <g transform={`translate(0 ${-lift*96})`}><rect x="26" y="66" width="74" height="70" rx="4" fill="#d1962c33" stroke="#d1962c"/><path d="M52 66V58H74V66" fill="none" stroke="#d1962c" strokeWidth="3"/>
   {!(k===7&&out)&&[0,1,2,4,5].map(i=>!empty&&<rect key={i} x="34" y={76+i*10.5} width="58" height="3" rx="1.5" fill={full} opacity={k===0&&out?Math.min(1,Math.max(0,u*7-i)):1}/>)}</g>
  <path d="M40 148V140H86V148" fill="#59626b"/>
  {!empty&&!(k===7&&out)&&<rect x={34+go*165} y={107.5-13*Math.sin(Math.PI*Math.min(1,go*1.02))*.4-go*12-(go<.02?lift*96:0)} width="58" height="4" rx="2" fill={full} stroke="#f0852d" strokeWidth="1.5"/>}
 </svg></div>;
}

function Notes({id,name,profile,onQuiz}:{id:string;name:string;profile:ReactNode;onQuiz?:()=>void}){
 const[note,setNote]=useState(()=>readLessonNote(id));
 return <aside id="shell-panel-right" className="lesson-notes shell-right" aria-label="학습 도우미"><div className="lesson-notes-head">{profile}<div className="shell-actions">{onQuiz&&<button type="button" className="shell-quiz" onClick={onQuiz}>퀴즈 풀기</button>}<PanelToggle side="right"/></div></div>
  <StudyHub lesson={id} primary={{label:`${name} 메모`,value:note.text,updated:note.updated,failed:note.failed,onChange:text=>setNote(writeLessonNote(id,text))}}/></aside>;
}

export default function EquipStudy({equip:e,profile,menu,hidden,onQuiz}:{equip:Equip;profile:ReactNode;menu?:ReactNode;hidden?:boolean;onQuiz?:(bay:number)=>void}){
 const lesson=useMemo(()=>equipLesson(e.step),[e.step]),shell=useLessonShell(),page=useRef<HTMLElement>(null);
 const[tab,setTab]=useState<'steps'|'parts'>('parts'),[at,setAt]=useState(0),[playing,setPlaying]=useState(false);
 /* 겉모습(0) → 안을 연 모습과 하는 일(1) → 부품 하나씩(2) */
 const[peek,setPeek]=useState(0);
 const clock=useRef(0),act=fabHost.equip!,shown=lesson?tab:'parts';
 const last=lesson?lesson.steps.length-1:0,found=lesson?lesson.steps.findIndex(s=>at<s.start+s.length):0,step=found<0?last:found,cur=lesson?.steps[step];
 const p=cur?Math.min(1,Math.max(0,(at-cur.start)/cur.length)):0,done=!!lesson&&at>=lesson.length-.02;
 const seek=useCallback((t:number)=>{clock.current=t;setAt(t)},[]);
 /* 처음에는 벌려 놓은 부품부터. 작동 순서를 보다가 다른 공정으로 바꾸면 통에서 꺼내는 장면부터 끝까지 이어서 보여 줘요. 움직임을 줄인 기기에서는 멈춘 그림으로 */
 useEffect(()=>{if(e.part||tab==='parts'){setTab('parts');setPlaying(false);return}const first=lesson?.steps.find(s=>s.kind==='in');if(!first){setPlaying(false);return}
  if(reduced()||!e.acts){seek(first.start+first.length*(reduced()?.5:0));setPlaying(false)}else{seek(first.start);setPlaying(true);fabHost.flow=first.flow(0);act.play()}},[e.id,lesson]);
 useEffect(()=>{if(!lesson||!e.acts||e.part||opened.has(e.id)){setPeek(2);return}setPeek(0)},[e.id,lesson]);
 const look=()=>{opened.add(e.id);setPeek(1);act.explode()};
 const moment=useMemo(()=>lesson&&cur?.scene?frameAt(lesson.timeline,cur.scene(p)):null,[lesson,cur,p]);
 useLayoutEffect(()=>{fabHost.flow=e.acts&&cur?cur.flow(p):null},[cur,p,e.acts]);
 useEffect(()=>()=>{fabHost.flow=null},[]);
 const start=(i:number)=>{if(!lesson)return;const s=lesson.steps[i];if(e.part)act.part('');
  if(reduced())seek(s.start+s.length*.6);else{seek(s.start+.001);setPlaying(true)}
  if(e.acts&&!e.playing){fabHost.flow=s.flow(0);act.play()}};
 const toggle=()=>{if(playing)setPlaying(false);else if(done)start(lesson!.steps.findIndex(s=>s.kind==='in'));else{if(e.acts&&!e.playing)act.play();setPlaying(true)}};
 useEffect(()=>{if(!playing||!lesson||hidden)return;let prev=performance.now(),raf=0;const end=e.acts?lesson.length-.02:lesson.steps[step].start+lesson.steps[step].length-.02;
  const tick=(now:number)=>{if(now-prev>=30){const dt=document.hidden?0:Math.min(.2,(now-prev)/1000);prev=now;clock.current=Math.min(end,clock.current+dt);setAt(clock.current);if(clock.current>=end){setPlaying(false);return}}raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[playing,lesson,hidden,e.acts,e.acts?0:step]);
 /* 겉모습 · 투시 · 분해로 바꾸면 웨이퍼 흐름은 그 자리에서 멈춰요 */
 const was=useRef(e);
 useEffect(()=>{if(was.current.id===e.id&&was.current.playing&&!e.playing)setPlaying(false);was.current=e},[e.id,e.playing]);
 /* 3D에서 부품을 누르면 왼쪽이 구성 부품으로 바뀌어요 */
 useEffect(()=>{if(e.part){opened.add(e.id);setPeek(2);setTab('parts');setPlaying(false)}},[e.part]);
 const list=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(e.part&&shown==='parts')list.current?.querySelector('[aria-pressed=true]')?.parentElement?.scrollIntoView({block:'nearest'})},[e.part,shown]);
 /* 핵심 부품을 차례로 보고, 나머지는 아래에 접어 둬요 */
 const core=useMemo(()=>lesson&&e.acts?keyParts[lesson.k].filter(n=>e.parts.includes(n)):[],[lesson,e.acts,e.parts]),rest=useMemo(()=>e.parts.filter(n=>!core.includes(n)),[e.parts,core]);
 if(!looked.has(e.id))looked.set(e.id,new Set());const seen=looked.get(e.id)!;if(e.part)seen.add(e.part);
 const count=core.filter(n=>seen.has(n)).length,here=core.indexOf(e.part),next=here>=0&&here<core.length-1?core[here+1]:core.find(n=>!seen.has(n)),all=core.length>0&&count===core.length&&!(here>=0&&here<core.length-1);
 const toParts=()=>{setTab('parts');setPlaying(false);if(tab!=='parts'){opened.add(e.id);setPeek(p=>Math.max(1,p));act.explode()}},toSteps=()=>{if(tab==='steps')return;setTab('steps');start(lesson!.steps.findIndex(s=>s.kind==='in'))};
 const say=e.part?(lesson&&e.acts?partRole(lesson.k,e.part):'')||e.note:'';
 const row=(n:string,i:number)=>{const on=e.part===n,text=on?say:'';return <li key={n} data-on={on||undefined}><button type="button" aria-pressed={on} onClick={()=>act.part(on?'':n)}>{i>0&&<i aria-label={seen.has(n)?`${i}번, 봤어요`:`${i}번`}>{seen.has(n)&&!on?<Icon name="check-lg" size={12}/>:i}</i>}<span>{n}</span></button>
  {on&&text&&<div className="equip-part"><p>{text}</p></div>}</li>};

 /* 가운데 장비와 도구 막대가 패널에 가리지 않게, 남는 자리를 라인 엔진에 알려요 */
 const {left,right}=shell.collapsed;
 useLayoutEffect(()=>{const host=fabHost.root?.host as HTMLElement|undefined,el=page.current;if(!host||!el)return;
  const place=()=>{const box=(id:string)=>{const r=el.querySelector('#'+id)?.getBoundingClientRect();return r&&r.width?r:null},l=box('shell-panel-left'),r=box('shell-panel-right'),s=l??r,phone=!!s&&s.width>innerWidth*.9,
   L=phone||!l?0:l.right,R=phone||!r?0:innerWidth-r.left;
   host.style.setProperty('--eq-l',L+'px');host.style.setProperty('--eq-r',R+'px');host.style.setProperty('--eq-t',left?'68px':'12px');host.style.setProperty('--eq-b',phone&&s?Math.max(0,innerHeight-s.top)+'px':'0px');
   /* 패널을 넓혀 가운데가 좁아지면 작은 아이콘을 도구 막대 아래로 내리고 축 그림을 숨겨요 */
   host.toggleAttribute('data-eq-narrow',innerWidth-L-R<600);const z=uiZoom();el.style.setProperty('--say-l',L/z+'px');el.style.setProperty('--say-r',R/z+'px')};
  place();const ob=new ResizeObserver(place);el.querySelectorAll('.shell-left,.shell-right').forEach(x=>ob.observe(x));window.addEventListener('resize',place);
  const later=setTimeout(place,340);return()=>{clearTimeout(later);ob.disconnect();window.removeEventListener('resize',place)}},[left,right,shell.collapsed.sheet,shell.collapsed.wl,shell.collapsed.wr,e.id]);
 useEffect(()=>{fabHost.toggleWide=()=>setShellPanels(!(left&&right));fabHost.setWide?.(left&&right);return()=>{fabHost.toggleWide=undefined}},[left,right]);

 const id=lesson?.id??'cleanroom',title=lesson?.title??e.name,src=lesson&&profiles[lesson.k];
 return <main ref={page} className="glb-page lesson-workbench shell-page equip-study" {...shell.attrs} hidden={hidden}>
  <ShellChips leftId={lesson?id:undefined} left={title} right="메모 · AI"/>
  <button type="button" className="phone-back" aria-label={BACK} onClick={()=>act.back()}><Icon name="chevron-left" size={20}/></button>
  {menu}
  {say&&shown==='parts'&&<section className="equip-say" key={e.part} aria-live="polite" aria-label="고른 부품"><div><h2>{e.part}</h2><p>{say}</p></div><button type="button" onClick={()=>act.part('')}>전체 보기</button></section>}
  <div className="glb-grid shell-grid">
   <section id="shell-panel-left" className="glb-guide shell-left">
    <div className="workbench-panel-title"><PanelToggle side="left"/><button className="shell-back" data-tip={BACK} data-tip-pos="bottom" onClick={()=>act.back()}><Icon name="chevron-left"/><span className="sr-only">{BACK}</span></button>
     {lesson?<><LessonTitle key={id} id={id} fallback={title}/><LessonNav current={id as NavLesson} area="8대 공정" onSwitch={n=>{const k=(bayLessons as readonly string[]).indexOf(n);if(k>=0)act.process(k)}}/></>:<h1 className="lesson-title">{title}</h1>}</div>
    {lesson&&<div className="glb-tabbar"><div className="glb-tabs2" role="tablist" aria-label="보기"><button type="button" role="tab" aria-selected={tab==='parts'} onClick={toParts}>부품 알아보기</button><button type="button" role="tab" aria-selected={tab==='steps'} onClick={toSteps}>작동 순서</button></div></div>}
    {shown==='steps'&&lesson&&cur?<>
     <ol className="guide-items glb-steps" aria-label="작동 순서">{lesson.steps.map((s,i)=><li key={s.start}><button type="button" className={i===step?'active':''} aria-current={i===step?'step':undefined} onClick={()=>start(i)}><span>{String(i+1).padStart(2,'0')}</span>{s.title}</button></li>)}</ol>
     <article className="glb-stage-copy" aria-live="polite">
      <h2>{cur.title}</h2>
      <div className="equip-fig">{!moment?<PodFigure k={lesson.k} out={cur.kind==='out'} p={p}/>:moment.kind==='process'?<ModelCanvas key={lesson.k} f={moment.f} three={false} labels={false}/>:<Supplement m={moment} end={false}/>}
       <button type="button" className="equip-play" aria-label={playing?'멈추기':done?'처음부터 다시 보기':'이어서 보기'} onClick={toggle}><Icon name={playing?'pause-fill':'play-fill'} size={16}/></button></div>
      <p>{cur.body}</p>
      {cur.key&&<p className="glb-key"><b>핵심</b>{cur.key}</p>}
      <dl className="glb-terms">{lesson.terms.map(([t,d])=><div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
     </article>
     <details className="glb-about"><summary>이 학습에 대해</summary><p>{lesson.intro}</p>
      <p className="glb-note">교육용 가상 장비예요. 움직임과 시간은 이해를 돕기 위한 모의 값이라 실제 장비 운전에는 쓸 수 없어요.</p>
      {src&&<><p className="glb-note"><b>참고한 공개 자료의 조건</b><br/>{src.evidence}<br/>{src.caveat}</p><ul className="glb-refs"><li><a href={src.url} target="_blank" rel="noreferrer">{src.source}<Icon name="box-arrow-up-right" className="trail"/></a></li></ul></>}</details>
    </>:lesson&&e.acts&&peek<2?<><div className="equip-parts equip-peek" role="tabpanel" aria-live="polite">{peek===0?<>
      <div className="equip-id"><b>{e.name}</b><p>크고 복잡해 보이죠? 밖에서 보이는 건 대부분 덮개와 문이에요. 안은 어떻게 생겼는지 열어 봐요.</p></div></>:<>
      <div className="equip-id"><b>하는 일은 세 가지예요</b><p>부품은 많아도 모두 이 일을 하려고 있어요.</p></div>
      <ol>{jobs[lesson.k].map(t=><li key={t}>{t}</li>)}</ol></>}</div>
     <div className="equip-next"><button type="button" className="btn btn--primary" onClick={()=>peek?setPeek(2):look()}>{peek?'부품 하나씩 보기':'안쪽 열어 보기'}</button></div>
    </>:<><div className="equip-parts"  role={lesson?'tabpanel':undefined} ref={list}>
     <div className="equip-id"><b>{e.name}</b><p>{core.length?'부품이 보이게 벌려 놓았어요. 번호대로 눌러 무슨 일을 하는지 알아보세요.':e.desc}</p></div>
     {core.length>0?<><div className="equip-cap"><h2>핵심 부품</h2><span>{count} / {core.length}</span></div>
      <ul aria-label="핵심 부품">{core.map((n,i)=>row(n,i+1))}</ul>
      {rest.length>0&&<details className="equip-rest" key={rest.includes(e.part)?'on':'off'} open={rest.includes(e.part)}><summary>그 밖의 부품 {rest.length}개</summary><ul aria-label="그 밖의 부품">{rest.map(n=>row(n,0))}</ul></details>}</>
      :<ul aria-label="구성 부품">{rest.map(n=>row(n,0))}</ul>}
     <div className="equip-links">{e.cycle!==null&&<button type="button" className="equip-link" onClick={()=>act.cycle()}>{e.cycle?'움직임 멈추기':'움직이는 모습 보기'}</button>}
      {e.step===8&&<button type="button" className="equip-link" onClick={()=>act.read()}>세정 · 계측 알아보기</button>}
      {e.alert&&<button type="button" className="equip-link" onClick={()=>act.diagnose()}>{e.alert} 진단하기</button>}
      <button type="button" className="equip-link" onClick={()=>act.list()}>다른 장비 보기</button></div>
    </div>
    {core.length>0&&<div className="equip-next">{all&&<p>핵심 부품을 모두 봤어요.</p>}<button type="button" className="btn btn--primary" onClick={()=>all?toSteps():act.part(next!)}>{all?'움직이는 순서 보기':count?`다음: ${next}`:'첫 부품부터 보기'}</button></div>}</>}
   </section>
   <Notes key={id} id={id} name={title} profile={profile} onQuiz={lesson&&onQuiz?()=>onQuiz(lesson.k):undefined}/>
  </div>
 </main>;
}
