import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { amount, base, dial, etch, film, limit, filmOf, gas0, trench, glow, moves, results, windowOf, type Knobs } from '../../src/fabscope/etch/model.ts'
import { units, versus, which, oxygen, undercut, cases, checks, example, flaws, sources, steps, knobs, sample, tools, wrap } from '../../src/fabscope/etch/course.ts'
import { BIAS, chambers, makeSet, out, outPre, signed, spec, shownLots, dies, type Set3 } from '../../src/fabscope/etch/data.ts'
import { fields, sheet, type FieldId } from '../../src/fabscope/etch/field.ts'
import { scenes, shapeOf, wide, width } from '../../src/fabscope/etch/link.ts'
import { fabLessons } from '../../src/fabscope/fabLessons.ts'
import { checksOf, dataCases, keep, order, shapes, trends } from '../../src/fabscope/etch/inspect.ts'
import { againIn, answerFirst, progressOf, readStudy, settle, shuffle, skip, studyTopics, writeStudy, type Study } from '../../src/fabscope/study/progress.ts'
import { asks, echo, longest, shortest } from './etch-asks.ts'
import { ETCH_SETS, etchQuiz, etchSet } from '../../src/fabscope/etch/quiz.ts'
const at = (k: Partial<Knobs>, fine = 1, worn = 0) => etch({ ...base, ...k }, fine, worn)
const zero = at({})
test('식각 중급: 기준 조건은 불량이 없고, 결과 네 가지가 모두 기준이에요', () => {
  assert.deepEqual(zero.flaws, [])
  assert.ok(results(zero).every((r) => !r.changed), JSON.stringify(results(zero)))
  assert.equal(results(zero).length, 4)
})
test('식각 중급: 조건마다 쓴 설명과 그림의 방향이 같아요', () => {
  const up = (k: string, n = 2) => at({ [k]: n })
  assert.ok(up('p').bow > zero.bow && up('p').lag > zero.lag)
  assert.ok(up('p', -1).lag < zero.lag && up('p', -1).speed < zero.speed && up('p', -2).bow <= zero.bow)
  assert.ok(up('s').speed > zero.speed && up('s').sel === zero.sel && up('s').nm.silicon > zero.nm.silicon && up('o').speed === zero.speed && up('s', -2).run < zero.run)
  assert.ok(up('b').speed > zero.speed && up('b').mask < zero.mask && up('b').wide > zero.wide && up('b').sel < zero.sel)
  assert.ok(up('b', -2).speed < zero.speed && up('b', -2).flaws.includes('under'))
  assert.ok(up('o', -1).sel > zero.sel && up('o', -1).narrow <= zero.narrow && up('o', -1).nm.mask > zero.nm.mask && up('o', 1).nm.mask < zero.nm.mask && up('o', -2).flaws.includes('under'))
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
    for (const n of [c.wide, c.narrow, c.edge, c.mouth, c.bow, c.bowAt, c.facet, c.mask, c.sel]) assert.ok(Number.isFinite(n) && n >= 0, v.join())
    assert.ok(c.wide < 3.2 && c.narrow <= c.wide, v.join() + ' ' + c.wide)
  }
})
test('식각 중급: 불량 4종과 문제 5개가 그림에서 실제로 그 불량이고, 조건을 고치면 사라져요', () => {
  assert.equal(new Set(flaws.map((f) => f.id)).size, 4)
  assert.deepEqual([...new Set(cases.map((c) => c.flaw))].sort(), flaws.map((f) => f.id).sort())
  for (const c of cases) {
    /* 바이어스가 센 문제는 감광막도 모자라요. 남은 감광막을 숫자로 보여 주는지 함께 봐요 */
    const got = at(c.knobs, c.fine, c.worn).flaws
    assert.deepEqual(got.filter((f) => f !== 'mask'), [c.flaw], c.title)
    if (got.includes('mask')) assert.equal(c.read, 'mask')
    assert.deepEqual(at({ ...c.knobs, ...c.fixed }, c.fine, c.worn).flaws, [], c.title + ' 고친 뒤')
    /* 고친 뒤 '벽이 곧아졌어요'라고 쓰면 그림의 벽도 거의 곧아야 해요 */
    if (/벽이 곧아졌/.test(c.end)) assert.ok(at({ ...c.knobs, ...c.fixed }, c.fine, c.worn).bow < 0.03, c.title)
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
  assert.ok(results(at({ b: 1 }, 1, 0.4))[3].changed && !results(at({ b: 2 }))[3].changed)
})
test('식각 중급: 튜토리얼 → 조건 알아보기 → 합격 조건 찾기가 설명대로 움직여요', () => {
  assert.deepEqual([...new Set(steps.map((s) => s.kind))], ['intro', 'try', 'find', 'free'])
  assert.deepEqual(steps.flatMap((s) => (s.kind === 'try' ? [s.knob] : [])).sort(), ['b', 'o', 'p', 's', 't'])
  const want: Record<string, string[]> = { p: ['bow'], s: ['silicon'], b: ['under'], o: ['bow'], t: ['under'] }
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
  assert.equal(checks.length, 4)
  assert.match(steps.flatMap((x) => (x.kind === 'intro' ? [x.body] : []))[0], /네 가지가 모두 맞으면/)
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
  assert.ok(at({ p: 2 }).flaws.includes('bow') && at({ o: 1 }).flaws.includes('bow') && at({ t: 2 }).flaws.includes('silicon'))
  assert.ok(at({ b: 2 }).speed > zero.speed && !at({ p: 2, t: -1 }).flaws.includes('silicon') && at({ b: -1, o: -1 }).narrow < 1 && at({ b: 2 }).bow < 0.01 && at({ b: 2 }).nm.mask < 30 && !at({ b: -1, o: -1 }).flaws.includes('bow'))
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
      const got = at(q.pics![i].knobs, q.pics![i].fine, q.pics![i].worn).flaws, f = flaws.find((x) => x.name === name)
      if (f) assert.ok(got.includes(f.id), name)
      else assert.deepEqual(got, [], name)
    })
  }
})
test('식각 중급: 불량마다 한 줄 뜻과 핵심이 모두 있어요', () => {
  for (const f of flaws) assert.ok(f.mean.endsWith('모양') && f.word && f.causes.length >= 2 && f.causes.length <= 3 && f.first.length === 2, f.name)
  for (const k of knobs) for (const x of [k.raised, k.lowered]) if (x) assert.equal(x.length, 4)
})


