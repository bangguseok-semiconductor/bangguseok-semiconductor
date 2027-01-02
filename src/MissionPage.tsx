import {Confetti} from './Confetti';
import {useEffect,useMemo,useRef,useState} from 'react';
import {uiZoom} from './uiZoom';
import type {ReactNode,DragEvent} from 'react';
import {Icon} from './Icon';
import {StudyHub} from './StudyHub';
import {recordPass} from './grade';
import {lessonTitle} from './LessonTitle';
import {missionSets,missionQuestions,missionNames,TARGET_YIELD,saveMissionResult,type MissionLesson,type MissionQ} from './missions';
import {readLessonNote,writeLessonNote} from './lessonNoteStore';
import {WaferYield} from './WaferYield';
import {MissionStart} from './MissionStart';
import './mission.css';
import './fabscope/etch/etch-lab.css';
import {HolePic,QuizFigure,TuneTask} from './fabscope/etch/EtchLab';
import {amount,base,dial,etch,moves,num,type Knobs} from './fabscope/etch/model';
import {flaws,knobs} from './fabscope/etch/course';

/* 퀴즈 미션 페이지
   퀴즈 풀기를 누르면 바로 문제 풀기 → 결과(공정 수율)
   오른쪽 끝 '메모' 탭을 누르면 학습 때 쓴 메모와 AI 어시스턴스를 꺼내 볼 수 있어요. */
