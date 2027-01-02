import type { FabLessonId } from '../fabLessons.ts'
/* 학습 진행. 공정 고르기, 주제 고르기, 공부 화면이 같은 기록을 읽어요. 이 브라우저에만 저장돼요 */
export type TopicMeta = { id: string; name: string; line: string; /** 걸리는 시간(분). 글을 읽고 문제를 푸는 시간을 어림했어요 */ min: number }
/** 주제로 나눠 배우는 공정. 여기에 공정을 더하면 고르는 화면과 공부 화면이 함께 주제별로 바뀌어요 */
export const studyTopics: Partial<Record<FabLessonId, TopicMeta[]>> = {
  etch: [
    { id: 'way', name: '방법과 조건', line: '건식과 습식, 장비 두 가지, 조건 다섯 개', min: 7 },
    { id: 'tune', name: '맞추고 재기', line: '합격 조건을 찾고, 제대로 됐는지 재기', min: 8 },
    { id: 'flaw', name: '불량', line: '모양과 원인, 첫 번째 원인 찾기', min: 7 },
    { id: 'solve', name: '원인 찾기', line: '단서를 모아 좁혀 가는 문제 네 개', min: 12 },
    { id: 'link', name: '앞뒤 공정', line: '포토에서 금속 채우기까지', min: 4 },
    { id: 'data', name: '데이터', line: '지도와 관리도로 이상 찾기', min: 11 },
    { id: 'sheet', name: '한 장 정리', line: '언제 무엇을 쓰는지, 면접 전에 다시 보기', min: 3 },
  ],
}
/* 예전 일곱 주제로 공부하던 기록을 지금 묶음으로 옮겨요 */
const moveEtch = (s: Study): Study => {
  const has = (...ids: string[]) => ids.every((x) => s.done.includes(x)),
    to: Record<string, string> = { gear: 'way', material: 'way', condition: 'way', measure: 'tune', flaw: s.at.flaw > 6 ? 'solve' : 'flaw', link: 'link', data: 'data' },
    at: Study['at'] = {}
  /* 이름 맞히기(5번째)와 애싱 비교(2번째)가 빠져서 그 뒤는 한 칸씩 당겨요 */
  if (s.at.flaw) at.flaw = Math.min(5, s.at.flaw)
  if (s.at.flaw > 6) at.solve = Math.min(3, s.at.flaw - 7)
  if (s.at.link) at.link = Math.min(3, s.at.link - (s.at.link > 2 ? 1 : 0))
  if (s.at.data) at.data = Math.min(5, s.at.data)
  return {
    topic: s.topic && to[s.topic],
    at,
    done: [...(has('gear', 'material', 'condition') ? ['way'] : []), ...(has('condition', 'measure') ? ['tune'] : []), ...(has('flaw') ? ['flaw', 'solve'] : []), ...s.done.filter((x) => ['link', 'data'].includes(x))],
    pages: s.pages,
  }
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
  if (isObject(v)) {
    const got: Study = { topic: typeof v.topic === 'string' ? v.topic : undefined, at: isObject(v.at) ? (v.at as Study['at']) : {}, done: Array.isArray(v.done) ? v.done.filter((x) => typeof x === 'string') : [], pages: isObject(v.pages) ? v.pages : {} }
    return id === 'etch' && v.v !== 2 ? moveEtch(got) : got
  }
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
    localStorage.setItem(key(id), JSON.stringify({ v: 2, ...v }))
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
