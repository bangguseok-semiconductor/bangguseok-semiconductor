import {useState,type ReactNode} from 'react';
import {GlbLesson} from '../GlbLesson';
import {FabLesson} from '../fabscope/FabLesson';
import {MissionPage} from '../MissionPage';
import {isFabLesson} from '../fabscope/fabLessons';
import type {NavLesson} from '../lessonNav';
import {ProfileBadge,usePassedCount} from '../grade';
import './solo-study.css';

/* 로그인 없는 둘러보기에서도 본 사이트와 똑같은 1~8공정 학습 화면을 열어요. 뒤로 가면 보던 장비로 돌아가요. */
const BACK='장비로 돌아가기';
export default function SoloStudy({first,onExit}:{first:NavLesson;onExit:()=>void}){
 const[id,setId]=useState(first),[mission,setMission]=useState(false),profile:ReactNode=<ProfileBadge name="" count={usePassedCount()}/>;
 const common={onExit,onMission:()=>setMission(true),onSwitch:(n:NavLesson)=>setId(n),profile,back:BACK};
 return <div className="solo-study">{mission?<MissionPage key={id} lesson={id} profile={profile} onExit={()=>setMission(false)} onLearn={()=>setMission(false)}/>
  :isFabLesson(id)?<FabLesson key={id} id={id} onLine={onExit} {...common}/>
  :<GlbLesson key={id} id={id as 'wafer'|'oxidation'} {...common}/>}</div>;
}
