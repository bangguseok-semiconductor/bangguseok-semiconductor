import { type Bake } from './render.ts'
import * as T from 'three'
import { type Shape, type View } from './mesh.ts'
import { get } from './data.ts'
export const vacuumKinds = ['pump', 'roots', 'claw', 'turbo']
export const runs = (v: View) =>
  vacuumKinds.includes(get(v.id).kind) ||
  ['PECVD-300', 'ICP-ETCH-300', 'CCP-ETCH-300', 'PEALD-300', 'HAR-ETCH-300'].includes(v.id)
export const phases = ['웨이퍼 반입', '진공 형성', '온도 안정', '플라즈마 반응', '웨이퍼 반출']
export function motion(v: View, a: Bake, phase: number) {
  const pump = vacuumKinds.includes(get(v.id).kind)
  const b = { ...a, tri: a.tri.slice(), colors: a.colors.slice() }
  const at = Math.min(1, Math.max(0, 1 - phase / 4, (phase - 16) / 4))
  const angle = phase * 2.08,
    cos = Math.cos(angle),
    sin = Math.sin(angle)
  for (let i = 0; i < a.ids.length; i++) {
    const name = a.keys[a.ids[i]]
    if (!pump && name === '웨이퍼') {
      for (let j = i * 9; j < i * 9 + 9; j += 3) {
        b.tri[j + 2] += at * 2.21
        b.tri[j + 1] += Math.min(0.18, at * 1.08)
      }
    } else if (!pump && name === '히터') {
      const f = Math.max(0, Math.min((phase - 8) / 4, 1, (18 - phase) / 2))
      b.colors[i * 3] = a.colors[i * 3] * (0.7 + 0.65 * f)
      b.colors[i * 3 + 1] = a.colors[i * 3 + 1] * (0.8 - 0.37 * f)
    } else if (pump && (name.includes('로터') || name.includes('터빈'))) {
      const s = name.endsWith('-1') ? -1 : 1
      for (let j = i * 9; j < i * 9 + 9; j += 3) {
        const y = a.tri[j + 1] - 1.06,
          z = a.tri[j + 2] - s * 0.48
        b.tri[j + 1] = 1.06 + y * cos - z * sin * s
        b.tri[j + 2] = s * 0.48 + y * sin * s + z * cos
      }
      const light = 0.74 + 0.26 * Math.cos(angle * s + a.norms[i * 3 + 2] * 2.2)
      for (let c = i * 3; c < i * 3 + 3; c++) b.colors[c] *= light
    }
  }
  return b
}
/** motion과 같은 움직임을 조각 목록에 적용해요(사진 같은 3D용) */
export function motionPieces(v: View, list: Shape[], phase: number): Shape[] {
  const pump = vacuumKinds.includes(get(v.id).kind),
    at = Math.min(1, Math.max(0, 1 - phase / 4, (phase - 16) / 4)),
    angle = phase * 2.08
  return list.map((p) => {
    if (!pump && p.key === '웨이퍼' && at > 0) {
      const mat = p.mat.clone()
      mat.elements[14] += at * 2.21
      mat.elements[13] += Math.min(0.18, at * 1.08)
      return { ...p, mat }
    }
    if (pump && (p.key.includes('로터') || p.key.includes('터빈'))) {
      const s = p.key.endsWith('-1') ? -1 : 1
      const mat = new T.Matrix4().makeTranslation(0, 1.06, s * 0.48).multiply(new T.Matrix4().makeRotationX(angle * s)).multiply(new T.Matrix4().makeTranslation(0, -1.06, -s * 0.48)).multiply(p.mat)
      return { ...p, mat }
    }
    return p
  })
}
