import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {createPortal} from 'react-dom';
import {Icon} from './Icon';
import {uiZoom} from './uiZoom';

/* 등급(명패) — 퀴즈를 모두 맞힌 횟수(성공한 공정 수)에 따라 바뀌어요.
   만점 기록은 recordPass(id)로 남기고, 이 브라우저에만 저장돼요. */
export const grades=[
 {id:'master',name:'마스터 엔지니어',min:100,range:'100개 이상'},
 {id:'chief',name:'수석 설계자',min:71,range:'71~99개'},
 {id:'expert',name:'전문 기술자',min:51,range:'51~70개'},
 {id:'mechanic',name:'메커닉',min:31,range:'31~50개'},
 {id:'technician',name:'테크니션',min:16,range:'16~30개'},
 {id:'novice',name:'입문 지망생',min:0,range:'15개 이하'},
] as const;
export type Grade=typeof grades[number];
export const gradeFor=(count:number):Grade=>grades.find(g=>count>=g.min)??grades[grades.length-1];

const KEY='semilab.passed';
const listeners=new Set<()=>void>();
const readIds=():string[]=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return []}};
let cache=readIds().length;
/** 퀴즈를 모두 맞혔을 때 한 번 호출 (같은 id는 한 번만 셈) */
export function recordPass(id:string){const ids=readIds();if(ids.includes(id))return;ids.push(id);try{localStorage.setItem(KEY,JSON.stringify(ids))}catch{}cache=ids.length;listeners.forEach(l=>l())}
export function usePassedCount(){return useSyncExternalStore(l=>{listeners.add(l);return()=>{listeners.delete(l)}},()=>cache,()=>cache)}

/** 명패 칩 — 누르면 등급 안내가 열려요 */
export function GradeChip({count}:{count:number}){
 const grade=gradeFor(count),[open,setOpen]=useState(false),[pos,setPos]=useState<{top:number;left:number}|null>(null),root=useRef<HTMLSpanElement>(null),pop=useRef<HTMLDivElement>(null);
 const toggle=()=>{const z=uiZoom(),r0=root.current?.getBoundingClientRect(),r=r0&&{bottom:r0.bottom/z,left:r0.left/z};const vw=window.innerWidth/z;if(r){const w=Math.min(352,vw-16);setPos({top:r.bottom+8,left:Math.max(8,Math.min(r.left,vw-w-8))})}setOpen(o=>!o)};
 useEffect(()=>{if(!open)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);root.current?.querySelector('button')?.focus()}};const down=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node)&&!pop.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('keydown',key);document.addEventListener('pointerdown',down);return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',down)}},[open]);
 return <span ref={root} className="grade-wrap">
  <button type="button" className="grade-chip" data-grade={grade.id} aria-expanded={open} aria-label={`등급 ${grade.name}, 등급 안내 보기`} onClick={toggle}>{grade.name}</button>
  {/* 패널에 가리거나 잘리지 않게 맨 위에 띄워요 */}
  {open&&createPortal(<div ref={pop} className="grade-pop" role="dialog" aria-label="등급 안내" style={pos?{top:pos.top,left:pos.left}:undefined}>
   <div className="grade-pop-head"><strong>등급 안내</strong><span>성공한 공정 {count}개</span></div>
   <table><thead><tr><th scope="col">등급</th><th scope="col">성공한 공정 수</th><th scope="col">명패</th></tr></thead>
    <tbody>{grades.map(g=><tr key={g.id} aria-current={g.id===grade.id?'true':undefined}><td>{g.name}</td><td>{g.range}</td><td><span className="grade-chip is-static" data-grade={g.id}>{g.name}</span></td></tr>)}</tbody></table>
  </div>,document.body)}
 </span>;
}

/** 프로필 — 누르면 링크로 초대하기와 로그아웃 */
export function ProfileBadge({name,org='',count,page,onLogout}:{name:string;org?:string;count:number;page?:string;onLogout?:()=>void}){
 const shown=name.trim()||'체험 학습자',[open,setOpen]=useState(false),[done,setDone]=useState(false),[pos,setPos]=useState({top:0,left:0}),btn=useRef<HTMLButtonElement>(null),pop=useRef<HTMLDivElement>(null);
 const toggle=()=>{const z=uiZoom(),r=btn.current!.getBoundingClientRect(),vw=innerWidth/z;setPos({top:r.bottom/z+8,left:Math.max(8,Math.min(r.left/z,vw-288))});setDone(false);setOpen(o=>!o)};
 useEffect(()=>{if(!open)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);btn.current?.focus()}};const down=(e:PointerEvent)=>{const t=e.target as Node;if(!btn.current?.contains(t)&&!pop.current?.contains(t))setOpen(false)};document.addEventListener('keydown',key);document.addEventListener('pointerdown',down);return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',down)}},[open]);
 const link=()=>{const u=new URL(location.href);u.hash='';u.search='';if(page&&page!=='home')u.searchParams.set('open',page);return u.href};
 const share=async()=>{const url=link();try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'방구석 반도체',url});else await navigator.clipboard.writeText(url);setDone(true)}catch{/* 공유를 취소했거나 복사가 막힌 환경 */}};
 return <div className="profile-badge"><button ref={btn} type="button" className="profile-open" aria-haspopup="dialog" aria-expanded={open} aria-label={`${shown} 프로필`} onClick={toggle}><span className="profile-avatar" aria-hidden="true">{Array.from(shown)[0]}</span><b className="profile-name">{shown}</b></button><GradeChip count={count}/>
  {open&&createPortal(<div ref={pop} className="profile-pop" role="dialog" aria-label="프로필" style={pos}>
   <div className="profile-who"><span className="profile-avatar" aria-hidden="true">{Array.from(shown)[0]}</span><div><b>{shown}</b>{org.trim()&&<small>{org.trim()}</small>}</div></div>
   <button type="button" onClick={share}><Icon name={done?'check2':'box-arrow-up-right'} size={16}/>{done?'링크를 복사했어요':'지금 화면 링크로 초대하기'}</button>
   {onLogout&&<><button type="button" onClick={()=>{setOpen(false);onLogout()}}><Icon name="box-arrow-right" size={16}/>로그아웃</button></>}
  </div>,document.body)}
 </div>;
}