test('식각 비교: 그림으로 크게 비교하는 것은 건식·습식과 CCP·ICP 둘이에요', () => {
  assert.deepEqual(Object.keys(versus).sort(), ['tool', 'way'])
  for (const v of Object.values(versus)) {
    assert.deepEqual(v.sides[0].rows.map((r) => r[0]), v.sides[1].rows.map((r) => r[0]))
    for (const s of v.sides) {
      for (const f of ['mp4', 'jpg']) assert.ok(statSync(`public/fabscope/etch/${s.clip}.${f}`).size < 300_000, s.clip)
      assert.ok(s.tags.length <= 4 && s.tags.every(([, x, y]) => x > 0 && x < 1 && y > 0 && y < 1))
    }
  }
  assert.equal(versus.tool.sides[which.answer].name, 'CCP')
  assert.equal(which.whys.length, 2)
  assert.equal(steps.filter((s) => s.kind === 'intro').length, 1)
})
test('현업에서는: 문장마다 참고한 자료가 둘 이상 있고, 언제 쓰는지까지 말해요', () => {
  const urls = sources.map((x) => x[1])
  for (const [id, f] of Object.entries(fields)) {
    assert.ok(f.src.length >= 2 && new Set(f.src).size === f.src.length, id)
    for (const u of f.src) assert.ok(urls.includes(u), `${id}: 참고한 자료에 없어요 ${u}`)
    assert.ok(f.text.length < 95 && f.why.length > 15, `${id} ${f.text.length}`)
  }
  assert.equal(new Set(urls).size, urls.length)
  const t = (id: FieldId) => fields[id].text
  assert.match(t('tool'), /산화막.*CCP.*실리콘.*ICP/)
  assert.match(t('mask'), /얕은 구멍은 감광막.*깊은 구멍은.*탄소막/)
  assert.match(t('si'), /게이트.*실리콘.*HBr과 Cl₂/)
  assert.match(t('ox'), /둘 다 써요/)
  assert.ok(!/더 많이 써요|주로/.test(JSON.stringify(fields.ox)))
  assert.match(t('gauge'), /라인에서는.*CD-SEM과 OCD.*단면 SEM은 원인을 분석할 때/)
  assert.match(t('stop'), /뚜렷하면 OES.*접촉 구멍.*시간/)
  assert.match(t('strip'), /단단해진 감광막은 애싱.*찌꺼기는 약액.*약액만으로도/)
  assert.match(t('order'), /새 조건.*DOE.*양산 중.*SPC/)
  /* 비교표 한 장이 배운 것을 빠짐없이 담아요 */
  assert.equal(sheet.length, Object.keys(fields).length)
  for (const r of sheet) assert.equal(r.rows.length, 2)
})
/* ── 불량의 원인 글과 그림이 같은 방향인지 ── */
/* 원인과 단서에 쓴 말이 뜻하는 그림의 변화. 여기에 없는 말로 원인을 쓰면 실패해요 */
const means: [RegExp, (c: ReturnType<typeof at>, k: Knobs) => boolean][] = [
  [/시간이 짧/, (c, k) => k.t < 0 && c.time < zero.time],
  [/느려졌/, (c, k) => k.t === 0 && c.speed < zero.speed],
  [/바닥에 보호막이 쌓/, (c, k) => filmOf(k) > filmOf(base) && c.narrow < zero.narrow],
  [/감광막 벽에서 이온이 튀/, (c, k) => c.facet > 0.5 && c.from.mask > 0.07 && k.o === 0 && k.p === 0],
  [/보호막이 얇/, (c, k) => filmOf(k) < filmOf(base) && k.o > 0 && c.sel < zero.sel],
  [/비스듬히 들어/, (c, k) => k.p > 0 && c.from.ion > 0.07 && c.facet === 0],
  [/오래 깎/, (c, k) => k.t > 0 && c.run > zero.run],
  [/이온이 너무 셌/, (c, k) => k.b > 0 && c.sel < zero.sel],
  [/좁아서/, (c, k) => moves(k, base) === 0 && c.narrow < 1 && c.wide > 1],
  [/이온이 흩어졌/, (c, k) => k.p > 0 && c.lag > zero.lag],
]
const clues: [RegExp, (c: ReturnType<typeof at>, k: Knobs) => boolean][] = [
  [/산소 기록이 높/, (_, k) => k.o > 0],
  [/산소 기록이 낮/, (_, k) => k.o < 0],
  [/압력 기록이 높/, (_, k) => k.p > 0],
  [/바이어스 기록이 높/, (_, k) => k.b > 0],
  [/감광막 모서리가 비스듬히/, (c) => c.facet > 0.5],
  [/감광막은 멀쩡/, (c) => c.facet < 0.1],
  [/감광막도 얇/, (c) => c.mask < zero.mask * 0.6],
  [/벽도 불룩/, (c) => c.bow > 0.07],
  [/식각 시간이 기준보다 짧/, (_, k) => k.t < 0],
  [/시간이 기준보다 길/, (c, k) => k.t > 0 && c.wide > zero.wide],
  [/시간은 기준과 같은데 깊이가 모자/, (c, k) => k.t === 0 && c.nm.big < film.oxide],
  [/시간을 늘려도 깊이가 거의 그대로/, (c, k) => etch({ ...k, t: 2 }).wide - c.wide < 0.05],
  [/작을수록 더 얕/, (c) => c.narrow < c.wide],
]
test('식각 불량: 원인마다 그림에 그 불량이 생기고, 글에 쓴 원인과 단서가 그림의 변화와 같은 방향이에요', () => {
  for (const f of flaws) for (const c of f.causes) {
    const k = { ...base, ...c.knobs }, got = at(c.knobs, c.fine, c.worn), name = f.name + ' · ' + c.cause
    assert.ok(got.flaws.includes(f.id), name)
    for (const [list, text] of [[means, c.cause], [clues, c.clue]] as const) {
      const hit = list.filter(([re]) => re.test(text))
      assert.ok(hit.length, name + ' 검사할 말이 없어요: ' + text)
      for (const [re, ok] of hit) assert.ok(ok(got, k), name + ' ' + re)
    }
  }
})
test('식각 불량: 원인으로 꼽은 조건을 기준으로 되돌리면 그 불량이 줄거나 사라져요', () => {
  const size = { under: (c: ReturnType<typeof at>) => 1 - c.wide, arde: (c) => 1 - c.narrow, bow: (c) => c.bow, silicon: (c) => c.wide - 1 } as Record<string, (c: ReturnType<typeof at>) => number>
  for (const f of flaws) for (const c of f.causes) {
    const ids = Object.keys(c.knobs)
    if (!ids.length) continue
    const back = at({}, c.fine, c.worn), now = at(c.knobs, c.fine, c.worn)
    assert.ok(size[f.id](back) < size[f.id](now), f.name + ' · ' + c.cause)
    if (f.id !== 'arde') assert.ok(!back.flaws.includes(f.id), f.name + ' · ' + c.cause)
  }
})
test('보잉: 세 원인은 서로 섞이지 않고, 튄 이온은 벽 위쪽을 깎아요', () => {
  const bow = flaws.find((f) => f.id === 'bow')!
  assert.equal(bow.causes.length, 3)
  const main = bow.causes.map((c) => {
    const { from } = at(c.knobs, c.fine, c.worn)
    return Object.entries(from).sort((a, b) => b[1] - a[1])[0][0]
  })
  assert.deepEqual(main, ['mask', 'film', 'ion'])
  const [mask, film] = bow.causes.map((c) => at(c.knobs, c.fine, c.worn).bowAt)
  assert.ok(mask < film)
  /* 글 어디에서도 보잉을 한 가지 원인으로 단정하지 않아요 */
  const two = cases.filter((c) => c.flaw === 'bow')
  assert.equal(two.length, 2)
  assert.notEqual(two[0].asks[1].options[two[0].asks[1].answer][0], two[1].asks[1].options[two[1].asks[1].answer][0])
})
test('원인 찾기: 보기에 적은 "기준 그대로"가 실제 장비 기록과 같아요', () => {
  const name = { 산소: 'o', 압력: 'p', 바이어스: 'b' } as Record<string, keyof Knobs>
  for (const c of cases) for (const a of c.asks) for (const [, why] of a.options) for (const [, n, state] of why.matchAll(/(산소|압력) 기록[은이] (기준 그대로|높아요|낮아요)/g)) {
    const v = { ...base, ...c.knobs }[name[n]]
    assert.ok(state === '기준 그대로' ? v === 0 : state === '높아요' ? v > 0 : v < 0, c.title + ' ' + why)
  }
})
test('언더컷: 실리콘(ICP)에서만 다루고, 원인마다 옆으로 파이며 산소의 방향은 산화막과 반대예요', () => {
  assert.equal(trench(gas0).flaw, false)
  for (const c of undercut.causes) {
    assert.ok(trench({ ...gas0, ...c.gas }).flaw, c.cause)
    if (/SF₆ 비율이 기준보다 높/.test(c.clue)) assert.ok(c.gas.f! > 0)
    else if (/산소 기록이 기준보다 낮/.test(c.clue)) assert.ok(c.gas.o! < 0 && trench({ ...gas0, ...c.gas }).film < trench(gas0).film)
    else if (/압력 기록이 기준보다 높/.test(c.clue)) assert.ok(c.gas.p! > 0)
    else assert.fail('검사할 말이 없어요: ' + c.clue)
  }
  assert.ok(trench({ ...gas0, o: 2 }).film > trench(gas0).film && filmOf({ ...base, o: 2 }) < filmOf(base))
  assert.match(oxygen, /실리콘에서는.*만들고, 산화막에서는.*얇게/)
  const lab = JSON.stringify([steps, flaws, cases, checks, knobs, wrap])
  assert.ok(!/언더컷|벽 위쪽/.test(lab), '산화막 실전 학습에 언더컷이 남아 있어요')
  for (const q of [1, 2, 3].flatMap((l) => etchQuiz[l as 1])) if (/언더컷/.test(JSON.stringify(q)) && q.kind === 'choice' && q.fig) assert.ok('gas' in q.fig || q.options[q.answer] !== '언더컷', q.q)
})

