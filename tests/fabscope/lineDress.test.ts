import test from 'node:test'
import assert from 'node:assert/strict'
import { make } from '../../src/fabscope/engine/mesh.ts'
import { dressLine } from '../../src/fabscope/engine/lineDress.ts'
test('line dressing keeps the original parts and labels every added part with its bay', () => {
  const m = make({ id: 'ICP-ETCH-300', detail: false, fp: true, cut: false, xray: false, exploded: 0, oht: true, utility: -1, part: '', removed: [], floor: 1 } as never),
    d = dressLine(m),
    rest = d.pieces.slice(m.pieces.length),
    added = rest.filter((p) => p.key !== 'ROOM'),
    count = [1, 2, 3, 4, 5, 6, 7, 8].map((b) => added.filter((p) => p.bay === b).length)
  assert.deepEqual(d.pieces.slice(0, m.pieces.length), m.pieces)
  assert.ok(added.every((p) => p.bay && p.bay <= 8 && p.mat.elements.every(Number.isFinite)))
  assert.ok(added.every((p) => p.mat.elements[13] > 0.7 && p.mat.elements[13] < 5))
  assert.ok(rest.every((p) => p.bay || p.key === 'ROOM'))
  assert.ok(d.pieces.length < 15000, String(d.pieces.length))
  assert.ok(count.every((n) => n > 0), count.join())
})
