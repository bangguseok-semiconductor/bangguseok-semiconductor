import React, { useEffect, useRef, useState } from 'react'
import type { Tag } from './micro/kit.ts'
/* 설명판이 차지하는 높이 */
const top = (w: number) => (w > 700 ? 176 : 148)
export type Zoom = { k: number; s: number; open: number }
/* 장비에서 웨이퍼 속으로: 동그랗게 열리며 크게 보여 줘요. 3D를 못 쓰면 장비 장면과 설명만 이어져요 */
export function Micro({ now, next }: { now: React.RefObject<Zoom | null>; next: React.RefObject<number> }) {
  const box = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    names = useRef<HTMLDivElement>(null),
    [tags, setTags] = useState<Tag[]>([])
  useEffect(() => {
    let id = 0,
      off = false,
      stage: ReturnType<typeof import('./micro/stage.ts').microStage> = null,
      k = -1,
      last = '',
      ready = -1,
      line: number[] = [],
      place: typeof import('./micro/stage.ts').place | null = null
    const loop = () => {
      id = requestAnimationFrame(loop)
      const el = box.current!,
        z = now.current
      if (!z || z.open <= 0 || !stage) {
        if (last !== '') el.style.visibility = 'hidden'
        last = ''
        /* 다음에 볼 장면은 장비를 보는 동안 미리 준비해 둬요 */
        const soon = next.current
        if (stage && !z && soon !== ready && el.clientWidth) {
          const on = stage,
            w = el.clientWidth,
            h = el.clientHeight
          ready = soon
          on.warm(soon).then(() => {
            if (!off && !now.current && next.current === soon) on.draw(soon, 0, w, h, top(w))
          })
        }
        return
      }
      const w = el.clientWidth,
        h = el.clientHeight,
        /* 웨이퍼가 놓인 자리에서 열려요 */
        cx = w / 2,
        cy = h * 0.6,
        key = [z.k, z.s, z.open, w, h].join()
      if (key === last || !w || !h) return
      last = key
      if (k !== z.k) {
        const list = stage.tags((k = z.k))
        line = list.map((t) => t.line ?? 0)
        setTags(list)
      }
      el.style.visibility = 'visible'
      el.style.clipPath = z.open >= 1 ? 'none' : `circle(${(z.open * Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy))).toFixed(1)}px at ${cx}px ${cy}px)`
      const spots = stage.draw(z.k, z.s, w, h, top(w))
      spots.forEach((t, i) => {
        const n = names.current?.children[i] as HTMLElement | undefined
        if (!n) return
        n.style.opacity = t.on ? '1' : '0'
        const [x, y] = place!(t.x, t.y, line[i] ?? 0, n.offsetWidth / 2, w, h, top(w))
        n.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
      })
    }
    import('./micro/stage.ts').then((m) => {
      if (off || !canvas.current) return
      stage = m.microStage(canvas.current)
      place = m.place
      if (stage) id = requestAnimationFrame(loop)
    })
    return () => {
      off = true
      cancelAnimationFrame(id)
      stage?.dispose()
    }
  }, [])
  return (
    <div className="ov-micro" ref={box} style={{ visibility: 'hidden' }} aria-hidden="true">
      <canvas ref={canvas} />
      <div ref={names}>
        {tags.map((t) => (
          <span key={t.text} data-line={t.line}>
            {t.text}
          </span>
        ))}
      </div>
      <p>색과 크기는 알아보기 쉽게 바꿨어요</p>
    </div>
  )
}
