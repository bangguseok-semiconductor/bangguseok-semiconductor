import {useEffect,useRef,useState,type KeyboardEvent} from 'react';
import {Icon} from '../Icon';
/* 왼쪽 위 버튼 하나에 장소 이동과 다른 보기를 모아 둬요. 방진복 · 에어샤워 · 8대 공정에서 같은 자리에 있어요 */
export const TOUR=['방진복','에어샤워','8대 공정'] as const;
export type MenuGroup={name:string;items:{id:string;label:string;onPick:()=>void}[]};
export function TourMenu({at,disabled,onGo,groups}:{at:number;disabled?:boolean;onGo:(i:number)=>void;groups:MenuGroup[]}){
 const[open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null);
 const close=(back?:boolean)=>{setOpen(false);if(back)button.current?.focus({preventScroll:true})};
 useEffect(()=>{if(disabled)setOpen(false)},[disabled]);
 useEffect(()=>{if(!open)return;root.current?.querySelector<HTMLElement>('[role=menuitem][aria-current]')?.focus({preventScroll:true});
  const down=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))close()};document.addEventListener('pointerdown',down,true);return()=>document.removeEventListener('pointerdown',down,true)},[open]);
 /* 메뉴가 열려 있는 동안에는 걷기 · 재생 단축키가 끼어들지 않아요 */
 const key=(e:KeyboardEvent)=>{if(!open)return;e.stopPropagation();const list=[...root.current!.querySelectorAll<HTMLElement>('[role=menuitem]')],i=list.indexOf((e.target as HTMLElement).closest('[role=menuitem]') as HTMLElement);
  const to=e.key==='ArrowDown'?(i+1)%list.length:e.key==='ArrowUp'?(i-1+list.length)%list.length:e.key==='Home'?0:e.key==='End'?list.length-1:-1;
  if(to>=0){e.preventDefault();list[to].focus()}else if(e.key==='Escape'){e.preventDefault();close(true)}else if(e.key==='Tab')close()};
 return <div ref={root} className="ov-menu" onKeyDown={key}>
  <button ref={button} type="button" className="ov-white" aria-haspopup="menu" aria-expanded={open} disabled={disabled} onClick={()=>setOpen(v=>!v)}><span>{TOUR[at]}</span><Icon name="chevron-down" size={16}/></button>
  {open&&<div className="ov-pop" role="menu" aria-label="장소와 보기">
   <div role="group" aria-label="장소"><small aria-hidden="true">장소</small>{TOUR.map((s,i)=><button key={s} type="button" role="menuitem" aria-current={i===at?'location':undefined} onClick={()=>{close();if(i!==at)onGo(i)}}>{s}{i===at&&<Icon name="check2" size={16}/>}</button>)}</div>
   {groups.map(g=><div key={g.name} role="group" aria-label={g.name}><small aria-hidden="true">{g.name}</small>{g.items.map(t=><button key={t.id} type="button" role="menuitem" onClick={()=>{close();t.onPick()}}>{t.label}</button>)}</div>)}
  </div>}
 </div>;
}
