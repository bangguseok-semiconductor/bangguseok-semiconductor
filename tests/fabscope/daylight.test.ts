import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { seed } from '../../src/fabscope/engine/surfaces.ts'
import { dressLine } from '../../src/fabscope/engine/lineDress.ts'
import { hash, pack } from '../../src/fabscope/engine/daylight.ts'
test('baked light still fits the line (if this fails, run tools/light again)', () => {
  const b = gunzipSync(readFileSync('public/fabscope/light.bin')),
    raw = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer,
    [n, width, height, gap, nx, ny, nz] = new Uint32Array(raw, 0, 7),
    ids = new Set(new Uint32Array(raw, 32, n)),
    sizes = new Uint16Array(raw, 32 + n * 4, (n * 6 + 1) * 2)
  assert.equal(raw.byteLength, 32 + n * 4 + sizes.byteLength + nx * ny * nz * 6)
  assert.ok(pack(sizes, width, gap).height <= height)
  const all = dressLine(seed()).pieces,
    lost = all.filter((p) => !ids.has(hash(p))).length
  assert.ok(lost / all.length < 0.03, lost + ' pieces have no baked light')
})
