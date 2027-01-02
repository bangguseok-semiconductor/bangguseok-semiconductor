import type { FabLessonId } from '../fabLessons.ts'
/* 학습 진행. 공정 고르기, 주제 고르기, 공부 화면이 같은 기록을 읽어요. 이 브라우저에만 저장돼요 */
export type TopicMeta = { id: string; name: string; line: string; /** 풀 문제 수 */ quiz?: number }
/** 주제로 나눠 배우는 공정. 여기에 공정을 더하면 고르는 화면과 공부 화면이 함께 주제별로 바뀌어요 */
export const studyTopics: Partial<Record<FabLessonId, TopicMeta[]>> = {
  etch: [
    { id: 'gear', name: '장비', line: 'ICP와 CCP는 무엇이 다를까요' },
    { id: 'material', name: '방법과 재료', line: '건식과 습식, 가스, 가림막', quiz: 3 },
    { id: 'condition', name: '조건', line: '압력, 전력, 산소, 시간 맞추기' },
    { id: 'flaw', name: '불량', line: '모양을 보고 원인 찾기', quiz: 5 },
    { id: 'measure', name: '측정', line: '언제, 무엇으로 잴까요', quiz: 3 },
    { id: 'link', name: '앞뒤 공정', line: '포토에서 금속 채우기까지', quiz: 1 },
    { id: 'data', name: '데이터', line: '지도와 관리도로 이상 찾기', quiz: 3 },
  ],
}
export type Study = { topic?: string; at: Record<string, number>; done: string[]; pages: Record<string, unknown> }
const key = (id: string) => 'semilab.study.' + id
const parse = (k: string) => {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null')
  } catch {
    return null
  }
}
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
export function readStudy(id: string): Study {
  const v = parse(key(id))
  if (isObject(v)) return { topic: typeof v.topic === 'string' ? v.topic : undefined, at: isObject(v.at) ? (v.at as Study['at']) : {}, done: Array.isArray(v.done) ? v.done.filter((x) => typeof x === 'string') : [], pages: isObject(v.pages) ? v.pages : {} }
  const s: Study = { at: {}, done: [], pages: {} }
  /* 예전 실전 학습에서 풀던 식각 문제와 적은 답을 이어받아요 */
  const old = id === 'etch' ? parse('semilab.etch.lab') : null
  if (isObject(old) && old.v === 2 && Array.isArray(old.marks)) {
    old.marks.forEach((m, i) => isObject(m) && Number(m.step) > 0 && (s.pages['case' + (i + 1)] = m))
    if (typeof old.text === 'string' && old.text) s.pages.wrap = old.text
  }
  return s
}
export function writeStudy(id: string, v: Study) {
  try {
    localStorage.setItem(key(id), JSON.stringify(v))
  } catch {}
}
export type Progress = { done: number; total: number; unit: '주제' | '단계'; state: 'before' | 'on' | 'done'; now: string }
/** 단계를 보는 공정은 본 단계 수, 주제로 배우는 공정은 끝낸 주제 수 */
export function progressOf(id: FabLessonId, stages: number): Progress {
  const topics = studyTopics[id]
  if (topics) {
    const s = readStudy(id),
      done = topics.filter((t) => s.done.includes(t.id)).length,
      open = topics.find((t) => t.id === s.topic && !s.done.includes(t.id)) ?? topics.find((t) => !s.done.includes(t.id))
    return { done, total: topics.length, unit: '주제', state: done === topics.length ? 'done' : done || s.topic ? 'on' : 'before', now: open?.name ?? '' }
  }
  const v = parse(`semilab.glb.${id}.step`)
  if (!isObject(v) || v.t !== 'fab') return { done: 0, total: stages, unit: '단계', state: 'before', now: '' }
  const total = Number(v.n) || stages,
    done = Math.min(total, (Number(v.m ?? v.i) || 0) + 1)
  return { done, total, unit: '단계', state: done >= total ? 'done' : 'on', now: typeof v.name === 'string' ? v.name : '' }
}
