import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fabLessons, fabLessonIds, bayLessons } from '../../src/fabscope/fabLessons.ts'
import { route } from '../../src/fabscope/engine/sequence.ts'
test('학습 화면의 모든 장면에 설명이 있고 베이 순서와 맞아요', () => {
  for (const id of fabLessonIds) {
    const l = fabLessons[id]
    assert.equal(bayLessons[l.k], id)
    assert.equal(l.stages.length, 5)
    for (const c of route(l.k).clips)
      if (c.kind !== 'process') assert.ok(l.extra?.[c.kind as 'in']?.body, id + ' ' + c.kind)
  }
})
test('퀴즈 정답 번호가 보기 안에 있어요', () => {
  for (const id of fabLessonIds) {
    assert.ok(fabLessons[id].quiz.length >= 4)
    for (const q of fabLessons[id].quiz) {
      if (q.kind === 'choice') assert.ok(q.options[q.answer], q.q)
      else assert.equal(new Set(q.items).size, q.items.length)
    }
  }
})
