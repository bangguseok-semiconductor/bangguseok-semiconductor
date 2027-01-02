/* 운반 보기에서 웨이퍼 속으로 들어갔다 나오는 시간표.
   장비가 한창 일하는 순간에 멈춰 두고(hold) 크게 보기 15초를 끼워 넣어요 */
export const MICRO = 15,
  EDGE = 1.1,
  DIVE = MICRO + 2 * EDGE
/** 장비가 일하는 시간 중 어디에서 들어갈지. 플라즈마나 빛이 켜져 있을 때예요 */
const START = [0.5, 0.62, 0.47, 0.68, 0.68, 0.55, 0.5, 0.66]
const cap = (n: number) => Math.max(0, Math.min(1, n))
const soft = (u: number) => u * u * u * (u * (u * 6 - 15) + 10)
/** u: 공정을 시작한 뒤 지난 시간, run: 장비가 일하는 시간(크게 보기를 뺀 값) */
export function dive(k: number, u: number, run: number) {
  const a = START[k] * run,
    d = u - a
  return {
    /** 장비 쪽 시계 */
    clock: d < 0 ? u : d < DIVE ? a : u - DIVE,
    /** 크게 보기 시계 0~15초 */
    s: Math.max(0, Math.min(MICRO, d - EDGE)),
    /** 얼마나 열렸는지 0~1 */
    open: d <= 0 || d >= DIVE ? 0 : soft(cap(d / EDGE)) * soft(cap((DIVE - d) / EDGE)),
    /** 지금 장면 0~2, 장비를 보는 중이면 -1 */
    part: d < EDGE * 0.5 || d >= DIVE - EDGE * 0.5 ? -1 : Math.min(2, Math.floor(Math.max(0, d - EDGE) / (MICRO / 3))),
  }
}
