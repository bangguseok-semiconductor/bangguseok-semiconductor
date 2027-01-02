/* 사진 무대를 다루는 손: 그리고, 잠깐 멈추면 다듬고, 다시 움직이면 바로 멈춰요 */
import { photoStage, type Shot } from './stage.ts'
export type Darkroom = NonNullable<ReturnType<typeof darkroom>>
export function darkroom(canvas: HTMLCanvasElement, changed: () => void) {
  const stage = photoStage(canvas, changed)
  if (!stage) return null
  let rest = 0,
    dead = false
  const polish = () => {
    if (dead) return
    if (!document.hidden && !stage.refine()) return
    rest = window.setTimeout(() => requestAnimationFrame(polish), document.hidden ? 1000 : 0)
  }
  return {
    stage,
    draw(shot: Shot, w: number, h: number) {
      clearTimeout(rest)
      const project = stage.draw(shot, w, h)
      rest = window.setTimeout(polish, 260)
      return project
    },
    dispose() {
      dead = true
      clearTimeout(rest)
      stage.dispose()
    },
  }
}
