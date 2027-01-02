import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { catalog, findLessons, lineCards, type CatalogId } from './catalog'
import { fabLessons, fabLessonIds, isFabLesson, type FabLessonId } from './fabscope/fabLessons'
import { progressOf, type Progress } from './fabscope/study/progress'
import { Meter, State } from './fabscope/study/Study'
import { ProcessArt } from './processArt'
import './study-home.css'
/* 학습 홈: 이어서 학습 → 공정 카드 여덟 개. 카드를 누르면 공정 안에서 단계별로 배워요 */
const stagesOf = (id: FabLessonId) => fabLessons[id].stages.length + Object.keys(fabLessons[id].extra ?? {}).length
const recent = (): FabLessonId | null => {
  try {
    const r = JSON.parse(localStorage.getItem('semilab.recent') || '{}') as Record<string, string>
    return fabLessonIds.filter((id) => typeof r[id] === 'string').sort((a, b) => r[b].localeCompare(r[a]))[0] ?? null
  } catch {
    return null
  }
}
const said = (p: Progress) => (p.state === 'before' ? `${p.unit} ${p.total}개` : p.state === 'done' ? `${p.total}개 ${p.unit} 모두 봤어요` : `${p.total}개 ${p.unit} 중 ${p.done}개`)
export function StudyHome({ profile, onOpen, onWorkspace }: { profile: ReactNode; onOpen: (id: CatalogId) => void; onWorkspace: () => void }) {
  const [tab, setTab] = useState<'process' | 'line'>('process'),
    [query, setQuery] = useState(''),
    input = useRef<HTMLInputElement>(null)
  const [all] = useState(() => Object.fromEntries(fabLessonIds.map((id) => [id, progressOf(id, stagesOf(id))])) as Record<FabLessonId, Progress>),
    [last] = useState(recent)
  useEffect(() => {
    /* / 를 누르면 바로 검색 */
    const key = (e: KeyboardEvent) => {
      if (e.key !== '/' || (e.target as HTMLElement).closest('input,textarea,[contenteditable=true]')) return
      e.preventDefault()
      input.current?.focus()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  const done = fabLessonIds.filter((id) => all[id].state === 'done').length,
    q = query.trim(),
    found = q ? findLessons(q) : null,
    shown: CatalogId[] = found ?? (tab === 'process' ? fabLessonIds : lineCards)
  /* 하던 공정이 끝났으면 아직 안 본 다음 공정을 권해요 */
  const to = last && all[last].state !== 'done' ? last : (fabLessonIds.find((id) => all[id].state !== 'done') ?? fabLessonIds[0]),
    p = all[to],
    going = p.state === 'on'
  return (
    <div className="shHome">
      <header className="shHead">
        <b>방구석 반도체</b>
        <label>
          <Icon name="search" size={16} />
          <input ref={input} type="search" placeholder="공정, 장비, 용어 검색" aria-label="학습 검색" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setQuery('')} />
        </label>
        {profile}
        <button type="button" onClick={onWorkspace}>
          내 기록
        </button>
      </header>
      <main>
        <h1 className="sr-only">학습하기</h1>
        {!found && (
          <section className="shNow" aria-label="이어서 학습">
            <ProcessArt id={to} />
            <div>
              <small>{going ? '이어서 학습' : done ? '다음 학습' : '첫 학습'}</small>
              <h2>
                {fabLessonIds.indexOf(to) + 1}공정 {fabLessons[to].name}
              </h2>
              <p>{going ? `${p.now ? `${p.unit === '주제' ? `‘${p.now}’ 주제를 볼 차례예요. ` : `‘${p.now}’까지 봤어요. `}` : ''}${p.total - p.done}개 ${p.unit}가 남았어요.` : fabLessons[to].copy}</p>
            </div>
            <button type="button" onClick={() => onOpen(to)}>
              {going ? '이어서 배우기' : '배우기 시작'}
            </button>
          </section>
        )}
        <div className="shBar">
          {found ? (
            <p role="status">{found.length ? `‘${q}’ 검색 결과 ${found.length}개` : `‘${q}’와 맞는 학습이 없어요`}</p>
          ) : (
            <div role="tablist" aria-label="학습 종류">
              {(['process', 'line'] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
                  {t === 'process' ? '8대 공정' : '라인 실습'}
                </button>
              ))}
            </div>
          )}
          {!found && tab === 'process' && <Meter done={done} total={8} text={`8개 중 ${done}개 완료`} />}
        </div>
        <ul className="shCards">
          {shown.map((id) => {
            const c = catalog[id],
              lesson = isFabLesson(id)
            return (
              <li key={id}>
                <button type="button" data-now={(lesson && id === to && going) || undefined} onClick={() => onOpen(id)}>
                  {lesson ? <ProcessArt id={id} /> : <img src={`thumbs/${id}.jpg`} alt="" width={480} height={270} />}
                  <span>
                    {lesson && <small>{fabLessonIds.indexOf(id) + 1}공정</small>}
                    <b>{c.title}</b>
                    <em>{c.sub}</em>
                    {lesson && <State state={all[id].state} text={said(all[id])} />}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </main>
    </div>
  )
}
