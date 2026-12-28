import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { Box3 } from 'three'
import { order, canStand, slide, station } from '../src/line.ts'
import { seed } from '../src/surfaces.ts'
import { route, frameAt, transfer, type V2 } from '../src/sequence.ts'
import { mechanism } from '../src/mechanism.ts'
import { home, bake, draw } from '../src/render.ts'
import { make } from '../src/mesh.ts'
const close = (a: number, b: number, epsilon = 1e-6) =>
  assert.ok(Math.abs(a - b) < epsilon, [a, b].join(' vs '))
test('EXIT stops at either jamb, all travel directions allow immediate retreat', () => {
  for (const sign of [-1, 1]) {
    for (let i = -17; i <= 17; i++) {
      const z = i / 10
      const [x, zz] = slide(0, z, sign * 42, 0)
      assert.ok(x * sign > 10.9 && x * sign <= 10.97)
      close(zz, z)
      assert.ok(Math.abs(slide(x, z, sign * -2, 0)[0]) < 9)
      const [s, t] = slide(x, z, sign * 4, -z)
      assert.ok(canStand(s, t))
      close(t, 0)
      assert.ok(sign * slide(s, t, -sign * 32, 0)[0] < -10.9)
    }
    for (const d of [-1, 1]) {
      const p = slide(0, 0, sign * 28, d * 1.7)
      assert.ok(sign * p[0] > 10.9 && canStand(...p))
      const q = slide(...p, sign * 1, -d * 3.4)
      assert.ok(canStand(...q) && q[1] * d < -1.65)
      assert.ok(Math.abs(slide(...q, -sign * 2, 0)[0]) < 9)
    }
  }
  for (let i = 0; i < 8; i++) {
    const s = station(i),
      p = slide(s.x, 0, 0, -s.side * 12)
    assert.ok(Math.abs(p[1]) <= 1.71)
    assert.ok(Math.abs(slide(...p, 0, 1 * s.side)[1]) < 0.72)
  }
  assert.deepEqual(slide(12, 3, 0, 0), [0, 0])
})
test('All permitted standing zones clear the static hardware at body height by 30 cm', () => {
  const zones = [
    [-10.97, 10.97, 1.71],
    ...[-11, -5.5, 0, 5.5, 11].map((x) => [Math.max(-10.97, x - 0.21), Math.min(10.97, x + 0.21), 7.26]),
  ]
  const room = seed()
  let checked = 0
  for (const p of room.pieces) {
    const b = new Box3().setFromBufferAttribute(p.geo.attributes.position).applyMatrix4(p.mat)
    if (b.min.y > 1.86 || b.max.y < 0.28) continue
    checked++
    for (const [x1, x2, z] of zones) {
      const d = Math.hypot(Math.max(b.min.x - x2, x1 - b.max.x, 0), Math.max(b.min.z - z, -z - b.max.z, 0))
      assert.ok(d > 0.3, p.key + ' ' + d)
    }
  }
  assert.ok(checked > 1000)
})
test('The 6x tour has 17 continuous clips, 40 core steps and consistent single-tool replay', () => {
  const full = route()
  assert.equal(full.length / 6, 49)
  assert.equal(full.clips.length, 17)
  assert.equal(
    full.clips.map((c) => c.kind).join(' '),
    'process slice process process in process out implant in process out plate process process dice process seal',
  )
  const observed = new Set<string>()
  for (let k = 0; k < 8; k++) {
    const one = route(k)
    const start = full.clips.find((c) => c.k === k)!.start
    for (let j = 0; j < one.length * 4; j++) {
      const m = frameAt(full, start + j / 4)
      const o = frameAt(one, j / 4)
      assert.equal(m.k, k)
      assert.equal(m.kind, o.kind)
      assert.deepEqual(m.f, o.f)
      assert.deepEqual(m.robot, o.robot)
      assert.ok(m.p >= 0 && m.p <= 1)
      if (m.kind === 'process') {
        observed.add(k + '.' + m.f.step)
        if (k === 3 || k === 4) assert.ok(m.f.docked && m.f.insert === 1)
      }
    }
  }
  assert.equal(observed.size, 40)
  assert.equal(frameAt(full, 999).kind, 'seal')
  assert.equal(frameAt(full, 999).p, 1)
  assert.equal(frameAt(full, -1).p, 0)
})
const dist = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1])
test('Bidirectional handoffs have continuous wafer motion and rigid links', () => {
  for (const out of [false, true]) {
    const holders = new Set<string>(),
      steps = new Set<number>()
    let prev = transfer(0, out)
    for (let i = 0; i <= (out ? 1300 : 1600); i++) {
      const r = transfer(i / 100, out)
      holders.add(r.holder)
      steps.add(r.step)
      for (const a of [r.atm, r.vtm]) {
        close(dist([a.base, 0], a.elbow), 0.524)
        close(dist(a.elbow, a.wrist), 0.524)
        close(dist(a.wrist, a.tip), 0.354)
        assert.ok(a.lift >= 0 && a.lift <= 1)
      }
      if (r.holder === 'ATM RBT') close(dist(r.pos, r.atm.tip), 0)
      if (r.holder === 'VTM RBT') close(dist(r.pos, r.vtm.tip), 0)
      assert.ok(dist(r.pos, prev.pos) < 0.023)
      assert.ok(Math.abs(r.lift - prev.lift) < 0.07)
      prev = r
    }
    assert.deepEqual(
      [...holders],
      out
        ? ['공정실', 'VTM RBT', '로드 록', 'ATM RBT', 'FOUP']
        : ['FOUP', 'ATM RBT', '얼라이너', '로드 록', 'VTM RBT', '공정실'],
    )
    assert.equal(steps.size, out ? 5 : 6)
  }
})
test('Pressure changes with both gates closed and no wafer crosses a closed valve', () => {
  for (const out of [false, true])
    for (let i = 0; i <= (out ? 1300 : 1600); i++) {
      const r = transfer(i / 100, out)
      assert.equal(r.vacuum * r.atmosphere, 0)
      if (r.atmosphere > 0) assert.equal(r.pressure, 1)
      if (r.vacuum > 0) assert.equal(r.pressure, 0)
      if (r.pressure > 0 && r.pressure < 1) assert.equal(r.holder, '로드 록')
      for (const [x, open] of [
        [-0.43, r.atmosphere],
        [0.43, r.vacuum],
        [2.06, r.chamber],
      ]) {
        if (Math.abs(r.pos[0] - x) < 0.349) assert.equal(open, 1)
      }
    }
})
test('3D mechanism has a single shared moving wafer, two forks and three driven gates', () => {
  for (const k of [3, 4])
    for (const out of [false, true])
      for (let i = 0; i <= (out ? 13 : 16); i += 0.5) {
        const r = transfer(i, out)
        const { pieces } = mechanism(r, k)
        const wafer = pieces.filter((p) => p.key === '이송 웨이퍼')
        assert.equal(wafer.length, 2)
        for (const p of wafer) {
          close(p.mat.elements[12], r.pos[0])
          close(p.mat.elements[14], r.pos[1])
        }
        for (const key of ['ATM RBT 포크', 'VTM RBT 포크', '진공 측 게이트', '대기 측 도어', '슬롯 밸브'])
          assert.ok(pieces.some((p) => p.key === key))
        assert.ok(pieces.every((p) => p.mat.elements.every(Number.isFinite)))
      }
})
test('Repeated stopped frames clear OHT pixels, hit ids and depth after travel', () => {
  const w = 296,
    h = 164,
    s = station(4)
  const cam = {
    ...home(),
    walk: true,
    pitch: -0.22,
    at: [s.x + 1.12, 1.61, -1.45] as [number, number, number],
    yaw: s.angle - 0.282,
    zoom: 0.965,
  }
  const back = { w, h, depth: new Float32Array(w * h) }
  let pixels = new Uint8ClampedArray(w * h * 4)
  const ctx = {
    canvas: { width: w, height: h },
    createImageData: () => ({ data: pixels }),
    putImageData: () => {},
    clearRect: () => {},
  } as any
  const one = (t: number) => {
    const v = {
      id: order[4],
      fp: true,
      car: t,
      detail: false,
      floor: 1,
      cut: false,
      exploded: 0,
      oht: true,
      utility: -1,
      xray: false,
      part: '',
      removed: [],
    }
    const m = make(v)
    return draw(ctx, m, v, cam, bake(m, v), back)
  }
  assert.ok(one(60).hit.some(Boolean))
  const first = pixels.slice()
  assert.ok(first.some(Boolean))
  for (let i = 0; i < 4; i++) {
    one(60)
    assert.deepEqual(pixels, first)
  }
  const gone = one(4)
  assert.ok(gone.hit.every((n) => !n))
  assert.ok(gone.depth.every((n) => n < 0))
  assert.ok(pixels.every((n) => !n))
  one(60)
  assert.deepEqual(pixels, first)
})
test('Offline audio bank contains five active PCM strips with exact in-app bounds', () => {
  const b = read('fx/room.wav')
  assert.equal(
    read('dist/index.html', 'utf8').split('id="machine-sound">')[1].split('<')[0],
    b.toString('base64'),
  )
  assert.equal(b.toString('ascii', 0, 4), 'RIFF')
  assert.equal(b.readUInt16LE(20), 1)
  assert.equal(b.readUInt16LE(22), 1)
  assert.equal(b.readUInt32LE(24), 24000)
  assert.equal(b.readUInt16LE(34), 16)
  let offset = 44
  for (const n of [93760, 46720, 86320, 64960, 93280]) {
    let sum = 0
    for (let i = 0; i < n; i++) {
      const y = b.readInt16LE(offset)
      sum += y * y
      offset += 2
    }
    assert.ok(Math.sqrt(sum / n) > 300)
  }
  assert.equal(offset, b.length)
})
