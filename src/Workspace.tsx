import {useEffect,useMemo,useRef,useState} from 'react';
import {uiZoom} from './uiZoom';
import type {ReactNode,PointerEvent as RPointerEvent,KeyboardEvent as RKeyboardEvent,CSSProperties} from 'react';
import {Icon,type IconName} from './Icon';
import {tiltHandlers} from './tilt';

/* 워크스페이스 — 피그마 파일 목록과 같은 저장 체계.
   모든 기록은 입력하는 즉시 저장되고, 마지막으로 고친 순서대로 보여요. */
/* 퀴즈 레벨 칩: 입문 · 기본 · 심화를 색으로 구분 */
const LEVEL_LABEL:Record<number,string>={1:'입문',2:'기본',3:'심화'};
function LevelChip({n}:{n?:number}){return n?<span className="ws-level" data-level={n}>Lv.{n} {LEVEL_LABEL[n]??''}</span>:null}
export type WsItem={id:string;kind:'file'|'memo'|'progress'|'quiz';title:string;module:string;detail:string;updated?:string|null;icon:IconName;wrong?:number;level?:number;/** 목록에 보이는 작은 사진 */thumb?:string;score?:string;open:()=>void;remove?:()=>void};
type Filter='recent'|'memo'|'record'|'quiz'|'wrong';
/* 순서: 학습 기록(공부한 학습) · 메모 · 퀴즈(미션 결과) · 최근 항목(전부 시간순) · 오답 모아보기 */
const filters:{id:Filter;label:string;icon:IconName}[]=[
 {id:'record',label:'학습 기록',icon:'book-open'},
 {id:'memo',label:'메모',icon:'file-earmark-text'},
 {id:'quiz',label:'퀴즈',icon:'trophy'},
 {id:'recent',label:'최근 항목',icon:'clock-history'},
 {id:'wrong',label:'오답 모아보기',icon:'x-circle'},
];
/* 목록 가운데 열: 학습 기록 = 분야(8대 공정 · 장비 · 설계), 메모 = 어느 학습의 메모인지, 퀴즈 = 오답 수, 그 밖 = 종류 */
const midHead:Record<Filter,string>={record:'장비',memo:'학습 기록',quiz:'수율',recent:'종류',wrong:'오답 수'};
const kindLabel={file:'학습 파일',memo:'메모',progress:'학습 기록',quiz:'퀴즈 결과'} as const;
export const relTime=(iso?:string|null)=>{if(!iso)return '';const t=new Date(iso).getTime();if(Number.isNaN(t))return '';const m=Math.round((Date.now()-t)/60000);if(m<1)return '방금';if(m<60)return `${m}분 전`;const h=Math.round(m/60);if(h<24)return `${h}시간 전`;const d=Math.round(h/24);if(d<7)return `${d}일 전`;return new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric'}).format(new Date(t))};
/* 왼쪽 목록 너비 — 경계선을 끌어 200~400px로 조절, 이 브라우저에 기억해요 */
const SIDE_MIN=200,SIDE_MAX=400,SIDE_DEF=264,clampSide=(w:number)=>Math.round(Math.min(SIDE_MAX,Math.max(SIDE_MIN,w)));
const readSide=()=>{try{const v=Number(localStorage.getItem('semilab.ws.sideW'));return v?clampSide(v):SIDE_DEF}catch{return SIDE_DEF}};
function SideResizer({width,onChange}:{width:number;onChange:(w:number)=>void}){
 const drag=useRef<{x:number;w:number}|null>(null),[dragging,setDragging]=useState(false);
 const down=(e:RPointerEvent<HTMLDivElement>)=>{if(e.button!==0)return;drag.current={x:e.clientX,w:width};e.currentTarget.setPointerCapture?.(e.pointerId);setDragging(true);document.body.classList.add('is-resizing')};
 const move=(e:RPointerEvent<HTMLDivElement>)=>{const d=drag.current;if(d)onChange(clampSide(d.w+(e.clientX-d.x)/uiZoom()))};
 const up=()=>{drag.current=null;setDragging(false);document.body.classList.remove('is-resizing')};
 const key=(e:RKeyboardEvent<HTMLDivElement>)=>{const st=e.shiftKey?32:16;let n=width;if(e.key==='ArrowLeft')n-=st;else if(e.key==='ArrowRight')n+=st;else if(e.key==='Home')n=SIDE_MIN;else if(e.key==='End')n=SIDE_MAX;else return;e.preventDefault();onChange(clampSide(n))};
 return <div className="panel-resizer ws-resizer" data-dragging={dragging||undefined} role="separator" aria-orientation="vertical" aria-label="목록 너비" aria-valuemin={SIDE_MIN} aria-valuemax={SIDE_MAX} aria-valuenow={width} tabIndex={0} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onDoubleClick={()=>onChange(SIDE_DEF)} title="끌어서 너비 조절 · 두 번 누르면 처음 너비"/>;
}
/* 메모는 글이 보이는 격자로, 나머지는 훑기 쉬운 목록으로 시작해요. 바꾸면 목록마다 따로 기억해요 */
const readView=(f:Filter):'grid'|'list'=>{const def=f==='memo'?'grid':'list';try{const v=localStorage.getItem('semilab.ws.view.'+f);return v==='list'||v==='grid'?v:def}catch{return def}};
type Sort='date'|'name';
const readSort=():Sort=>{try{return localStorage.getItem('semilab.ws.sort')==='name'?'name':'date'}catch{return 'date'}};

export function Workspace({items,profile,onLearn,onRemove}:{items:WsItem[];profile:ReactNode;onLearn:()=>void;onRemove?:(items:WsItem[])=>void}){
 const[filter,setFilter]=useState<Filter>('record'),[q,setQ]=useState(''),[view,setViewState]=useState(()=>readView('record')),[sort,setSortState]=useState(readSort);
 const setSort=(v:Sort)=>{setSortState(v);try{localStorage.setItem('semilab.ws.sort',v)}catch{}};
 useEffect(()=>setViewState(readView(filter)),[filter]);
 const[sideW,setSideWState]=useState(readSide),setSideW=(w:number)=>{setSideWState(w);try{localStorage.setItem('semilab.ws.sideW',String(w))}catch{}};
 const[selecting,setSelecting]=useState(false),[picked,setPicked]=useState<Set<string>>(()=>new Set()),[confirm,setConfirm]=useState<WsItem[]|null>(null),[more,setMore]=useState(false);
 const setView=(v:'grid'|'list')=>{setViewState(v);try{localStorage.setItem('semilab.ws.view.'+filter,v)}catch{}};
 const sorted=useMemo(()=>[...items].sort((a,b)=>sort==='name'?a.title.localeCompare(b.title,'ko',{numeric:true}):(b.updated?Date.parse(b.updated):0)-(a.updated?Date.parse(a.updated):0)),[items,sort]);
 const match=(f:Filter,i:WsItem)=>(f==='recent'&&i.kind!=='file')||(f==='memo'&&i.kind==='memo')||(f==='record'&&i.kind==='progress')||(f==='quiz'&&i.kind==='quiz')||(f==='wrong'&&!!i.wrong);
 const pass=(i:WsItem)=>match(filter,i);
 const shown=sorted.filter(i=>pass(i)&&(i.title+i.module+i.detail).toLowerCase().includes(q.trim().toLowerCase()));
 const count=(f:Filter)=>sorted.filter(i=>match(f,i)).length;
 const current=filters.find(f=>f.id===filter)!;
 /* 삭제: 개별(카드 휴지통) · 여러 개(선택 모드) · 이 목록 모두 — 항상 한 번 확인해요 */
 const removable=shown.filter(i=>i.remove);
 const pick=(id:string)=>setPicked(p=>{const n=new Set(p);if(n.has(id))n.delete(id);else n.add(id);return n});
 const endSelect=()=>{setSelecting(false);setPicked(new Set())};
 const allPicked=removable.length>0&&removable.every(i=>picked.has(i.id));
 const doRemove=()=>{if(confirm&&onRemove)onRemove(confirm);setConfirm(null);endSelect()};
 useEffect(()=>{endSelect();setMore(false)},[filter]);
 useEffect(()=>{if(!more)return;const close=(e:PointerEvent)=>{if(!(e.target as HTMLElement).closest?.('.ws-more'))setMore(false)};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close)},[more]);
 useEffect(()=>{if(!confirm&&!selecting)return;const key=(e:KeyboardEvent)=>{if(e.key!=='Escape')return;if(confirm)setConfirm(null);else endSelect()};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[confirm,selecting]);
 /* 여러 개 고르기 (파인더처럼): ⌘/Ctrl+클릭 = 하나씩 더하기·빼기, Shift+클릭 = 범위, 빈 곳에서 끌기 = 사각형으로 고르기,
    ⌘/Ctrl+A = 모두, Delete/Backspace = 고른 것 삭제(확인 후) */
 const anchorId=useRef<string|null>(null),[box,setBox]=useState<{x0:number;y0:number;x1:number;y1:number}|null>(null);
 const itemClick=(i:WsItem,e:{metaKey:boolean;ctrlKey:boolean;shiftKey:boolean})=>{
  if((e.metaKey||e.ctrlKey)&&i.remove){setSelecting(true);pick(i.id);anchorId.current=i.id;return}
  if(e.shiftKey&&i.remove){const ids=removable.map(x=>x.id),a=Math.max(0,ids.indexOf(anchorId.current??ids[0])),b=ids.indexOf(i.id);const [lo,hi]=a<b?[a,b]:[b,a];setSelecting(true);setPicked(p=>{const n=new Set(p);ids.slice(lo,hi+1).forEach(x=>n.add(x));return n});return}
  if(selecting){if(i.remove){pick(i.id);anchorId.current=i.id}return}
  i.open()};
 const marqueeDown=(e:RPointerEvent<HTMLElement>)=>{if(e.button!==0||e.pointerType==='touch')return;const t=e.target as HTMLElement;if(t.closest('button,a,input,label,header,.ws-empty,[role=menu],[role=alertdialog]'))return;
  const keep=e.shiftKey||e.metaKey||e.ctrlKey,base=keep?new Set(picked):new Set<string>(),x0=e.clientX,y0=e.clientY;let moved=false;
  const move=(ev:PointerEvent)=>{if(!moved&&Math.hypot(ev.clientX-x0,ev.clientY-y0)<5)return;moved=true;const r={x0,y0,x1:ev.clientX,y1:ev.clientY};setBox(r);
   const L=Math.min(x0,ev.clientX),R=Math.max(x0,ev.clientX),T=Math.min(y0,ev.clientY),B=Math.max(y0,ev.clientY);const hit=new Set(base);
   document.querySelectorAll<HTMLElement>('.ws-main [data-ws-id]').forEach(el=>{const b=el.getBoundingClientRect(),id=el.dataset.wsId!;if(b.right>L&&b.left<R&&b.bottom>T&&b.top<B&&removable.some(x=>x.id===id))hit.add(id)});
   if(hit.size)setSelecting(true);setPicked(hit)};
  const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);document.body.classList.remove('is-marquee');setBox(null);if(!moved&&!keep&&selecting)endSelect()};
  document.body.classList.add('is-marquee');window.addEventListener('pointermove',move);window.addEventListener('pointerup',up)};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{const t=e.target as HTMLElement|null;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable)||confirm)return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='a'&&removable.length){e.preventDefault();setSelecting(true);setPicked(new Set(removable.map(i=>i.id)));return}
  if((e.key==='Delete'||e.key==='Backspace')&&picked.size){e.preventDefault();setConfirm(removable.filter(i=>picked.has(i.id)))}};
  document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[removable,picked,confirm]);
 const noun=filter==='memo'?'메모':filter==='quiz'||filter==='wrong'?'퀴즈 기록':filter==='record'?'학습 기록':'항목';
 const Check=({i}:{i:WsItem})=>i.remove?<button type="button" className="ws-check" role="checkbox" aria-checked={picked.has(i.id)} aria-label={`${i.title} 선택`} onClick={e=>{e.stopPropagation();if(!selecting)setSelecting(true);pick(i.id)}}><Icon name="check-lg"/></button>:null;
 const Trash=({i}:{i:WsItem})=>i.remove&&!selecting?<button type="button" className="ws-trash" aria-label={`${i.title} 삭제`} data-tip="삭제" data-tip-pos="bottom" onClick={e=>{e.stopPropagation();setConfirm([i])}}><Icon name="trash3"/></button>:null;
 return <div className="ws" style={{'--ws-side':sideW+'px'} as CSSProperties}>
  <aside className="ws-side">
   <SideResizer width={sideW} onChange={setSideW}/>
   <div className="ws-profile">{profile}</div>
   <label className="ws-search"><Icon name="search"/><input aria-label="워크스페이스 검색" placeholder="검색" value={q} onChange={e=>setQ(e.target.value)}/></label>
   <nav className="ws-nav" aria-label="워크스페이스">{filters.map(f=><button key={f.id} type="button" aria-current={filter===f.id?'page':undefined} onClick={()=>setFilter(f.id)}><Icon name={f.icon}/><span>{f.label}</span><small>{count(f.id)||''}</small></button>)}</nav>
   <button type="button" className="ws-learn" onClick={onLearn}><Icon name="boxes" className="lead"/>학습하러 가기</button>
  </aside>
  <main className="ws-main" onPointerDown={marqueeDown}>
   {box&&<div className="ws-marquee" style={{left:Math.min(box.x0,box.x1)/uiZoom(),top:Math.min(box.y0,box.y1)/uiZoom(),width:Math.abs(box.x1-box.x0)/uiZoom(),height:Math.abs(box.y1-box.y0)/uiZoom()}} aria-hidden="true"/>}
   <header className="ws-head" data-selecting={selecting||undefined}>{selecting
    ?<div className="ws-selbar" role="toolbar" aria-label="선택한 항목"><button type="button" className="ws-selbar-close" aria-label="선택 끝내기" data-tip="선택 끝내기" data-tip-pos="bottom" onClick={endSelect}><Icon name="x-lg"/></button><b aria-live="polite">{picked.size?`${picked.size}개 선택됨`:'항목을 골라 주세요'}</b>
     <div className="ws-selbar-actions"><button type="button" className="btn btn--tertiary" disabled={!removable.length} onClick={()=>setPicked(allPicked?new Set():new Set(removable.map(i=>i.id)))}>{allPicked?'선택 해제':'전체 선택'}</button><button type="button" className="btn ws-danger" disabled={!picked.size} onClick={()=>setConfirm(removable.filter(i=>picked.has(i.id)))}><Icon name="trash3" className="lead"/>삭제</button></div></div>
    :<><h1>{current.label}</h1><div className="ws-tools"><div className="ws-sortby" role="group" aria-label="정렬"><button type="button" aria-pressed={sort==='date'} onClick={()=>setSort('date')}>마지막 수정순</button><button type="button" aria-pressed={sort==='name'} onClick={()=>setSort('name')}>가나다순</button></div><div className="ws-view" role="group" aria-label="보기 방식"><button type="button" aria-pressed={view==='grid'} data-tip="격자로 보기" data-tip-pos="bottom" aria-label="격자로 보기" onClick={()=>setView('grid')}><Icon name="grid-3x3-gap"/></button><button type="button" aria-pressed={view==='list'} data-tip="목록으로 보기" data-tip-pos="bottom" aria-label="목록으로 보기" onClick={()=>setView('list')}><Icon name="list-ul"/></button></div><div className="ws-more"><button type="button" className="ws-more-btn" aria-label="더 보기" aria-haspopup="menu" aria-expanded={more} data-tip="더 보기" data-tip-pos="bottom" disabled={!removable.length} onClick={()=>setMore(v=>!v)}><Icon name="three-dots"/></button>
     {more&&<div className="ws-more-menu" role="menu"><button type="button" role="menuitem" onClick={()=>{setMore(false);setSelecting(true)}}><Icon name="check2-circle" className="lead"/>여러 개 선택</button><hr/><button type="button" role="menuitem" className="is-danger" onClick={()=>{setMore(false);setConfirm(removable)}}><Icon name="trash3" className="lead"/>{noun} 모두 삭제</button></div>}</div></div></>}</header>
   {shown.length===0?<div className="ws-empty"><Icon name="folder2" size={32}/><h2>{q?'일치하는 항목이 없어요':filter==='wrong'?'틀린 문제가 없어요':filter==='quiz'?'아직 푼 퀴즈가 없어요':'아직 저장된 항목이 없어요'}</h2><p>학습 화면에서 메모를 쓰거나 퀴즈를 풀면 여기에 자동으로 저장돼요.</p><button type="button" className="ws-learn" onClick={onLearn}>학습하러 가기</button></div>:
    view==='grid'?<ul className="ws-grid" data-selecting={selecting||undefined}>{shown.map(i=><li key={i.id} data-ws-id={i.id} className="ws-cell" data-picked={picked.has(i.id)||undefined}><Check i={i}/><Trash i={i}/><button type="button" className="ws-card tilt-card" aria-pressed={selecting&&i.remove?picked.has(i.id):undefined} onClick={e=>itemClick(i,e)} {...tiltHandlers(3)}><span className="ws-thumb" data-kind={i.kind}>{i.thumb?<img src={i.thumb} alt=""/>:<Icon name={i.icon} size={28}/>}{i.kind==='memo'&&i.detail&&<span className="ws-thumb-text">{i.detail}</span>}</span><span className="ws-card-body"><strong>{i.title}</strong><LevelChip n={i.level}/><time dateTime={i.updated||undefined}>{i.updated?relTime(i.updated)+(i.kind==='file'?' 열어 봄':' 수정'):'저장 기록 없음'}</time></span></button></li>)}</ul>:
    <div className="ws-list" role="table" aria-label={current.label}><div className="ws-row ws-row-head" role="row"><span role="columnheader">이름</span><span role="columnheader">{midHead[filter]}</span><span role="columnheader">마지막 수정</span></div>{shown.map(i=><div key={i.id} data-ws-id={i.id} className="ws-row-wrap" data-picked={picked.has(i.id)||undefined}><Check i={i}/><button type="button" className="ws-row" role="row" onClick={e=>itemClick(i,e)}><span role="cell" className="ws-row-name"><span className="ws-row-icon" data-kind={i.kind} data-pic={i.thumb?'':undefined}>{i.thumb?<img src={i.thumb} alt=""/>:<Icon name={i.icon}/>}</span><span className="ws-row-text"><strong>{i.title}</strong>{i.detail&&<small>{i.detail}</small>}</span><LevelChip n={i.level}/></span><span role="cell">{filter==='wrong'?`${i.wrong}개`:filter==='quiz'?(i.score??i.detail):filter==='record'||filter==='memo'?i.module:<>{kindLabel[i.kind]}{i.wrong?` · 오답 ${i.wrong}개`:''}</>}</span><span role="cell">{relTime(i.updated)}</span></button><Trash i={i}/></div>)}</div>}
  </main>
  {confirm&&<div className="ws-confirm-scrim" onClick={e=>{if(e.target===e.currentTarget)setConfirm(null)}}><div className="ws-confirm" role="alertdialog" aria-modal="true" aria-labelledby="ws-confirm-title" aria-describedby="ws-confirm-desc">
   <span className="ws-confirm-icon" aria-hidden="true"><Icon name="trash3" size={20}/></span>
   <h2 id="ws-confirm-title">{confirm.length===1?`‘${confirm[0].title}’을(를) 삭제할까요?`:`${noun} ${confirm.length}개를 삭제할까요?`}</h2>
   <p id="ws-confirm-desc">삭제하면 되돌릴 수 없어요.{confirm.some(i=>i.kind==='progress')?' 학습 기록을 지워도 학습 화면과 메모는 그대로예요.':''}</p>
   <div className="ws-confirm-actions"><button type="button" className="btn btn--secondary" autoFocus onClick={()=>setConfirm(null)}>취소</button><button type="button" className="btn ws-danger" onClick={doRemove}>삭제</button></div>
  </div></div>}
 </div>;
}
