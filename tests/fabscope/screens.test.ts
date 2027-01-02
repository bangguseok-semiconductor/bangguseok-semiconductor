import test from 'node:test'
import assert from 'node:assert/strict'
import { screens, screenSvg, SW, SH } from '../../src/fabscope/engine/screens.ts'
import { profiles } from '../../src/fabscope/engine/process.ts'
import { body, journey } from '../../src/fabscope/engine/journey.ts'
test('조작 화면 8개는 서로 다르고, 번호 표시가 화면 안에 있어요', () => {
  assert.equal(screens.length, profiles.length)
  assert.equal(new Set(screens.map((c) => c.draw())).size, 8)
  for (const [k, c] of screens.entries()) {
    assert.equal(c.notes.length, 4)
    assert.ok(c.rows.length <= 7)
    assert.ok(!/NaN|undefined/.test(screenSvg(k)))
    for (const { at: [x, y, w, h], text } of c.notes) {
      assert.ok(x >= 20 && y >= 64 && x + w <= SW && y + h <= SH - 60)
      assert.ok(text.length < 80, text)
    }
  }
})
test('조작 화면의 숫자는 공정 배우기의 기준값과 같아요', () => {
  const set = (k: number, name: string) => +screens[k].rows.find((r) => r[0] === name)![2]
  assert.match(profiles[3].caveat, /800 W.*100 W.*180 \/ 120 \/ 10/)
  assert.deepEqual(['SOURCE RF', 'BIAS RF', 'SF6', 'O2', 'Ar'].map((n) => set(3, n)), [800, 100, 180, 120, 10])
  assert.match(profiles[4].evidence, /350 W.*9 Torr.*390 °C.*5\.08 mm.*He 300 sccm, O₂ 300 sccm/)
  assert.deepEqual(['RF', 'PRESSURE', 'HEATER', 'GAP', 'He (TEOS)', 'O2'].map((n) => set(4, n)), [350, 9, 390, 5.08, 300, 300])
  assert.match(profiles[5].evidence, /93 rpm.*87 rpm.*1\.5 psi.*300 mL/)
  assert.deepEqual(['PLATEN', 'HEAD', 'HEAD PRESS.', 'SLURRY'].map((n) => set(5, n)), [93, 87, 1.5, 300])
  assert.match(profiles[1].evidence, /1,200 °C.*9 slm/)
  assert.deepEqual([set(1, 'ZONE CENTER'), set(1, 'O2')], [1200, 9])
})
test('식각기의 유도 코일은 속 보기에서도 방마다 하나씩 3개예요', () => {
  const at = (list: { key: string; mat: { elements: ArrayLike<number> } }[]) => new Set(list.filter((s) => s.key === '유도 코일').map((s) => Math.round(s.mat.elements[12] * 10) + ',' + Math.round(s.mat.elements[14] * 10))).size
  assert.equal(at(body(3, false).pieces), 3)
  assert.equal(at(journey({ k: 3, stage: 'run', p: 0, t: 3 }).pieces), 3)
})
test('장비 안에서 웨이퍼를 옮길 때는 로봇 팔의 포크가 늘 아래에 있어요', () => {
  for (const [k, a, b] of [[2, 1, 1.5], [2, 4, 4.5], [5, 4.3, 4.9]]) {
    let last: number[] | null = null,
      far = 0
    for (let t = a; t <= b; t += 0.01) {
      const m = journey({ k, stage: 'run', p: 0, t }).pieces,
        w = m.find((p) => p.key === '웨이퍼' && p.color === 0xf0852d)!.mat.elements.slice(12, 15),
        near = Math.min(...m.filter((p) => /로봇/.test(p.key)).map((p) => Math.hypot(...w.map((n, i) => n - p.mat.elements[12 + i]))))
      if (last && Math.hypot(...w.map((n, i) => n - last![i])) > 0.0005) {
        far++
        assert.ok(near < 0.3, `${k + 1}공정 ${t.toFixed(2)} ${near.toFixed(2)}`)
      }
      last = w
    }
    assert.ok(far > 10)
  }
})
