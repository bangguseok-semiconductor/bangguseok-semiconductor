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
  const rest = useRef(0),
    seen = useRef('')
  const was = useRef<unknown[]>([])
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
    /* 보이는 것이 그대로면 다시 그리지 않아서, 멈춘 그림이 계속 다듬어져요 */
    const id = [w, h, left, top, host.clientWidth, host.clientHeight, shot.yaw, shot.pitch, ...shot.at, ...shot.span, shot.floor, labels?.show].join(),
      same = [shot.pieces, shot.still, shot.labels]
    if (id === seen.current && same.every((x, i) => x === was.current[i])) return
    seen.current = id
    was.current = same
    clearTimeout(rest.current)
    const project = st.draw({ ...shot, safe: [left, top, host.clientWidth, host.clientHeight] }, w, h)
    labels?.at.forEach((p, i) => {
      const t = labels.el.current?.[i]
      if (!t) return
      const [x, y] = project(p)
      t.style.left = x - left + 'px'
      t.style.top = y - top + 'px'
      t.style.visibility = labels.show ? 'visible' : 'hidden'
    })
    rest.current = window.setTimeout(polish, 260)
  }
  /* 잠깐 멈추면 사진처럼 다듬어요. 다시 움직이면 바로 멈춰요 */
  const polish = () => {
    if (queue.current || !stage.current) return
    if (!document.hidden && !stage.current.refine()) return
    rest.current = window.setTimeout(() => requestAnimationFrame(() => stage.current && polish()), document.hidden ? 1000 : 0)
  }
  const ask = () => {
    if (!queue.current) queue.current = requestAnimationFrame(paint)
  }
  useEffect(() => {
    const st = photoStage(canvas.current!, () => {
      seen.current = ''
      ask()
    })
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
      clearTimeout(rest.current)
      seen.current = ''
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
