import test from 'node:test'
import assert from 'node:assert/strict'
import { cases, out } from '../../src/fabscope/engine/duty.ts'
test('duty cases: the data itself points to the answer', () => {
  for (const c of cases) {
    const last = (v: number[]) => v.slice(-3).every((x) => out(c, x))
    assert.ok(last(c.trend), c.code + ' 알림 신호가 기준을 벗어나 있어야 해요')
    assert.ok(c.trend.slice(0, 8).every((x) => !out(c, x)), c.code + ' 처음에는 정상')
    assert.ok(c.after.every((x) => !out(c, x)), c.code + ' 조치 뒤에는 정상')
    const bad = c.peers.filter((p) => last(p.values)).length
    assert.equal(bad, c.code === 'DUTY-3' ? c.peers.length : 1, c.code)
    assert.equal(c.panel.filter(([, , set, act]) => set !== act).length, 1, c.code + ' 벗어난 줄은 하나')
    assert.equal(c.panel[c.odd][0], c.signal)
  }
})
test('duty choices cannot be guessed from length or position', () => {
  const all = cases.flatMap((c) => [c.cause, c.act])
  for (const { options } of all) {
    assert.equal(options.length, 3)
    const n = options.map(([t]) => t.length)
    assert.ok(Math.max(...n) - Math.min(...n) <= 7, options.map((o) => o[0]).join(' / '))
  }
  for (const at of [0, 1, 2]) assert.equal(all.filter((q) => q.answer === at).length, 2)
  const longest = all.filter((q) => q.options.every((o, i) => i === q.answer || o[0].length < q.options[q.answer][0].length)).length
  assert.ok(longest <= 2, 'longest ' + longest)
})
