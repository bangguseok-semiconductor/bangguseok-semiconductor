import test from 'node:test'
import assert from 'node:assert/strict'
import { journey, type Flow } from '../../src/fabscope/engine/journey.ts'
test('운반 보기의 장비 속: 8개 공정 모두 조각이 온전하고, 한 번에 그릴 수 있는 수를 넘지 않아요', () => {
  for (let k = 0; k < 8; k++)
    for (const f of [{ k, stage: 'in', p: 0.6 }, { k, stage: 'run', p: 0, t: 2.5 }, { k, stage: 'run', p: 0, t: 4.4 }, { k, stage: 'out', p: 0.5 }] as Flow[]) {
      const m = journey(f, true),
        n = { BoxGeometry: 0, CylinderGeometry: 0, TorusGeometry: 0 } as Record<string, number>
      for (const s of m.pieces) {
        n[s.geo.type]++
        assert.ok(s.mat.elements.every(Number.isFinite), `${k + 1} ${s.key}`)
      }
      /* 반송차 조각 몫(약 100개)을 남겨 둬요. gpu.ts의 groups와 같은 수예요 */
      assert.ok(n.BoxGeometry < 2200 && n.CylinderGeometry < 1850 && n.TorusGeometry < 230, `${k + 1} ${JSON.stringify(n)}`)
      assert.ok((m.glow?.length ?? 0) <= 6)
    }
})
