import {useEffect,useRef,useState,type KeyboardEvent} from 'react';
import {Icon} from '../Icon';
/* 왼쪽 위: 지금 있는 장소. 누르면 방진복 · 에어샤워 · 8대 공정 사이를 옮겨 다녀요. 다른 기능은 여기에 숨기지 않고 오른쪽 위에 펼쳐 둬요 */
export const TOUR=['방진복','에어샤워','8대 공정'] as const;
export function TourMenu({at,disabled,onGo,onHome}:{at:number;disabled?:boolean;onGo:(i:number)=>void;/** 처음 고르는 화면으로 */onHome?:()=>void}){
 const[open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null);
 const close=(back?:boolean)=>{setOpen(false);if(back)button.current?.focus({preventScroll:true})};
 useEffect(()=>{if(disabled)setOpen(false)},[disabled]);
 useEffect(()=>{if(!open)return;root.current?.querySelector<HTMLElement>('[role=menuitem][aria-current]')?.focus({preventScroll:true});
  const down=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))close()};document.addEventListener('pointerdown',down,true);return()=>document.removeEventListener('pointerdown',down,true)},[open]);
 /* 메뉴가 열려 있는 동안에는 걷기 · 재생 단축키가 끼어들지 않아요 */
 const key=(e:KeyboardEvent)=>{if(!open)return;e.stopPropagation();const list=[...root.current!.querySelectorAll<HTMLElement>('[role=menuitem]')],i=list.indexOf((e.target as HTMLElement).closest('[role=menuitem]') as HTMLElement);
  const to=e.key==='ArrowDown'?(i+1)%list.length:e.key==='ArrowUp'?(i-1+list.length)%list.length:e.key==='Home'?0:e.key==='End'?list.length-1:-1;
  if(to>=0){e.preventDefault();list[to].focus()}else if(e.key==='Escape'){e.preventDefault();close(true)}else if(e.key==='Tab')close()};
 return <div className="ov-side">{onHome&&<button type="button" className="ov-white ov-home" aria-label="처음 화면으로" title="처음 화면으로" onClick={onHome}><Icon name="arrow-left" size={18}/></button>}<div ref={root} className="ov-menu" onKeyDown={key}>
  <button ref={button} type="button" className="ov-white" aria-haspopup="menu" aria-expanded={open} disabled={disabled} onClick={()=>setOpen(v=>!v)}><span>{TOUR[at]}</span><Icon name="chevron-down" size={16}/></button>
  {open&&<div className="ov-pop" role="menu" aria-label="장소">
   <div role="group" aria-label="장소">{TOUR.map((s,i)=><button key={s} type="button" role="menuitem" aria-current={i===at?'location':undefined} onClick={()=>{close();if(i!==at)onGo(i)}}>{s}{i===at&&<Icon name="check2" size={16}/>}</button>)}</div>
  </div>}
 </div></div>;
}
