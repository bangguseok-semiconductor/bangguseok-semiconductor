import type {CSSProperties} from 'react';
/* 공정 수율을 웨이퍼 한 장으로. 문제 하나가 칩 묶음 하나예요. 맞히면 초록, 틀리면 빨강으로 켜져요 */
const R=92,S=18,cells:number[][]=[];
for(let y=-5;y<5;y++)for(let x=-5;x<5;x++)if([[x,y],[x+1,y],[x,y+1],[x+1,y+1]].every(([a,b])=>Math.hypot(a*S,b*S)<R-3))cells.push([x*S+1,y*S+1]);
/* 묶음이 한쪽에 몰리지 않게 섞어요 */
const spread=cells.map((_,i)=>(i*29)%cells.length);
export function WaferYield({marks,now,target,streak=0,big=false}:{marks:(boolean|null)[];now:number;target:number;streak?:number;big?:boolean}){
 const n=Math.max(1,marks.length);
 return <aside className="wy" data-big={big||undefined} aria-label={`공정 수율 ${now}퍼센트, 목표 ${target}퍼센트`}>
  <svg viewBox="-96 -96 192 192" aria-hidden="true">
   <defs><radialGradient id="wy-g" cx=".35" cy=".3" r=".9"><stop stopColor="var(--wy-a)"/><stop offset="1" stopColor="var(--wy-b)"/></radialGradient></defs>
   <path d={`M6 ${R}A${R} ${R} 0 1 0 -6 ${R}L0 ${R-7}Z`} fill="url(#wy-g)" stroke="var(--wy-line)" strokeWidth="1.5"/>
   {cells.map(([x,y],i)=>{const k=spread[i]%n,m=marks[k];return <rect key={i} x={x} y={y} width={S-2} height={S-2} rx="2" data-m={m===null?undefined:m?'ok':'no'} style={{animationDelay:`${(i%7)*40}ms`} as CSSProperties}/>})}
  </svg>
  <div><small>{big?'공정 수율':'현재 공정 수율'}</small><strong>{now}<i>%</i></strong>
   <span className="wy-bar"><b style={{width:`${now}%`}}/><u style={{left:`${target}%`}}/></span>
   <small>목표 {target}%{streak>1&&<em>{streak}문제 연속 정답</em>}</small></div>
 </aside>;
}
