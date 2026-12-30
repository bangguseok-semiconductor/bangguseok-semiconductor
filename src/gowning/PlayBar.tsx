import {useEffect,useRef,type RefObject} from 'react';
import {Icon} from '../Icon';

/* 착용 순서 재생: 얇은 선 하나 + 아래 한 줄. 선은 순서마다 한 칸이고, 누르거나 끌면 그 시점으로 가요. */
const SPEEDS=[1,1.5,2,3];
const clock=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
type P={names:string[];lengths:number[];worn:number;busy:number|null;running:boolean;speed:number;time:RefObject<((i:number,u:number,sec:number)=>void)|null>;onPlay:()=>void;onSpeed:(n:number)=>void;onSeek:(i:number,u:number)=>void;onHold:(on:boolean)=>void;onJump:(i:number)=>void;onZoom:(k:number)=>void};
export function PlayBar({names,lengths,worn,busy,running,speed,time,onPlay,onSpeed,onSeek,onHold,onJump,onZoom}:P){
 const segs=useRef<(HTMLLIElement|null)[]>([]),label=useRef<HTMLSpanElement>(null),list=useRef<HTMLOListElement>(null),at=useRef({i:0,u:0}),drag=useRef(false);
 const total=lengths.reduce((a,b)=>a+b,0),ready=total>0,before=(i:number)=>lengths.slice(0,i).reduce((a,b)=>a+b,0),cur=busy??worn;
 const show=(i:number,u:number)=>{at.current={i,u};segs.current.forEach((e,k)=>{if(!e)return;e.style.setProperty('--u',String(k<i?1:k===i?u:0));e.toggleAttribute('data-now',k===Math.min(i,5))});const now=Math.min(total,before(i)+u*(lengths[i]??0));if(label.current)label.current.textContent=`${clock(now)} / ${clock(total)}`;list.current?.setAttribute('aria-valuenow',String(Math.round(now)));list.current?.setAttribute('aria-valuetext',`${names[Math.min(i,5)]}, ${clock(now)}`)};
 time.current=(i,u)=>show(i,u);
 useEffect(()=>{if(busy===null)show(worn,0)},[worn,busy,total]);
 const find=(x:number)=>{for(let i=0;i<6;i++){const r=segs.current[i]!.getBoundingClientRect();if(x<r.right+2||i===5)return{i,u:Math.max(0,Math.min(1,(x-r.left)/r.width))}}return{i:0,u:0}};
 const move=(x:number)=>{const p=find(x);onSeek(p.i,p.u);show(p.i,p.u)};
 const end=()=>{if(!drag.current)return;drag.current=false;list.current?.removeAttribute('data-drag');onHold(false)};
 const nudge=(d:number)=>{const now=Math.max(0,Math.min(total-.05,before(at.current.i)+at.current.u*(lengths[at.current.i]??0)+d));let i=0;while(i<5&&now>=before(i+1))i++;const u=(now-before(i))/lengths[i];onSeek(i,u);show(i,u)};
 return <>
  <ol ref={list} className="ov-line" role="slider" tabIndex={0} aria-label="착용 순서 재생 위치" aria-valuemin={0} aria-valuemax={Math.round(total)}
   onKeyDown={e=>{if(!ready)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();nudge(e.key==='ArrowRight'?2:-2)}}}
   onPointerDown={e=>{if(!ready||e.button>0)return;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.setAttribute('data-drag','');drag.current=true;onHold(true);move(e.clientX)}}
   onPointerMove={e=>{if(drag.current)move(e.clientX)}} onPointerUp={end} onPointerCancel={end}>
   {names.map((n,i)=><li key={n} className="ov-seg" data-tip={n} ref={e=>{segs.current[i]=e}} style={{flexGrow:lengths[i]??1}}><i/><b/></li>)}
  </ol>
  <div className="ov-row">
   <button type="button" className="ov-ic" disabled={!ready} data-tip={running?'일시정지':worn>5?'처음부터':'재생'} data-key="space" aria-label={running?'일시정지':worn>5?'처음부터 다시 재생':'이어서 재생'} onClick={onPlay}><Icon name={running?'pause-fill':'play-fill'}/></button>
   <span ref={label} className="ov-time">0:00 / 0:00</span>
   <div className="ov-names">{names.map((n,i)=><button key={n} type="button" className="ov-txt" disabled={!ready} aria-current={i===cur?'step':undefined} data-done={i<cur||undefined} onClick={()=>onJump(i)}>{n}</button>)}</div>
   <button type="button" className="ov-txt ov-speed" aria-label={`재생 속도 ${speed}배`} onClick={()=>onSpeed(SPEEDS[(SPEEDS.indexOf(speed)+1)%4])}>{speed}×</button>
   <Zoom ready={ready} onZoom={onZoom}/>
  </div>
 </>;
}
export function Zoom({ready,onZoom}:{ready:boolean;onZoom:(k:number)=>void}){return <>
 <button type="button" className="ov-ic" disabled={!ready} data-tip="축소" aria-label="축소" onClick={()=>onZoom(1/1.3)}><Icon name="dash-lg"/></button>
 <button type="button" className="ov-ic" disabled={!ready} data-tip="확대" data-edge aria-label="확대" onClick={()=>onZoom(1.3)}><Icon name="plus-lg"/></button></>}