/* ── 단위와 숫자 ── */
const all = Array.from({ length: 3125 }, (_, i) => {
  const v = [0, 1, 2, 3, 4].map((j) => (Math.floor(i / 5 ** j) % 5) - 2)
  return { p: v[0], s: v[1], b: v[2], o: v[3], t: v[4] } as Knobs
})
test('식각 숫자: 모든 조건 조합에서 화면의 숫자로 계산하면 화면의 결과가 그대로 나와요', () => {
  for (const k of all) for (const [fine, worn] of [[1, 0], [1.7, 0], [1, 0.4]]) {
    const { nm: n, flaws: f } = etch(k, fine, worn), id = JSON.stringify(k)
    assert.equal(n.depth, Math.round((n.rate * n.sec) / 60), id + ' 속도 × 시간')
    assert.equal(n.silicon, Math.round(Math.max(0, n.depth - film.oxide) / n.sel), id + ' 실리콘')
    assert.equal(n.mask, film.mask - Math.round(n.depth / n.selMask), id + ' 감광막')
    assert.ok(n.small <= n.big && n.big <= film.oxide && Number.isInteger(n.rate) && n.bow >= 0 && n.top >= film.hole, id)
    /* 합격·불합격은 화면에 보이는 숫자와 기준으로만 갈려요 */
    assert.equal(f.includes('under'), n.big < film.oxide, id)
    assert.equal(f.includes('arde'), n.big === film.oxide && n.small < film.oxide, id)
    assert.equal(f.includes('bow'), n.bow > limit.bow, id)
    assert.equal(f.includes('silicon'), n.silicon > limit.silicon, id)
    assert.equal(f.includes('mask'), n.mask < limit.mask, id)
  }
  const pass = all.filter((k) => !etch(k).flaws.length).length
  assert.ok(pass > 150 && pass < 1000, '합격 조합 ' + pass)
})
test('식각 숫자: 가운데 조건은 특허 레시피 그대로이고, 글에 적은 숫자가 모형과 같아요', () => {
  assert.deepEqual([dial.p[0], dial.s[0], dial.b[0], dial.o[0], dial.t[0]], [15, 2200, 1800, 20, 270])
  assert.deepEqual([zero.nm.rate, zero.nm.selMask, film.oxide, film.mask, film.hole], [533, 6, 2000, 660, 150])
  for (const k of ['p', 's', 'b', 'o', 't'] as const) assert.ok(amount(k, -2) > 0)
  const n = (t: string) => +t.replace(/,/g, '').match(/\d+/)![0]
  for (const c of checks) assert.equal(n(c.limit), { depth: film.oxide, bow: limit.bow, silicon: limit.silicon, mask: limit.mask }[c.id], c.name)
  for (const s of steps) if (s.kind === 'try') assert.equal(n(s.go.replace(/^. 를 눌러/, '')), amount(s.knob, s.to), s.go)
  const bow = cases.find((c) => c.worn)!
  const why = (c: (typeof cases)[number], i: number) => c.asks[i].options[c.asks[i].answer].join(' ')
  for (const c of [bow, cases.find((c) => c.flaw === 'silicon')!]) assert.match(why(c, 2), new RegExp(`${amount('b', 0).toLocaleString('en-US')} W로`))
  const short = cases.find((c) => c.flaw === 'under')!
  assert.ok(why(short, 1).includes(`${at(short.knobs).nm.sec}초만`) && why(short, 1).includes(`기준은 ${amount('t', 0)}초`) && why(short, 2).includes(`${amount('t', 0)}초로`))
  for (const u of ['nm', '선택비', ...Object.values(dial).map((d) => d[2]).filter((u) => u !== '초')]) assert.ok(units[u], u)
  /* 학생이 외울 글에는 자신 없는 말을 쓰지 않아요 */
  assert.ok(!/교육용 값|산소[^.]*(빨라|느려)져요\./.test(JSON.stringify([steps, knobs, flaws, fields, etchQuiz, wrap])))
})
test('식각 퀴즈: 계산 문제의 정답이 문제에 적힌 숫자로 실제로 나와요', () => {
  const find = (re: RegExp) => [1, 2, 3].flatMap((l) => etchQuiz[l as 1]).find((q) => re.test(q.q)) as { q: string; options: string[]; answer: number; fig?: { table: string[][] } }
  const is = (re: RegExp, v: string) => { const q = find(re); assert.equal(q.options[q.answer], v, q.q) }
  const min = (2000 / 500) * 1.2
  is(/20% 더 깎으려면/, `${Math.floor(min)}분 ${Math.round((min % 1) * 60)}초`)
  is(/선택비가 6이에요/, `${2400 / 6} nm`)
  is(/10\.6으로 올랐어요/, `약 ${Math.round((2400 / 6 - 2400 / 10.6) / 10) * 10} nm`)
  is(/다 뚫린 뒤 48초/, `${((48 / 60) * 500) / 20} nm`)
  const t = find(/얼마나 불룩해졌는지/).fig!.table
  for (const [i, p] of [[1, 0], [2, 2]]) for (const [j, b] of [[1, -1], [2, 1]]) assert.equal(t[i][j], `${at({ p, b }).nm.bow} nm`)
  assert.ok(t[1][0].includes(String(amount('p', 0))) && t[2][0].includes(String(amount('p', 2))) && t[0][1].includes('1,400') && t[0][2].includes('2,200') && amount('b', -1) === 1400 && amount('b', 1) === 2200)
})

