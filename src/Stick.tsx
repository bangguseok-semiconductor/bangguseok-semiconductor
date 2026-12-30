import {useRef} from 'react';
/* 손가락으로 걷는 원판: 끝까지 밀면 뛰어요 */
export function Stick({onMove}:{onMove:(x:number,y:number)=>void}){
 const knob=useRef<HTMLElement>(null),on=useRef(false);
 const set=(x:number,y:number)=>{if(knob.current)knob.current.style.transform=`translate(${x*40}px,${-y*40}px)`;onMove(x,y)};
 const at=(e:React.PointerEvent)=>{const r=e.currentTarget.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/40,y=-(e.clientY-r.top-r.height/2)/40;const n=Math.hypot(x,y);if(n>1.4){x*=1.4/n;y*=1.4/n}set(x,y)};
 const end=()=>{on.current=false;set(0,0)};
 return <div className="ov-stick" aria-label="걷기 조작판" onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);on.current=true;at(e)}} onPointerMove={e=>{if(on.current)at(e)}} onPointerUp={end} onPointerCancel={end}><i ref={knob}/></div>;
}
