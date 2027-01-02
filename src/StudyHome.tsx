import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type WheelEvent } from 'react'
import { Icon } from './Icon'
import { Basics } from './Basics'
import { catalog, didLine, findLessons, lineCards, type CatalogId } from './catalog'
import { fabLessons, fabLessonIds, isFabLesson, type FabLessonId } from './fabscope/fabLessons'
import { progressOf, type Progress } from './fabscope/study/progress'
import { StudyRoom } from './StudyRoom'
import { uiZoom } from './uiZoom'
/* 공정 고르기: 사진 카드를 옆으로 넘겨 고르고, 아래 공정 순서 줄에서 바로 골라요 */
const stagesOf = (id: FabLessonId) => fabLessons[id].stages.length + Object.keys(fabLessons[id].extra ?? {}).length
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const mod = (v: number, n: number) => ((v % n) + n) % n
/** 카드가 둥글게 이어질 때 가장 가까운 쪽의 거리 */
const near = (d: number, n: number) => mod(d + n / 2, n) - n / 2
type Tab = 'process' | 'line'
export function StudyHome({ profile, menu, start, onOpen, onWorkspace }: { profile: ReactNode; menu: ReactNode; start: CatalogId; onOpen: (id: CatalogId) => void; onWorkspace: () => void }) {
  const [tab, setTab] = useState<Tab>(isFabLesson(start) ? 'process' : 'line'),
    [query, setQuery] = useState(''),
    [finding, setFinding] = useState(false),
    [picked, pick] = useState<CatalogId>(start),
    [basic, setBasic] = useState(false),
    input = useRef<HTMLInputElement>(null)
  const [all] = useState(() => Object.fromEntries(fabLessonIds.map((id) => [id, progressOf(id, stagesOf(id))])) as Record<FabLessonId, Progress>)
  const q = query.trim(),
    found = q ? findLessons(q) : null,
    items: CatalogId[] = found ?? (tab === 'process' ? fabLessonIds : lineCards),
    at = Math.max(0, items.indexOf(picked)),
    now = items[at],
    state = now && isFabLesson(now) ? all[now].state : null
  const search = () => {
    setFinding(true)
    requestAnimationFrame(() => input.current?.focus())
  }
  const choose = (t: Tab) => {
    setQuery('')
    setFinding(false)
    setTab(t)
  }
  useEffect(() => {
    /* / 를 누르면 바로 검색 */
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key !== '/' || (e.target as HTMLElement).closest('input,textarea,[contenteditable=true]')) return
      e.preventDefault()
      search()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  return (
    <StudyRoom left={profile} menu={menu} onWorkspace={onWorkspace}>
      <main className="srMain srPick">
        <h1>{finding ? '무엇을 찾을까요?' : tab === 'process' ? '어떤 공정을 공부할까요?' : '무엇을 실습할까요?'}</h1>
        <div className="srBar">
          {!finding && (
            <div className="srTabs" role="tablist" aria-label="학습 종류">
              {(['process', 'line'] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => choose(t)}>
                  {t === 'process' ? '8대 공정' : '라인 실습'}
                </button>
              ))}
            </div>
          )}
          {finding ? (
            <label className="srFind">
              <Icon name="search" size={16} />
              <input ref={input} type="search" placeholder="공정, 장비, 용어 검색" aria-label="학습 검색" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && choose(tab)} />
              <button type="button" aria-label="검색 닫기" onClick={() => choose(tab)}>
                <Icon name="x-lg" size={16} />
              </button>
            </label>
          ) : (
            <button type="button" className="srFindOpen" aria-label="학습 검색" onClick={search}>
              <Icon name="search" size={20} />
            </button>
          )}
          {!finding && tab === 'process' && (
            <button type="button" className="srNew" onClick={() => setBasic(true)}>
              <Icon name="book-open" size={18} />
              반도체가 처음이라면
            </button>
          )}
        </div>
        {basic && <Basics close={() => setBasic(false)} />}
        <p className="sr-only" role="status">
          {found ? `검색 결과 ${found.length}개` : ''}
        </p>
        {now ? (
          <>
            <Deck key={tab + q} items={items} at={at} onPick={pick} onOpen={onOpen} all={all} />
            <Rail items={items} at={at} onPick={pick} all={all} />
            <button type="button" className="catalog-cta is-primary srGo" onClick={() => onOpen(now)}>
              {state === null ? '시작하기' : state === 'on' ? '이어서 공부하기' : state === 'done' ? '다시 보기' : '공부하기'}
            </button>
          </>
        ) : (
          <p className="srNone">‘{q}’와 맞는 학습이 없어요</p>
        )}
      </main>
    </StudyRoom>
  )
}
type Of = { items: CatalogId[]; at: number; onPick: (id: CatalogId) => void; all: Record<FabLessonId, Progress> }
const no = (id: CatalogId) => (isFabLesson(id) ? fabLessonIds.indexOf(id) + 1 : null)
/** 사진 카드. 세 장 이상이면 처음과 끝이 이어져요 */
function Deck({ items, at, onPick, onOpen, all }: Of & { onOpen: (id: CatalogId) => void }) {
  const n = items.length,
    /* 처음과 끝이 어디인지 알 수 있게 이어 붙이지 않아요 */
    loop = false,
    box = useRef<HTMLDivElement>(null),
    [size, setSize] = useState({ w: 1200, h: 800 }),
    [pos, set] = useState(at),
    ref = useRef(at),
    raf = useRef(0),
    drag = useRef<{ id: number; x: number; from: number; moved: boolean; last: number; speed: number } | null>(null),
    justMoved = useRef(false),
    wheel = useRef(0)
  const put = (v: number) => {
    ref.current = v
    set(v)
  }
  const slide = (to: number) => {
    cancelAnimationFrame(raf.current)
    if (still()) return put(to)
    const from = ref.current,
      t0 = performance.now(),
      run = (t: number) => {
        const k = Math.min(1, (t - t0) / 420)
        put(from + (to - from) * (1 - (1 - k) ** 3))
        if (k < 1) raf.current = requestAnimationFrame(run)
      }
    raf.current = requestAnimationFrame(run)
  }
  const limit = (v: number) => (loop ? v : Math.min(n - 1, Math.max(0, v)))
  const settle = (v: number) => {
    const to = Math.round(limit(v))
    slide(to)
    onPick(items[mod(to, n)])
  }
  useEffect(() => {
    if (drag.current?.moved) return
    const d = loop ? near(at - ref.current, n) : at - ref.current
    if (Math.abs(d) > 0.01) slide(ref.current + d)
  }, [at])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  useEffect(() => {
    const on = () => setSize({ w: box.current?.clientWidth || 1200, h: innerHeight / uiZoom() })
    on()
    addEventListener('resize', on)
    return () => removeEventListener('resize', on)
  }, [])
  const phone = size.w < 600,
    /* 가로로 눕힌 휴대폰: 카드를 줄여서 공부하기 단추까지 한 화면에 */
    short = size.h < 500,
    art = Math.round(short ? Math.max(88, size.h - 296) : Math.max(168, Math.min(336, size.h - 504, size.w * (phone ? 0.64 : 0.26)))),
    w = (short ? Math.round(art * 1.6) : art) + 20,
    h = art + 88,
    seen = Math.min(2.4, loop ? n / 2 - 1 : 2.4),
    front = mod(Math.round(pos), n)
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (n < 2 || e.button !== 0 || !e.isPrimary) return
    cancelAnimationFrame(raf.current)
    drag.current = { id: e.pointerId, x: e.clientX, from: ref.current, moved: false, last: e.clientX, speed: 0 }
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current
    if (!g || g.id !== e.pointerId) return
    const dx = e.clientX - g.x
    if (!g.moved) {
      if (Math.abs(dx) < 6) return
      g.moved = true
      e.currentTarget.setPointerCapture?.(e.pointerId)
    }
    g.speed = e.clientX - g.last
    g.last = e.clientX
    const v = g.from - dx / uiZoom() / (w * 0.9)
    put(loop ? v : limit(v) + (v - limit(v)) * 0.25)
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current
    if (!g || g.id !== e.pointerId) return
    drag.current = null
    if (!g.moved) return
    justMoved.current = true
    setTimeout(() => (justMoved.current = false), 0)
    settle(ref.current - Math.max(-1, Math.min(1, g.speed / 24)))
  }
  const spin = (e: WheelEvent) => {
    if (n < 2 || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    cancelAnimationFrame(raf.current)
    put(limit(ref.current + e.deltaX / (w * 1.4)))
    clearTimeout(wheel.current)
    wheel.current = window.setTimeout(() => settle(ref.current), 120)
  }
  const key = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (d) {
      e.preventDefault()
      settle(Math.round(ref.current) + d)
    } else if (e.key === 'Enter' && e.target === e.currentTarget) onOpen(items[front])
  }
  return (
    <div ref={box} className="srDeck" style={{ height: h + 16 }} role="region" aria-roledescription="캐러셀" aria-label="학습 카드 · 좌우 방향키로 넘기기" tabIndex={0} onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={spin}>
      {items.map((id, k) => {
        const d = loop ? near(k - pos, n) : k - pos,
          ad = Math.abs(d),
          side = Math.sign(d),
          show = Math.max(0, Math.min(1, 1 - (ad - seen) * 2)),
          x = side * w * (ad <= 1 ? ad * 0.97 : 0.97 + (ad - 1) * 0.9),
          c = catalog[id],
          p = isFabLesson(id) ? all[id] : null
        return (
          <article
            key={id}
            className="srCard"
            data-front={k === front || undefined}
            aria-hidden={k !== front}
            style={{ width: w, height: h, marginLeft: -w / 2, zIndex: Math.round(50 - ad * 10), opacity: show, visibility: show ? undefined : 'hidden', transform: `perspective(1600px) translateX(${x}px) rotateY(${-side * Math.min(1, ad) * 18}deg) scale(${1 - Math.min(ad, 2.5) * 0.1})`, '--dim': Math.min(1, ad) * 0.32 } as React.CSSProperties}
            onClick={() => !justMoved.current && (k === front ? onOpen(id) : onPick(id))}
          >
            <img src={`thumbs/${id}.jpg`} alt="" draggable={false} />
            <div>
              <b>
                {no(id) && `제${no(id)}공정 · `}
                {c.title}
              </b>
              <span>{c.sub}</span>
            </div>
            {p && p.state !== 'before' && (
              <em data-done={p.state === 'done' || undefined}>
                {p.state === 'done' ? <><Icon name="check-lg" size={14} />완료</> : `${p.done} / ${p.total} 공부 중`}
                <i style={{ width: `${(100 * p.done) / Math.max(1, p.total)}%` }} />
              </em>
            )}
            {!p && didLine().includes(id) && <em data-did=""><Icon name="check-lg" size={14} />해 봤어요</em>}
          </article>
        )
      })}
    </div>
  )
}
/** 공정 순서 줄: 전체가 어디까지 이어지는지 보고 바로 골라요 */
const Rail = ({ items, at, onPick, all }: Of) => (
  <ol className="srRail" data-short={items.length < 2 || undefined} data-loose={!items.every(isFabLesson) || undefined}>
    {items.map((id, k) => {
      const state = isFabLesson(id) ? all[id].state : 'before',
        done = state === 'done'
      return (
        <li key={id}>
          <button type="button" aria-current={k === at || undefined} aria-label={`${catalog[id].title}${done ? ' · 완료' : ''}`} onClick={() => onPick(id)}>
            <i data-done={done || undefined} data-going={state === 'on' || undefined}>{done ? <Icon name="check-lg" size={14} /> : (no(id) ?? k + 1)}</i>
            <span>{catalog[id].title}</span>
          </button>
        </li>
      )
    })}
  </ol>
)
