import type { Ask, Course, Page } from '../study/Study.tsx'
import { Compare, Field, Which } from './Compare.tsx'
import { Example, Flaws, Opening, ReadOes, Solve, Sources, Tune, Undercut, Walk3, WhenStop, WhyMeasure, type Mark } from './EtchLab.tsx'
import { DataAgain, DataSolve, dataStart, FindAgain, Order, Quick, ReadChart, ReadMap, type DataMark } from './DataLab.tsx'
import { Link } from './Link.tsx'
import { Sheet } from './Sheet.tsx'
import { cases, flaws, steps, versus, which } from './course.ts'
import type { FieldId } from './field.ts'
import { checksOf, dataCases, keep } from './inspect.ts'
/* 식각의 여섯 묶음과 한 장 정리. 이름과 한 줄 소개는 study/progress.ts에 있어요.
   "현업에서는" 한 칸은 그 내용을 배우는 장면의 맨 아래에만 붙어요 */
const show = (id: string, node: () => React.ReactNode, field?: FieldId): Page => ({
  id,
  View: () => (
    <>
      {node()}
      {field && <Field id={field} />}
    </>
  ),
})
/* 조건 장면. 산소와 바이어스는 직접 바꿔 본 다음에 현업 이야기를 붙여요 */
const after: Partial<Record<string, FieldId>> = { o: 'ox', b: 'mask' }
const tune = (kinds: string[]) =>
  steps.flatMap((s, i): Page[] =>
    kinds.includes(s.kind)
      ? [
          {
            id: 'step' + i,
            task: s.kind === 'try' || s.kind === 'find',
            ask: s.kind === 'find' ? 'tune/find' + i : undefined,
            View: (p) => (
              <>
                <Tune key={i} at={i} done={p.done} pass={p.pass} again={p.restart} answer={(o) => p.answer('tune/find' + i, o)} />
                {s.kind === 'try' && p.done && after[s.knob] && <Field id={after[s.knob]!} />}
              </>
            ),
          },
        ]
      : [],
  )
/* 확인 문제: 맞혀야 다음으로 */
const quick = (topic: 'tune' | 'link'): Page[] =>
  checksOf[topic].map((c, n, all) => ({
    id: 'check-' + topic + n,
    walk: { last: 0, step: () => 0, ready: (v) => v === c.answer, move: (v) => v },
    View: (p) => {
      const pick = typeof p.saved === 'number' ? p.saved : -1
      return (
        <Quick
          of={c}
          n={n}
          count={all.length}
          pick={pick}
          set={(o) => {
            if (pick < 0) p.answer(topic + '/check' + n, o)
            p.save(o)
          }}
        />
      )
    },
  }))
