import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from '../../Icon'
import type { FabLessonId } from '../fabLessons.ts'
import { readStudy, studyTopics, writeStudy, type Study } from './progress.ts'
import './study.css'
/* 공정 하나를 주제로 나눠 배우는 틀. 식각부터 쓰고, 다른 공정은 Topic 목록만 만들면 그대로 쓸 수 있어요.
   주제 고르기(StudyProcess) → 주제 안의 화면을 차례로 → 정리(이것만 기억) → 다음 주제 */
export type PageProps = { done: boolean; pass: () => void; saved: unknown; save: (v: unknown) => void; restart: () => void }
export type Page = {
  id: string
  View: (p: PageProps) => ReactNode
  /** 해 보기 과제: 마치기 전에는 단추가 '건너뛰기'로 보여요 */
  task?: boolean
  /** 맞혀야 넘어가는 문제. 한 화면 안에서 last걸음까지 나아가고, ready가 아니면 다음으로 못 가요 */
  walk?: { last: number; step: (v: unknown) => number; ready: (v: unknown) => boolean; move: (v: unknown, step: number) => unknown }
}
/** keep은 묶음 끝에 보여 줄 세 줄. 없으면 정리 화면 없이 끝나요 */
export type Topic = { id: string; pages: Page[]; keep?: string[] }
export type Course = { topics: Topic[]; foot?: ReactNode }
const ending: Page = { id: 'end', View: () => null }
export function useStudy(id: FabLessonId, course: Course, start: string, leave: () => void) {
  const topics = course.topics,
    metas = studyTopics[id] ?? []
  /** 정리 화면 없이 끝나는 묶음 */
  const sealed = (t: string) => !topics.find((x) => x.id === t)!.keep
  /** 끝까지 본 주제는 처음부터, 하던 주제는 보던 곳부터 */
  const enter = (s: Study, t: string): Study => {
    const size = topics.find((x) => x.id === t)!.pages.length,
      from = s.at[t] ?? 0
    return { ...s, topic: t, at: { ...s.at, [t]: from >= size ? 0 : from }, done: sealed(t) && size === 1 && !s.done.includes(t) ? [...s.done, t] : s.done }
  }
  const [saved, set] = useState<Study>(() => enter(readStudy(id), start)),
    [topicId, pick] = useState(start),
    [hit, mark] = useState(false)
  useEffect(() => writeStudy(id, saved), [saved])
  const n = topics.findIndex((t) => t.id === topicId),
    topic = topics[n],
    meta = metas[n],
    pages = topic.keep ? [...topic.pages, ending] : topic.pages,
    at = Math.min(saved.at[topic.id] ?? 0, pages.length - 1),
    page = pages[at],
    last = at === pages.length - 1,
    over = last && !!topic.keep,
    /* 진행 표시는 공정 전체에서 몇 번째 장면인지 하나만 보여 줘요 */
    size = topics.reduce((a, t) => a + t.pages.length, 0),
    here = topics.slice(0, n).reduce((a, t) => a + t.pages.length, 0) + Math.min(at + 1, topic.pages.length)
  const go = (to: number) => {
    mark(false)
    const end = to === pages.length - 1
    set((s) => ({ ...s, at: { ...s.at, [topic.id]: to }, done: end && !s.done.includes(topic.id) ? [...s.done, topic.id] : s.done }))
  }
  const value = over ? undefined : saved.pages[page.id],
    walk = page.walk,
    step = walk ? walk.step(value) : 0,
    ready = !walk || walk.ready(value),
    store = (v: unknown) => set((s) => ({ ...s, pages: { ...s.pages, [page.id]: v } }))
  const next = () => {
    if (!ready) return
    if (walk && step < walk.last) store(walk.move(value, step + 1))
    else if (!last) go(at + 1)
    else if (topics[n + 1]) {
      mark(false)
      set((s) => enter(s, topics[n + 1].id))
      pick(topics[n + 1].id)
    } else leave()
  }
  const back = () => {
    if (walk && step > 0) store(walk.move(value, step - 1))
    else if (at > 0) go(at - 1)
    else leave()
  }
  const quiet = !!page.task && !hit
  return {
    leave,
    next,
    back,
    ready,
    quiet,
    label: last ? (topics[n + 1] ? `다음 주제: ${metas[n + 1].name}` : '주제 고르기로') : quiet ? '건너뛰기' : topic.keep && at === pages.length - 2 && (!walk || step >= walk.last) ? '세 줄로 정리하기' : '다음',
    head: { name: meta.name, at: here, size },
    key: topicId + '/' + at,
    node: over ? (
      <div className="stEnd">
        <small>{meta.name} 정리</small>
        <h2>이 세 줄만 기억하면 돼요</h2>
        <ol>
          {topic.keep!.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        {course.foot}
      </div>
    ) : (
      <page.View done={hit} pass={() => mark(true)} saved={value} save={store} restart={() => go(0)} />
    ),
  }
}
export type StudyState = ReturnType<typeof useStudy>
/** 주제를 배우는 동안 위에 붙는 줄 */
export const TopicBar = ({ study, name }: { study: StudyState; name: string }) => (
  <div className="stBar">
    <button type="button" onClick={study.leave}>
      <Icon name="chevron-left" size={16} />
      {name}
    </button>
    <h1>{study.head.name}</h1>
    <span>
      전체 {study.head.at} / {study.head.size}
    </span>
    <i role="progressbar" aria-label="전체에서 지금 위치" aria-valuemin={0} aria-valuemax={study.head.size} aria-valuenow={study.head.at}>
      <u style={{ width: (study.head.at / study.head.size) * 100 + '%' }} />
    </i>
  </div>
)
