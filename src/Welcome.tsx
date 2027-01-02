import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import './welcome.css';
import {Icon} from './Icon';
import {claimVisit,visitLogReady} from './visitLog';
import {AdminVisits} from './AdminVisits';
import {loadVisitor,saveVisitor,clearVisitor,type Visitor} from './visitorStore';
export type {Visitor};
const reduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const LineBackdrop=lazy(()=>import('./fabscope/LineBackdrop').catch(()=>({default:(()=>null) as any})));
/* 에어샤워 다음에 나오는 라인과 같은 공간을 첫 화면 배경으로 써요 */
function Backdrop({moving}:{moving:boolean}){const[on,setOn]=useState(false);return <div className="entry-world entry-line" role="img" aria-label="8대 공정 라인 3D 배경" data-on={on||undefined}><picture><source media="(orientation:portrait)" srcSet="models/gowning/line_tall.webp"/><img src="models/gowning/line_wide.webp" alt=""/></picture><Suspense fallback={null}><LineBackdrop moving={moving} onReady={()=>setOn(true)}/></Suspense></div>}
export function Welcome({visitor,onVisitor,onContinue,startAt='welcome',menu,onTour,onLine}:{visitor:Visitor;onVisitor:(v:Visitor)=>void;onContinue:()=>void;onLine:()=>void;onTour:()=>void;startAt?:'welcome'|'choice';menu?:import('react').ReactNode}){
 const [screen,setScreen]=useState<'welcome'|'choice'>(startAt),[playing,setPlaying]=useState(()=>!reduced()),[motion,setMotion]=useState(()=>!reduced());
 const [nicknameError,setNicknameError]=useState<''|'empty'|'taken'>(''),[checkingNick,setCheckingNick]=useState(false);
 const nicknameInput=useRef<HTMLInputElement>(null);
 const[returning,setReturning]=useState(()=>!!loadVisitor());
 const[adminOpen,setAdminOpen]=useState(false);
 const requestContinue=()=>onContinue();
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[screen]);
 useEffect(()=>{if(typeof window.matchMedia!=='function')return;const media=window.matchMedia('(prefers-reduced-motion: reduce)');const changed=()=>{setMotion(!media.matches);if(media.matches)setPlaying(false)};media.addEventListener?.('change',changed);return()=>media.removeEventListener?.('change',changed)},[]);
 const topHeader=<header className="entry-top"><span className="entry-brand"><span className="entry-mvp" title="최소 기능 제품 버전">MVP</span><span className="entry-wordmark">THE FIRST FAB <i>방구석 반도체</i></span></span><div><span className="entry-prototype">시제품 · 계정 인증 없음</span><button onClick={()=>setPlaying(p=>!p)} aria-pressed={!playing}>{playing?'배경 일시정지':'배경 재생'}</button>{menu}</div></header>;
 return <main className={'entry-page entry-'+screen}>
  <Backdrop key="bd" moving={motion&&playing}/>
  <div className="entry-vignette"/>
  {topHeader}
  {screen==='welcome'?<section className="welcome-card"><div className="guide-portrait"><img src="entry-guide.png" alt="흰 후드와 마스크를 착용한 가상의 연구원 캐릭터"/></div><div className="welcome-copy"><h1 ref={heading} tabIndex={-1}>방구석 반도체</h1><p className="entry-english">The First Fab</p><p className="entry-intro">처음 만나는 반도체의 세계.<br/>둘러보고, 만져보고, 나만의 발견을 시작하세요.</p><form noValidate onSubmit={async e=>{e.preventDefault();if(checkingNick)return;if(!visitor.nickname.trim()){setNicknameError('empty');nicknameInput.current?.focus();return}setCheckingNick(true);const r=await claimVisit(visitor);setCheckingNick(false);if(r==='taken'){setReturning(false);setNicknameError('taken');requestAnimationFrame(()=>{nicknameInput.current?.focus();nicknameInput.current?.select()});return}setNicknameError('');saveVisitor(visitor);setReturning(true);setScreen('choice')}}>{returning?<p className="entry-again"><strong>{visitor.nickname.trim()}</strong>님, 다시 오셨네요{visitor.organization.trim()&&<small>{visitor.organization.trim()}</small>}</p>:<><label>소속 <small>선택</small><input autoComplete="off" maxLength={60} placeholder="입력하지 않아도 시작할 수 있어요" value={visitor.organization} onChange={e=>onVisitor({...visitor,organization:e.target.value})}/></label><label>닉네임 <small className="entry-required">필수</small><input ref={nicknameInput} autoComplete="off" maxLength={30} required aria-required="true" aria-invalid={!!nicknameError} aria-describedby={nicknameError?'nickname-error':undefined} placeholder="어떻게 불러드릴까요?" value={visitor.nickname} onChange={e=>{onVisitor({...visitor,nickname:e.target.value});if(e.target.value.trim())setNicknameError('')}}/></label>{nicknameError&&<p id="nickname-error" className="entry-field-error" role="alert">{nicknameError==='taken'?'이미 다른 분이 쓰고 있는 닉네임이에요. 다른 닉네임을 입력해 주세요.':'닉네임을 입력해야 시작할 수 있어요.'}</p>}</>}<button className="entry-start" type="submit" disabled={checkingNick} aria-busy={checkingNick}>{checkingNick?'확인 중…':returning?'이어서 하기':'시작하기'}</button>{returning&&<button type="button" className="text-button entry-switch" disabled={checkingNick} onClick={()=>{clearVisitor();onVisitor({organization:'',nickname:''});setReturning(false);setNicknameError('');requestAnimationFrame(()=>nicknameInput.current?.focus())}}>다른 이름으로 시작하기</button>}{visitLogReady()&&<p className="welcome-privacy">{returning?'들어올 때마다 방문 기록이 남고, 운영자가 확인할 수 있어요.':'소속과 닉네임은 이 브라우저와 방문 기록에 저장돼요. 방문 기록은 운영자가 확인할 수 있어요.'}</p>}</form></div></section>:
  screen==='choice'?<section className="entry-choice-card"><h1 ref={heading} tabIndex={-1}>{visitor.nickname.trim()?`${visitor.nickname.trim()}님, `:''}어디서 시작할까요?</h1><p>처음이라면 8대 공정 라인에서 배워 보세요.<br/>배운 공정은 복습 노트에서 다시 볼 수 있어요.</p><div className="entry-options"><button onClick={onTour}><strong>팹 둘러보기</strong><small>방진복부터 클린룸까지 체험</small><b>둘러보기</b></button><button onClick={()=>onLine()}><strong>8대 공정 라인</strong><small>장비 앞에서 공정 배우기</small><b>배우러 가기</b></button><button onClick={requestContinue}><strong>복습 노트</strong><small>공정 다시 보기 · 메모 · 퀴즈</small><b>노트 열기</b></button></div><button className="entry-back" onClick={()=>setScreen('welcome')}>처음 화면으로</button></section>:
  null}
  {screen==='welcome'&&<button type="button" className="entry-admin" onClick={()=>setAdminOpen(true)}><Icon name="lock"/>관리자</button>}
  {adminOpen&&<AdminVisits onClose={()=>setAdminOpen(false)}/>}
  {!motion&&<footer className="entry-footer"><span>동작 줄이기 설정 적용 · 카메라 이동 없이 입장</span></footer>}
 </main>;
}
