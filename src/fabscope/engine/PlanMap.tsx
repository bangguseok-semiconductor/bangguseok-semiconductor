import { useEffect, useRef, useState, type RefObject } from 'react'
import { Map as MapIcon, X as Close } from 'lucide-react'
import { names, station } from './line.ts'
import type { Camera } from './render.ts'

const KEY = 'semilab.fab.plan'
/* 라인 도면: 장비 8대의 자리와 내가 서 있는 곳, 보는 방향. 장비를 누르면 그 앞으로 가요 */
const W = 232,
  H = 124,
  X = (x: number) => W / 2 + x * 9.6,
  Z = (z: number) => H / 2 + z * 9.4
export function PlanMap({ camera, near, go }: { camera: RefObject<Camera>; near: number; go: (k: number) => void }) {
  const me = useRef<SVGGElement>(null),
    [on, setOn] = useState(() => {
      try {
        return localStorage.getItem(KEY) !== '0'
      } catch {
        return true
      }
    })
  const show = (v: boolean) => {
    setOn(v)
    try {
      localStorage.setItem(KEY, v ? '1' : '0')
    } catch {
      /* 저장이 막힌 브라우저 */
    }
  }
  useEffect(() => {
    if (!on) return
    let id = 0
    const draw = () => {
      const c = camera.current
      if (c?.at) me.current?.setAttribute('transform', `translate(${X(c.at[0]).toFixed(1)} ${Z(c.at[2]).toFixed(1)}) rotate(${((-c.yaw * 180) / Math.PI).toFixed(1)})`)
      id = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(id)
  }, [on])
  if (!on)
    return (
      <button className="planOpen" aria-label="도면 열기" onClick={() => show(true)}>
        <MapIcon size={18} />
        도면
      </button>
    )
  return (
    <section className="plan" aria-label="라인 도면">
      <button className="planClose" aria-label="도면 접기" onClick={() => show(false)}>
        <Close size={16} />
      </button>
      <svg viewBox={`0 0 ${W} ${H}`}>
        <rect x="1" y="1" width={W - 2} height={H - 2} rx="10" className="planRoom" />
        {names.map((n, k) => {
          const s = station(k)
          return (
            <g key={n} role="button" tabIndex={0} aria-label={`${k + 1}. ${n} 앞으로 가기`} data-on={near === k || undefined} onClick={() => go(k)} onKeyDown={(e) => e.key === 'Enter' && go(k)}>
              <rect x={X(s.x) - 23} y={Z(s.z * 0.93) - 15} width="46" height="30" rx="5" />
              <text x={X(s.x)} y={Z(s.z * 0.93) + 4.5} textAnchor="middle">{k + 1}</text>
            </g>
          )
        })}
        <g ref={me} className="planMe">
          <path d="M0 0L-13 -24A27 27 0 0 1 13 -24Z" />
          <circle r="5" />
        </g>
      </svg>
      <p>
        내 위치 <b>{near + 1}. {names[near]}</b> 앞
      </p>
    </section>
  )
}
