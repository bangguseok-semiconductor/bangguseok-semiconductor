import assert from 'node:assert/strict'
import test from 'node:test'
import { make, type View } from '../../src/fabscope/engine/mesh.ts'
import { order } from '../../src/fabscope/engine/line.ts'
import { profiles, phase, signalsAt, total } from '../../src/fabscope/engine/process.ts'
import { actuate } from '../../src/fabscope/engine/actuators.ts'
import { bake, draw, home } from '../../src/fabscope/engine/render.ts'
const view: View = {
  id: order[4],
  floor: 1,
  detail: false,
  cut: false,
  part: '',
  removed: [],
  utility: -1,
  oht: true,
  exploded: 0,
  xray: false,
}
test('All eight monitor assemblies are independently selectable in first person', () => {
  const parts = make({ ...view, fp: true }).pieces
  for (let i = 0; i < 8; i++)
    assert.ok(
      parts.some((p) => p.key === 'SCREEN:' + i),
      'Screen at bay ' + (i + 1),
    )
})
test('Each bay has five documented stages, valid signals and a reproducible timeline', () => {
  assert.equal(profiles.length, 8)
  for (const [k, p] of profiles.entries()) {
    assert.equal(p.stages.length, 5)
    assert.equal(p.notes.length, 5)
    assert.equal(new URL(p.url).protocol, 'https:')
    assert.ok(p.evidence && p.caveat)
    for (let i = 0; i <= total * 20; i++) {
      const f = phase(k, i / 20)
      assert.equal(f.step, Math.min(4, Math.floor(i / 100)))
      const signals = signalsAt(f)
      assert.equal(signals.length, signalsAt(phase(k, 0)).length)
      assert.ok(signals.every((s) => Number.isFinite(s.value) && s.value >= -1e-8 && s.value <= s.max + 1e-8))
    }
    assert.deepEqual(phase(k, 100), phase(k, total))
    assert.deepEqual(phase(k, -1), phase(k, 0))
  }
})
test('RF follows gas and wafer placement and cuts off before unloading. ICP bias is gated by source RF', () => {
  for (const k of [3, 4]) {
    for (let i = 0; i <= total * 100; i++) {
      const f = phase(k, i / 100)
      if (f.rf > 0) {
        assert.equal(f.gas, 1)
        assert.equal(f.insert, 1)
        if (k === 4) assert.equal(f.heat, 1)
      }
      if (k === 3 && f.bias > 0) assert.equal(f.rf, 1)
    }
    const end = phase(k, total)
    assert.equal(end.gas + end.rf + end.insert + end.heat, 0)
  }
  assert.deepEqual(
    signalsAt(phase(4, 17)).map((s) => s.value),
    [350, 300, 300, 20, 390, 100, 9, 13.56],
  )
  assert.deepEqual(
    signalsAt(phase(3, 17)).map((s) => s.value),
    [800, 100, 180, 120, 10, 25, 13.56],
  )
  assert.equal(signalsAt(phase(1, 14))[1].value, 9)
})
test('Nine probe sites are touched with separate X/Y travel and the sample map totals 8+1', () => {
  let sites = new Set()
  for (let i = 0; i <= 2500; i++) {
    const f = phase(6, i / 100)
    if (f.zTouch === 1) sites.add(f.sx + ',' + f.sy)
    if (!Number.isInteger(f.sx) || !Number.isInteger(f.sy)) assert.equal(f.zTouch, 0)
  }
  assert.equal(sites.size, 9)
  assert.deepEqual(
    signalsAt(phase(6, 25))
      .slice(0, 4)
      .map((s) => s.value),
    [9, 8, 1, 0],
  )
})
test('3D rendering accepts all animated frames, including unindexed gas particles, with immutable bases', () => {
  for (const [k, id] of order.entries()) {
    const v = { ...view, id, detail: true, cut: true, oht: false }
    const base = make(v),
      start = base.pieces.map((p) => p.mat.elements.slice())
    let different = false
    for (const t of [0, 4, 8, 13, 17.5, 21, 25]) {
      const m = actuate(base, phase(k, t))
      assert.ok(
        m.pieces.every((p) => p.mat.elements.every(Number.isFinite)),
        id,
      )
      const { tri, ids, keys } = bake(m, v)
      assert.ok(ids.length > 0 && tri.length === 9 * ids.length && tri.every(Number.isFinite))
      if ((k === 3 || k === 4) && t === 17.5)
        assert.ok(keys.includes('가스 흐름') && keys.includes('플라즈마'))
      if (m.pieces.some((p, j) => !start[j] || start[j].some((n, i) => n !== p.mat.elements[i])))
        different = true
    }
    assert.ok(different, id)
    assert.deepEqual(
      base.pieces.map((p) => p.mat.elements),
      start,
    )
  }
})
test('Isolated reaction chamber contains one wafer and keeps gas, RF and the heated pedestal aligned', () => {
  for (const k of [3, 4]) {
    const v = { ...view, id: order[k], detail: true, cut: true, oht: false }
    const m = actuate(make(v), phase(k, 17.5), true)
    const keys = m.pieces.map((p) => p.key)
    assert.equal(keys.filter((p) => p === '웨이퍼').length, 1)
    assert.equal(keys.filter((p) => p === '히터').length, 1)
    assert.ok(!keys.includes('진공 로봇') && keys.includes('플라즈마') && keys.includes('가스 흐름'))
    const y = (name: string) => m.pieces.find((p) => p.key === name)!.mat.elements[13]
    assert.ok(y('웨이퍼') > y('히터') && y('플라즈마') > y('웨이퍼'))
    assert.ok(bake(m, v).tri.every(Number.isFinite))
  }
})
test('Rendered discharge is visible through an open module and occluded by the back wall', () => {
  const v = { ...view, id: order[4], detail: true, cut: true, oht: false }
  const base = make(v),
    m = actuate(base, phase(4, 17), true)
  const ctx = {
    canvas: { width: 380, height: 260 },
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {},
  }
  const visible = (yaw: number) => {
    const image = draw(
      ctx as unknown as CanvasRenderingContext2D,
      m,
      v,
      { ...home(), yaw, pitch: 0.06, zoom: 3.5 },
      bake(m, v),
    )
    return image.hit.filter((i) => image.keys[i] === '플라즈마').length
  }
  assert.ok(visible(0) > 80)
  assert.ok(visible(Math.PI) < 10)
  assert.equal(actuate(base, phase(4, 12), true).emission, undefined)
})
