import * as T from 'three'
import { type Frame, ease } from './process.ts'
import type { Model, Shape, V } from './mesh.ts'
const box = new T.BoxGeometry(),
  cylinder = new T.CylinderGeometry(1, 1, 1, 24),
  particle = new T.OctahedronGeometry(1)
const identity = new T.Quaternion()
export function actuate(model: Model, f: Frame, isolate = false): Model {
  const { k, t, gas, rf, bias, done, heat, insert, film, boat, headX, headZ, zTouch, sy, sx, pulse } = f
  const E = (a: number, b: number) => ease(t, a, b)
  const a: Shape[] = []
  function extra(
    key: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    geo: T.BufferGeometry = box,
    shine = false,
  ) {
    if (Math.min(w, h, d) <= 0.0001) return
    a.push({
      key,
      geo,
      color,
      shine,
      mat: new T.Matrix4().compose(new T.Vector3(x, y, z), identity, new T.Vector3(w, h, d)),
    })
  }
  const orbit = (a: T.Matrix4, x: number, z: number, th: number) => {
    const tr = new T.Matrix4().makeTranslation(x, 0, z)
    tr.multiply(new T.Matrix4().makeRotationY(th)).multiply(new T.Matrix4().makeTranslation(-x, 0, -z))
    a.premultiply(tr)
  }
  const spin = Math.max(0, Math.min(t - 2, 2.33))
  const cz = E(1, 1.8),
    pull = E(2, 4.78),
    lift = E(4.32, 5) * 0.21,
    shoulder = E(2, 2.86)
  const wx = k === 3 ? 0 : 0.639,
    wz = k === 3 ? -1.782 : -1.764
  const close = isolate && (k === 3 || k === 4)
  for (const src of model.pieces) {
    const { key } = src
    const mat = src.mat.clone(),
      v = mat.elements
    const x = v[12],
      y = v[13],
      z = v[14]
    let col = src.color
    switch (k) {
      case 0:
        if (key === '단결정 잉곳') {
          if (t < 1.74) continue
          const gain = 0.075 + 0.925 * pull
          if (y < 2.4) {
            mat.scale(new T.Vector3(0.1 + 0.9 * shoulder, gain, 0.1 + 0.9 * shoulder))
            v[13] = 1.196 + 0.619 * gain + lift
          } else {
            mat.scale(new T.Vector3(0.1 + 0.9 * shoulder, 0.33 + 0.67 * shoulder, 0.1 + 0.9 * shoulder))
            v[13] = 1.196 + 1.238 * gain + (y - 2.415) * (0.33 + 0.67 * shoulder) + lift
          }
          orbit(mat, -0.51, -0.447, t * 3)
        }
        if (key === '인상축' && y < 3.7) {
          const lo = 1.356 + 0.62 * (1 - cz) + 1.145 * pull + lift
          v[13] = (lo + 3.92) / 2
          mat.scale(new T.Vector3(1, (3.92 - lo) / 1.26, 1))
        }
        if (key === '저항 히터' && t > 0.4) col = 0xff8b37
        break
      case 1:
        if (key === '웨이퍼 보트' || (key === '보트 승강축' && y > 1.1 && Math.abs(x + 0.55) < 0.01))
          v[13] += -0.679 + 1.07 * boat
        if (key === '보트 승강축' && Math.abs(x + 0.55) < 0.01 && y < 1) {
          const h = 0.03 + 1.07 * boat
          v[13] = 0.382 + h / 2
          mat.scale(new T.Vector3(1, h / 0.675, 1))
        }
        if (key === '히터' && heat > 0.14) col = 0xff773d
        if (
          key === '웨이퍼 보트' &&
          src.geo.type === 'CylinderGeometry' &&
          src.mat.elements[5] < 0.03 &&
          film > 0.24
        )
          col = 0x778bb5
        break
      case 2:
        if (key === '듀얼 웨이퍼 스테이지') v[12] += 0.27 * (1 - E(1, 2)) - 0.96 * E(3, 3.42)
        if (key === '레티클 스테이지' && y > 2.44) v[14] += 0.21 * Math.sin(t * 6) * pulse
        if (key === '코팅·현상 트랙' && t < 1 && src.geo.type === 'CylinderGeometry')
          orbit(mat, -1.429, z, t * 10)
        break
      case 3:
      case 4:
        const target = Math.abs(x - wx) < 0.57 && Math.abs(z - wz) < 0.48
        if (close && (!target || y < 0.704 || key === '가스 매니폴드')) continue
        if (key === '웨이퍼') {
          v[14] += (1 - insert) * 2.022
          v[13] += 0.027 * (1 - E(0.6, 0.97)) + (k === 4 ? heat * 0.103 : 0) + 0.025 * E(4.72, 4.82)
          if (k === 4 && film > 0.25) col = 0x7ac3ff
        }
        if (target && (key === '서셉터' || (key === '히터' && k === 4))) v[13] += heat * 0.103
        if (key === '진공 로봇') orbit(mat, 0, -0.411, (1 - insert) * 1.67)
        if (key === '게이트 밸브') v[13] -= (1 - insert) * 0.2
        if (target && key === '유도 코일' && rf > 0.05) col = 0xfb9257
        if (target && key === '매칭 네트워크' && rf > 0.05 && src.color === 0x626c73) col = 0x8c6bed
        if (key === 'MFC' && gas > 0.1 && src.color === 0xf9f6e5) col = 0x32efb5
        break
      case 5:
        if (key === '캐리어 헤드' && y < 1.72) {
          v[13] += 0.098 * (1 - f.contact) - 0.049 * f.contact
          orbit(mat, x, z, spin * 6.6)
        }
        if (key.startsWith('연마 정반')) orbit(mat, x, z, spin * 7.2)
        if (key === '패드 컨디셔너' && y < 1.4) v[13] += 0.067 * (1 - f.contact)
        break
      case 6:
        if (key === '웨이퍼 척' || key === 'XYθ 스테이지') {
          v[12] -= sx * 0.14
          v[14] -= sy * 0.14
          v[13] += zTouch * 0.031
        }
        break
      case 7:
        if (key === '픽업 헤드') {
          v[12] += -0.239 + 1.936 * headX
          v[13] += 0.178 - headZ * (headX > 0.5 ? 0.11 : 0.223)
        }
        if (key === '이젝터') v[13] += 0.042 * E(1, 1.5) * (1 - E(2, 2.24))
        if (
          key === '다이싱 프레임' &&
          Math.abs(x + 0.863) < 0.01 &&
          Math.abs(z - 0.239) < 0.01 &&
          y > 1.21 &&
          src.geo === model.pieces[0].geo &&
          t >= 1.68
        )
          continue
        break
    }
    a.push({ ...src, mat, color: col })
  }
  if (k === 0 && t > 1.8) {
    const r = 0.182 * (0.1 + 0.9 * shoulder)
    extra(
      '회전 표시',
      -0.51 + r * Math.cos(t * 4),
      1.241 + pull * 0.616 + lift,
      -0.447 + r * Math.sin(t * 4),
      0.011,
      0.08 + pull * 0.975,
      0.011,
      0xb0c5d9,
    )
  }
  if (k === 1 && gas > 0.01)
    for (let j = 0; j < 29; j++)
      extra(
        'O₂',
        -0.55 + 0.259 * Math.cos(j * 2.29),
        2.92 - ((j * 0.157 + t * 1.76) % 1.13),
        -0.456 + 0.259 * Math.sin(j * 2.29),
        0.019,
        0.027,
        0.019,
        0x42d2ff,
        particle,
        true,
      )
  if (k === 2 && pulse)
    for (let j = -4; j <= 4; j++)
      extra(
        'DUV',
        0.295 + 0.033 * j,
        1.377,
        -0.637 + Math.sin(9 * t) * 0.125,
        0.014,
        0.099,
        0.014,
        0x8e78ff,
        box,
        true,
      )
  if (k === 3 || k === 4) {
    // Draw the path in the uncovered process module, not over the sealed modules.
    if (gas > 0.001)
      for (let j = 0; j < 28; j++) {
        const x = wx + 0.204 * Math.sin(j * 2.33),
          z = wz + 0.171 * Math.sin(j * 1.42)
        extra(
          '가스 흐름',
          x,
          1.406 - ((t * 5 + j * 0.147) % 1) * (k === 3 ? 0.205 : 0.118),
          z,
          0.004,
          0.011,
          0.004,
          j % 3 ? 0x45cdf3 : 0x31dca5,
          particle,
          true,
        )
      }
    if (rf > 0.001)
      for (let j = 0; j < 45; j++) {
        const x = wx + Math.cos(j * 3.73) * (0.08 + 0.168 * ((j * 2.255) % 1)),
          z = wz + Math.sin(j * 3.73) * 0.238
        extra(
          '플라즈마',
          x,
          (k === 3 ? 1.301 : 1.339) + 0.016 * Math.sin(j + t * 16),
          z,
          0.0038,
          0.0047,
          0.0038,
          j % 3 === 0 ? 0xf4a9ff : 0x9767ff,
          particle,
          true,
        )
      }
    if (film > 0 && k === 4)
      extra(
        '증착막',
        wx,
        1.187 + 0.103 * heat + 0.008 * film + 0.025 * E(4.72, 4.82),
        wz + (1 - insert) * 2.022,
        0.236,
        0.016 * film,
        0.236,
        0xa594ea,
        cylinder,
      )
    if (k === 3)
      for (let j = -2; j <= 2; j++)
        extra(
          '패턴',
          wx + j * 0.073,
          1.197 + 0.027 * (1 - E(0.6, 0.97)) + 0.025 * E(4.72, 4.82),
          wz + (1 - insert) * 2.022,
          0.046,
          0.018,
          0.321,
          0xd6a556,
        )
  }
  if (k === 5)
    for (const [x, z] of [
      [-1.245, -0.141],
      [-0.082, -0.141],
      [-0.62, -1.352],
    ]) {
      extra(
        '정반 기준점',
        x + 0.435 * Math.cos(spin * 7.2),
        1.14,
        z + 0.435 * Math.sin(spin * 7.2),
        0.031,
        0.022,
        0.031,
        0x476578,
        cylinder,
      )
      if (gas > 0.01)
        for (let j = 0; j < 14; j++)
          extra(
            '슬러리',
            x - 0.153,
            1.339 - ((j / 14 + t * 2.5) % 1) * 0.21,
            z - 0.38,
            0.009,
            0.018,
            0.009,
            0x34d7fa,
            particle,
          )
    }
  if (k === 6)
    for (let j = 0; j < 9; j++)
      extra(
        '검사 맵',
        0.036 + ((j % 3) - 1 - sx) * 0.14,
        1.48 + 0.031 * zTouch,
        -0.117 + (Math.floor(j / 3) - 1 - sy) * 0.14,
        0.12,
        0.009,
        0.12,
        j < done ? (j === 5 ? 0xef6251 : 0x27bc9a) : 0x5b7490,
      )
  if (k === 7 && t >= 1.68)
    extra(
      '다이',
      f.placed ? 1.073 : -0.863 + 1.936 * headX,
      f.placed ? 1.327 : 1.442 - headZ * (headX > 0.5 ? 0.11 : 0.223),
      0.219,
      0.063,
      0.019,
      0.062,
      0xd2ad61,
    )
  if (close) {
    // Cutaway of one active module, centered on the electrodes. Keep the original chamber coordinates until the final translation.
    const r = k === 3 ? 0.52 : 0.445
    const top = k === 3 ? 1.565 : 1.485
    for (let j = 0; j <= 16; j++) {
      const phi = (j * Math.PI) / 16
      const x = wx + r * Math.cos(phi),
        z = wz - r * Math.sin(phi)
      extra('챔버 후벽', x, (1.044 + top) / 2, z, 0.103, top - 1.044, 0.025, 0x647786)
      a[a.length - 1].mat.multiplyMatrices(
        new T.Matrix4().makeTranslation(x, (1.044 + top) / 2, z),
        new T.Matrix4().makeRotationY(phi + Math.PI / 2).scale(new T.Vector3(0.107, top - 1.044, 0.022)),
      )
      if (j % 2 === 0) extra('체결 볼트', x, top + 0.032, z, 0.016, 0.036, 0.016, 0xb4c4d3, cylinder)
    }
    for (const d of [-1, 1]) {
      extra('가이드 포스트', wx + d * r, (1.044 + top) / 2, wz, 0.024, top - 1.044, 0.024, 0xc1d3db, cylinder)
      extra('가이드 포스트', wx + d * r, top, wz, 0.043, 0.061, 0.043, 0x95a9b9, cylinder)
      extra('상부 플랜지', wx + d * r * 0.83, top, wz, 0.184, 0.049, 0.099, 0xc4d0da)
    }
    extra(
      '리프트 축',
      wx,
      1.008 + 0.0515 * (k === 4 ? heat : 0),
      wz,
      0.085,
      0.118 + 0.103 * (k === 4 ? heat : 0),
      0.085,
      0xb7c6cb,
      cylinder,
    )
    const blade = f.docked ? 0 : E(0.03, 0.61) * (1 - E(0.63, 0.98)) + E(4.43, 4.78) * (1 - E(4.78, 5))
    if (blade > 0.001)
      for (const off of [-0.077, 0.077])
        extra('이송 블레이드', wx + off, 1.19, wz + 0.43 + 1.35 * (1 - blade), 0.042, 0.014, 0.981, 0x97b6be)
    for (const p of a) {
      const q = p.mat.elements
      q[12] -= wx
      q[14] -= wz
      q[13] += k === 3 ? 0.002 : 0.149
    }
  }
  const result: Model = { ...model, pieces: a }
  if ((k === 3 || k === 4) && rf > 0.001) {
    result.emission = {
      center: close ? [0, k === 3 ? 1.337 : 1.494, 0] : [wx, k === 3 ? 1.335 : 1.345, wz],
      radius: 0.278,
      half: k === 3 ? 0.129 : 0.062,
      intensity: rf * (0.977 + 0.023 * Math.sin(t * 19)),
    }
  }
  return result
}
