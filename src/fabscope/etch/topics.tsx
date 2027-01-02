import type { Course, Page } from '../study/Study.tsx'
import { Compare, Which } from './Compare.tsx'
import { Flaws, Masks, Match, ReadOes, Solve, Sources, Tune, Undercut, WhyMeasure, Wrap, type Mark } from './EtchLab.tsx'
import { DataSolve, dataStart, gaugePics, Glow, Order, Quick, ReadChart, ReadMap, type DataMark } from './DataLab.tsx'
import { cases, flaws, steps, versus } from './course.ts'
import { Link } from './Link.tsx'
import { strip } from './link.ts'
import { checksOf, dataCases, gauges, keep, stop } from './inspect.ts'
/* 식각의 일곱 주제. 이름과 한 줄 소개는 study/progress.ts에 있어요 */
const show = (id: string, node: () => React.ReactNode): Page => ({ id, View: node })
/* 조건 주제는 장비 비교와 확인 문제를 뺀 나머지 걸음 */
const tunes = steps.flatMap((s, i): Page[] => (s.kind === 'gear' || s.kind === 'which' ? [] : [{ id: 'tune' + i, task: s.kind === 'try' || s.kind === 'find', View: (p) => <Tune key={i} at={i} done={p.done} pass={p.pass} again={p.restart} /> }]))
/* 확인 문제: 맞혀야 다음으로 */
const quick = (topic: 'material' | 'measure' | 'link'): Page[] =>
  checksOf[topic].map((c, n, all) => ({
    id: topic + n,
    walk: { last: 0, step: () => 0, ready: (v) => v === c.answer, move: (v) => v },
    View: (p) => <Quick of={c} n={n} count={all.length} pick={typeof p.saved === 'number' ? p.saved : -1} set={p.save} />,
  }))
const fresh: Mark = { step: 0, picks: [-1, -1, -1] }
const markOf = (v: unknown) => ((v as Mark | undefined)?.picks?.length === 3 ? (v as Mark) : fresh)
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
    return <Solve n={n} mark={m} pick={(o) => p.save({ ...m, picks: m.picks.map((x, i) => (i === m.step ? o : x)) })} />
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
  View: (p) => <DataSolve n={n as 0 | 1 | 2} mark={dataOf(p.saved)} save={p.save} />,
}))
export const etchCourse: Course = {
  foot: <Sources />,
  topics: [
    { id: 'gear', keep: keep.gear, pages: [show('gear1', () => <Compare of={versus.tool} />), { id: 'gear2', task: true, View: (p) => <Which pass={p.pass} /> }] },
    {
      id: 'material', keep: keep.material,
      pages: [show('way', () => <Compare key="way" of={versus.way} />), show('si', () => <Compare key="si" of={versus.si} />), show('ox', () => <Compare key="ox" of={versus.ox} />), show('mask', () => <Masks />), ...quick('material')],
    },
    { id: 'condition', keep: keep.condition, pages: tunes },
    {
      id: 'flaw', keep: keep.flaw,
      pages: [...flaws.map((f, i) => show('flaw' + i, () => <Flaws key={i} at={i} />)), show('undercut', () => <Undercut />), { id: 'match', task: true, View: (p) => <Match pass={p.pass} /> }, ...solves, { id: 'wrap', View: (p) => <Wrap text={typeof p.saved === 'string' ? p.saved : ''} write={p.save} /> }],
    },
    {
      id: 'measure', keep: keep.measure,
      pages: [show('why', () => <WhyMeasure />), show('oes', () => <ReadOes />), show('stop', () => <Compare of={stop} pics={[<Glow key="a" weak={false} label={stop.sides[0].alt} />, <Glow key="b" weak label={stop.sides[1].alt} />]} />), show('gauges', () => <Compare of={gauges} pics={gaugePics} />), ...quick('measure')],
    },
    { id: 'link', keep: keep.link, pages: [show('bias', () => <Link key="bias" id="bias" />), show('strip', () => <Link key="strip" id="strip" />), show('ash', () => <Compare of={strip} />), show('fill', () => <Link key="fill" id="fill" />), ...quick('link')] },
    { id: 'data', keep: keep.data, pages: [show('map', () => <ReadMap />), show('chart', () => <ReadChart />), show('order', () => <Order />), ...finds] },
  ],
}