/* ── 데이터로 원인 찾기 ── */
/* 정답을 모르고, 화면에 보이는 데이터와 판단 순서만 아는 풀이 */
function solve(x: Set3) {
  const rows = chambers.map((c) => {
    const a = x.lots.filter((l) => l.c === c),
      first = a.find((l) => out(l.v))?.d
    return { c, first, stays: first !== undefined && a.filter((l) => l.d >= first).every((l) => out(l.v)) && a.filter((l) => out(l.v)).length >= 3 }
  })
  const on = rows.filter((r) => r.stays),
    bad = shownLots(x).filter((l) => out(l.v))
  if (on.length === 1) return 0
  if (on.length === 3 && new Set(on.map((r) => r.first)).size === 1 && x.recipe?.d === on[0].first) return 1
  if (!on.length && bad.length && bad.every((l) => outPre(l.pre))) return 2
  return -1
}
test('데이터 문제: 보이는 데이터와 판단 순서만으로 세 상황이 모두 풀려요', () => {
  for (const n of [0, 1, 2] as const) {
    const x = makeSet(n),
      bad = x.lots.filter((l) => out(l.v))
    assert.equal(solve(x), n, dataCases[n].title)
    /* 어디부터 볼지의 정답도 같은 곳을 가리켜요 */
    assert.match(dataCases[n].where.options[dataCases[n].where.answer][0], [/챔버 B/, /식각 조건/, /노광기/][n])
    assert.equal(x.lots.length, 42)
    assert.ok(bad.length >= 3)
    /* 장비·조건 탓이면 식각 전 폭은 모두 정상이에요 */
    assert.equal(x.lots.some((l) => outPre(l.pre)), n === 2)
  }
  /* 함정: 정비한 챔버가 원인은 아니에요 */
  const b = makeSet(1), c = makeSet(2)
  assert.equal(b.service.C[0], '3/9')
  assert.ok(c.lots.filter((l) => l.c === 'A' && !out(l.v)).length > 8 && c.lots.some((l) => l.c !== 'A' && out(l.v)))
  assert.ok(c.lots.every((l) => out(l.v) === (l.scanner === 2)))
  assert.equal(makeSet(0).service.B[1], Math.max(...chambers.map((k) => makeSet(0).service[k][1])))
})
test('데이터 문제: 글에 적은 숫자와 날짜가 데이터와 같고, 지도 무늬가 상황마다 달라요', () => {
  assert.ok(dataCases[0].clues.some(([, t]) => t.includes(String(makeSet(0).service.B[1]))))
  const first = makeSet(1).lots.find((l) => out(l.v))!
  assert.equal(first.d + 2, 10)
  for (const t of [dataCases[1].where.options[1][0], dataCases[1].clues[1][1]]) assert.match(t, /3월 10일/)
  assert.match(dataCases[1].act.options[0][0], /1,800 W/)
  assert.ok(dataCases[2].clues[1][1].includes(String(makeSet(2).lots.filter((l) => out(l.v)).length)))
  const hot = (n: 0 | 1 | 2) => makeSet(n).map.filter((d) => d.v > 155)
  const far = (d: { x: number; y: number }) => Math.hypot(d.x - 6, d.y - 6) / 6.4
  assert.ok(hot(0).every((d) => far(d) > 0.8) && hot(1).length === makeSet(1).map.length && hot(2).every((d) => d.x > 7))
  assert.deepEqual(shapes.map((s) => dies(s.id, 12).some((d) => d.x === 6 && d.y === 6 && d.v > 155)), [true, false, false, true])
})
test('확인 문제: 보기 길이가 비슷하고, 정답과 오답 모두 이유가 있어요', () => {
  const all = [...dataCases.flatMap((c) => [c.where, c.act]), ...checksOf.tune, ...checksOf.link]
  for (const a of all) {
    assert.equal(a.options.length, 3)
    const len = a.options.map(([t]) => t.length)
    assert.ok(Math.max(...len) - Math.min(...len) <= 5, a.options.map(([t]) => t).join(' / '))
    assert.ok(a.options.every(([, w]) => w.length > 12))
  }
  for (const list of [dataCases.map((c) => c.where.answer), dataCases.map((c) => c.act.answer)]) assert.equal(new Set(list).size, 3)
})
test('주제별 학습: 묶음마다 세 줄 정리가 있고, 예전에 풀던 문제를 이어받고, 진행이 홈 카드와 같아요', () => {
  const store = new Map<string, string>()
  ;(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) }
  assert.deepEqual(studyTopics.etch!.map((t) => t.id).filter((x) => x !== 'sheet').sort(), Object.keys(keep).sort())
  for (const k of Object.values(keep)) assert.equal(k.length, 3)
  assert.deepEqual(progressOf('etch', 7), { done: 0, total: 7, unit: '주제', state: 'before', now: '방법과 조건' })
  store.set('semilab.etch.lab', JSON.stringify({ v: 2, marks: [{ step: 2, picks: [1, 0, -1] }, { step: 0, picks: [-1, -1, -1] }], text: '보잉은' }))
  assert.deepEqual(readStudy('etch').pages, { case1: { step: 2, picks: [1, 0, -1] }, wrap: '보잉은' })
  writeStudy('etch', { topic: 'tune', at: { way: 9, tune: 3 }, done: ['way'], pages: {}, first: {}, again: [] })
  assert.deepEqual(progressOf('etch', 7), { done: 1, total: 7, unit: '주제', state: 'on', now: '구멍 완성하기' })
  /* 일곱 주제로 공부하던 기록도 이어져요 */
  store.set('semilab.study.etch', JSON.stringify({ topic: 'flaw', at: { gear: 2, flaw: 7, link: 3 }, done: ['gear', 'material', 'condition', 'measure'], pages: { case2: { step: 1, picks: [2, -1, -1] } } }))
  assert.deepEqual(readStudy('etch'), { topic: 'solve', at: { flaw: 6, solve: 2, link: 3 }, done: ['way', 'tune'], pages: { case2: { step: 1, picks: [2, -1, -1] } }, first: {}, again: [] })
  /* 풀이 예시가 없던 때의 기록은 원인 찾기만 한 칸 뒤로 가요. 처음이던 사람은 예시부터 봐요 */
  for (const [was, now] of [[0, 0], [1, 3], [3, 5], [4, 6]]) {
    store.set('semilab.study.etch', JSON.stringify({ v: 2, topic: 'solve', at: { way: 3, solve: was }, done: ['way'], pages: { wrap: '보잉은' } }))
    assert.deepEqual(readStudy('etch'), { topic: 'solve', at: { way: 4, solve: now }, done: ['way'], pages: { wrap: '보잉은' }, first: {}, again: [] })
    /* 한 번 옮긴 기록은 다시 옮기지 않아요 */
    writeStudy('etch', readStudy('etch'))
    assert.equal(readStudy('etch').at.solve, now)
  }
  store.set('semilab.glb.litho.step', JSON.stringify({ t: 'fab', i: 1, m: 3, n: 5, name: '노광' }))
  assert.deepEqual(progressOf('litho', 5), { done: 4, total: 5, unit: '단계', state: 'on', now: '노광' })
  store.set('semilab.study.etch', '{망가진 기록')
  assert.deepEqual(readStudy('etch').done, [])
})

