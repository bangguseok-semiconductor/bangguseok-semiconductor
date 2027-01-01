import test from 'node:test'
import assert from 'node:assert/strict'
import { DIVE, MICRO, dive } from '../../src/fabscope/engine/dive.ts'
import { microSay, workSay } from '../../src/fabscope/engine/tale.ts'
test('크게 보기: 8개 공정 모두 설명이 셋이고, 제목이 겹치지 않아요', () => {
  assert.equal(microSay.length, 8)
  const all = [...microSay.flat(), ...workSay]
  assert.equal(new Set(all.map((s) => s.title)).size, all.length)
  for (const s of microSay.flat()) assert.ok(s.title.length <= 22 && s.body.length >= 30 && s.body.length <= 78, s.title + ' ' + s.body.length)
})
test('크게 보기: 장비 시계는 그동안 멈추고, 앞뒤로 끊김 없이 이어져요', () => {
  for (let k = 0; k < 8; k++) {
    const run = 12
    let prev = dive(k, 0, run), held = 0
    const parts: number[] = []
    for (let u = 0; u <= run + DIVE + 1e-9; u += 0.02) {
      const d = dive(k, u, run)
      assert.ok(d.clock >= prev.clock - 1e-9 && d.clock - prev.clock < 0.03 && Math.abs(d.open - prev.open) < 0.05 && d.s >= 0 && d.s <= MICRO)
      if (Math.abs(d.clock - prev.clock) < 1e-9) held += 0.02
      if (d.part !== parts.at(-1)) parts.push(d.part)
      prev = d
    }
    assert.ok(Math.abs(held - DIVE) < 0.1)
    assert.ok(Math.abs(prev.clock - run) < 0.05)
    assert.deepEqual(parts, [-1, 0, 1, 2, -1])
  }
})
