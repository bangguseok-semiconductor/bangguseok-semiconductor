/* 이상 진단 실습 기록 — 원인을 찾아 조치까지 마치면 이 브라우저에 남고, 워크스페이스 학습 기록에 나타나요 */
export type Diagnosis={id:string;code:string;name:string;date:string};
const KEY='semilab.fab.diagnoses';
export const loadDiagnoses=():Diagnosis[]=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch{return []}};
const write=(list:Diagnosis[])=>{try{localStorage.setItem(KEY,JSON.stringify(list.slice(0,50)))}catch{}};
/** 같은 시나리오는 가장 최근 기록 하나만 남겨요 */
export const saveDiagnosis=(code:string,name:string)=>write([{id:code,code,name,date:new Date().toISOString()},...loadDiagnoses().filter(d=>d.code!==code)]);
export const removeDiagnosis=(id:string)=>write(loadDiagnoses().filter(d=>d.id!==id));
