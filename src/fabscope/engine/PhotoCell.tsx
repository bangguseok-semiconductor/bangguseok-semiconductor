import React, { useEffect, useRef, useState } from 'react'
import { photoStage, type Photo, type Shot } from './photo/stage.ts'
import { touch } from './photo/parts.ts'
import type { Shape, V } from './mesh.ts'
/* 사진 같은 3D 캔버스. 이름표는 호스트 칸 기준으로 놓고, 캔버스는 그보다 넓게 펼쳐져도 돼요.
   WebGL을 못 쓰는 기기에서는 onFail을 불러 예전 그림으로 돌아가요 */
export function PhotoCanvas({ shot, labels, label, onFail, onPick, picks, ...on }: { shot: Omit<Shot, 'safe'>; labels?: { el: React.RefObject<(HTMLSpanElement | null)[]>; at: V[]; show: boolean }; label: string; onFail: () => void; onPick?: (key: string) => void; picks?: Shape[] } & Pick<React.DOMAttributes<HTMLCanvasElement>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel' | 'onPointerLeave' | 'onWheel'>) {
  const canvas = useRef<HTMLCanvasElement>(null),
    stage = useRef<Photo>(null),
    now = useRef({ shot, labels }),
    queue = useRef(0)
  const [ready, show] = useState(false)
  now.current = { shot, labels }
  const paint = () => {
    queue.current = 0
    const el = canvas.current,
      st = stage.current,
      host = el?.parentElement
    if (!el || !st || !host) return
    const w = el.clientWidth,
      h = el.clientHeight
    if (w < 2 || h < 2) return
    const { shot, labels } = now.current,
      left = -el.offsetLeft,
      top = -el.offsetTop
    const project = st.draw({ ...shot, safe: [left, top, host.clientWidth, host.clientHeight] }, w, h)
    labels?.at.forEach((p, i) => {
      const t = labels.el.current?.[i]
      if (!t) return
      const [x, y] = project(p)
      t.style.left = x - left + 'px'
      t.style.top = y - top + 'px'
      t.style.visibility = labels.show ? 'visible' : 'hidden'
    })
  }
  const ask = () => {
    if (!queue.current) queue.current = requestAnimationFrame(paint)
  }
  useEffect(() => {
    const st = photoStage(canvas.current!, ask)
    if (!st) {
      onFail()
      return
    }
    stage.current = st
    paint()
    show(true)
    const ob = new ResizeObserver(ask)
    ob.observe(canvas.current!)
    ob.observe(canvas.current!.parentElement!)
    return () => {
      ob.disconnect()
      cancelAnimationFrame(queue.current)
      queue.current = 0
      stage.current = null
      st.dispose()
    }
  }, [])
  useEffect(ask)
  return <canvas ref={canvas} className="photo" data-ready={ready || undefined} aria-label={label} {...on} onPointerMove={(e) => {
    on.onPointerMove?.(e)
    if (!onPick || !stage.current) return
    const b = e.currentTarget.getBoundingClientRect()
    onPick(touch(picks ?? now.current.shot.pieces, stage.current.ray((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height)))
  }} />
}
