import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
/* 그림판이 없는 곳에서도 모형을 만들 수 있게 흉내만 내요 */
const pen: unknown = new Proxy(() => pen, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4) : pen), set: () => true, apply: () => pen })
Object.assign(globalThis, { document: { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) } })
const { makers } = await import('../../src/fabscope/engine/micro/scenes.ts'),
  { frame, place } = await import('../../src/fabscope/engine/micro/stage.ts')
const names = ['웨이퍼', '산화', '포토', '식각', '증착', '연마', '검사', '패키징']
for (const [k, make] of makers.entries())
  test(`크게 보기 ${names[k]}: 15초 내내 그려지고, 이름표가 설명판·단추에 가리지 않아요`, () => {
    const world = make(),
      camera = new T.PerspectiveCamera(36, 1, 0.1, 80),
      v = new T.Vector3()
    assert.equal(world.shots[0][0], 0)
    assert.equal(world.shots.at(-1)![0], 15)
    const bad = new Set<string>()
    for (const [w, h, top] of [[1440, 860, 176], [900, 600, 176], [390, 844, 148]])
      for (let s = 0; s <= 15; s += 0.25) {
        world.step(s)
        world.group.traverse((o) => {
          const m = (o as T.InstancedMesh).instanceMatrix
          if (m) for (const n of m.array) if (!Number.isFinite(n)) bad.add('숫자 오류')
        })
        frame(camera, world.shots, s, w, h, top)
        const on = world.tags.filter((g) => s >= g.from && s < g.to)
        assert.ok(on.length <= 4)
        const seen = on.map((g) => {
          v.set(...(typeof g.at === 'function' ? g.at(s) : g.at)).project(camera)
          const half = (g.text.length * 11 + 24) / 2,
            px = ((v.x + 1) / 2) * w,
            py = ((1 - v.y) / 2) * h,
            [x, y] = place(px, py, g.line ?? 0, half, w, h, top)
          /* 밀려난 만큼이 크면 엉뚱한 곳을 가리키게 돼요 */
          if (Math.abs(x - px) > half + 24 || Math.abs(y + 46 * (g.line ?? 0) - py) > 40) bad.add(`${g.text} ${w} 대상에서 멀어짐 ${Math.round((x - px) / 30) * 30},${Math.round((y - py) / 30) * 30} ${Math.round(s)}초`)
          return { t: g.text, x, y, half }
        })
        seen.forEach((a, i) => seen.slice(i + 1).forEach((b) => Math.abs(a.y - b.y) < 26 && Math.abs(a.x - b.x) < a.half + b.half && bad.add(`${a.t}/${b.t} ${w} 겹침`)))
      }
    assert.deepEqual([...bad], [])
  })