/* 조건 정하기 → 멈출 때 찾기 → 다 깎은 뒤 재기 */
const on = (at: 0 | 1 | 2, pages: Page[]) => pages.map((g): Page => ({ ...g, View: (p) => <><Walk3 at={at} />{g.View(p)}</> }))
const opening = (id: Parameters<typeof Opening>[0]['id']) => show('open-' + id, () => <Opening id={id} />)
const fresh: Mark = { step: 0, picks: [-1, -1, -1] }
const markOf = (v: unknown) => ((v as Mark | undefined)?.picks?.length === 3 ? (v as Mark) : fresh)
const caseId = (n: number, step: number) => (n ? 'solve' : 'flaw') + `/case${n + 1}.${step}`
const solves: Page[] = cases.map((c, n) => ({
  id: 'case' + (n + 1),
  walk: {
    last: 3,
    step: (v) => markOf(v).step,
    ready: (v) => markOf(v).step >= 3 || markOf(v).picks[markOf(v).step] === c.asks[markOf(v).step].answer,
    move: (v, step) => ({ ...markOf(v), step }),
  },
  View: (p) => {
    const m = markOf(p.saved)
    return (
      <Solve
        n={n}
        mark={m}
        pick={(o) => {
          /* 예전에 이미 고른 답이 있으면 그 답이 첫 답인지 알 수 없어서 남기지 않아요 */
          if (m.picks[m.step] < 0) p.answer(caseId(n, m.step), o)
          p.save({ ...m, picks: m.picks.map((x, i) => (i === m.step ? o : x)) })
        }}
      />
    )
  },
}))
const dataOf = (v: unknown) => (Array.isArray((v as DataMark | undefined)?.open) ? (v as DataMark) : dataStart)
const finds: Page[] = dataCases.map((c, n) => ({
  id: 'data' + (n + 1),
  walk: {
    last: 3,
    step: (v) => dataOf(v).step,
    /* 데이터를 둘 이상 열어 봐야 원인을 고를 수 있어요 */
    ready: (v) => dataOf(v).step >= 3 || (dataOf(v).step === 0 ? dataOf(v).open.length >= 2 : dataOf(v).picks[dataOf(v).step - 1] === (dataOf(v).step === 1 ? c.where : c.act).answer),
    move: (v, step) => ({ ...dataOf(v), step }),
  },
  View: (p) => {
    const m = dataOf(p.saved)
    return (
      <DataSolve
        n={n as 0 | 1 | 2}
        mark={m}
        save={(v) => {
          const i = m.step - 1
          if (i >= 0 && i < 2 && m.picks[i] < 0 && v.picks[i] >= 0) p.answer(`data/data${n + 1}.${i + 1}`, v.picks[i])
          p.save(v)
        }}
      />
    )
  },
}))
/* ── 다시 풀 수 있는 문제 ── 조건 예상은 틀려 보라고 묻는 것이라 세지 않아요 */
const pickOf = (step: number, pick: number) => [0, 1, 2].map((i) => (i === step ? pick : -1))
const askWhich: Ask = { id: 'way/which', answer: which.answer, size: versus.tool.sides.length, View: (p) => <Which choose={p.set} order={p.order} /> }
const askFind: Ask[] = steps.flatMap((s, i) => (s.kind === 'find' ? [{ id: 'tune/find' + i, answer: s.answer, size: s.options.length, View: (p) => <FindAgain at={i} {...p} /> }] : []))
const askQuick = (topic: 'tune' | 'link'): Ask[] => checksOf[topic].map((c, n) => ({ id: topic + '/check' + n, answer: c.answer, size: c.options.length, View: (p) => <Quick of={c} n={0} count={1} {...p} /> }))
const askCase = (from: number, to: number): Ask[] =>
  cases.slice(from, to).flatMap((c, i) => c.asks.map((a, step): Ask => ({ id: caseId(from + i, step), answer: a.answer, size: a.options.length, View: (p) => <Solve n={from + i} mark={{ step, picks: pickOf(step, p.pick) }} pick={p.set} order={p.order} /> })))
const askData: Ask[] = dataCases.flatMap((c, n) => ([c.where, c.act] as const).map((a, i): Ask => ({ id: `data/data${n + 1}.${i + 1}`, answer: a.answer, size: a.options.length, View: (p) => <DataAgain n={n as 0 | 1 | 2} step={(i + 1) as 1 | 2} {...p} /> })))
export const etchCourse: Course = {
  foot: <Sources />,
  topics: [
    { id: 'way', keep: keep.way, asks: [askWhich], pages: [opening('way'), show('way', () => <Compare key="way" of={versus.way} />, 'way'), show('gear1', () => <Compare key="tool" of={versus.tool} />, 'tool'), { id: 'gear2', task: true, ask: 'way/which', View: (p) => <Which pass={p.pass} choose={(i) => p.answer('way/which', i)} /> }, ...tune(['intro', 'try'])] },
    { id: 'tune', keep: keep.tune, asks: [...askFind, ...askQuick('tune')], pages: [opening('tune'), ...on(0, tune(['find', 'free'])), ...on(1, [show('when', () => <WhenStop />), show('oes', () => <ReadOes />, 'stop'), ...quick('tune')]), ...on(2, [show('why', () => <WhyMeasure />, 'gauge')])] },
    { id: 'flaw', keep: keep.flaw, asks: askCase(0, 1), pages: [opening('flaw'), ...flaws.map((f, i) => show('flaw' + i, () => <Flaws key={i} at={i} />)), show('undercut', () => <Undercut />, 'si'), solves[0]] },
    { id: 'solve', keep: keep.solve, asks: askCase(1, cases.length), pages: [opening('solve'), show('example', () => <Example />), ...solves.slice(1)] },
    { id: 'link', keep: keep.link, asks: askQuick('link'), pages: [opening('link'), show('bias', () => <Link key="bias" id="bias" />), show('strip', () => <Link key="strip" id="strip" />, 'strip'), show('fill', () => <Link key="fill" id="fill" />), ...quick('link')] },
    { id: 'data', keep: keep.data, asks: askData, pages: [opening('data'), show('map', () => <ReadMap />), show('chart', () => <ReadChart />), show('order', () => <Order />, 'order'), ...finds] },
    { id: 'sheet', pages: [{ id: 'wrap', View: (p) => <Sheet text={typeof p.saved === 'string' ? p.saved : ''} write={p.save} /> }] },
  ],
}
