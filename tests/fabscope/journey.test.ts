import test from 'node:test'
import assert from 'node:assert/strict'
import { journey, type Flow } from '../../src/fabscope/engine/journey.ts'
import { equipLesson } from '../../src/fabscope/equipSteps.ts'
const RING = 0xf0852d
const where = (f: Flow) => {
  const r = journey(f).pieces.find((p) => p.key === '웨이퍼' && p.color === RING)
  return r ? r.mat.elements.slice(12, 15) : null
}
test('따라가는 웨이퍼는 통에서 나와 통으로 돌아오고, 순간 이동하지 않아요', () => {
  for (let k = 1; k < 7; k++) {
    const lesson = equipLesson(k)!
    let last: number[] | null = null,
      seen = 0
    for (const s of lesson.steps.filter((s) => s.kind === 'in' || s.kind === 'work' || s.kind === 'out'))
      for (let p = 0; p <= 1; p += 1 / 30 / s.length) {
        const at = where(s.flow(p))
        if (at && last) assert.ok(Math.hypot(...at.map((a, i) => a - last![i])) < 0.25, `${k + 1}공정 ${s.title} ${p.toFixed(2)}`)
        if (at) seen++
        last = at
      }
    assert.ok(seen > 200)
    const back = where({ k, stage: 'out', p: 1, above: 0 })!
    assert.ok(Math.hypot(back[0], back[1] - 1.245, back[2] - 2.36) < 0.01)
  }
})
test('통이 올라가면 웨이퍼도 함께 올라가고, 떠난 뒤에는 남지 않아요', () => {
  const f: Flow = { k: 3, stage: 'out', p: 1, above: 0.4 }
  assert.ok(where(f)![1] > 1.6)
  assert.equal(where({ ...f, above: 1 }), null)
  assert.ok(!journey({ ...f, above: 1 }).pieces.some((p) => p.key === 'FOUP' && Math.abs(p.mat.elements[12]) < 0.4))
})
test('모든 조각의 자리는 숫자예요', () => {
  for (let k = 0; k < 8; k++)
    for (const s of equipLesson(k)!.steps)
      for (const p of [0, 0.3, 0.7, 1])
        assert.ok(journey(s.flow(p), true).pieces.every((q) => q.mat.elements.every(Number.isFinite)))
})
