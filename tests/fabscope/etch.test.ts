import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { base, etch, filmOf, glow, moves, results, windowOf, type Knobs } from '../../src/fabscope/etch/model.ts'
import { versus, which, cases, checks, flaws, match, steps, knobs, sample, tools } from '../../src/fabscope/etch/course.ts'
import { ETCH_SETS, etchQuiz, etchSet } from '../../src/fabscope/etch/quiz.ts'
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
  assert.ok(up('o', -1).sel > zero.sel && up('o', -1).wide < zero.wide && up('o', -2).flaws.includes('under'))
  assert.ok(up('o', 1).bow > zero.bow && up('o', 1).sel < zero.sel)
  /* 산소가 많을수록 보호막이 얇아요 */
  for (let v = -2; v < 2; v++) assert.ok(filmOf({ ...base, o: v }) > filmOf({ ...base, o: v + 1 }))
  assert.ok(up('t').wide > zero.wide && up('t').mask < zero.mask && up('t', -1).flaws.includes('under'))
  for (const k of knobs) {
    assert.equal(k.words.length, 5)
    for (const n of [-2, 2]) assert.ok(results(at({ [k.id]: n })).some((r) => r.changed) || at({ [k.id]: n }).flaws.length, k.name + n)
  }
  /* 어떤 조합에서도 그림이 깨지지 않아요 */
  for (let i = 0; i < 3125; i++) {
    const v = [0, 1, 2, 3, 4].map((j) => (Math.floor(i / 5 ** j) % 5) - 2),
      c = at({ p: v[0], s: v[1], b: v[2], o: v[3], t: v[4] })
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
test('식각 중급: 튜토리얼 → 조건 알아보기 → 합격 조건 찾기가 설명대로 움직여요', () => {
  assert.deepEqual([...new Set(steps.map((s) => s.kind))], ['gear', 'which', 'intro', 'try', 'find', 'free'])
  assert.deepEqual(steps.flatMap((s) => (s.kind === 'try' ? [s.knob] : [])).sort(), ['b', 'o', 'p', 's', 't'])
  const want: Record<string, string[]> = { p: ['undercut'], s: ['silicon'], b: ['under', 'undercut'], o: ['bow'], t: ['under'] }
  const nearest = (k: Knobs) => {
    const all = Array.from({ length: 3125 }, (_, i) => { const v = [0, 1, 2, 3, 4].map((j) => (Math.floor(i / 5 ** j) % 5) - 2); return { p: v[0], s: v[1], b: v[2], o: v[3], t: v[4] } })
    return Math.min(...all.filter((x) => !etch(x).flaws.length).map((x) => moves(k, x)))
  }
  const need = steps.flatMap((s) => {
    if (s.kind === 'try') for (const f of want[s.knob]) assert.ok(at({ [s.knob]: s.to }).flaws.includes(f as never), s.ask)
    return s.kind === 'find' ? [{ n: at(s.start).flaws.length, far: nearest({ ...base, ...s.start }) }] : []
  })
  assert.deepEqual(need.map((x) => x.n), [1, 2, 2])
  assert.ok(need.every((x) => x.far >= 1 && x.far <= 3), JSON.stringify(need))
})
test('식각 중급: 불합격 항목에 적힌 "먼저 볼 조건"을 바꾸면 그 불합격이 실제로 풀려요', () => {
  assert.equal(new Set(checks.flatMap((c) => Object.keys(c.bad))).size, 5)
  for (const s of steps) if (s.kind === 'find') {
    const k = { ...base, ...s.start }
    for (const f of etch(k).flaws) {
      const look = checks.flatMap((c) => (c.bad[f] ? c.bad[f]![1] : []))
      assert.ok(look.some((id) => [-2, -1, 0, 1, 2].some((v) => !etch({ ...k, [id]: v }).flaws.includes(f))), s.ask + ' ' + f)
    }
  }
})
test('식각 중급: 합격 범위(공정 창)는 양 끝까지 합격이고 바로 밖은 불합격이에요', () => {
  for (const id of ['p', 's', 'b', 'o', 't'] as const) {
    const [a, b] = windowOf(base, id)!
    assert.ok(a <= 0 && b >= 0 && b - a >= 1, id + a + b)
    for (let v = a; v <= b; v++) assert.deepEqual(at({ [id]: v }).flaws, [])
    if (a > -2) assert.ok(at({ [id]: a - 1 }).flaws.length)
    if (b < 2) assert.ok(at({ [id]: b + 1 }).flaws.length)
  }
  assert.equal(windowOf({ ...base, p: 2 }, 'p'), null)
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
  assert.equal(at({ o: 1, t: -1 }).flaws.length, 2)
})

test('식각 중급: 합격 조건 찾기는 보여 준 조건만으로 풀리고, 어떤 길로 풀어도 바꾼 조건마다 이유가 나와요', () => {
  for (const s of steps) if (s.kind === 'find') {
    const from = { ...base, ...s.start }
    assert.ok(s.options.length === 3 && s.options.every(([t, w]) => t.length > 8 && w.length > 12))
    let pass = 0
    for (const a of [-2, -1, 0, 1, 2]) for (const b of s.show.length > 1 ? [-2, -1, 0, 1, 2] : [0]) {
      const k = { ...from, [s.show[0]]: a, ...(s.show[1] ? { [s.show[1]]: b } : {}) }
      if (etch(k).flaws.length) continue
      pass++
      for (const x of knobs) {
        if (k[x.id] > from[x.id]) assert.ok(x.raised, s.ask + JSON.stringify(k))
        if (k[x.id] < from[x.id]) assert.ok(x.lowered, s.ask + JSON.stringify(k))
      }
    }
    assert.ok(pass > 0, s.ask)
  }
  assert.ok(new Set(steps.flatMap((s) => (s.kind === 'find' ? [s.answer] : []))).size === 3)
  /* 답이 아닌 보기의 설명도 그림과 맞아요 */
  assert.ok(at({ p: 2 }).flaws.includes('undercut') && at({ o: 1 }).flaws.includes('bow') && at({ t: 2 }).flaws.includes('silicon'))
  assert.ok(at({ p: 2, t: -1 }).flaws.includes('undercut') && at({ b: -1, o: -1 }).narrow < 1 && !at({ b: -1, o: -1 }).flaws.includes('bow'))
})

test('식각 퀴즈: 10문제씩 세 묶음이면 모든 문제가 나오고, 한 묶음 안에서 겹치지 않아요', () => {
  const sets = Array.from({ length: ETCH_SETS }, (_, n) => etchSet(n))
  for (const s of sets) {
    assert.equal(s.length, 10)
    assert.equal(new Set(s.map((q) => q.q)).size, 10)
  }
  assert.equal(new Set(sets.flat().map((q) => q.q)).size, [1, 2, 3].flatMap((l) => etchQuiz[l as 1]).length)
  /* 그림 보기: 이름과 그림의 불량이 같아요 */
  for (const q of etchQuiz[1]) if (q.kind === 'choice' && q.pics) {
    assert.equal(q.pics.length, q.options.length)
    q.options.forEach((name, i) => {
      const got = at(q.pics![i].knobs, q.pics![i].fine).flaws, f = flaws.find((x) => x.name === name)
      if (f) assert.ok(got.includes(f.id), name)
      else assert.deepEqual(got, [], name)
    })
  }
})
test('식각 중급: 이름 맞히기는 다섯 불량을 한 번씩 묻고, 한 줄 뜻과 핵심이 모두 있어요', () => {
  for (const list of [match.tiles, match.asks]) assert.deepEqual([...list].sort(), [0, 1, 2, 3, 4])
  for (const f of flaws) assert.ok(f.mean.endsWith('모양') && f.word && f.facts.length === 3, f.name)
  for (const k of knobs) for (const x of [k.raised, k.lowered]) if (x) assert.equal(x.length, 4)
})

test('식각 비교: 두 쪽의 항목이 같고, 현업에서 언제 쓰는지에 재료나 상황이 함께 나와요', () => {
  for (const v of Object.values(versus)) {
    assert.deepEqual(v.sides[0].rows.map((r) => r[0]), v.sides[1].rows.map((r) => r[0]))
    for (const s of v.sides) {
      for (const f of ['mp4', 'jpg']) assert.ok(statSync(`public/fabscope/etch/${s.clip}.${f}`).size < 300_000, s.clip)
      assert.ok(s.tags.length <= 4 && s.tags.every(([, x, y]) => x > 0 && x < 1 && y > 0 && y < 1))
    }
  }
  assert.match(versus.tool.field, /산화막.*CCP.*실리콘.*ICP/)
  assert.equal(versus.tool.sides[which.answer].name, 'CCP')
  assert.equal(which.whys.length, 2)
  assert.equal(steps.filter((s) => s.kind === 'intro').length, 1)
})
