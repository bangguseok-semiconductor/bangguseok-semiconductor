import React, { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { mechanism } from './mechanism.ts'
import { home, bake, draw, frameProjection } from './render.ts'
import type { View } from './mesh.ts'
import type { Robot } from './sequence.ts'
import { order } from './line.ts'
import { RotateCcw, Minus, Plus } from 'lucide-react'
import { PhotoCanvas } from './PhotoCell.tsx'
import { dressCell } from './photo/dress.ts'
import type { V } from './mesh.ts'
const kits = new Map<number, ReturnType<typeof dressCell>>()
const spots: V[] = [[-2.54, 1.16, 0.62], [-1.25, 1.16, 0.84], [0, 1.16, 0.8], [1.25, 1.16, 0.95], [2.54, 1.16, 0.74], [-1.25, 1.62, -1.5]]
const START = [0.2, 0.56, 1]
export function RobotCell({ s, k }: { s: Robot; k: number }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    [size, resize] = useState([850, 450])
  const [a, b] = useState(START),
    [flat, setFlat] = useState(false),
    drag = useRef<number[] | null>(null)
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  useLayoutEffect(() => {
    if (!flat) return
    const el = canvas.current!,
      ob = new ResizeObserver(() => {
        const r = Math.min(1.38, 1340 / Math.max(1, el.clientWidth))
        resize([Math.max(2, Math.round(el.clientWidth * r)), Math.max(2, Math.round(el.clientHeight * r))])
      })
    ob.observe(el)
    return () => ob.disconnect()
  }, [flat])
  useLayoutEffect(() => {
    if (!flat) return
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
        el.style.visibility = Math.abs(a[0]) > 0.72 ? 'hidden' : 'inherit'
      }
    })
  }, [s, k, a, size, flat])
  function scale(f: number) {
    b([a[0], a[1], Math.max(0.72, Math.min(2.6, a[2] * f))])
  }
  /* 웨이퍼와 칩 경계는 무대가 진짜 웨이퍼 모양으로 따로 그려요 */
  const shot = useMemo(() => {
    const wafers = [{ at: [s.pos[0], 1.418 + s.lift * 0.041, s.pos[1]] as V, turn: s.notch, r: 0.309, tint: s.out ? 1 : 0 }]
    const pieces = mechanism(s, k).pieces.filter((p) => {
      if (p.key === '대기 웨이퍼') {
        const e = p.mat.elements
        wafers.push({ at: [e[12], e[13] - 0.006, e[14]], turn: 0, r: 0.309, tint: 0 })
      }
      return !['대기 웨이퍼', '이송 웨이퍼', '다이 경계', '노치'].includes(p.key)
    })
    return { pieces, wafers }
  }, [s, k])
  const on = {
    onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => {
      drag.current = [e.clientX, e.clientY, ...a]
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: React.PointerEvent) => {
      const m = drag.current
      if (m) b([m[2] - (e.clientX - m[0]) * 0.008, Math.min(1.5, Math.max(0.12, m[3] + (e.clientY - m[1]) * 0.008)), a[2]])
    },
    onPointerUp: () => void (drag.current = null),
    onPointerCancel: () => void (drag.current = null),
    onWheel: (e: React.WheelEvent) => scale(Math.exp(-e.deltaY * 0.001)),
  }
  const dress = kits.get(k) ?? kits.set(k, dressCell(k === 3)).get(k)!
  const name = 'ATM RBT 및 VTM RBT 웨이퍼 이송 3D 시연'
  return (
    <div className="phCanvas three mech" data-photo={!flat || undefined}>
      {flat ? (
        <canvas ref={canvas} width={size[0]} height={size[1]} aria-label={name} {...on} />
      ) : (
        <PhotoCanvas
          label={name}
          onFail={() => setFlat(true)}
          shot={{ ...shot, still: dress.still, labels: dress.labels, yaw: a[0], pitch: a[1], at: [0, 0.92, -0.08], span: [6.5 / a[2], 3.3 / a[2]], floor: 0, lens: 0.05 }}
          labels={{ el: labels, at: spots, show: Math.cos(a[0]) > 0.35 }}
          {...on}
        />
      )}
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
        <button title="시점 초기화" onClick={() => b(START)}>
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  )
}
