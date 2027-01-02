import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { names } from './line.ts'

const clock = (s: number) => `${Math.floor(s / 60)}:${('0' + Math.floor(s % 60)).slice(-2)}`
/* 운반 보기의 재생바. 한 공정을 다섯 구간으로 나누고, 누르거나 끌면 그 순간으로 가요 */
export function PlayBar({ k, sync, parts, paused, toggle, seek, speed, changeSpeed, leave }: {
  k: number
  /** 그리는 쪽에서 매 순간 (공정, 0~1)을 알려 줘요 */
  sync: RefObject<((k: number, u: number) => void) | null>
  parts: [name: string, length: number][]
  paused: boolean
  toggle: () => void
  seek: (k: number, u: number) => void
  speed: number
  changeSpeed: () => void
  leave: () => void
}) {
  const bar = useRef<HTMLDivElement>(null),
    time = useRef<HTMLSpanElement>(null),
    drag = useRef(false),
    at = useRef(0)
  const [tip, setTip] = useState<{ u: number; name: string } | null>(null)
  const all = parts.reduce((a, [, n]) => a + n, 0)
  useEffect(() => {
    sync.current = (_, u) => {
      at.current = u
      const el = bar.current
      if (!el) return
      let from = 0
      el.querySelectorAll<HTMLElement>('i').forEach((n, i) => {
        const len = (parts[i]?.[1] ?? 1) / all
        n.style.setProperty('--u', String(Math.max(0, Math.min(1, (u - from) / len))))
        from += len
      })
      el.style.setProperty('--at', u * 100 + '%')
      el.setAttribute('aria-valuenow', String(Math.round(u * 100)))
      const text = `${clock(u * all)} / ${clock(all)}`
      if (time.current && time.current.textContent !== text) time.current.textContent = text
    }
    return () => void (sync.current = null)
  }, [k])
  const where = (e: PointerEvent) => {
    const r = bar.current!.getBoundingClientRect(),
      u = Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width))
    let from = 0
    const name = parts.find(([, n]) => u * all < (from += n))?.[0] ?? ''
    return { u, name }
  }
  return (
    <div className="pbar">
      <div
        ref={bar}
        className="pbTrack"
        role="slider"
        tabIndex={0}
        aria-label={`${names[k]} 재생 위치`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = true
          const w = where(e)
          setTip(w)
          seek(k, w.u)
        }}
        onPointerMove={(e) => {
          const w = where(e)
          setTip(w)
          if (drag.current) seek(k, w.u)
        }}
        onPointerUp={(e) => {
          drag.current = false
          if (e.pointerType !== 'mouse') setTip(null)
        }}
        onPointerCancel={() => { drag.current = false; setTip(null) }}
        onPointerLeave={() => !drag.current && setTip(null)}
        onKeyDown={(e) => {
          const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (!d) return
          e.preventDefault()
          e.stopPropagation()
          seek(k, Math.max(0, Math.min(0.999, at.current + (d * 3) / all)))
        }}
      >
        {parts.map(([name, n]) => <i key={name} style={{ flexGrow: n }} />)}
        <b />
        {tip && <em style={{ left: `clamp(56px, ${tip.u * 100}%, calc(100% - 56px))` }}>{tip.name}<small>{clock(tip.u * all)}</small></em>}
      </div>
      <div className="pbKeys">
        <button aria-label="이전 공정" data-tip="이전 공정" onClick={() => seek(k - 1, 0)}><SkipBack size={18} fill="currentColor" /></button>
        <button aria-label={paused ? '재생' : '멈춤'} data-tip={paused ? '재생' : '멈춤'} onClick={toggle}>{paused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}</button>
        <button aria-label="다음 공정" data-tip="다음 공정" onClick={() => seek(k + 1, 0)}><SkipForward size={18} fill="currentColor" /></button>
        <span ref={time} />
        <button className="pbSpeed" aria-label={`재생 속도 ${speed}배`} data-tip="재생 속도" onClick={changeSpeed}>{speed}×</button>
        <button className="pbEnd" onClick={leave}>그만 보기</button>
      </div>
    </div>
  )
}
