import React, { useEffect, useRef, useState } from 'react'
import type { Tag } from './micro.ts'
export type Zoom = { k: number; s: number; open: number }
/* 장비에서 웨이퍼 속으로: 동그랗게 열리며 크게 보여 줘요. 3D를 못 쓰면 장비 장면과 설명만 이어져요 */
export function Micro({ now }: { now: React.RefObject<Zoom | null> }) {
  const box = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    names = useRef<HTMLDivElement>(null),
    [tags, setTags] = useState<Tag[]>([])
  useEffect(() => {
    let id = 0,
      off = false,
      stage: ReturnType<typeof import('./micro.ts').microStage> = null,
      k = -1,
      last = ''
    const loop = () => {
      id = requestAnimationFrame(loop)
      const el = box.current!,
        z = now.current
      if (!z || z.open <= 0 || !stage) {
        if (last !== '') el.style.visibility = 'hidden'
        last = ''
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
      if (k !== z.k) setTags(stage.tags((k = z.k)))
      el.style.visibility = 'visible'
      el.style.clipPath = z.open >= 1 ? 'none' : `circle(${(z.open * Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy))).toFixed(1)}px at ${cx}px ${cy}px)`
      const spots = stage.draw(z.k, z.s, w, h, w > 700 ? 176 : 148)
      spots.forEach((t, i) => {
        const n = names.current?.children[i] as HTMLElement | undefined
        if (!n) return
        n.style.opacity = t.on ? '1' : '0'
        const half = n.offsetWidth / 2 + 8
        n.style.transform = `translate(-50%,-50%) translate(${Math.max(half, Math.min(w - half, t.x)).toFixed(1)}px,${t.y.toFixed(1)}px)`
      })
    }
    import('./micro.ts').then((m) => {
      if (off || !canvas.current) return
      stage = m.microStage(canvas.current)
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
          <span key={t.text}>{t.text}</span>
        ))}
      </div>
      <p>색과 크기는 알아보기 쉽게 바꿨어요</p>
    </div>
  )
}