test('앞뒤 공정: ADI · AEI · 식각 바이어스의 숫자가 그림, 글, 데이터, 문제에서 모두 같아요', () => {
  assert.equal(width.aei - width.adi, width.bias)
  assert.equal(width.aei, film.hole)
  assert.ok(shapeOf.etched.half < shapeOf.photo.half)
  const text = JSON.stringify(scenes.bias)
  for (const t of [`${width.adi} nm`, `${width.aei} nm`, `AEI − ADI = ${signed(width.bias)}`]) assert.ok(text.includes(t), t)
  assert.match(scenes.bias.word, /바이어스 파워와는 다른 말.*\(W\).*\(nm\)/)
  /* 문제: 포토 뒤부터 넓었고, 식각은 기준대로 했어요 */
  const q = checksOf.link[0]
  assert.equal(wide.aei - wide.adi, BIAS)
  assert.ok(outPre(wide.adi) && out(wide.aei))
  assert.match(q.options[q.answer][0], /포토/)
  assert.ok(q.options[q.answer][1].includes(`${wide.adi - width.adi} nm 넓었고`) && q.options[q.answer][1].includes(`${signed(BIAS)}로 기준과 같`))
  /* 데이터 주제의 정상 로트도 같은 만큼 넓어져요 */
  for (const n of [0, 1, 2] as const) {
    const ok = makeSet(n).lots.filter((l) => !outPre(l.pre) && !out(l.v)),
      mean = ok.reduce((a, l) => a + l.pre, 0) / ok.length
    assert.ok(Math.abs(mean - (spec.mid - BIAS)) < 1, n + ' ' + mean)
  }
})
test('앞뒤 공정: 그림이 글과 같고, 장면이 끊기지 않고 이어져요', () => {
  const s = shapeOf
  assert.ok(s.etched.mask < s.photo.mask && s.photo.deep === 0 && s.etched.deep === 1)
  assert.ok(s.bare.mask === 0 && s.bare.crumb > 0 && s.clean.crumb === 0)
  assert.ok(s.dirty.metal === 1 && s.dirty.crumb > 0 && s.dirty.flaw === 1)
  assert.ok(s.filled.over > 0 && s.joined.over === 0 && s.joined.wire === 1 && s.joined.crumb === 0)
  const list = Object.values(scenes)
  for (const [i, x] of list.entries()) if (i) assert.equal(x.from, list[i - 1].tabs.at(-1)![0])
  /* 포토 학습과 같은 말을 써요 */
  const all = JSON.stringify([scenes, fields.strip, checksOf.link, keep.link]),
    litho = JSON.stringify(fabLessons.litho)
  for (const t of ['감광막', '현상', '노광']) assert.ok(all.includes(t) && litho.includes(t), t)
  assert.ok(!/포토레지스트|마스크|PR|식각액/.test(all))
})

