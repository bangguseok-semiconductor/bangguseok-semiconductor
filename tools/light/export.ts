/* 라인 장면을 빛 계산기(bake.cpp)가 읽을 수 있게 내보내요.  node --experimental-strip-types tools/light/export.ts scene.txt */
import { writeFileSync } from 'node:fs'
import { dressLine } from '../../src/fabscope/engine/lineDress.ts'
import { seed } from '../../src/fabscope/engine/surfaces.ts'
import { hash } from '../../src/fabscope/engine/daylight.ts'
const out: string[] = []
const seen = new Set<number>()
for (const p of dressLine(seed()).pieces) {
  const m = p.mat.elements,
    t = p.geo.type === 'BoxGeometry' ? 0 : p.geo.type === 'CylinderGeometry' ? 1 : 2,
    half = t === 0 ? [0.5, 0.5, 0.5] : t === 1 ? [1, 0.5, 1] : [1.046, 1.046, 0.046],
    id = hash(p)
  if (seen.has(id)) continue
  seen.add(id)
  const row = [t, m[12], m[13], m[14]]
  for (let a = 0; a < 3; a++) {
    const x = m[a * 4], y = m[a * 4 + 1], z = m[a * 4 + 2], len = Math.hypot(x, y, z) || 1e-9
    row.push(x / len, y / len, z / len, Math.max(len * half[a], 1e-6))
  }
  out.push([...row, p.color, p.finish || 0, id].join(' '))
}
writeFileSync(process.argv[2], out.length + '\n' + out.join('\n') + '\n')
console.log(out.length, 'pieces')