type Answer=number|string[]|Knobs|null;
const isKnobs=(a:Answer):a is Knobs=>!!a&&typeof a==='object'&&!Array.isArray(a);
/* 바꾼 조건을 말로: '압력 기준 → 낮음' */
const tuned=(q:Extract<MissionQ,{kind:'tune'}>,a:Knobs)=>knobs.filter(x=>a[x.id]!==({...base,...q.start})[x.id]).map(x=>`${x.name} ${num(amount(x.id,({...base,...q.start})[x.id]))} → ${num(amount(x.id,a[x.id]))} ${dial[x.id][2]}`).join(', ')||'바꾸지 않음';
const answerText=(q:MissionQ)=>q.kind==='choice'?q.options[q.answer]:q.kind==='order'?q.items.join(' → '):`예: ${tuned(q,{...base,...q.start,...q.sample})}`;
const pickedText=(q:MissionQ,a:Answer)=>q.kind==='choice'?(typeof a==='number'?q.options[a]:'—'):q.kind==='tune'?(isKnobs(a)?tuned(q,a):'—'):(Array.isArray(a)&&a.length?a.join(' → '):'—');
const shuffle=<T,>(list:T[],seed:number)=>{const a=[...list];let x=seed||1;for(let i=a.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=Math.floor(x/233280*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(a.every((v,i)=>v===list[i])&&a.length>1)a.push(a.shift()!);return a};
const isRight=(q:MissionQ,a:Answer)=>q.kind==='choice'?a===q.answer:q.kind==='tune'?isKnobs(a)&&!etch(a,q.fine).flaws.length&&moves({...base,...q.start},a)<=q.limit:Array.isArray(a)&&a.length===q.items.length&&a.every((v,i)=>v===q.items[i]);

export function MissionPage({lesson,profile,onExit,onPick}:{lesson:MissionLesson;onPick:(l:MissionLesson)=>void;profile:ReactNode;onExit:()=>void}){
 const name=lessonTitle(lesson,missionNames[lesson]);
 const[phase,setPhase]=useState<'start'|'play'|'result'>('start'),[set,setSet]=useState(0),[round,setRound]=useState(1),sets=missionSets(lesson);
 const questions=useMemo(()=>missionQuestions(lesson,set),[lesson,set]);
 const[at,setAt]=useState(0),[answers,setAnswers]=useState<Answer[]>(()=>questions.map(()=>null)),[checked,setChecked]=useState<boolean[]>(()=>questions.map(()=>false));
 const[memoOpen,setMemoOpen]=useState(false),[onlyWrong,setOnlyWrong]=useState(false);
 const[note,setNote]=useState(()=>readLessonNote(lesson));
 const heading=useRef<HTMLHeadingElement>(null);
 /* 메모 패널 너비: 왼쪽 가장자리를 끌어 줄이고 늘려요(300~560px, 화면을 넘지 않게). 이 브라우저에 기억해요. */
 const[memoW,setMemoW]=useState(()=>{try{const n=Number(localStorage.getItem('semilab.mission.memoW'));return n>=300&&n<=560?n:364}catch{return 364}});
 const fitW=(w:number)=>Math.round(Math.max(300,Math.min(560,window.innerWidth/uiZoom()-120,w))/4)*4;
 const memoDrag=useRef<{x:number;w:number}|null>(null);
 const saveW=(w:number)=>{setMemoW(w);try{localStorage.setItem('semilab.mission.memoW',String(w))}catch{}};
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[phase,at]);
 const start=(n=set)=>{const list=missionQuestions(lesson,n);setSet(n);setAnswers(list.map(()=>null));setChecked(list.map(()=>false));setAt(0);setOnlyWrong(false);setRound(r=>r+1);setPhase('play')};
 const q=questions[at],a=answers[at]??null,done=checked[at];
 const correct=questions.filter((qq,i)=>checked[i]&&isRight(qq,answers[i]??null)).length;
 const solved=checked.filter(Boolean).length;
 const yieldNow=solved?Math.round(correct/questions.length*100):0;
 /* 문제마다 맞음·틀림. 웨이퍼 그림의 칩 색이 돼요 */
 const marks=questions.map((qq,i)=>checked[i]?isRight(qq,answers[i]??null):null);
 let streak=0;for(let i=at;i>=0&&marks[i]!==null;i--){if(!marks[i])break;streak++}
 const[dir,setDir]=useState(0);
 const go=(i:number)=>{if(i<0||i>=questions.length||i===at)return;setDir(i>at?1:-1);setAt(i)};
 const touch=useRef<{x:number;y:number}|null>(null);
 const setA=(v:Answer)=>setAnswers(list=>list.map((x,i)=>i===at?v:x));
 const check=()=>setChecked(list=>list.map((x,i)=>i===at?true:x));
 const finish=()=>{const c=questions.filter((qq,i)=>isRight(qq,answers[i]??null)).length,y=Math.round(c/questions.length*100);
  saveMissionResult({id:Date.now().toString(36),lesson,level:0,total:questions.length,correct:c,wrong:questions.length-c,yield:y,date:new Date().toISOString()});
  /* 등급은 예전과 같은 기준으로 세요: 전부 맞히면 그 공정의 예전 레벨 1~3을 모두 통과한 것과 같아요 */
  if(c===questions.length)(sets>1?[set+1]:[1,2,3]).forEach(n=>recordPass(`mission:${lesson}:${n}`));setPhase('result')};
 const ready=q?.kind==='choice'?a!==null:q?.kind==='tune'?isKnobs(a)&&moves({...base,...q.start},a)>0&&moves({...base,...q.start},a)<=q.limit:Array.isArray(a)&&q&&a.length===(q.kind==='order'?q.items.length:0);
 const finalCorrect=questions.filter((qq,i)=>isRight(qq,answers[i]??null)).length,finalYield=Math.round(finalCorrect/Math.max(1,questions.length)*100),success=finalYield>=TARGET_YIELD;
 /* 키보드로 풀기: 선택지는 A·B·C(또는 1·2·3), 순서 문제는 박스 순서대로 갈 자리 숫자를 입력(예: 4213), Enter로 정답 확인 · 다음 */
 const[typed,setTyped]=useState<number[]>([]);
 useEffect(()=>{setTyped([])},[at,round]);
 const orderPool=q?.kind==='order'?shuffle(q.items,round*31+at):[];
 const keys=useRef({q,done,ready,at,total:questions.length,typed,orderPool,phase,setA,check,finish,go});keys.current={q,done,ready,at,total:questions.length,typed,orderPool,phase,setA,check,finish,go};
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{const k=keys.current;if(k.phase!=='play'||!k.q||e.metaKey||e.ctrlKey||e.altKey)return;const t=e.target as HTMLElement|null;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable||t.closest('.mission-memo,.study-hub')))return;
  if(e.key==='Enter'){if(t&&t.tagName==='BUTTON'&&!t.closest('.mission-choices,.mission-order'))return;e.preventDefault();if(!k.done){if(k.ready)k.check()}else if(k.at<k.total-1)k.go(k.at+1);else k.finish();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(t?.closest('[role=separator]'))return;e.preventDefault();k.go(k.at+(e.key==='ArrowLeft'?-1:1));return}
  if(k.done)return;
  if(k.q.kind==='choice'){const n=/^[a-z]$/i.test(e.key)?e.key.toLowerCase().charCodeAt(0)-97:/^[1-9]$/.test(e.key)?+e.key-1:-1;if(n>=0&&n<k.q.options.length){e.preventDefault();k.setA(n)}return}
  if(k.q.kind==='tune')return;
  const n=k.q.items.length;
  if(e.key==='Backspace'){e.preventDefault();setTyped(x=>x.slice(0,-1));return}
  if(e.key==='Escape'){setTyped([]);k.setA([]);return}
  if(/^[1-9]$/.test(e.key)){const d=+e.key;e.preventDefault();if(d>n||k.typed.includes(d)||k.typed.length>=n)return;const next=[...k.typed,d];setTyped(next);
   if(next.length===n){const v=new Array<string>(n);next.forEach((slot,box)=>{v[slot-1]=k.orderPool[box]});k.setA(v)}}};
  window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[]);

 if(phase==='start')return <MissionStart lesson={lesson} count={questions.length} onPick={onPick} onStart={()=>start(0)} onExit={onExit}/>;
 const order=questions.map((_,i)=>i).sort((x,y)=>Number(marks[x]===true)-Number(marks[y]===true)||x-y);
 return <main className="mission-page" data-memo={memoOpen||undefined}>
  <header className="mission-head">
   <div className="mission-title-chip"><button type="button" className="mission-back" data-tip="학습으로 돌아가기" data-tip-pos="bottom" onClick={onExit}><Icon name="chevron-left"/><span className="sr-only">학습으로 돌아가기</span></button><span>{name} 미션</span></div>
   {phase==='play'&&<div className="mission-progress" aria-label={`${questions.length}문제 중 ${at+1}번째`}>
    <ol>{questions.map((_,i)=><li key={i} data-state={i===at?'now':checked[i]?(isRight(questions[i],answers[i]??null)?'right':'wrong'):undefined}><button type="button" onClick={()=>go(i)} aria-label={`${i+1}번 문제${marks[i]===null?'':marks[i]?' · 정답':' · 오답'}`}>{i+1}</button></li>)}</ol>
    <div className="mission-bar"><i style={{width:`${(solved/questions.length)*100}%`}}/></div>
   </div>}
  </header>

  <section className="mission-board" aria-hidden={phase!=='play'}
   onTouchStart={e=>{const t=e.target as HTMLElement;touch.current=e.touches.length>1||t.closest('input,.mission-card')?null:{x:e.touches[0].clientX,y:e.touches[0].clientY}}}
   onTouchEnd={e=>{const s=touch.current;touch.current=null;if(!s)return;const x=e.changedTouches[0].clientX-s.x,y=e.changedTouches[0].clientY-s.y;if(Math.abs(x)>64&&Math.abs(y)<40)go(at+(x<0?1:-1))}}>
   {(phase==='play'||phase==='result')&&q?<>
    <WaferYield marks={marks} now={yieldNow} target={TARGET_YIELD} streak={streak}/>
    <div className="mission-work" key={round+'-'+at} data-dir={dir||undefined}>
    <div className="mission-meta"><span>문제 {at+1} / {questions.length}</span></div>
    <h1 ref={heading} tabIndex={-1} className="mission-q">{q.q}</h1>
    {q.sub&&<p className="mission-sub">{q.sub}</p>}
    {q.kind==='choice'&&q.fig&&<QuizFigure key={'fig'+at} fig={q.fig}/>}
    {q.kind==='tune'?<TuneTask key={round+'-'+at} start={q.start} fine={q.fine} limit={q.limit} goal={done&&!isRight(q,a)?q.sample:null} value={isKnobs(a)?a:null} locked={!!done} onChange={setA}/>:q.kind==='choice'?<Choice key={round+'-'+at} q={q} value={a as number|null} locked={done} onPick={setA}/>:<Order key={round+'-'+at} q={q} value={(a as string[]|null)??[]} locked={done} seed={round*31+at} typed={typed} onChange={v=>{setTyped([]);setA(v)}}/>}
    {done&&<div ref={el=>{el?.parentElement?.querySelector('.mission-actions')?.scrollIntoView({block:'nearest',behavior:'smooth'})}} className={'mission-feedback '+(isRight(q,a)?'is-right':'is-wrong')} role="status"><strong><Icon name={isRight(q,a)?'check-lg':'x-lg'} size={18}/>{isRight(q,a)?'정답이에요':'아쉬워요'}</strong>{!isRight(q,a)&&<span>정답 · {answerText(q)}</span>}<p>{q.why}</p></div>}
    <div className="mission-actions">
     <button type="button" className="btn btn--secondary" disabled={at===0} onClick={()=>go(at-1)}>이전</button>
     {!done?<button type="button" className="btn btn--primary" disabled={!ready} onClick={check}>정답 확인</button>
      :at<questions.length-1?<button type="button" className="btn btn--primary" onClick={()=>go(at+1)}>다음 문제</button>
      :<button type="button" className="btn btn--primary" onClick={finish}>결과 보기</button>}
    </div>
    </div>
   </>:<div className="mission-board-empty" aria-hidden="true"><Icon name="check2-circle" size={48}/></div>}
  </section>

  {phase==='result'&&success&&<Confetti/>}
  {phase==='result'&&<div className="mission-scrim"><div className="mission-result" role="dialog" aria-modal="true" aria-labelledby="mission-result-title">
   <div className="mission-result-side">
    <h1 id="mission-result-title" ref={heading} tabIndex={-1}>{success?'미션 성공':'미션 실패'}</h1>
    <WaferYield marks={marks} now={finalYield} target={TARGET_YIELD} big/>
    <p>총 {questions.length}개의 공정 미션 중 <b>{finalCorrect}개</b>를 해결했어요.<br/>{success?'목표 수율을 달성했어요.':`목표 수율 ${TARGET_YIELD}%까지 ${TARGET_YIELD-finalYield}%가 남았어요. 오답 피드백을 확인하고 다시 도전해 보세요.`}</p>
    <div className="mission-result-actions"><button type="button" className="btn btn--primary btn--lg" onClick={()=>success&&sets>1?start((set+1)%sets):start()}>{success&&sets>1?'새 문제 풀기':'다시 도전하기'}</button><button type="button" className="btn btn--tertiary mission-result-exit" onClick={onExit}>나가기</button></div>
   </div>
   <div className="mission-review">
    <div className="mission-review-top"><h2>문제 다시 보기</h2><div className="mission-seg" role="group" aria-label="보여 줄 문제"><button type="button" aria-pressed={!onlyWrong} onClick={()=>setOnlyWrong(false)}>전체 보기 <b>{questions.length}</b></button><button type="button" aria-pressed={onlyWrong} disabled={finalCorrect===questions.length} onClick={()=>setOnlyWrong(true)}>오답만 보기 <b>{questions.length-finalCorrect}</b></button></div></div>
    <ol>{order.map(i=>{const qq=questions[i],ans=answers[i]??null,ok=isRight(qq,ans);if(onlyWrong&&ok)return null;return <li key={i}>
    <div className="mission-review-head"><span className={'mission-tag '+(ok?'is-right':'is-wrong')}><Icon name={ok?'check-lg':'x-lg'} size={16}/>{ok?'정답':'오답'}</span><h3>{i+1}. {qq.q}</h3></div>
    <dl><div><dt>내가 고른 답</dt><dd>{pickedText(qq,ans)}</dd></div>
    {!ok&&<div><dt>정답</dt><dd>{answerText(qq)}</dd></div>}
    <div><dt>해설</dt><dd>{qq.why}</dd></div></dl>
   </li>})}</ol>
   </div>
  </div></div>}

  {phase==='play'&&<button type="button" className="mission-memo-tab" aria-expanded={memoOpen} aria-controls="mission-memo" onClick={()=>setMemoOpen(v=>!v)}><Icon name={memoOpen?'x-lg':'journal-text'}/><span>{memoOpen?'닫기':'메모'}</span></button>}
  {memoOpen&&<div className="mission-memo-scrim" onClick={()=>setMemoOpen(false)} aria-hidden="true"/>}
  {memoOpen&&<aside id="mission-memo" className="mission-memo shell-page" aria-label="학습 메모와 AI 어시스턴스" style={{width:fitW(memoW)}}>
   <div className="mission-memo-resizer" role="separator" aria-orientation="vertical" aria-label="메모 패널 너비" aria-valuemin={300} aria-valuemax={560} aria-valuenow={fitW(memoW)} tabIndex={0} title="끌어서 너비 조절 · 두 번 누르면 기본 너비"
    onPointerDown={e=>{if(e.button!==0)return;memoDrag.current={x:e.clientX,w:fitW(memoW)};e.currentTarget.setPointerCapture?.(e.pointerId);e.currentTarget.dataset.dragging='true'}}
    onPointerMove={e=>{const d=memoDrag.current;if(d)setMemoW(fitW(d.w+(d.x-e.clientX)/uiZoom()))}}
    onPointerUp={e=>{if(memoDrag.current){memoDrag.current=null;delete e.currentTarget.dataset.dragging;saveW(fitW(memoW))}}}
    onDoubleClick={()=>saveW(364)}
    onKeyDown={e=>{const step=e.shiftKey?32:16;if(e.key==='ArrowLeft'){e.preventDefault();saveW(fitW(memoW+step))}else if(e.key==='ArrowRight'){e.preventDefault();saveW(fitW(memoW-step))}}}/>
   <div className="mission-memo-head">{profile}<button type="button" className="hub-icon" aria-label="메모 닫기" onClick={()=>setMemoOpen(false)}><Icon name="x-lg"/></button></div>
   <StudyHub lesson={lesson==='gowning'?'gowning':lesson} primary={{label:`${name} 학습 메모`,value:note.text,updated:note.updated,failed:note.failed,onChange:t=>setNote(writeLessonNote(lesson,t))}}/>
  </aside>}
 </main>;
}

