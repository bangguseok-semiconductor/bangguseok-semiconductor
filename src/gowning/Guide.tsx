import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Icon} from '../Icon';
import type {Signal} from './scene';
/* 첫 조작 안내: 화면을 어둡게 하고 하나씩 알려 줘요. 직접 해 보면 다음으로 넘어가요. */
const KEY='bf-fab-guide';
export const guideSeen=()=>{try{return !!localStorage.getItem(KEY)}catch{return true}};
const saw=()=>{try{localStorage.setItem(KEY,'1')}catch{/* 저장이 막힌 브라우저 */}};
const touch=()=>typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
function Cap({k,label,wide}:{k:string;label:ReactNode;wide?:boolean}){return <kbd data-k={k} data-wide={wide||undefined}>{label}</kbd>}
const Keys=()=><div className="gd-pair"><div className="gd-wasd"><Cap k="w" label="W"/><Cap k="a" label="A"/><Cap k="s" label="S"/><Cap k="d" label="D"/></div><div className="gd-wasd"><Cap k="arrowup" label="↑"/><Cap k="arrowleft" label="←"/><Cap k="arrowdown" label="↓"/><Cap k="arrowright" label="→"/></div></div>;
type Step={sig:Signal;need:number;title:string;text:string;art:ReactNode;aim?:boolean};
const desk:Step[]=[
 {sig:'look',need:.6,title:'둘러보기',text:'마우스를 누른 채로 끌어 보세요.',art:<span className="gd-mouse" data-anim="drag"><Icon name="mouse"/></span>},
 {sig:'walk',need:.8,title:'걷기',text:'WASD나 방향키로 걸어요.',art:<Keys/>},
 {sig:'run',need:.7,title:'뛰기',text:'Shift를 누른 채로 걸으면 빨라져요.',art:<div className="gd-pair"><Cap k="shift" label="Shift" wide/><span className="gd-plus">+</span><Cap k="w" label="W"/></div>},
 {sig:'space',need:1,title:'재생과 일시정지',text:'스페이스바로 옷 입는 순서를 틀고 멈춰요. 지금 한 번 눌러 보세요.',art:<Cap k=" " label="Space" wide/>},
 {sig:'wear',need:1,title:'누르기',text:'표시가 뜬 물건은 누를 수 있어요. 헤어캡을 눌러 입어 보세요.',art:<span className="gd-mouse" data-anim="click"><Icon name="hand-index"/></span>,aim:true}];
const hand:Step[]=[
 {sig:'look',need:.5,title:'둘러보기',text:'화면을 손가락으로 끌어 보세요.',art:<span className="gd-mouse" data-anim="drag"><Icon name="hand-index"/></span>},
 {sig:'walk',need:.8,title:'걷기',text:'왼쪽 아래 원판을 밀면 걸어요. 끝까지 밀면 뛰어요.',art:<span className="gd-disc"><i/></span>},
 {sig:'wear',need:1,title:'누르기',text:'표시가 뜬 물건은 누를 수 있어요. 헤어캡을 눌러 입어 보세요.',art:<span className="gd-mouse" data-anim="click"><Icon name="hand-index"/></span>,aim:true}];
/* 누른 키가 그림에서도 눌려 보이게 */
function useCaps(root:React.RefObject<HTMLElement|null>){useEffect(()=>{const on=(e:KeyboardEvent)=>{const k=e.code.startsWith('Key')?e.code.slice(3).toLowerCase():e.key.toLowerCase();root.current?.querySelectorAll('kbd').forEach(b=>{if(b.dataset.k===k)b.toggleAttribute('data-down',e.type==='keydown')})};window.addEventListener('keydown',on);window.addEventListener('keyup',on);return()=>{window.removeEventListener('keydown',on);window.removeEventListener('keyup',on)}},[])}
export function Guide({signal,onAim,onDone}:{signal:React.RefObject<((s:Signal,n:number)=>void)|null>;onAim:()=>void;onDone:()=>void}){
 const [steps]=useState(()=>touch()?hand:desk),[i,setI]=useState(0),[ok,setOk]=useState(false),root=useRef<HTMLDivElement>(null),sum=useRef(0),bar=useRef<HTMLElement>(null),s=steps[i];
 const finish=()=>{saw();onDone()},next=()=>{if(i===steps.length-1)finish();else{setI(i+1);setOk(false)}};
 useCaps(root);
 useEffect(()=>{sum.current=0;if(bar.current)bar.current.style.transform='scaleX(0)';if(s.aim)onAim();
  signal.current=(k,n)=>{if(k==='wear'&&s.sig!=='wear'){finish();return}if(k!==s.sig)return;sum.current+=n;if(bar.current)bar.current.style.transform=`scaleX(${Math.min(1,sum.current/s.need)})`;if(sum.current>=s.need){signal.current=null;if(s.sig==='wear'){finish();return}setOk(true);setTimeout(next,520)}};
  return()=>{signal.current=null}},[i]);
 return <div ref={root} className="gd" data-aim={s.aim||undefined} data-ok={ok||undefined} role="dialog" aria-label="조작 안내">
  <div className="gd-body" key={i}><div className="gd-art">{s.art}</div><h2>{s.title}</h2><p aria-live="polite">{s.text}</p><span className="gd-bar"><i ref={bar}/></span></div>
  <div className="gd-foot"><button type="button" className="ov-txt" onClick={finish}>건너뛰기</button><span>{i+1} / {steps.length}</span><button type="button" className="ov-txt" onClick={next}>{i===steps.length-1?'시작하기':'다음'}</button></div>
 </div>;
}
/* 다시 볼 때는 한눈에 */
export function GuideList({line,onClose,onReplay}:{line:boolean;onClose:()=>void;onReplay?:()=>void}){
 const root=useRef<HTMLDivElement>(null),t=touch();useCaps(root);
 useEffect(()=>{const on=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();onClose()}};window.addEventListener('keydown',on,true);root.current?.querySelector('button')?.focus();return()=>window.removeEventListener('keydown',on,true)},[]);
 const rows:[ReactNode,string][]=t?[['끌기','둘러보기'],['원판 밀기','걷기, 끝까지 밀면 뛰기'],['두 손가락','확대와 축소'],['누르기',line?'장비로 가기':'옷 입기, 문 열기']]:[['끌기','둘러보기'],[<><Cap k="w" label="W"/><Cap k="a" label="A"/><Cap k="s" label="S"/><Cap k="d" label="D"/></>,'걷기, 방향키도 돼요'],[<Cap k="shift" label="Shift" wide/>,'누른 채로 걸으면 뛰기'],['휠','확대와 축소'],['누르기',line?'장비로 가기':'옷 입기, 문 열기'],[<Cap k=" " label="Space" wide/>,line?'웨이퍼 통 운반 멈추기':'재생과 일시정지'],...(line?[[<><Cap k="1" label="1"/><span>–</span><Cap k="8" label="8"/></>,'그 번호 장비로 가기'] as [ReactNode,string]]:[])];
 return <div ref={root} className="gd gd-list" role="dialog" aria-modal="true" aria-label="조작 방법" onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="gd-body"><h2>조작 방법</h2><dl>{rows.map(([a,b])=><div key={b}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div><div className="gd-foot">{onReplay&&<button type="button" className="ov-txt" onClick={onReplay}>하나씩 다시 보기</button>}<button type="button" className="ov-txt" onClick={onClose}>닫기</button></div></div>;
}
