import { useState, type ReactNode } from 'react'
import { Icon } from '../../Icon'
import { ProcessArt } from '../../processArt'
import type { FabLessonId } from '../fabLessons.ts'
import { readStudy, studyTopics, writeStudy, type Study } from './progress.ts'
import './study.css'
/* 공정 하나를 주제로 나눠 배우는 틀. 식각부터 쓰고, 다른 공정은 Topic 목록만 만들면 그대로 쓸 수 있어요.
   주제 목록 → 주제 안의 화면을 차례로 → 정리(이것만 기억) → 다음 주제 */
export type PageProps = { done: boolean; pass: () => void; saved: unknown; save: (v: unknown) => void; restart: () => void }
export type Page = {
  id: string
  View: (p: PageProps) => ReactNode
  /** 해 보기 과제: 마치기 전에는 단추가 '건너뛰기'로 보여요 */
  task?: boolean
  /** 맞혀야 넘어가는 문제. 한 화면 안에서 last걸음까지 나아가고, ready가 아니면 다음으로 못 가요 */
  walk?: { last: number; step: (v: unknown) => number; ready: (v: unknown) => boolean; move: (v: unknown, step: number) => unknown }
}
export type Topic = { id: string; pages: Page[]; keep: string[] }
export type Course = { topics: Topic[]; foot?: ReactNode }
const ending: Page = { id: 'end', View: () => null }
export function useStudy(id: FabLessonId, course: Course | undefined) {
  const [saved, set] = useState<Study>(() => readStudy(id)),
    [topicId, pick] = useState<string | null>(null),
    [hit, mark] = useState(false)
  const metas = studyTopics[id] ?? [],
    topics = course?.topics ?? [],
    n = topics.findIndex((t) => t.id === topicId),
    topic = n >= 0 ? topics[n] : null,
    meta = metas[n],
    pages = topic ? [...topic.pages, ending] : [],
    at = topic ? Math.min(saved.at[topic.id] ?? 0, pages.length - 1) : 0,
    page = pages[at],
    last = at === pages.length - 1
  const save = (v: Partial<Study>) => {
    const next = { ...saved, ...v }
    set(next)
    writeStudy(id, next)
  }
  const go = (to: number) => {
    if (!topic) return
    mark(false)
    const end = to === pages.length - 1
    save({ at: { ...saved.at, [topic.id]: to }, done: end && !saved.done.includes(topic.id) ? [...saved.done, topic.id] : saved.done })
  }
  /** 주제를 열어요. 끝까지 본 주제는 처음부터, 하던 주제는 보던 곳부터 */
  const open = (t: string | null) => {
    mark(false)
    pick(t)
    if (!t) return
    const size = topics.find((x) => x.id === t)!.pages.length,
      from = saved.at[t] ?? 0
    save({ topic: t, at: { ...saved.at, [t]: from >= size ? 0 : from } })
  }
  const value = page && !last ? saved.pages[page.id] : undefined,
    walk = page?.walk,
    step = walk ? walk.step(value) : 0,
    ready = !walk || walk.ready(value),
    store = (v: unknown) => save({ pages: { ...saved.pages, [page.id]: v } })
  const next = () => {
    if (!topic || !ready) return
    if (walk && step < walk.last) store(walk.move(value, step + 1))
    else if (last) open(topics[n + 1]?.id ?? null)
    else go(at + 1)
  }
  const back = () => {
    if (!topic) return
    if (walk && step > 0) store(walk.move(value, step - 1))
    else if (at > 0) go(at - 1)
    else open(null)
  }
  const quiet = !!page?.task && !hit
  return {
    topic: topicId,
    open,
    next,
    back,
    ready,
    quiet,
    label: last ? (topics[n + 1] ? `다음 주제: ${metas[n + 1].name}` : '주제 목록 보기') : quiet ? '건너뛰기' : at === pages.length - 2 && (!walk || step >= walk.last) ? '마무리' : '다음',
    /** 왼쪽 목록에 쓰는 정보 */
    list: topics.map((t, i) => ({ ...metas[i], size: t.pages.length, at: saved.at[t.id] ?? 0, done: saved.done.includes(t.id) })),
    head: meta ? { no: n + 1, name: meta.name, at: last ? topic!.pages.length : at + 1, size: topic!.pages.length } : null,
    key: topicId + '/' + at,
    node: !topic ? null : last ? (
      <div className="stEnd">
        <small>{meta.name} 정리</small>
        <h2>이것만 기억하면 돼요</h2>
        <ol>
          {topic.keep.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      </div>
    ) : (
      <page.View done={hit} pass={() => mark(true)} saved={value} save={store} restart={() => go(0)} />
    ),
  }
}
export type StudyState = ReturnType<typeof useStudy>
/** 공정 안의 첫 화면: 주제를 단계별로 보여 줘요 */
export function TopicHome({ id, name, study, foot, extra }: { id: string; name: string; study: StudyState; foot?: ReactNode; extra?: ReactNode }) {
  const done = study.list.filter((t) => t.done).length
  return (
    <div className="stHome">
      <div className="stTop">
        <div>
          <h2>{name}, 어떤 주제부터 볼까요?</h2>
          <p>처음이면 1번부터, 궁금한 게 있으면 그 주제부터 봐도 괜찮아요.</p>
        </div>
        <Meter done={done} total={study.list.length} text={`${study.list.length}개 중 ${done}개 완료`} />
      </div>
      <ol className="stCards">
        {study.list.map((t, i) => (
          <li key={t.id}>
            <button type="button" onClick={() => study.open(t.id)}>
              <ProcessArt id={`${id}-${t.id}`} />
              <span>
                <small>{i + 1}단계</small>
                <b>{t.name}</b>
                <em>{t.line}</em>
                <State state={t.done ? 'done' : t.at > 0 ? 'on' : 'before'} text={t.done ? '다시 볼 수 있어요' : t.at > 0 ? `${t.size}개 화면 중 ${Math.min(t.at + 1, t.size)}번째` : `화면 ${t.size}개`} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      {extra}
      {foot}
    </div>
  )
}
export const State = ({ state, text }: { state: 'before' | 'on' | 'done'; text?: string }) => (
  <span className="stState" data-state={state}>
    <i>{{ before: '시작 전', on: '학습 중', done: '완료' }[state]}</i>
    {text}
  </span>
)
export const Meter = ({ done, total, text }: { done: number; total: number; text: string }) => (
  <div className="stMeter">
    <span>{text}</span>
    <i role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label={text}>
      <u style={{ width: (done / total) * 100 + '%' }} />
    </i>
  </div>
)
/** 주제를 배우는 동안 위에 붙는 줄 */
export const TopicBar = ({ study }: { study: StudyState }) =>
  study.head && (
    <div className="stBar">
      <button type="button" onClick={() => study.open(null)}>
        <Icon name="chevron-left" size={16} />
        주제 목록
      </button>
      <b>{study.head.name}</b>
      <span>
        {study.head.at} / {study.head.size}
      </span>
    </div>
  )
