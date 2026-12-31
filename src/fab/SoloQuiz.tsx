import '../lesson-workbench.css';
import '../glb-lesson.css';
import {MissionPage} from '../MissionPage';
import {bayLessons} from '../fabscope/fabLessons';
import {ProfileBadge,usePassedCount} from '../grade';
import './solo-quiz.css';

/* 로그인 없는 둘러보기에서 여는 퀴즈. 본 사이트와 같은 화면이고, 나가면 보던 장비로 돌아가요. */
export default function SoloQuiz({bay,onExit}:{bay:number;onExit:()=>void}){
 const passed=usePassedCount();
 return <div className="solo-quiz"><MissionPage lesson={bayLessons[bay]} profile={<ProfileBadge name="" count={passed}/>} onExit={onExit} onLearn={onExit}/></div>;
}
