import test from 'node:test'
import assert from 'node:assert/strict'
import { make } from '../../src/fabscope/engine/mesh.ts'
import { body } from '../../src/fabscope/engine/journey.ts'
import { order } from '../../src/fabscope/engine/line.ts'
import { keyParts, partRole } from '../../src/fabscope/engine/partRole.ts'
test('장비 배우기: 8개 장비의 모든 부품에 설명이 있고, 핵심 부품은 실제로 장비에 있어요', () => {
  assert.equal(keyParts.length, 8)
  keyParts.forEach((key, k) => {
    const v = { floor: 1, id: order[k], detail: true, part: '', removed: [], exploded: 1, cut: false, xray: false, oht: false, utility: -1 }
    const parts = make(v as never).parts
    for (const n of [...parts, ...body(k, false).parts]) assert.ok(partRole(k, n), `${k + 1} ${n}`)
    for (const n of key) assert.ok(parts.includes(n), `${k + 1} ${n}`)
    assert.ok(key.length >= 5 && key.length <= 6 && new Set(key).size === key.length)
  })
})
