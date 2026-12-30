/* 방진복 → 에어샤워 → 8대 공정. 세 화면에서 같은 자리·같은 모양으로 있어요 */
export const TOUR=['방진복','에어샤워','8대 공정'] as const;
export function TourTabs({at,disabled,onGo}:{at:number;disabled?:boolean;onGo:(i:number)=>void}){
 return <nav aria-label="둘러보기 단계"><ol className="ov-tabs">{TOUR.map((s,i)=><li key={s}><button type="button" className="ov-tab" aria-current={i===at?'step':undefined} disabled={disabled} onClick={()=>i!==at&&onGo(i)}>{s}</button></li>)}</ol></nav>;
}
