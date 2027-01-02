import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import './fab-lesson.css';
// @ts-ignore 글자로 불러오기
import overlay from '../overlay.css?inline';
// @ts-ignore 글자로 불러오기
import duty from './engine/duty.css?inline';
import screens from './engine/screens.css?inline';
import {App as FabApp} from './engine/FabApp.tsx';
import {fabHost,asset} from './engine/host.ts';

/* 8대 공정 라인: FabScope의 1인칭 라인 · 설비 관찰 · 3D 전경 · 이상 진단 · 데이터 분석 · 설비 사전.
   사이트 스타일과 섞이지 않게 섀도 루트에 그리고, 색은 디자인 토큰을 그대로 물려받아요. */
declare const __UI_VERSION__:string;
export type LineStart='line'|'sim'|'trouble'|'analysis'|'tools';
export default function FabLine({start,onExit,onDiagnosis}:{start:LineStart;onExit:()=>void;onDiagnosis:(code:string,name:string)=>void}){
 const host=useRef<HTMLDivElement>(null),[root,setRoot]=useState<ShadowRoot|null>(null),[styled,setStyled]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{const el=host.current;if(!el)return;const r=el.shadowRoot??el.attachShadow({mode:'open'});fabHost.root=r;setRoot(r);return()=>{fabHost.root=null}},[]);
 return <div className="fab-line">
  <div ref={host} style={{position:'absolute',inset:0}}/>
  {root&&createPortal(<><link rel="stylesheet" href={asset('ui.css?v='+__UI_VERSION__)} onLoad={()=>setStyled(true)} onError={()=>setFailed(true)}/><style>{overlay}</style><style>{duty}</style><style>{screens}</style>{styled&&<FabApp start={start} onExit={onExit} onDiagnosis={onDiagnosis}/>}</>,root)}
  {!styled&&<div className="fab-loading" role="status">{failed?<><b>라인을 불러오지 못했어요</b><button type="button" className="btn btn--primary" onClick={onExit}>실습 선택으로</button></>:'8대 공정 라인을 불러오는 중이에요'}</div>}
 </div>;
}
