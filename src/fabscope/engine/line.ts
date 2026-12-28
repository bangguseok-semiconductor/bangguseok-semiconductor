import { get } from './data.ts'
import type { V } from './mesh.ts'
export const order = [
  'CRYSTAL-PULLER-01',
  'FURNACE-300',
  'DUV-LITHO-300',
  'ICP-ETCH-300',
  'PECVD-300',
  'CMP-300',
  'WAFER-PROBER-300',
  'DIE-BONDER-01',
]
export const names = ['웨이퍼 제조', '산화·확산', '포토', '식각', '증착·주입', '금속배선', 'EDS', '패키징']
export const aux = (id: string) => get(id).step < 0 && get(id).floor !== 1
export const seq = (id: string) => {
  const i = get(id).step
  return i < 0 ? 4 : i === 8 ? 6 : i
}
export function lineup(id: string) {
  const list = order.slice()
  if (get(id).step >= 0) list[seq(id)] = id
  return list
}
export function station(i: number) {
  const side = i < 4 ? 1 : -1
  const x = (i < 4 ? i - 1.5 : 5.5 - i) * 5.5,
    z = -4.8 * side
  return { x, z, side, portZ: z + side * 2.36, angle: side === 1 ? 0 : Math.PI }
}
export const period = 14
const ease = (t: number) => t * t * (3 - 2 * t)
export function carrier(time: number) {
  const pos = (time + 1120) % 112,
    step = Math.floor(pos / period),
    t = pos % period
  const curr = station(step),
    next = station((step + 1) % 8)
  const u = ease(Math.min(1, Math.max(0, (t - 10) / 4)))
  const curve = step === 3 || step === 7
  const angle = curr.angle + (curve ? Math.PI * u : 0)
  const x = curve ? curr.x + curr.side * 2.44 * Math.sin(u * Math.PI) : curr.x + (next.x - curr.x) * u
  const z = curve ? curr.portZ * Math.cos(u * Math.PI) : curr.portZ
  const drop =
    t < 0.8 ? 0 : t < 3.6 ? ease((t - 0.8) / 2.8) : t < 7 ? 1 : t < 9.8 ? 1 - ease((t - 7) / 2.8) : 0
  const release =
    t < 4 ? 0 : t < 5.35 ? ease((t - 4) / 1.35) : t < 5.65 ? 1 : t < 7 ? 1 - ease((t - 5.65) / 1.35) : 0
  const bottom = 2.72 - drop * (2.72 - 0.96),
    claw = bottom + 0.71 + release * 1.34
  const status =
    t < 0.8
      ? '정위치 정지'
      : t < 3.6
        ? 'FOUP 하강'
        : t < 4
          ? '로드 포트 안착'
          : t < 5.65
            ? '그리퍼 분리'
            : t < 7
              ? '재파지'
              : t < 9.8
                ? 'FOUP 상승'
                : '다음 베이로 이동'
  return { x, z, step, angle, t, bottom, claw, status, drop, release }
}
export function rail() {
  const route: V[] = []
  for (const sign of [1, -1]) {
    for (let j = 0; j <= 20; j++)
      route.push([
        sign * (8.25 + 2.44 * Math.sin((Math.PI * j) / 20)),
        4.55,
        -sign * 2.44 * Math.cos((Math.PI * j) / 20),
      ])
  }
  route.push(route[0])
  return route
}

// Bounds are inside the frames (nearest exit hardware |x|=11.317 m).
// Keep the torso clear of the doors and of the projecting port/FOUP envelope.
export function canStand(x: number, z: number) {
  if (!Number.isFinite(x + z) || Math.abs(x) > 10.97 || Math.abs(z) > 7.26) return false
  if (Math.abs(z) <= 1.71) return true
  return [0, 1, 2, 3].every((i) => Math.abs(station(i).x - x) > 2.54)
}
export function slide(x: number, z: number, dx: number, dz: number): [number, number] {
  if (!canStand(x, z) || !Number.isFinite(dx + dz)) return [0, 0]
  const n = Math.ceil(Math.hypot(dx, dz) / 0.038)
  for (let i = 0; i < n; i++) {
    if (canStand(x + dx / n, z)) x += dx / n
    if (canStand(x, z + dz / n)) z += dz / n
  }
  return [x, z]
}
