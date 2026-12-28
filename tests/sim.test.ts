import test from 'node:test'
import assert from 'node:assert/strict'
import { make, type View } from '../src/mesh.ts'
import { carrier, canStand, order, rail, station, aux, lineup } from '../src/line.ts'
import { tools, steps, utilities, get } from '../src/data.ts'
import { signals, series, faults, reading, detect, wafer, faultTool, film } from '../src/sim.ts'
import { bake, home, frameProjection } from '../src/render.ts'
import { motion } from '../src/motion.ts'
import fs from 'node:fs'
const v: View = {
  id: 'PECVD-300',
  floor: 1,
  cut: false,
  detail: false,
  utility: -1,
  xray: false,
  exploded: 0,
  oht: true,
  removed: [],
  part: '',
}
test('Unique model identifiers and all 8 core lessons + supplemental lesson', () => {
  assert.equal(new Set(tools.map((t) => t.id)).size, 75)
  assert.deepEqual(
    order.map((id) => get(id).step),
    [0, 1, 2, 3, 4, 5, 6, 7],
  )
  for (const [i, s] of steps.entries()) {
    assert.ok(s[5].split('|')[s[6]])
    assert.ok(tools.some((t) => t.step === i))
  }
})
test('All 75 exterior models contain finite coordinates, all active process views are nonempty', () => {
  for (const t of tools) {
    for (const mode of aux(t.id) ? [0] : [0, 1, 2]) {
      const opt = {
        ...v,
        id: t.id,
        floor: t.floor,
        detail: true,
        cut: mode === 1,
        exploded: mode === 2 ? 1 : 0,
      }
      const m = make(opt)
      assert.ok(m.pieces.length > 1, t.id)
      assert.ok(
        m.pieces.every((p) => p.mat.elements.every(Number.isFinite)),
        t.id,
      )
      assert.ok(
        m.parts.every((k) => m.pieces.some((p) => p.key === k)),
        t.id + ' ' + m.parts.filter((k) => !m.pieces.some((p) => p.key === k)),
      )
    }
  }
})
test('Every bay has an accessible aisle, 3D internals and matching tool', () => {
  for (let i = 0; i < 8; i++) {
    const s = station(i)
    assert.ok(canStand(s.x, 1.45 * s.side))
    assert.ok(!canStand(s.x, s.z))
    const m = make({ ...v, fp: true, access: i })
    assert.ok(m.parts.length >= 3, order[i])
    assert.ok(m.pieces.some((p) => p.key.startsWith('PART:')))
  }
})
test('FOUP docks at all 8 actual center port coordinates and remains seated during gripper release', () => {
  const m = make({ ...v, fp: true })
  for (let i = 0; i < 8; i++) {
    const s = station(i),
      c = carrier(i * 14 + 5.4)
    assert.ok(Math.abs(c.x - s.x) < 1e-7 && Math.abs(c.z - s.portZ) < 1e-7)
    assert.ok(Math.abs(c.bottom - 0.96) < 1e-7)
    assert.equal(c.release, 1)
    assert.ok(
      m.pieces.some(
        (p) =>
          p.key === 'LP:' + i &&
          Math.abs(p.mat.elements[12] - c.x) < 1e-7 &&
          Math.abs(p.mat.elements[14] - c.z) < 1e-7 &&
          Math.abs(p.mat.elements[13] + p.mat.elements[5] / 2 - c.bottom) < 1e-6,
      ),
    )
    const settled = make({ ...v, car: i * 14 + 5.4 })
    assert.ok(
      settled.pieces.some(
        (p) => p.key === 'FOUP' && Math.abs(p.mat.elements[13] - p.mat.elements[5] / 2 - 0.96) < 1e-6,
      ),
    )
  }
})
test('Closed OHT path and smooth movement including both semicircular bends', () => {
  assert.deepEqual(rail()[0], rail().at(-1))
  for (let i = 0; i < 11200; i++) {
    const a = carrier(i / 100),
      b = carrier((i + 1) / 100)
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.0301)
    assert.ok(a.bottom >= 0.95999 && a.bottom <= 2.721 && a.claw > a.bottom)
  }
})
test('Equipment component detach and reassemble', () => {
  const cut = { ...v, detail: true, cut: true }
  assert.ok(make(cut).pieces.some((p) => p.key === '히터'))
  assert.ok(make({ ...cut, removed: ['히터'] }).pieces.every((p) => p.key !== '히터'))
  assert.ok(make({ ...cut, removed: [] }).pieces.some((p) => p.key === '히터'))
})
test('Active alerts are linked to a selectable part and synthetic control limit excursion', () => {
  for (const [i, f] of faults.entries()) {
    const id = faultTool(i)
    if (aux(id)) continue
    const m = make({ ...v, id, detail: true, cut: i !== 10 })
    assert.ok(m.parts.includes(f[4]), f[4])
    assert.ok(
      series(f[2], 25, i, 0).some((a) => detect(f[2], a)),
      f[0],
    )
    assert.ok(!detect(f[2], reading(f[2], 25)))
  }
})
test('Independent wafer yield, film, and utility models', () => {
  assert.equal(wafer(0).length, 177)
  assert.ok(wafer(25).filter((t) => t.bad).length < wafer(75).filter((t) => t.bad).length)
  assert.ok(film(50, 50, 60).thickness === 24)
  for (let i = 0; i < utilities.length; i++) assert.ok(make({ ...v, utility: i }).route.length >= 2)
})
test('Wafer transfer changes geometry without mutating base model', () => {
  const cut = { ...v, detail: true, cut: true },
    raw = bake(make(cut), cut)
  const i = raw.ids.indexOf(raw.keys.indexOf('웨이퍼')) * 9 + 2
  assert.ok(Math.abs(motion(cut, raw, 0).tri[i] - raw.tri[i] - 2.21) < 0.001)
  assert.equal(motion(cut, raw, 14).tri[i], raw.tri[i])
})
test('Single-file output and offline connection restriction', () => {
  const s = fs.readFileSync('dist/index.html', 'utf8')
  assert.ok(s.includes("connect-src 'none'"))
  assert.ok(!/<script[^>]+src=|<link[^>]+href=|<iframe[ >]/i.test(s))
})
