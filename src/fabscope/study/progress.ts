import type { FabLessonId } from '../fabLessons.ts'
/* 학습 진행. 공정 고르기, 주제 고르기, 공부 화면이 같은 기록을 읽어요. 이 브라우저에만 저장돼요 */
export type TopicMeta = { id: string; name: string; line: string; /** 걸리는 시간(분). 글을 읽고 문제를 푸는 시간을 어림했어요 */ min: number }
/** 주제로 나눠 배우는 공정. 여기에 공정을 더하면 고르는 화면과 공부 화면이 함께 주제별로 바뀌어요 */
export const studyTopics: Partial<Record<FabLessonId, TopicMeta[]>> = {
  etch: [
    { id: 'way', name: '방법과 조건', line: '건식과 습식, 장비 두 가지, 조건 다섯 개', min: 7 },
    { id: 'tune', name: '구멍 완성하기', line: '조건을 정하고, 제때 멈추고, 다 깎은 뒤 재기', min: 9 },
    { id: 'flaw', name: '불량', line: '모양과 원인, 첫 번째 원인 찾기', min: 7 },
    { id: 'solve', name: '원인 찾기', line: '풀이 예시 하나와, 단서를 모으는 문제 네 개', min: 14 },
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
  if (s.at.flaw > 6) at.solve = Math.min(4, s.at.flaw - 6)
  if (s.at.link) at.link = Math.min(3, s.at.link - (s.at.link > 2 ? 1 : 0))
  if (s.at.data) at.data = Math.min(5, s.at.data)
  return {
    ...s,
    topic: s.topic && to[s.topic],
    at,
    done: [...(has('gear', 'material', 'condition') ? ['way'] : []), ...(has('condition', 'measure') ? ['tune'] : []), ...(has('flaw') ? ['flaw', 'solve'] : []), ...s.done.filter((x) => ['link', 'data'].includes(x))],
  }
}
/* 원인 찾기 앞에 풀이 예시가 들어와서 보던 자리를 한 칸 뒤로 옮겨요 */
const addExample = (s: Study): Study => (s.at.solve ? { ...s, at: { ...s.at, solve: s.at.solve + 1 } } : s)
/* 주제마다 첫 장면이 생겼고, 구멍 완성하기는 차례가 바뀌어서 보던 자리를 옮겨요 */
const addOpening = (s: Study): Study => ({
  ...s,
  at: Object.fromEntries(Object.entries(s.at).map(([t, n]) => [t, !n || t === 'sheet' ? n : t === 'tune' ? ([0, 2, 3, 4, 8, 6, 7, 9][n] ?? 9) : n + 1])),
})
/** first는 문제마다 처음 고른 답(나중에 맞혀도 바꾸지 않아요), again은 다시 볼 문제.
    문제 이름은 '주제/문제'예요. 모두 이 브라우저에만 남고 서버로 보내지 않아요 */
export type Study = { topic?: string; at: Record<string, number>; done: string[]; pages: Record<string, unknown>; first: Record<string, number>; again: string[] }
/** 이 주제에서 다시 볼 문제 */
export const againIn = (s: Study, topic: string) => s.again.filter((q) => q.startsWith(topic + '/'))
/** 답을 골랐을 때. 첫 답만 남기고, 처음에 틀렸으면 다시 볼 문제에 넣어요 */
export function answerFirst(s: Study, q: string, pick: number, right: boolean): Study {
  if (s.first[q] !== undefined) return s
  const rest = s.again.filter((x) => x !== q)
  return { ...s, first: { ...s.first, [q]: pick }, again: right ? rest : [...rest, q] }
}
/** 풀지 않고 건너뛴 문제도 다시 볼 문제예요 */
export const skip = (s: Study, q: string): Study => (s.first[q] !== undefined || s.again.includes(q) ? s : { ...s, again: [...s.again, q] })
/** 다시 풀 때 한 번에 맞히면 다시 볼 문제에서 빼요. 첫 답은 그대로 둬요 */
export const settle = (s: Study, q: string): Study => ({ ...s, again: s.again.filter((x) => x !== q) })
/** 보기를 섞어요. 원래 순서 그대로는 나오지 않아요 */
export function shuffle(n: number, rnd = Math.random): number[] {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return n > 1 && a.every((x, i) => x === i) ? [...a.slice(1), a[0]] : a
}
const key = (id: string) => 'semilab.study.' + id
const parse = (k: string) => {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null')
  } catch {
    return null
  }
}
const texts = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
export function readStudy(id: string): Study {
  const v = parse(key(id))
  if (isObject(v)) {
    const got: Study = { topic: typeof v.topic === 'string' ? v.topic : undefined, at: isObject(v.at) ? (v.at as Study['at']) : {}, done: texts(v.done), pages: isObject(v.pages) ? v.pages : {}, first: isObject(v.first) ? (Object.fromEntries(Object.entries(v.first).filter(([, x]) => typeof x === 'number')) as Study['first']) : {}, again: [...new Set(texts(v.again))] }
    return id !== 'etch' || v.v === 4 ? got : addOpening(v.v === 3 ? got : v.v === 2 ? addExample(got) : moveEtch(got))
  }
  const s: Study = { at: {}, done: [], pages: {}, first: {}, again: [] }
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
    localStorage.setItem(key(id), JSON.stringify({ v: 4, ...v }))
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
