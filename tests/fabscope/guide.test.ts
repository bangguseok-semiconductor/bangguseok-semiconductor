import test from 'node:test'
import assert from 'node:assert/strict'
import { guides, guideLine, boxOf } from '../../src/fabscope/engine/guides.ts'
test('따라 배우기는 8개 공정 모두에 있고, 장면이 끊기지 않고 이어져요', () => {
  assert.equal(guides.length, 8)
  guides.forEach((d, k) => {
    const line = guideLine(k)
    line.scenes.forEach((s, i) => {
      const { i: at, m } = line.moment(s.start + s.length / 2)
      assert.equal(at, i)
      assert.equal(m.k, k)
      if (typeof s.at === 'number') assert.equal(m.f.step, s.at, d.scenes[i].name)
      else assert.equal(m.kind, s.at)
      /* 볼 곳은 그림 안에 있어요 */
      for (let p = 0; p < 1; p += 0.1) {
        const f = line.moment(s.start + p * s.length).m.f,
          [x, y, rx, ry] = boxOf(s, f)
        assert.ok(x - rx >= -4 && x + rx <= 804 && y - ry >= -4 && y + ry <= 484, `${k + 1} ${s.name}`)
        if (s.chip) assert.ok(s.chip(f, p) >= 0 && s.chip(f, p) <= 1)
      }
      assert.equal(!!s.box, !!s.look)
    })
    assert.equal(d.done.length, 3)
    for (const q of d.quiz) {
      assert.ok(q.options[q.answer])
      assert.equal(new Set(q.options).size, q.options.length)
      assert.ok(d.scenes[q.back], q.q)
    }
  })
})
