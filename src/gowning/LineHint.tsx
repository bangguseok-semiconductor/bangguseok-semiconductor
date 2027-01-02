import {useEffect} from 'react';
/* 라인에 처음 들어왔을 때 한 번만: 지금 화면 위에 글만 띄워서 무엇을 할 수 있는지 알려 줘요. 아무 데나 누르면 사라져요 */
const touch=()=>typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
export function LineHint({onClose}:{onClose:()=>void}){
 const t=touch();
 useEffect(()=>{const key=()=>onClose();window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[]);
 return <div className="lh" role="dialog" aria-label="라인 조작 안내" onPointerDown={e=>{e.preventDefault();onClose()}}>
  <p className="lh-a">방진복 · 에어샤워로 돌아가기</p>
  <p className="lh-b">공장 전체 보기 · 이어보기 · 사무실 · 설비 사전</p>
  <div className="lh-c"><p><b>{t?'손가락으로 끌기':'마우스로 끌기'}</b>둘러보기</p><p><b>{t?'왼쪽 원판 밀기':'W A S D'}</b>걷기</p><p><b>장비 누르기</b>공정 배우기</p></div>
  <p className="lh-d">공정 이름을 누르면 그 장비 앞으로 가요</p>
  <p className="lh-e">작업 태블릿: 장비 알림 확인</p>
  <button type="button" onClick={onClose}>닫기</button>
 </div>;
}
