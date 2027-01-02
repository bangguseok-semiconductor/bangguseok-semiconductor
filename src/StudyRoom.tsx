import type { ReactNode } from 'react'
import './study-room.css'
/* 학습을 고르는 방. 공정 고르기와 주제 고르기가 같은 방 안에서 이어져요 */
export const StudyRoom = ({ left, onWorkspace, menu, children }: { left: ReactNode; onWorkspace: () => void; menu: ReactNode; children: ReactNode }) => (
  <div className="platform selection-page srRoom">
    {menu}
    <div className="selection-background" aria-hidden="true">
      <div className="ceiling-grid" />
      <div className="room-line l1" />
      <div className="room-line l2" />
      <div className="room-line l3" />
    </div>
    <header className="srHead">
      {left}
      <button type="button" className="srQuiet" onClick={onWorkspace}>
        워크스페이스
      </button>
    </header>
    {children}
  </div>
)
export const Meter = ({ done, total, text }: { done: number; total: number; text: string }) => (
  <div className="srMeter">
    <span>{text}</span>
    <i role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label={text}>
      <u style={{ width: (done / total) * 100 + '%' }} />
    </i>
  </div>
)