test('주제 순서: 어떤 도구나 말도 배우기 전에 먼저 나오지 않아요', () => {
  /* topics.tsx에 놓인 장면의 차례 */
  const text = readFileSync('src/fabscope/etch/topics.tsx', 'utf8').split('export const etchCourse')[1],
    at = (w: string) => {
      const i = text.indexOf(w)
      assert.ok(i > 0, w)
      return i
    },
    order = (...list: string[]) => list.reduce((a, b) => (assert.ok(at(a) < at(b), `${a} → ${b}`), b))
  /* 건식 → 건식 장비 두 가지 → 조건 → 합격 찾기 → 멈출 때(OES) → 재기(CD-SEM, 단면 SEM) → 불량(OES, CD-SEM, 단면 SEM을 골라요) → 폭 비교(ADI, AEI) → 데이터 */
  order("show('way'", "show('gear1'", "tune(['intro'", "tune(['find'", "show('when'", "show('oes'", "show('why'", '...flaws', 'solves[0]', 'solves.slice(1)', "show('bias'", "show('map'", "'wrap'")
  assert.deepEqual([...text.matchAll(/\{ id: '(\w+)', (?:keep|pages)/g)].map((m) => m[1]), studyTopics.etch!.map((t) => t.id))
})

/* ── 찍어서 맞거나 답이 미리 보이지 않는지 ── */
test('찍기 막기: 정답이 가장 길거나 가장 짧은 문제는 3분의 1 이하이고, 정답 위치도 고르게 섞여 있어요', () => {
  assert.ok(asks.length >= 45)
  for (const f of [longest, shortest]) assert.ok(asks.filter(f).length <= asks.length / 3, f.name + ' ' + asks.filter(f).length)
  const main = asks.filter((a) => /원인 찾기|데이터/.test(a.at))
  assert.equal(main.length, 21)
  assert.ok(main.filter(longest).length <= 7)
  for (const a of asks) {
    assert.ok(a.options.length >= 3 && new Set(a.options).size === a.options.length, a.before)
    const len = a.options.map((o) => o.length)
    assert.ok(Math.max(...len) - Math.min(...len) <= 7, a.options.join(' / '))
  }
  for (const i of [0, 1, 2]) assert.ok(asks.filter((a) => a.answer === i).length <= asks.length * 0.45, '정답 위치 ' + i)
})
test('답이 미리 보이지 않기: 문제에 나온 말이 정답에만 있지 않고, 제목과 증상에는 원인이 없어요', () => {
  for (const a of asks) assert.deepEqual(echo(a), [], a.before + ' → ' + a.options[a.answer])
  const cause = /바이어스|산소|압력|식각 시간|소스 파워|감광막|보호막|레시피|조건|노광|포커스|챔버|장비 기록|서서히|조금씩|갑자기|가장자리|한쪽|로트/
  for (const c of [...cases, ...dataCases]) assert.ok(!cause.test(c.title + ' ' + c.symptom), c.title + ' ' + c.symptom)
})
test('원인 찾기: 상관없는 기록은 이유를 설명하고, 원인 찾기 2번에서는 바이어스를 기록에서 찾아요', () => {
  const two = cases[1]
  assert.ok(two.aside && two.aside[1].length > 20 && two.asks[1].options.some(([t, w]) => t.includes('펌프') && /로드 록/.test(w)))
  assert.equal(two.knobs.b, 1)
  assert.ok(!/바이어스/.test(two.title + two.symptom + two.asks[0].q + two.asks[1].q))
})
/* ── 접촉 구멍의 OES ── */
test('OES: 접촉 구멍을 뚫는 글은 빛 신호만으로 단정하지 않아요', () => {
  /* 원인 찾기의 정답과 정리, 불량 카드는 OES와 종점에 기대지 않아요 */
  for (const c of cases) {
    for (const a of c.asks) assert.ok(!/OES|종점|빛/.test(a.options[a.answer].join(' ')), c.title)
    assert.ok(!/OES|종점/.test(c.end + c.symptom))
  }
  assert.ok(!/OES|종점/.test(JSON.stringify(flaws)))
  /* 보기로 나온 OES는 왜 아닌지를 설명해요 */
  for (const c of cases) for (const a of c.asks) for (const [t, w] of a.options) if (/OES/.test(t)) assert.match(w, /빛 신호가 약|빛에 잘 드러나지 않|모양은 알 수 없/)
  /* 퀴즈에서 뚜렷한 OES 그래프를 보여 주면 넓게 깎은 경우라고 적어요 */
  for (const q of [1, 2, 3].flatMap((l) => etchQuiz[l as 1])) {
    if (q.kind === 'choice' && q.fig && 'tool' in q.fig && q.fig.tool === 'oes') assert.match(q.q, /넓은/)
    assert.ok(!/종점/.test(q.q), q.q)
  }
  assert.match(fields.stop.text, /신호가 약하면 정한 시간/)
  assert.match(checksOf.tune[0].options[checksOf.tune[0].answer][0], /정한 시간/)
})

/* ── 끝낸 것과 아는 것 ── */
test('첫 답: 처음 고른 답만 남고, 틀린 문제와 건너뛴 문제만 다시 볼 문제가 돼요', () => {
  const none: Study = { at: {}, done: [], pages: {}, first: {}, again: [] }
  let s = answerFirst(none, 'solve/case2.0', 1, false)
  s = answerFirst(s, 'solve/case2.0', 2, true)
  assert.deepEqual([s.first, s.again], [{ 'solve/case2.0': 1 }, ['solve/case2.0']])
  s = answerFirst(s, 'solve/case2.1', 0, true)
  s = skip(s, 'solve/case2.1')
  assert.deepEqual(s.again, ['solve/case2.0'], '이미 답한 문제는 건너뛴 것이 아니에요')
  s = skip(skip(s, 'way/which'), 'way/which')
  assert.deepEqual([againIn(s, 'way'), againIn(s, 'solve')], [['way/which'], ['solve/case2.0']])
  /* 건너뛴 문제를 나중에 처음 맞히면 빠져요 */
  assert.deepEqual(againIn(answerFirst(s, 'way/which', 1, true), 'way'), [])
  /* 다시 풀어서 맞혀도 첫 답은 그대로예요 */
  const z = settle(s, 'solve/case2.0')
  assert.equal(z.first['solve/case2.0'], 1)
  assert.deepEqual(againIn(z, 'solve'), [])
  /* 저장했다가 읽어도 같고, 망가진 값은 버려요 */
  const store = new Map<string, string>()
  ;(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) }
  writeStudy('etch', s)
  assert.deepEqual([readStudy('etch').first, readStudy('etch').again], [s.first, s.again])
  store.set('semilab.study.etch', JSON.stringify({ v: 3, at: {}, done: [], pages: {}, first: { a: 'x', b: 1 }, again: [1, 'b', 'b'] }))
  assert.deepEqual([readStudy('etch').first, readStudy('etch').again], [{ b: 1 }, ['b']])
})
test('다시 풀기: 보기가 빠짐없이 섞이고, 원래 순서 그대로는 나오지 않아요', () => {
  for (const n of [2, 3]) for (let i = 0; i < 200; i++) {
    const a = shuffle(n)
    assert.deepEqual([...a].sort(), Array.from({ length: n }, (_, x) => x))
    assert.ok(a.some((x, k) => x !== k))
  }
  assert.equal(new Set(Array.from({ length: 300 }, () => shuffle(3).join())).size, 5)
})
test('첫 답 기록은 서버로 보내는 방문 기록에 들어가지 않아요', () => {
  assert.ok(!/semilab\.study|readStudy|studyTopics|againIn/.test(readFileSync('src/visitLog.ts', 'utf8')))
  for (const f of ['Study.tsx', 'progress.ts']) assert.ok(!/fetch\(|supabase|sendBeacon|XMLHttpRequest/i.test(readFileSync('src/fabscope/study/' + f, 'utf8')), f)
})
test('풀이 예시: 숫자가 그림과 같고, 뒤에 나오는 문제의 답이 드러나지 않아요', () => {
  const c = at(example.knobs), text = JSON.stringify([example.ask, example.body, example.steps])
  assert.deepEqual(c.flaws, ['under'])
  assert.equal(c.nm.top, film.hole)
  for (const v of [`${amount('s', -2).toLocaleString('en-US')} W`, `${amount('s', 0).toLocaleString('en-US')} W`, `${c.nm.sec}초`]) assert.ok(text.includes(v), v)
  assert.deepEqual(example.steps.map((x) => x[0]), ['증상', '볼 기록', '원인', '바꿀 조건'])
  assert.ok(!/바이어스|산소|압력|감광막|보호막|포커스|노광/.test(text))
  for (const a of cases) {
    assert.notDeepEqual(a.knobs, example.knobs)
    for (const q of a.asks) assert.ok(!text.includes(q.options[q.answer][0]), q.options[q.answer][0])
  }
})
