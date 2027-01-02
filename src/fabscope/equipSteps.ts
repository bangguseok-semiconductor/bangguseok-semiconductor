import {route} from './engine/sequence.ts';
import {unitTime} from './engine/process.ts';
import {names} from './engine/line.ts';
import {enterSay,leaveSay} from './engine/tale.ts';
import type {Flow} from './engine/journey.ts';
import {stepTerms} from './stepTerms.ts';
import {fabLessons,bayLessons,type StepCopy} from './fabLessons.ts';

/* 장비 화면 왼쪽에 놓는 공정 단계. 글은 학습 화면과 같은 fabLessons를 써요 */
type Copy={title:string;intro:string;terms:[string,string][];stages:StepCopy[];extra?:Record<string,StepCopy>};

/* 통에서 꺼내기 → 공정 → 통에 담기까지 한 줄로 이어요. flow는 가운데 장비, scene은 왼쪽 그림이 쓰는 지금 순간이에요 */
export type EquipStep=StepCopy&{terms:[string,string][];start:number;length:number;kind:'in'|'work'|'side'|'out';flow:(p:number)=>Flow;scene:((p:number)=>number)|null};
export type EquipLesson={k:number;id:(typeof bayLessons)[number];title:string;intro:string;terms:[string,string][];timeline:ReturnType<typeof route>;steps:EquipStep[];length:number};
const made=new Map<number,EquipLesson>();
export function equipLesson(k:number):EquipLesson|null{
 if(k<0||k>7)return null;const got=made.get(k);if(got)return got;
 const id=bayLessons[k],def=fabLessons[id] as unknown as Copy,timeline=route(k);
 const clip=(kind:string)=>timeline.clips.find(c=>c.kind===kind);
 const steps:EquipStep[]=[];let at=0;
 const add=(copy:StepCopy,length:number,kind:EquipStep['kind'],flow:EquipStep['flow'],scene:EquipStep['scene'],terms:[string,string][])=>{steps.push({...copy,terms,start:at,length,kind,flow,scene});at+=length};
 /* 통이 내려오고(앞 22%) 로봇이 꺼내 넣어요 */
 const come=(p:number):Flow=>p<.22?{k,stage:'wait',p:0,above:1-p/.22}:{k,stage:'in',p:(p-.22)/.78,above:0};
 const leave=(p:number):Flow=>p<.74?{k,stage:'out',p:p/.74,above:0}:{k,stage:'out',p:1,above:(p-.74)/.26};
 const side=(kind:'implant'|'plate'|'dice'|'seal'|'slice',flow:EquipStep['flow'])=>{const c=clip(kind);if(c)add(def.extra?.[kind]??{title:c.title,body:''},6,'side',flow,p=>c.start+p*c.length*.999,stepTerms[k][kind]??[])};
 side('implant',()=>({k,stage:'wait',p:0,above:1}));side('plate',()=>({k,stage:'wait',p:0,above:1}));
 add({title:k?'통에서 꺼내기':'웨이퍼를 만드는 곳',body:enterSay[k].body,key:k===3||k===4?'공정을 하는 방은 늘 진공이에요. 그래서 공기를 빼는 방(로드 록)을 꼭 거쳐요.':undefined},k===0?6:k===1||k===3||k===4?12:9,'in',come,null,stepTerms[k].in);
 side('dice',()=>({k,stage:'run',p:0,t:0}));
 const main=clip('process')!;
 def.stages.forEach((s,i)=>add(s,k===6&&i===3?8:6,'work',p=>({k,stage:'run',p:0,t:Math.min(4.999,i+p)}),p=>main.start+(i+Math.min(p,.999))*unitTime,stepTerms[k].work[i]));
 side('slice',p=>({k,stage:'slice',p}));side('seal',()=>({k,stage:'run',p:0,t:4.999}));
 const out=leaveSay(k);add({title:k===7?'칩 내보내기':k?'통에 담아 보내기':'칩 공장으로 보내기',body:k===7||!k?out.body:`공정을 마친 웨이퍼를 통에 담아요. 천장 운반차가 통을 들어 올려 다음 공정인 ${names[k+1]} 장비로 옮겨요.`},k===7?6:k===1||k===3||k===4?12:9,'out',leave,null,stepTerms[k].out);
 const made_={k,id,title:def.title,intro:def.intro,terms:def.terms,timeline,steps,length:at};made.set(k,made_);return made_;
}
