import type { Course, Page } from '../study/Study.tsx'
import { Compare, Field, Which } from './Compare.tsx'
import { Flaws, ReadOes, Solve, Sources, Tune, Undercut, WhyMeasure, type Mark } from './EtchLab.tsx'
import { DataSolve, dataStart, Order, Quick, ReadChart, ReadMap, type DataMark } from './DataLab.tsx'
import { Link } from './Link.tsx'
import { Sheet } from './Sheet.tsx'
import { cases, flaws, steps, versus } from './course.ts'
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
            View: (p) => (
              <>
                <Tune key={i} at={i} done={p.done} pass={p.pass} again={p.restart} />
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
    { id: 'way', keep: keep.way, pages: [show('way', () => <Compare key="way" of={versus.way} />, 'way'), show('gear1', () => <Compare key="tool" of={versus.tool} />, 'tool'), { id: 'gear2', task: true, View: (p) => <Which pass={p.pass} /> }, ...tune(['intro', 'try'])] },
    { id: 'tune', keep: keep.tune, pages: [...tune(['find', 'free']), show('why', () => <WhyMeasure />, 'gauge'), show('oes', () => <ReadOes />, 'stop'), ...quick('tune')] },
    { id: 'flaw', keep: keep.flaw, pages: [...flaws.map((f, i) => show('flaw' + i, () => <Flaws key={i} at={i} />)), show('undercut', () => <Undercut />, 'si'), solves[0]] },
    { id: 'solve', keep: keep.solve, pages: solves.slice(1) },
    { id: 'link', keep: keep.link, pages: [show('bias', () => <Link key="bias" id="bias" />), show('strip', () => <Link key="strip" id="strip" />, 'strip'), show('fill', () => <Link key="fill" id="fill" />), ...quick('link')] },
    { id: 'data', keep: keep.data, pages: [show('map', () => <ReadMap />), show('chart', () => <ReadChart />), show('order', () => <Order />, 'order'), ...finds] },
    { id: 'sheet', pages: [{ id: 'wrap', View: (p) => <Sheet text={typeof p.saved === 'string' ? p.saved : ''} write={p.save} /> }] },
  ],
}
