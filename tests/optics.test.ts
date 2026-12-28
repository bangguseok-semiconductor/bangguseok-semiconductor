import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync as read } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { seed, stream, packLights } from '../src/surfaces.ts'
import { home, bake, draw, installSurfaces } from '../src/render.ts'
import { initRenderer, pose } from '../src/tracer.ts'
import { station, order } from '../src/line.ts'
import { make } from '../src/mesh.ts'

const scene = seed(),
  layout = packLights(scene)
const asm = new WebAssembly.Module(read('optics/lens.wasm'))
const ambient = gunzipSync(read('optics/irradiance.gz'))
const prints = new Uint8Array(2048 * 2048 * 4)
const engine = initRenderer(asm, prints, ambient)
const w = 208,
  h = 118
function camera(i: number) {
  const { side, x, angle } = station(i)
  return {
    ...home(),
    walk: true,
    at: [x, 1.63, 1.07 * side] as [number, number, number],
    yaw: angle,
    pitch: i === 0 ? -0.136 : 0.025,
    zoom: 1.04,
  }
}
test('Offline optical assets, atlas limits and isolated WebAssembly', () => {
  const html = read('dist/index.html', 'utf8')
  assert.deepEqual(WebAssembly.Module.imports(asm), [])
  assert.ok(layout.height <= 3200)
  assert.equal(ambient.length, 3200 * 2048)
  assert.ok(scene.pieces.length <= 15000)
  for (const [key, path] of Object.entries({
    rays: 'lens.wasm',
    illumination: 'irradiance.gz',
    markings: 'markings.png',
  })) {
    const content = html.split('id="' + key + '">')[1].split('<')[0]
    assert.equal(content, read('optics/' + path, 'base64'))
  }
  const worker = Buffer.from(html.split('id="tile-worker">')[1].split('<')[0], 'base64').toString()
  assert.ok(!/importScripts|fetch\(|XMLHttpRequest|WebSocket/.test(worker))
})
test('All eight ray-traced HMI front faces are visible and resolve to the right station', () => {
  engine.load(stream(scene, layout))
  for (let i = 0; i < 8; i++) {
    engine.camera(pose(w, h, camera(i)))
    const { parts, z, rgba } = engine.tile(0, 0, w, h, 1)
    assert.ok(
      parts.some((n) => scene.pieces[n - 1]?.finish === i + 1 && scene.pieces[n - 1]?.key === 'SCREEN:' + i),
      'HMI reading at bay ' + (i + 1),
    )
    assert.ok(z.every((n) => Number.isFinite(n) && n >= 0))
    assert.ok(rgba.some((n) => n > 25 && n < 200))
  }
})
test('Moving FOUP is rendered independently at different heights on one camera', () => {
  const s = station(4)
  engine.camera(
    pose(w, h, {
      ...camera(4),
      pitch: -0.22,
      at: [s.x + 1.12, 1.61, -1.45],
      yaw: s.angle - 0.282,
      zoom: 0.965,
    }),
  )
  const row = (t: number) => {
    const car = make({
      id: order[4],
      fp: true,
      car: 56 + t,
      detail: false,
      floor: 1,
      cut: false,
      exploded: 0,
      oht: true,
      utility: -1,
      xray: false,
      part: '',
      removed: [],
    })
    engine.load(stream(car, { height: 0, coordinates: new Map() }))
    const { parts } = engine.tile(0, 0, w, h, 1)
    let count = 0,
      sum = 0
    for (let j = 0; j < parts.length; j++)
      if (car.pieces[parts[j] - 1]?.key === 'FOUP') {
        sum += Math.floor(j / w)
        count++
      }
    assert.ok(count > 3)
    return sum / count
  }
  assert.ok(row(4) > row(0.2) + 10)
})
test('Moving software camera maps monitor pixels through the same depth buffer as selection', () => {
  for (let i = 0; i < prints.length; i += 4) {
    prints[i] = 234
    prints[i + 1] = 12
    prints[i + 2] = 213
    prints[i + 3] = 255
  }
  installSurfaces({ ambient, prints, layout })
  const opts = {
    id: order[4],
    fp: true,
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
  const baked = bake(scene, opts)
  let bytes = new Uint8ClampedArray(w * h * 4)
  const ctx = {
    canvas: { width: w, height: h },
    createImageData: () => ({ data: bytes }),
    putImageData: () => {},
  } as any
  for (let i = 0; i < 8; i++) {
    const { hit, keys } = draw(ctx, scene, opts, camera(i), baked)
    assert.ok(
      hit.some(
        (n, j) =>
          keys[n] === 'SCREEN:' + i && bytes[4 * j] > 100 && bytes[4 * j + 1] < 20 && bytes[4 * j + 2] > 100,
      ),
      'Missing moving decal ' + (i + 1),
    )
  }
})
