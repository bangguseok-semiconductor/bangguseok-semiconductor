import {useEffect,useRef,type RefObject} from 'react';
import {Icon} from '../Icon';

/* 착용 순서 재생 바: 순서마다 한 칸. 이름을 누르면 그 순서 처음으로, 막대를 누르거나 끌면 그 시점으로 가요. */
const SPEEDS=[1,1.5,2,3];
const clock=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
type P={names:string[];lengths:number[];worn:number;busy:number|null;running:boolean;speed:number;hidden:boolean;time:RefObject<((i:number,u:number,sec:number)=>void)|null>;onPlay:()=>void;onSpeed:(n:number)=>void;onSeek:(i:number,u:number)=>void;onHold:(on:boolean)=>void;onJump:(i:number)=>void};
export function PlayBar({names,lengths,worn,busy,running,speed,hidden,time,onPlay,onSpeed,onSeek,onHold,onJump}:P){
 const segs=useRef<(HTMLDivElement|null)[]>([]),label=useRef<HTMLSpanElement>(null),list=useRef<HTMLOListElement>(null),at=useRef({i:0,u:0}),drag=useRef(false);
 const total=lengths.reduce((a,b)=>a+b,0),ready=total>0,before=(i:number)=>lengths.slice(0,i).reduce((a,b)=>a+b,0);
 const show=(i:number,u:number)=>{at.current={i,u};segs.current.forEach((e,k)=>e?.style.setProperty('--u',String(k<i?1:k===i?u:0)));const now=Math.min(total,before(i)+u*(lengths[i]??0));if(label.current)label.current.textContent=`${clock(now)} / ${clock(total)}`;list.current?.setAttribute('aria-valuenow',String(Math.round(now)));list.current?.setAttribute('aria-valuetext',`${names[Math.min(i,5)]}, ${clock(now)}`)};
 time.current=(i,u)=>show(i,u);
 useEffect(()=>{if(busy===null)show(worn,0)},[worn,busy,total]);
 /* 화면의 x 위치 → 몇 번째 순서의 어느 지점인지 */
 const find=(x:number)=>{for(let i=0;i<6;i++){const r=segs.current[i]!.getBoundingClientRect();if(x<r.right+2||i===5)return{i,u:Math.max(0,Math.min(1,(x-r.left)/r.width))}}return{i:0,u:0}};
 const move=(x:number)=>{const p=find(x);onSeek(p.i,p.u);show(p.i,p.u)};
 const end=()=>{if(!drag.current)return;drag.current=false;list.current?.removeAttribute('data-drag');onHold(false)};
 const nudge=(d:number)=>{const now=Math.max(0,Math.min(total-.05,before(at.current.i)+at.current.u*(lengths[at.current.i]??0)+d));let i=0;while(i<5&&now>=before(i+1))i++;const u=(now-before(i))/lengths[i];onSeek(i,u);show(i,u)};
 return <div className="gown-bar" data-hide={hidden||undefined}>
  <button type="button" className="gown-play" disabled={!ready} aria-label={running?'일시정지':worn>5?'처음부터 다시 재생':'이어서 재생'} onClick={onPlay}><Icon name={running?'pause-fill':'play-fill'}/></button>
  <ol ref={list} className="gown-chapters" role="slider" tabIndex={hidden?-1:0} aria-label="착용 순서 재생 위치" aria-valuemin={0} aria-valuemax={Math.round(total)}
   onKeyDown={e=>{if(e.target!==e.currentTarget||!ready)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();nudge(e.key==='ArrowRight'?2:-2)}else if(e.key===' '){e.preventDefault();onPlay()}}}
   onPointerMove={e=>{if(drag.current)move(e.clientX)}} onPointerUp={end} onPointerCancel={end}>
   {names.map((n,i)=><li key={n} style={{flexGrow:lengths[i]??1}} data-state={busy===i?'now':i<worn?'done':i===worn?'next':'wait'}>
    <div className="gown-seg" ref={e=>{segs.current[i]=e}} onPointerDown={e=>{if(!ready||e.button>0)return;list.current?.setPointerCapture(e.pointerId);list.current?.setAttribute('data-drag','');drag.current=true;onHold(true);move(e.clientX)}}><i/><b/></div>
    <button type="button" disabled={!ready} onClick={()=>onJump(i)} title={`${n}부터 보기`}>{n}</button></li>)}
  </ol>
  <span ref={label} className="gown-time">0:00 / 0:00</span>
  <button type="button" className="gown-speed" aria-label={`재생 속도 ${speed}배`} title="재생 속도" onClick={()=>onSpeed(SPEEDS[(SPEEDS.indexOf(speed)+1)%4])}>{speed}×</button>
 </div>;
}
