/* 단독 페이지: 로그인 없이 방진복 → 에어샤워 → 8대 공정만. 부품은 본 사이트와 같은 파일을 써요. */
import {lazy,Suspense,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import '../tokens.css';
import '../style.css';
import '../buttons.css';
import '../radius.css';
import {FabTour} from '../gowning/FabTour';
import {bayLessons} from '../fabscope/fabLessons';

const SoloStudy=lazy(()=>import('./SoloStudy'));
function Page(){
 const[bay,setBay]=useState<number|null>(null);
 /* 브라우저의 뒤로 가기로도 장비 화면으로 돌아와요 */
 useEffect(()=>{const pop=()=>setBay(null);window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop)},[]);
 const open=(b:number)=>{if(!bayLessons[b])return;history.pushState({study:b},'');setBay(b)};
 return <><FabTour solo away={bay!==null} onLesson={open}/>{bay!==null&&<Suspense fallback={<div className="gown-load" role="status">학습 화면을 불러오고 있어요</div>}><SoloStudy first={bayLessons[bay]} onExit={()=>history.back()}/></Suspense>}</>;
}
createRoot(document.getElementById('root')!).render(<Page/>);
