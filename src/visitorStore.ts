/* 닉네임 · 소속을 이 브라우저에 기억해요. 다시 들어오면 '이어서 하기'로 바로 시작하고, 로그아웃하면 지워요. */
export type Visitor={organization:string;nickname:string};
const KEY='semilab.visitor';
export function loadVisitor():Visitor|null{
 try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(!v||typeof v.nickname!=='string'||!v.nickname.trim())return null;return {nickname:v.nickname.slice(0,30),organization:typeof v.organization==='string'?v.organization.slice(0,60):''}}catch{return null}
}
export function saveVisitor(v:Visitor){try{localStorage.setItem(KEY,JSON.stringify({nickname:v.nickname.trim(),organization:v.organization.trim()}))}catch{/* 저장이 막힌 브라우저: 이번 접속에서만 써요 */}}
export function clearVisitor(){try{localStorage.removeItem(KEY)}catch{/* 저장이 막힌 브라우저 */}}
