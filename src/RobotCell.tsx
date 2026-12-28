import React, { useLayoutEffect, useRef, useState } from 'react'
import { mechanism } from './mechanism.ts'
import { home, bake, draw, frameProjection } from './render.ts'
import type { View } from './mesh.ts'
import type { Robot } from './sequence.ts'
import { order } from './line.ts'
import { RotateCcw, Minus, Plus } from 'lucide-react'
export function RobotCell({ s, k }: { s: Robot; k: number }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    [size, resize] = useState([850, 450])
  const [a, b] = useState([0.02, 0.83, 1]),
    drag = useRef<number[] | null>(null)
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  useLayoutEffect(() => {
    const el = canvas.current!,
      ob = new ResizeObserver(() => {
        const r = Math.min(1.38, 1340 / Math.max(1, el.clientWidth))
        resize([Math.max(2, Math.round(el.clientWidth * r)), Math.max(2, Math.round(el.clientHeight * r))])
      })
    ob.observe(el)
    return () => ob.disconnect()
  }, [])
  useLayoutEffect(() => {
    const el = canvas.current!,
      c = el.getContext('2d')!,
      m = mechanism(s, k)
    const v: View = {
      id: order[k],
      detail: true,
      cut: true,
      oht: false,
      utility: -1,
      part: '',
      xray: false,
      floor: 1,
      removed: [],
      exploded: 0,
    }
    const cam = { ...home(), yaw: a[0], pitch: a[1], zoom: a[2], dy: 0.02 }
    const [w, h] = size
    cam.zoom *= Math.min(w / 6.85, h / 3.93) / frameProjection(m, v, { ...cam, zoom: 1 }, w, h).k
    c.clearRect(0, 0, w, h)
    const { project } = draw(c, m, v, cam, bake(m, v))
    labels.current.forEach((el, i) => {
      if (el) {
        const [x, y] = project(
          [-2.54, -1.25, 0, 1.25, 2.54, -1.25][i],
          1.34,
          i === 5 ? -1.77 : [0.84, 1.15, 1.04, 1.24, 0.94][i],
        )
        el.style.left = (100 * x) / w + '%'
        el.style.top = (100 * y) / h + '%'
        el.style.visibility = Math.abs(a[0]) > 0.72 ? 'hidden' : 'visible'
      }
    })
  }, [s, k, a, size])
  function scale(f: number) {
    b([a[0], a[1], Math.max(0.72, Math.min(2.6, a[2] * f))])
  }
  return (
    <div className="phCanvas three mech">
      <canvas
        ref={canvas}
        width={size[0]}
        height={size[1]}
        aria-label="ATM RBT 및 VTM RBT 웨이퍼 이송 3D 시연"
        onPointerDown={(e) => {
          drag.current = [e.clientX, e.clientY, ...a]
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const m = drag.current
          if (m)
            b([
              m[2] - (e.clientX - m[0]) * 0.008,
              Math.min(1.54, Math.max(0.2, m[3] + (e.clientY - m[1]) * 0.008)),
              a[2],
            ])
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onWheel={(e) => scale(Math.exp(-e.deltaY * 0.001))}
      />
      {['FOUP', 'ATM RBT', '로드 록', 'VTM RBT', k === 3 ? 'ICP' : 'PECVD', '얼라이너'].map((l, i) => (
        <span
          className={'armLabel ' + (s.holder === l || (i === 4 && s.holder === '공정실') ? 'on' : '')}
          key={i}
          ref={(el) => {
            labels.current[i] = el
          }}
        >
          {l}
        </span>
      ))}
      <div className="phOrbit">
        <span>드래그로 회전</span>
        <button title="축소" onClick={() => scale(0.86)}>
          <Minus size={16} />
        </button>
        <button title="확대" onClick={() => scale(1.15)}>
          <Plus size={16} />
        </button>
        <button title="시점 초기화" onClick={() => b([0.02, 0.83, 1])}>
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  )
}
