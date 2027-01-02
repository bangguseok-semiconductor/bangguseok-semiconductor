/* 식각에서 보기를 고르는 문제를 한곳에 모아요. 찍어서 맞는지, 답이 미리 보이는지 검사할 때 써요 */
import { cases, steps } from '../../src/fabscope/etch/course.ts'
import { checksOf, dataCases } from '../../src/fabscope/etch/inspect.ts'
import { etchQuiz } from '../../src/fabscope/etch/quiz.ts'
/** before는 답을 고르기 전에 보이는 글 전체 */
export type Ask = { at: string; before: string; options: string[]; answer: number }
export const asks: Ask[] = [
  ...steps.flatMap((s): Ask[] =>
    s.kind === 'try' ? [{ at: '조건 예상', before: s.ask, options: s.guess.map((x) => x[0]), answer: s.right }] : s.kind === 'find' ? [{ at: '합격 조건 찾기', before: s.ask, options: s.options.map((x) => x[0]), answer: s.answer }] : [],
  ),
  ...cases.flatMap((c, n) => c.asks.map((a) => ({ at: `원인 찾기 ${n + 1}`, before: `${c.title} ${c.symptom} ${a.q}`, options: a.options.map((x) => x[0]), answer: a.answer }))),
  ...dataCases.flatMap((c, n) => [{ ...c.where, q: '어디부터' }, { ...c.act, q: '할 일' }].map((a) => ({ at: `데이터 ${n + 1}`, before: `${c.title} ${c.symptom}`, options: a.options.map((x) => x[0]), answer: a.answer }))),
  ...[...checksOf.tune, ...checksOf.link].map((c) => ({ at: '확인 문제', before: c.q, options: c.options.map((x) => x[0]), answer: c.answer })),
  ...[1, 2, 3].flatMap((l) => etchQuiz[l as 1].flatMap((q) => (q.kind === 'choice' && !q.pics ? [{ at: '퀴즈', before: q.q + ' ' + (q.sub ?? ''), options: q.options, answer: q.answer }] : []))),
]
const words = (t: string) => t.replace(/[.,?“”()]/g, ' ').split(/\s+/).filter((w) => /[가-힣A-Z]{2}/.test(w)).map((w) => w.slice(0, 2))
/** 문제에 나온 말이 정답에만 있고 다른 보기에는 없으면 단서가 돼요 */
export const echo = (a: Ask) => {
  const others = new Set(a.options.filter((_, i) => i !== a.answer).flatMap(words)),
    asked = new Set(words(a.before))
  return [...new Set(words(a.options[a.answer]))].filter((w) => asked.has(w) && !others.has(w))
}
export const longest = (a: Ask) => a.options.every((o, i) => i === a.answer || o.length < a.options[a.answer].length)
export const shortest = (a: Ask) => a.options.every((o, i) => i === a.answer || o.length > a.options[a.answer].length)
