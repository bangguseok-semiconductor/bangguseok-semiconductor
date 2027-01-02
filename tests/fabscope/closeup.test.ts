import test from 'node:test'
import assert from 'node:assert/strict'
import { order } from '../../src/fabscope/engine/line.ts'
import { make, type View } from '../../src/fabscope/engine/mesh.ts'
import { aim, lumps } from '../../src/fabscope/engine/closeup.ts'
import { frameProjection, home } from '../../src/fabscope/engine/render.ts'
import { partRole } from '../../src/fabscope/engine/partRole.ts'
const view = (k: number): View => ({ floor: 1, id: order[k], detail: true, part: '', removed: [], exploded: 1, xray: false, cut: false, oht: false, utility: -1 })
test('모든 부품에 설명이 있고, 고르면 화면 가운데에 더 크게 보여요', () => {
  for (let k = 0; k < 8; k++) {
    const v = view(k),
      m = make(v)
    for (const name of m.parts) {
      assert.ok(partRole(k, name), `${k} ${name} 설명`)
      const all = lumps(m.pieces, name)
      assert.ok(all.length, `${k} ${name} 조각`)
      for (const l of all) {
        const c = aim(m, v, { ...home(), pitch: 0.4, far: 15 }, l, 400, 700),
          [x, y] = frameProjection(m, v, c, 400, 700).project(...l.at)
        assert.ok(c.zoom >= 1 && c.zoom <= 3)
        assert.ok(Math.abs(x - 200) < 1 && Math.abs(y - 294) < 1, `${k} ${name} ${x} ${y}`)
      }
    }
  }
})