function Choice({q,value,locked,onPick}:{q:Extract<MissionQ,{kind:'choice'}>;value:number|null;locked:boolean;onPick:(n:number)=>void}){
 return <div className={'mission-choices'+(q.pics?' etLab etPics':'')} role="radiogroup">{q.options.map((o,i)=>{const state=locked?(i===q.answer?'right':i===value?'wrong':undefined):undefined;
  return <button key={i} type="button" role="radio" aria-checked={value===i} data-state={state} disabled={locked} onClick={()=>onPick(i)}><span className="mission-choice-key" title={`키보드 ${String.fromCharCode(65+i)} 또는 ${i+1}`}>{String.fromCharCode(65+i)}</span>{q.pics?<span className="mission-pic"><HolePic k={q.pics[i].knobs} fine={q.pics[i].fine} label={`그림 ${String.fromCharCode(65+i)}. ${flaws.find(f=>f.name===o)?.mean??'바닥까지 곧게 뚫린 모양'}`}/>{locked&&<b>{o}</b>}</span>:<span>{o}</span>}{state&&<em><Icon name={state==='right'?'check-lg':'x-lg'} size={16}/>{state==='right'?'정답':'내가 고른 답'}</em>}</button>})}</div>;
}

/* 순서 문제: 위 카드를 눌러(또는 끌어) 아래 칸에 차례로 놓아요. 놓인 칸을 누르면 다시 빠져요. */
function Order({q,value,locked,seed,typed=[],onChange}:{q:Extract<MissionQ,{kind:'order'}>;value:string[];locked:boolean;seed:number;typed?:number[];onChange:(v:string[])=>void}){
 const pool=useMemo(()=>shuffle(q.items,seed),[q,seed]);
 const[over,setOver]=useState<number|null>(null);
 const place=(item:string,slot?:number)=>{if(locked)return;const next=value.filter(v=>v!==item);if(slot===undefined||slot>=next.length)next.push(item);else next.splice(slot,0,item);onChange(next.slice(0,q.items.length))};
 const remove=(item:string)=>{if(!locked)onChange(value.filter(v=>v!==item))};
 const drag=(item:string)=>(e:DragEvent)=>{e.dataTransfer.setData('text/x-mission',item);e.dataTransfer.effectAllowed='move'};
 const drop=(slot:number)=>(e:DragEvent)=>{e.preventDefault();setOver(null);const item=e.dataTransfer.getData('text/x-mission');if(item)place(item,slot)};
 return <div className="mission-order">
  <div className="mission-pool" aria-label="고를 카드 · 숫자 키로 갈 자리를 차례로 입력">{pool.map((item,k)=>{const used=value.includes(item),to=typed[k];return <button key={item} type="button" className="mission-card" draggable={!locked&&!used} onDragStart={drag(item)} disabled={locked||used} aria-pressed={used} data-typed={to?'':undefined} onClick={()=>place(item)}><span className="mission-card-key" aria-hidden="true">{k+1}</span>{item}{to&&<small className="mission-card-to">→ {to}번째</small>}</button>})}</div>
  {!locked&&<p className="mission-keyhint" aria-live="polite">{typed.length?<>입력 <b>{typed.join(' ')}</b>{typed.length<q.items.length?` · ${q.items.length-typed.length}개 더`:''} <kbd>⌫</kbd> 지우기</>:<>키보드: 카드 순서대로 갈 자리 숫자 입력 (예: {Array.from({length:q.items.length},(_,i)=>q.items.length-i).join('')}) · <kbd>Enter</kbd> 정답 확인</>}</p>}
  <ol className="mission-slots" aria-label="순서 칸">{q.items.map((_,i)=>{const item=value[i],state=locked&&item?(item===q.items[i]?'right':'wrong'):undefined;
   return <li key={i} data-over={over===i||undefined} data-state={state} onDragOver={e=>{if(!locked){e.preventDefault();setOver(i)}}} onDragLeave={()=>setOver(null)} onDrop={drop(i)}>
    {item?<button type="button" className="mission-card is-placed" disabled={locked} draggable={!locked} onDragStart={drag(item)} onClick={()=>remove(item)} aria-label={`${i+1}번째: ${item} · 눌러서 빼기`}>{item}</button>:<span className="mission-slot-num">{i+1}</span>}
   </li>})}</ol>
 </div>;
}
