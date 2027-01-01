import test from 'node:test'
import assert from 'node:assert/strict'
import { base, etch, glow, moves, results, type Knobs } from '../../src/fabscope/etch/model.ts'
import { cases, flaws, goals, knobs, sample, tools } from '../../src/fabscope/etch/course.ts'
import { etchQuiz } from '../../src/fabscope/etch/quiz.ts'
const at = (k: Partial<Knobs>, fine = 1) => etch({ ...base, ...k }, fine)
const zero = at({})
test('식각 중급: 기준 조건은 불량이 없고, 결과 다섯 가지가 모두 기준이에요', () => {
  assert.deepEqual(zero.flaws, [])
  assert.ok(results(zero).every((r) => !r.changed), JSON.stringify(results(zero)))
  assert.equal(results(zero).length, 5)
})
test('식각 중급: 조건마다 쓴 설명과 그림의 방향이 같아요', () => {
  const up = (k: string, n = 2) => at({ [k]: n })
  assert.ok(up('p').undercut > zero.undercut && up('p').lag > zero.lag)
  assert.ok(up('p', -1).lag < zero.lag && up('p', -1).speed < zero.speed && up('p', -2).undercut <= zero.undercut)
  assert.ok(up('s').speed > zero.speed && up('s').sel < zero.sel && up('s', -2).run < zero.run)
  assert.ok(up('b').speed > zero.speed && up('b').mask < zero.mask && up('b').wide > zero.wide && up('b').sel < zero.sel)
  assert.ok(up('b', -2).speed < zero.speed && up('b', -2).undercut > zero.undercut)
  assert.ok(up('c', 1).sel > zero.sel && up('c', 1).wide < zero.wide && up('c').flaws.includes('under'))
  assert.ok(up('c', -1).bow > zero.bow && up('c', -1).sel < zero.sel)
  assert.ok(up('t').wide > zero.wide && up('t').mask < zero.mask && up('t', -1).flaws.includes('under'))
  for (const k of knobs) {
    assert.equal(k.words.length, 5)
    for (const n of [-2, 2]) assert.ok(results(at({ [k.id]: n })).some((r) => r.changed) || at({ [k.id]: n }).flaws.length, k.name + n)
  }
  /* 어떤 조합에서도 그림이 깨지지 않아요 */
  for (let i = 0; i < 3125; i++) {
    const v = [0, 1, 2, 3, 4].map((j) => (Math.floor(i / 5 ** j) % 5) - 2),
      c = at({ p: v[0], s: v[1], b: v[2], c: v[3], t: v[4] })
    for (const n of [c.wide, c.narrow, c.edge, c.undercut, c.bow, c.mask, c.sel]) assert.ok(Number.isFinite(n) && n >= 0, v.join())
    assert.ok(c.wide < 3.2 && c.narrow <= c.wide, v.join() + ' ' + c.wide)
  }
})
test('식각 중급: 불량 5종과 문제 5개가 그림에서 실제로 그 불량이고, 조건을 고치면 사라져요', () => {
  assert.equal(new Set(flaws.map((f) => f.id)).size, 5)
  for (const f of flaws) assert.ok(at(f.knobs, f.fine).flaws.includes(f.id), f.name)
  assert.deepEqual(cases.map((c) => c.flaw).sort(), flaws.map((f) => f.id).sort())
  for (const c of cases) {
    assert.deepEqual(at(c.knobs, c.fine).flaws, [c.flaw], c.title)
    assert.deepEqual(at({ ...c.knobs, ...c.fixed }, c.fine).flaws, [], c.title + ' 고친 뒤')
    assert.equal(c.asks.length, 3)
    for (const a of c.asks) {
      assert.equal(a.options.length, 3)
      assert.ok(a.options.every(([t, w]) => t.length > 8 && w.length > 12))
      const len = a.options.map(([t]) => t.length)
      assert.ok(len[a.answer] - Math.max(...len.filter((_, i) => i !== a.answer)) <= 6, c.title + ' 정답만 길어요: ' + a.q)
    }
  }
  for (const i of [0, 1, 2]) assert.ok(new Set(cases.map((c) => c.asks[i].answer)).size === 3)
})
test('식각 중급: 측정 그림이 설명과 맞아요', () => {
  const c = at(sample)
  assert.deepEqual(c.flaws, ['bow'])
  assert.equal(results(c)[3].changed, false)
  assert.equal(tools.length, 3)
  const stop = (k: Partial<Knobs>, fine?: number) => glow(at(k, fine), at(k, fine).time)
  assert.ok(stop({}) < 0.35 && stop(sample) < 0.35, '기준에서는 빛이 떨어져요')
  assert.ok(stop({ t: -1 }) > 0.7, '덜 뚫리면 빛이 아직 높아요')
  assert.ok(glow(at({ b: 2 }), 0.8) < glow(zero, 0.8) - 0.3, '바이어스가 높으면 종점이 빨라요')
  assert.ok(results(at({ p: 2 }))[3].changed && !results(at({ b: 2 }))[3].changed)
})
test('식각 중급: 해 보기 과제는 시작할 때 풀려 있지 않고, 모두 풀 수 있어요', () => {
  const all = Array.from({ length: 3125 }, (_, i) => { const v = [0, 1, 2, 3, 4].map((j) => (Math.floor(i / 5 ** j) % 5) - 2); return { p: v[0], s: v[1], b: v[2], c: v[3], t: v[4] } })
  goals.forEach((g, i) => {
    if (i !== 1) assert.equal(g.ok(base, zero), false, g.ask)
    assert.ok(all.some((k) => g.ok(k, etch(k))), g.ask)
  })
  assert.equal(goals[1].ok({ ...base, p: 2 }, at({ p: 2 })), false)
})
test('식각 퀴즈: 레벨마다 다른 문제이고, 직접 맞추기는 예시 답이 통하고 시작은 불량이에요', () => {
  const qs = [1, 2, 3].flatMap((l) => etchQuiz[l as 1])
  assert.equal(new Set(qs.map((q) => q.q)).size, qs.length)
  assert.ok(qs.length >= 20)
  for (const q of qs) {
    if (q.kind === 'choice') {
      assert.ok(q.answer < q.options.length && new Set(q.options).size === q.options.length && q.options.length >= 3)
      const len = q.options.map((o) => o.length)
      assert.ok(len[q.answer] - Math.max(...len.filter((_, i) => i !== q.answer)) <= 5, '정답만 길어요: ' + q.q)
    } else if (q.kind === 'tune') {
      const a = { ...base, ...q.start }, z = { ...a, ...q.sample }
      assert.ok(etch(a, q.fine).flaws.length, q.q)
      assert.deepEqual(etch(z, q.fine).flaws, [], q.q)
      assert.ok(moves(a, z) <= q.limit)
    }
  }
  for (const l of [1, 2, 3] as const) assert.ok(new Set(etchQuiz[l].flatMap((q) => (q.kind === 'choice' ? [q.answer] : []))).size >= 3)
  assert.equal(at({ c: -1, t: -1 }).flaws.length, 2)
})
