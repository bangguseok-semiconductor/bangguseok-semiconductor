/* 단독 페이지: 로그인 없이 방진복 → 에어샤워 → 8대 공정 라인만. 부품은 본 사이트와 같은 파일을 써요. */
import {lazy,Suspense,useState} from 'react';
import {createRoot} from 'react-dom/client';
import '../tokens.css';
import '../style.css';
import '../buttons.css';
import '../radius.css';
import {GownTour} from '../gowning/GownTour';
import {LineVeil} from '../gowning/LineVeil';
import {fabHost} from '../fabscope/engine/host.ts';

const FabLine=lazy(()=>import('../fabscope/FabLine'));
fabHost.solo=true;
function Fab(){
 const[line,setLine]=useState(false),[veil,setVeil]=useState(false);
 return <>
  {veil&&<LineVeil onDone={()=>setVeil(false)}/>}
  {line?<Suspense fallback={<div className="fab-wait" role="status">라인을 불러오는 중이에요</div>}><FabLine start="line" onExit={()=>{setVeil(false);setLine(false)}} onLesson={()=>{}} onDiagnosis={()=>{}}/></Suspense>
   :<GownTour solo onLine={arrived=>{setVeil(arrived);setLine(true)}}/>}
 </>;
}
createRoot(document.getElementById('root')!).render(<Fab/>);
