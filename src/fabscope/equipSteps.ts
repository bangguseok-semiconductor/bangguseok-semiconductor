import {route} from './engine/sequence.ts';
import {unitTime} from './engine/process.ts';
import {fabLessons,bayLessons,isFabLesson,type StepCopy} from './fabLessons';

/* 장비 화면 왼쪽에 놓는 공정 단계. 3~8공정은 학습 화면의 글을 그대로 쓰고,
   웨이퍼 · 산화는 이 라인의 장비(단결정 성장로 · 수직 산화로)가 실제로 움직이는 순서에 맞춰 적었어요. */
type Copy={title:string;intro:string;terms:[string,string][];stages:StepCopy[];extra?:Record<string,StepCopy>};
const own:Record<string,Copy>={
 wafer:{title:'제1공정 · 웨이퍼 제조',intro:'실리콘을 녹여 하나의 결정으로 키우고, 얇게 잘라 웨이퍼를 만드는 과정이에요.',
  terms:[['종자결정','결정 성장의 출발점인 작은 단결정'],['잉곳','웨이퍼로 자르기 전의 결정 기둥'],['도가니','녹은 실리콘을 담는 내열 용기']],
  stages:[
   {title:'실리콘 녹이기',body:'다결정 실리콘을 석영 도가니에 담고 히터로 가열해 액체로 만들어요.'},
   {title:'종자결정 담그기',body:'작은 종자결정을 내려 녹은 실리콘에 닿게 해요. 닿은 곳부터 같은 방향으로 결정이 자라요.',key:'종자결정의 방향이 웨이퍼 전체의 결정 방향이 돼요.'},
   {title:'어깨 키우기',body:'결정을 돌리며 천천히 끌어올려 지름을 넓혀요. 넓어지는 이 부분을 어깨라고 불러요.'},
   {title:'몸통 끌어올리기',body:'끌어올리는 속도와 온도를 맞춰 지름이 고른 몸통을 길게 키워요.',key:'몸통의 지름이 곧 웨이퍼의 지름이에요.'},
   {title:'꼬리 떼어 내기',body:'끝을 점점 가늘게 만들어 녹은 실리콘에서 떼어 내면 잉곳이 완성돼요.'}],
  extra:{slice:{title:'자르고 연마하기',body:'잉곳을 얇게 자르고, 거친 표면을 갈고 연마한 뒤 씻어 거울처럼 매끈한 웨이퍼로 만들어요.'}}},
 oxidation:{title:'제2공정 · 산화',intro:'뜨거운 관 안에서 산소를 흘려 웨이퍼 겉에 얇은 산화막을 기르는 과정이에요.',
  terms:[['산화막','실리콘이 산소와 만나 생긴 이산화규소(SiO₂) 막'],['보트','웨이퍼 여러 장을 꽂아 옮기는 틀'],['퍼지','남은 기체를 질소로 밀어내는 일']],
  stages:[
   {title:'보트 올리기',body:'웨이퍼를 층층이 꽂은 보트가 석영관 안으로 올라가요. 한 번에 여러 장을 처리해요.'},
   {title:'온도 올리기',body:'질소를 채운 채 히터로 관 안을 뜨겁게 해요. 아직 산소를 넣지 않아 막은 거의 자라지 않아요.'},
   {title:'산소 넣기',body:'질소를 산소로 바꾸면 실리콘 겉면이 산소와 반응하기 시작해요.',key:'산화막은 덮는 것이 아니라 실리콘이 변해서 생겨요.'},
   {title:'산화막 기르기',body:'산소가 이미 생긴 막을 지나 실리콘에 닿으면서 막이 점점 두꺼워져요.',key:'막이 두꺼울수록 산소가 지날 길이 길어져 자라는 속도가 느려져요.'},
   {title:'식히고 꺼내기',body:'질소로 남은 산소를 밀어내고, 온도를 낮춘 뒤 보트를 내려 웨이퍼를 꺼내요.'}]}};

export type EquipStep=StepCopy&{start:number;length:number;main:boolean};
export type EquipLesson={k:number;id:(typeof bayLessons)[number];title:string;intro:string;terms:[string,string][];timeline:ReturnType<typeof route>;steps:EquipStep[]};
const made=new Map<number,EquipLesson>();
export function equipLesson(k:number):EquipLesson|null{
 if(k<0||k>7)return null;const got=made.get(k);if(got)return got;
 const id=bayLessons[k],def:Copy=isFabLesson(id)?fabLessons[id] as unknown as Copy:own[id],timeline=route(k);
 const steps=timeline.clips.flatMap(c=>c.kind==='process'
  ?def.stages.map((s,i)=>({...s,start:c.start+i*unitTime,length:unitTime,main:true}))
  :[{...(def.extra?.[c.kind]??{title:c.title,body:''}),start:c.start,length:c.length,main:false}]);
 const out={k,id,title:def.title,intro:def.intro,terms:def.terms,timeline,steps};made.set(k,out);return out;
}
