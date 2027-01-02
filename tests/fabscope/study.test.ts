import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { studyTopics } from '../../src/fabscope/study/progress.ts'
import { cases } from '../../src/fabscope/etch/course.ts'
import { checksOf, dataCases } from '../../src/fabscope/etch/inspect.ts'
import { fabLessons, fabLessonIds } from '../../src/fabscope/fabLessons.ts'
import { stepsOf } from '../../src/fabscope/steps.ts'
test('주제 목록에 적은 문제 수가 실제 문제 수와 같아요', () => {
  const real: Record<string, number> = { material: checksOf.material.length, measure: checksOf.measure.length, link: checksOf.link.length, flaw: cases.length, data: dataCases.length }
  for (const t of studyTopics.etch!) assert.equal(t.quiz, real[t.id], t.id)
})
test('고르는 화면의 그림이 모두 있어요', () => {
  for (const id of fabLessonIds) for (const r of studyTopics[id]?.map((t) => t.id) ?? stepsOf(fabLessons[id]).map((_, i) => i)) assert.ok(existsSync(`public/study/${id}-${r}.jpg`), `${id}-${r}`)
})
