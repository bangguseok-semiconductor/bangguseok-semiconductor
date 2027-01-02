import { route } from './engine/sequence.ts'
import { stepTerms } from './stepTerms.ts'
import { unitTime } from './engine/process.ts'
import type { FabLessonDef, StepCopy } from './fabLessons.ts'
/* 공정 단계와 시간축. 단계 고르기 화면과 장비 화면이 같은 순서를 써요 */
type Terms = [string, string][]
export type Step = StepCopy & { /** 그 장면에 나오는 말 */ terms?: Terms; start: number; length: number; main: number }
export const stepsOf = (def: FabLessonDef, timeline = route(def.k)): Step[] =>
  timeline.clips.flatMap((c) => (c.kind === 'process' ? def.stages.map((s, i) => ({ ...s, terms: stepTerms[def.k].work[i], start: c.start + i * unitTime, length: unitTime, main: i })) : [{ ...(def.extra?.[c.kind as 'in'] ?? { title: c.title, body: '' }), terms: stepTerms[def.k][c.kind as 'in'], start: c.start, length: c.length, main: -1 }]))
const key = (id: string) => `semilab.glb.${id}.step`
/** 마지막으로 본 단계(i)와 가장 멀리 본 단계(m). 본 적이 없으면 null */
export const readStep = (id: string): { i: number; m: number } | null => {
  try {
    const v = JSON.parse(localStorage.getItem(key(id)) || 'null')
    return v?.t === 'fab' && typeof v.i === 'number' ? { i: v.i, m: Math.max(v.i, Number(v.m) || 0) } : null
  } catch {
    return null
  }
}
export const writeStep = (id: string, i: number, steps: Step[]) => {
  try {
    localStorage.setItem(key(id), JSON.stringify({ t: 'fab', i, m: Math.max(i, Math.min(steps.length - 1, readStep(id)?.m ?? 0)), n: steps.length, name: steps[i].title }))
  } catch {}
}
