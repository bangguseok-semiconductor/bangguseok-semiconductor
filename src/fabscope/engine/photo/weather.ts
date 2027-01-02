/* 블렌더 모형(.glb)의 재질을 사진 무대용으로 바꿔요. 이름으로 재질을 알아보고, 뜻이 있는 색(전자 · 전류 · 산화막 등)은 그대로 둬요 */
import * as T from 'three'
import { bend } from './stage.ts'
type Rule = [RegExp, { color?: number; metal?: number; rough?: number; brush?: number; clear?: boolean }]
const rules: Rule[] = [
  [/fused silica|quartz/i, { color: 0xdcebf2, metal: 0, rough: 0.06, clear: true }],
  [/mirror face|polished silicon/i, { color: 0x8592a8, metal: 1, rough: 0.09 }],
  [/silver gray/i, { color: 0xa3a9b2, metal: 1, rough: 0.24, brush: 0.2 }],
  [/as-cut silicon/i, { color: 0x868c96, metal: 0.8, rough: 0.55, brush: 1 }],
  [/^silicon$/i, { color: 0x77839a, metal: 1, rough: 0.16 }],
  [/stainless|aluminum|aluminium/i, { color: 0xc9c8c4, metal: 1, rough: 0.3, brush: 1 }],
  [/contact metal/i, { color: 0xcfd0ce, metal: 1, rough: 0.24, brush: 0.4 }],
  [/heater alloy/i, { color: 0x6b5f58, metal: 1, rough: 0.42, brush: 0.4 }],
  [/gate conductor/i, { color: 0xd9a24a, metal: 1, rough: 0.28, brush: 0.3 }],
  [/powder coat|housing|cabinet|warm white|porcelain/i, { color: 0xe6e7e3, metal: 0, rough: 0.42 }],
  [/insulation|resistor ceramic/i, { rough: 0.85, metal: 0 }],
  [/ceramic/i, { color: 0xf0ede4, metal: 0, rough: 0.42 }],
  [/motor graphite/i, { color: 0x2b2f33, metal: 0.5, rough: 0.4 }],
  [/graphite|gasket|seal/i, { color: 0x1a1d20, metal: 0, rough: 0.55 }],
  [/filter/i, { metal: 0, rough: 0.95 }],
]
export function weather(root: T.Object3D) {
  const done = new Map<T.Material, T.Material>()
  const turn = (m: T.Material) => {
    const old = done.get(m)
    if (old) return old
    if (!(m instanceof T.MeshStandardMaterial)) return done.set(m, m).get(m)!
    const r = rules.find(([re]) => re.test(m.name))?.[1] ?? {}
    if (r.color !== undefined) m.color.set(r.color)
    const clear = !!r.clear,
      mat = new T.Vector4(r.metal ?? m.metalness, r.rough ?? m.roughness, r.brush ?? 0, 0)
    if (clear) {
      m.transparent = true
      m.side = T.DoubleSide
      m.depthWrite = false
      m.envMapIntensity = 1.5
    }
    m.defines = { ...m.defines, PLAIN: '' }
    bend(m, clear, mat)
    m.needsUpdate = true
    done.set(m, m)
    return m
  }
  root.traverse((o) => {
    const mesh = o as T.Mesh
    if (!mesh.isMesh) return
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(turn) : turn(mesh.material)
    const see = ([mesh.material].flat() as T.Material[]).some((m) => m.transparent || ((m as T.MeshStandardMaterial).emissiveIntensity > 0 && (m as T.MeshStandardMaterial).emissive?.getHex() > 0))
    mesh.castShadow = !see
    mesh.receiveShadow = !see
    mesh.userData.air = see
  })
}
