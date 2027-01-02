import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Icon,type IconName} from './Icon';
import {toggleTheme,useDarkMode} from './theme';

/* 모든 화면 오른쪽 위에 고정되는 메뉴(햄버거).
   IA 순서: 팹 둘러보기 · 학습하러 가기 · 워크스페이스 · 퀴즈 풀러 가기 / 화면 모드 / 로그아웃 */
export type MenuTarget='line'|'tour'|'learn'|'quiz'|'workspace'|'logout'|'start';
const items:{id:Exclude<MenuTarget,'logout'|'start'>;label:string;icon:IconName}[]=[
 {id:'tour',label:'팹 둘러보기',icon:'compass'},
 {id:'line',label:'8대 공정 라인',icon:'grid-3x3-gap'},
 {id:'learn',label:'학습하러 가기',icon:'boxes'},
 {id:'workspace',label:'워크스페이스',icon:'journal-text'},
 {id:'quiz',label:'퀴즈 풀러 가기',icon:'check2-circle'},
];
export function AppMenu({current,onSelect,profile}:{current?:MenuTarget|null;onSelect:(target:MenuTarget)=>void;profile?:ReactNode}){
 const[open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),dark=useDarkMode();
 useEffect(()=>{if(!open)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);root.current?.querySelector<HTMLButtonElement>('.menu-button')?.focus()}};const down=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('keydown',key);document.addEventListener('pointerdown',down);return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',down)}},[open]);
 /* 처음 온 사람에게만: 이 메뉴에 무엇이 있는지 말풍선으로 */
 const[tip,setTip]=useState(()=>{try{return localStorage.getItem('semilab.menu.tip')!=='1'}catch{return false}});
 const hideTip=()=>{setTip(false);try{localStorage.setItem('semilab.menu.tip','1')}catch{/* 저장이 막힌 브라우저 */}};
 const pick=(t:MenuTarget)=>{setOpen(false);onSelect(t)};
 return <div ref={root} className="menu-wrap global-menu">
  <button className="menu-button" data-tip="메뉴" data-tip-pos="left" aria-label="메뉴 열기" aria-expanded={open} aria-haspopup="menu" onClick={()=>{hideTip();setOpen(o=>!o)}}><Icon name="list"/></button>
  {tip&&!open&&<div className="menu-tip" role="note"><p><b>다른 것도 해 볼 수 있어요</b>학습하기, 퀴즈, 워크스페이스는 여기에 있어요.</p><button type="button" aria-label="닫기" onClick={hideTip}><Icon name="x-lg" size={12}/></button></div>}
  {open&&<div className="dropdown" role="menu">
   <button role="menuitem" onClick={()=>pick('start')}><Icon name="arrow-left" className="lead"/>처음 화면</button>
   {items.map(item=><button key={item.id} role="menuitem" aria-current={current===item.id?'page':undefined} disabled={current===item.id} onClick={()=>pick(item.id)}><Icon name={item.icon} className="lead"/>{item.label}</button>)}
   <button role="menuitemcheckbox" aria-checked={dark} onClick={toggleTheme}><Icon name={dark?'sun':'moon-stars'} className="lead"/>{dark?'라이트 모드':'다크 모드'}</button>
   <hr/>
   {profile&&<div className="menu-profile">{profile}</div>}
   <button role="menuitem" className="menu-logout" onClick={()=>pick('logout')}><Icon name="box-arrow-right" className="lead"/>로그아웃</button>
  </div>}
 </div>;
}
