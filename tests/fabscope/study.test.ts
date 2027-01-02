import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { studyTopics } from '../../src/fabscope/study/progress.ts'
import { fabLessons, fabLessonIds } from '../../src/fabscope/fabLessons.ts'
import { stepsOf } from '../../src/fabscope/steps.ts'
test('고르는 화면의 그림이 모두 있어요', () => {
  for (const id of fabLessonIds) for (const r of studyTopics[id]?.map((t) => t.id) ?? stepsOf(fabLessons[id]).map((_, i) => i)) assert.ok(existsSync(`public/study/${id}-${r}.jpg`), `${id}-${r}`)
})
