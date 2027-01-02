import {Icon} from './Icon';
import {fabLessonIds,isFabLesson} from './fabscope/fabLessons';
import {lessonTitle} from './LessonTitle';
import {loadMissionResults,missionNames,missionQuestions,missionSets,TARGET_YIELD,type MissionLesson} from './missions';
/* 미션 고르기: 왼쪽은 지금 고른 공정, 오른쪽은 공정마다 가장 좋았던 수율 */
export function MissionStart({lesson,count,onPick,onStart,onExit}:{lesson:MissionLesson;count:number;onPick:(l:MissionLesson)=>void;onStart:()=>void;onExit:()=>void}){
 const log=loadMissionResults(),best=(id:string)=>log.filter(r=>r.lesson===id).reduce<number|null>((m,r)=>Math.max(m??0,r.yield),null);
 const top=best(lesson),pic=isFabLesson(lesson)?`thumbs/${lesson}.jpg`:lesson==='gowning'||lesson==='gown'?'thumbs/tour.jpg':null,passed=fabLessonIds.filter(id=>(best(id)??0)>=TARGET_YIELD).length;
 return <main className="mission-page mission-start">
  <header className="mission-head"><div className="mission-title-chip"><button type="button" className="mission-back" data-tip="학습으로 돌아가기" data-tip-pos="bottom" onClick={onExit}><Icon name="chevron-left"/><span className="sr-only">학습으로 돌아가기</span></button><span>퀴즈 미션</span></div></header>
  <div className="ms">
   <section className="ms-now">
    {pic&&<img src={pic} alt=""/>}
    <div><h1>{lessonTitle(lesson,missionNames[lesson])}</h1>
     <p>문제를 맞힐수록 웨이퍼의 칩이 살아나요. 수율 {TARGET_YIELD}%를 넘기면 미션 성공이에요.</p>
     <dl><div><dt>문제</dt><dd>{count}개{missionSets(lesson)>1&&`씩 ${missionSets(lesson)}묶음`}</dd></div><div><dt>목표 수율</dt><dd>{TARGET_YIELD}%</dd></div><div><dt>내 최고 수율</dt><dd>{top===null?'아직 없어요':`${top}%`}</dd></div></dl>
     <button type="button" className="btn btn--primary btn--lg" onClick={onStart}>{top===null?'미션 시작':'다시 도전하기'}</button></div>
   </section>
   <section className="ms-all"><div><h2>공정별 미션</h2><span>{passed} / {fabLessonIds.length} 성공</span></div>
    <ol>{fabLessonIds.map((id,i)=>{const y=best(id),ok=(y??0)>=TARGET_YIELD;return <li key={id}><button type="button" aria-current={id===lesson||undefined} onClick={()=>onPick(id)}><img src={`thumbs/${id}.jpg`} alt=""/><span><b>{i+1}. {missionNames[id].replace(/^제\d공정 · /,'')}</b><small>{y===null?`문제 ${missionQuestions(id).length}개`:`최고 수율 ${y}%`}</small>{y!==null&&<i style={{width:`${y}%`}} data-ok={ok||undefined}/>}</span>{ok&&<em><Icon name="check-lg" size={16}/>성공</em>}</button></li>})}</ol>
   </section>
  </div>
 </main>;
}
