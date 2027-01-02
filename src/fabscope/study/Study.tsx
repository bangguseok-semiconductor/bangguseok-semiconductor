import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from '../../Icon'
import type { FabLessonId } from '../fabLessons.ts'
import { againIn, answerFirst, readStudy, settle, shuffle, skip, studyTopics, writeStudy, type Study } from './progress.ts'
import './study.css'
/* 공정 하나를 주제로 나눠 배우는 틀. 식각부터 쓰고, 다른 공정은 Topic 목록만 만들면 그대로 쓸 수 있어요.
   주제 고르기(StudyProcess) → 주제 안의 화면을 차례로 → 정리(이것만 기억) → 다음 주제 */
export type PageProps = { done: boolean; pass: () => void; saved: unknown; save: (v: unknown) => void; restart: () => void; /** 문제에서 답을 고를 때마다 불러요. 처음 고른 답만 남아요 */ answer: (question: string, pick: number) => void }
export type Page = {
  id: string
  View: (p: PageProps) => ReactNode
  /** 해 보기 과제: 마치기 전에는 단추가 '건너뛰기'로 보여요 */
  task?: boolean
  /** 건너뛸 수 있는 문제의 이름. 안 풀고 넘어가면 다시 볼 문제에 넣어요 */
  ask?: string
  /** 맞혀야 넘어가는 문제. 한 화면 안에서 last걸음까지 나아가고, ready가 아니면 다음으로 못 가요 */
  walk?: { last: number; step: (v: unknown) => number; ready: (v: unknown) => boolean; move: (v: unknown, step: number) => unknown }
}
/** keep은 묶음 끝에 보여 줄 세 줄. 없으면 정리 화면 없이 끝나요 */
export type Topic = { id: string; pages: Page[]; keep?: string[]; asks?: Ask[] }
/** 다시 풀 수 있는 문제 하나. id는 '주제/문제', order는 섞은 보기 순서예요 */
export type Ask = { id: string; answer: number; size: number; View: (p: { pick: number; set: (i: number) => void; order: number[] }) => ReactNode }
type Review = { asks: Ask[]; at: number; picks: number[]; orders: number[][] }
export type Course = { topics: Topic[]; foot?: ReactNode }
const ending: Page = { id: 'end', View: () => null }
export function useStudy(id: FabLessonId, course: Course, start: string, leave: () => void) {
  const topics = course.topics,
    metas = studyTopics[id] ?? []
  /** 정리 화면 없이 끝나는 묶음 */
  const sealed = (t: string) => !topics.find((x) => x.id === t)!.keep
  /** 끝까지 본 주제는 처음부터, 하던 주제는 보던 곳부터. 다시 볼 문제가 남았으면 정리 화면부터 */
  const enter = (s: Study, t: string): Study => {
    const size = topics.find((x) => x.id === t)!.pages.length,
      from = s.at[t] ?? 0
    return { ...s, topic: t, at: { ...s.at, [t]: s.done.includes(t) && !sealed(t) && againIn(s, t).length ? size : from >= size ? 0 : from }, done: sealed(t) && size === 1 && !s.done.includes(t) ? [...s.done, t] : s.done }
  }
  const [saved, set] = useState<Study>(() => enter(readStudy(id), start)),
    [topicId, pick] = useState(start),
    [hit, mark] = useState(false),
    [review, setReview] = useState<Review | null>(null)
  useEffect(() => writeStudy(id, saved), [saved])
  const n = topics.findIndex((t) => t.id === topicId),
    topic = topics[n],
    meta = metas[n],
    pages = topic.keep ? [...topic.pages, ending] : topic.pages,
    at = Math.min(saved.at[topic.id] ?? 0, pages.length - 1),
    page = pages[at],
    last = at === pages.length - 1,
    over = last && !!topic.keep,
    /* 진행 표시는 지금 주제 안에서만 세요. 공정 전체 장면 수를 보여 주면 많아 보여 부담스러워요 */
    size = topic.pages.length,
    here = Math.min(at + 1, size)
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
  const asks = topic.asks ?? [],
    left = againIn(saved, topic.id),
    /* 처음 고른 답이 남아 있거나 건너뛴 문제만 세요. 예전에 풀어서 첫 답을 모르는 문제는 세지 않아요 */
    seen = asks.filter((q) => saved.first[q.id] !== undefined || left.includes(q.id)),
    good = seen.filter((q) => saved.first[q.id] === q.answer).length
  const answer = (id: string, i: number) => {
    const q = asks.find((x) => x.id === id)
    if (q) set((s) => answerFirst(s, id, i, i === q.answer))
  }
  const retry = () => {
    const list = asks.filter((q) => left.includes(q.id))
    setReview({ asks: list, at: 0, picks: list.map(() => -1), orders: list.map((q) => shuffle(q.size)) })
  }
  const next = () => {
    if (!ready) return
    if (page.ask && quiet) set((s) => skip(s, page.ask!))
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
  if (review) {
    const { asks: list, at: i, picks, orders } = review,
      q = list[i],
      done = picks[i] === q.answer,
      end = i === list.length - 1,
      quit = () => setReview(null)
    const choose = (o: number) => {
      /* 다시 풀 때도 한 번에 맞혀야 다시 볼 문제에서 빠져요 */
      if (picks[i] < 0 && o === q.answer) set((s) => settle(s, q.id))
      setReview({ ...review, picks: picks.map((x, k) => (k === i ? o : x)) })
    }
    return {
      leave,
      next: () => done && (end ? quit() : setReview({ ...review, at: i + 1 })),
      back: () => (i ? setReview({ ...review, at: i - 1 }) : quit()),
      ready: done,
      quiet: false,
      label: end ? '정리로 돌아가기' : '다음',
      head: { name: '다시 풀기', at: i + 1, size: list.length },
      key: topicId + '/again' + i,
      node: <q.View pick={picks[i]} set={choose} order={orders[i]} />,
    }
  }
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
        {seen.length > 0 && (
          <p className="stFirst">
            처음에 맞힌 문제 {seen.length}개 중 {good}개{good < seen.length && !left.length && '. 지금은 모두 맞혔어요'}
          </p>
        )}
        {left.length > 0 && (
          <button type="button" className="stAgain" onClick={retry}>
            {left.some((id) => saved.first[id] === undefined) ? '못 푼 문제만 다시 풀기' : '틀린 문제만 다시 풀기'}
          </button>
        )}
        {course.foot}
      </div>
    ) : (
      <page.View done={hit} pass={() => mark(true)} saved={value} save={store} restart={() => go(0)} answer={answer} />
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
    {study.head.size > 1 && (
      <span>
        {study.head.at} / {study.head.size}
      </span>
    )}
    <i role="progressbar" aria-label="이 주제에서 지금 위치" aria-valuemin={0} aria-valuemax={study.head.size} aria-valuenow={study.head.at}>
      <u style={{ width: (study.head.at / study.head.size) * 100 + '%' }} />
    </i>
  </div>
)
