import React, { useState } from 'react'
import { CdSem, Checks, Figure, Oes, Section, useTop, type Mark } from './EtchLab.tsx'
import { steps } from './course.ts'
import { base, etch } from './model.ts'
import { chambers, day, dies, makeSet, out, outPre, shownLots, signed, spec, type Chamber, type Die, type Lot, type Set3 } from './data.ts'
import { wide, width } from './link.ts'
import { waferPic } from './waferPic.ts'
import { chartTip, dataCases, order, shapes, sheets, trends, type Check, type Sheet } from './inspect.ts'
/* 웨이퍼 지도 · 관리도 · 기록을 읽는 화면. 주황은 한계를 벗어난 것에만 써요 */
const INK = 'var(--et-edge,#4d545e)',
  SOFT = 'var(--et-text,#5b636e)',
  LINE = '#c9ced5',
  HOT = '#f2862b'
const bad = (d: Die) => d.v > spec.high - 1
/* 웨이퍼 사진 위에 벗어난 칩만 칠해요 */
const Wafer = ({ map }: { map: Die[] }) => (
  <>
    <image href={waferPic()} width="320" height="320" />
    {map.filter(bad).map((d) => (
      <rect key={d.x + '-' + d.y} x={17.5 + d.x * 22} y={17.5 + d.y * 22} width="21" height="21" rx="1.5" fill={HOT} fillOpacity=".8" stroke="#a34d08" strokeWidth=".75" />
    ))}
  </>
)
export function WaferMap({ map, label, plain = false }: { map: Die[]; label: string; plain?: boolean }) {
  if (plain) return <svg className="etSvg etMap" viewBox="0 0 320 320" role="img" aria-label={label}><Wafer map={map} /></svg>
  const hot = map.filter(bad)
  /* 크게 보여 줄 칩: 오른쪽 위에 가까운 것 */
  const one = [...map].sort((p, q) => Math.hypot(p.x - 9, p.y - 3) - Math.hypot(q.x - 9, q.y - 3))[0],
    ox = 24 + 18 + one.x * 22,
    oy = 16 + 18 + one.y * 22
  return (
    <svg className="etSvg etMap" viewBox="0 0 600 352" role="img" aria-label={label}>
      <g transform="translate(24 16)"><Wafer map={map} /></g>
      {/* 칩 하나를 크게 */}
      <path d={`M${ox + 20} ${oy}L420 40M${ox + 20} ${oy + 20}L420 156`} stroke={SOFT} strokeWidth="1.25" strokeDasharray="4 4" fill="none" />
      <rect x={ox} y={oy} width="20" height="20" fill="none" stroke="var(--et-edge,#14181d)" strokeWidth="2" />
      <svg x="420" y="40" width="116" height="116" viewBox={`${18 + one.x * 22} ${18 + one.y * 22} 20 20`}>
        <image href={waferPic()} width="320" height="320" />
        {bad(one) && <rect x={18 + one.x * 22} y={18 + one.y * 22} width="20" height="20" fill={HOT} fillOpacity=".62" />}
      </svg>
      <rect x="420" y="40" width="116" height="116" rx="4" fill="none" stroke="var(--et-edge,#14181d)" strokeWidth="2" />
      <g fontSize="15" fill="var(--et-edge,#22272e)">
        <text x="420" y="182" fontWeight="600">네모 하나가 칩 하나</text>
        <text x="420" y="204" fill={SOFT} fontSize="14">칩마다 구멍 폭을 재요</text>
        <rect x="420" y="240" width="16" height="16" rx="3" fill="#7d8794" /><text x="446" y="253">정상 {map.length - hot.length}개</text>
        <rect x="420" y="268" width="16" height="16" rx="3" fill={HOT} /><text x="446" y="281">한계 벗어남 {hot.length}개</text>
      </g>
    </svg>
  )
}
/** 챔버별 관리도. 한 줄에 챔버 하나, 같은 날짜가 세로로 맞아요 */
export function Chart({ lots, only, label }: { lots: Lot[]; only?: Chamber; label: string }) {
  const rows = only ? [only] : [...chambers],
    H = only ? 232 : 96,
    X = (d: number) => 132 + d * 34
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={label}>
      <rect width="600" height="352" fill="var(--et-bg,#fff)" />
      {rows.map((c, i) => {
        const top = only ? 48 : 16 + i * 104,
          Y = (v: number) => top + H - ((Math.max(140, Math.min(168, v)) - 140) / 28) * H,
          p = lots.filter((l) => l.c === c)
        return (
          <g key={c}>
            <rect x={X(-0.5)} y={Y(spec.high)} width={X(13.5) - X(-0.5)} height={Y(spec.low) - Y(spec.high)} fill="#2f9e6a" fillOpacity=".1" />
            {only && <text x={X(-0.5) + 10} y={Y(spec.low) - 10} fontSize="14" fill="#2b8a5c" fontWeight="600">정상 범위</text>}
            <path d={`M${X(-0.5)} ${Y(spec.high)}H${X(13.5)}M${X(-0.5)} ${Y(spec.low)}H${X(13.5)}`} stroke={SOFT} strokeWidth="1.25" strokeDasharray="6 4" opacity=".7" />
            <path d={'M' + p.map((l) => `${X(l.d)} ${Y(l.v).toFixed(1)}`).join('L')} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            {p.map((l) => (
              <circle key={l.d} cx={X(l.d)} cy={Y(l.v)} r={out(l.v) ? 6 : 3.5} fill={out(l.v) ? HOT : INK} stroke="#fff" strokeWidth="1.5">
                <title>{`${day(l.d)} 챔버 ${c}: ${l.v} nm`}</title>
              </circle>
            ))}
            <g fontSize="13" fill={SOFT} className="etAxis">
              {!only && (
                <text x="8" y={Y(150) + 5} fill="var(--et-edge,#22272e)" fontWeight="600">
                  챔버 {c}
                </text>
              )}
              <text x="108" y={Y(spec.high) + 5} textAnchor="end">{only ? '위 한계 ' : ''}{spec.high}</text>
              <text x="108" y={Y(spec.low) + 5} textAnchor="end">{only ? '아래 한계 ' : ''}{spec.low}</text>
            </g>
          </g>
        )
      })}
      <g fontSize="13" fill={SOFT} className="etAxis">
        {[0, 4, 8, 13].map((d) => (
          <text key={d} x={X(d)} y="340" textAnchor="middle">{day(d)}</text>
        ))}
        {only && <text x="16" y="28">구멍 윗폭 (nm)</text>}
      </g>
    </svg>
  )
}
const Table = ({ head, rows, name }: { head: string[]; rows: { cells: React.ReactNode[]; hot?: number[] }[]; name: string }) => (
  <table className="etRecord" aria-label={name}>
    <thead>
      <tr>
        {head.map((h) => (
          <th key={h} scope="col">
            {h}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((r, i) => (
        <tr key={i}>
          {r.cells.map((c, j) => (
            <td key={j} data-hot={r.hot?.includes(j) || undefined}>
              {c}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
)
const ToolLog = ({ set }: { set: Set3 }) => (
  <div className="etPaper">
    <Table name="챔버별 정비 기록" head={['챔버', '마지막 정비', '포커스 링을 쓴 시간']} rows={chambers.map((c) => ({ cells: [c, set.service[c][0], <span className="etBar" key="b"><i style={{ width: `${set.service[c][1] / 6}%` }} /><b>{set.service[c][1]}시간</b></span>] }))} />
    <dl>
      <dt>식각 레시피</dt>
      <dd>{set.recipe ? `${day(set.recipe.d)}에 바뀜. ${set.recipe.text}` : '바뀐 것 없음'}</dd>
      <dt>측정 장비 점검</dt>
      <dd>이상 없음</dd>
    </dl>
  </div>
)
const LotLog = ({ set }: { set: Set3 }) => (
  <div className="etPaper">
    <Table name="로트 기록" head={['로트', '날짜', '챔버', '노광기', '식각 전(ADI)', '식각 후(AEI)']} rows={shownLots(set).map((l) => ({ cells: [l.id, day(l.d), l.c, l.scanner + '호', l.pre + ' nm', l.v + ' nm'], hot: [...(outPre(l.pre) ? [4] : []), ...(out(l.v) ? [5] : [])] }))} />
  </div>
)
/** 지도 읽기: 무늬 넷을 눌러 비교해요 */
export function ReadMap() {
  const [at, set] = useState(0),
    s = shapes[at]
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Figure tag="웨이퍼 지도" sub="웨이퍼를 위에서 내려다본 모습">
          <WaferMap map={dies(s.id, 12)} label={`웨이퍼 지도. ${s.mean}`} />
        </Figure>
        <div className="etPick" role="group" aria-label="무늬 고르기">
          {shapes.map((x, i) => (
            <button key={x.id} aria-pressed={i === at} onClick={() => set(i)}>
              <WaferMap map={dies(x.id, 12)} label="" plain />
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <div className="etRight" aria-live="polite">
        <small>웨이퍼 지도 읽기</small>
        <h3>{s.name}</h3>
        <p className="etMean">{s.mean}</p>
        <p className="etWord">{s.look}</p>
        <dl className="etFacts">
          <div>
            <dt>먼저 볼 것</dt>
            <dd>
              <b>{s.first}</b>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
/** 관리도 읽기: 갑자기 튐과 서서히 밀림 */
export function ReadChart() {
  const [at, set] = useState(0),
    t = trends[at],
    lots = makeSet(at === 0 ? 1 : 0).lots
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Figure tag="관리도(SPC)" sub="하루에 한 묶음씩 잰 구멍 폭" note={chartTip}>
          <Chart lots={lots} only={at === 0 ? 'A' : 'B'} label={`관리도. ${t.mean}`} />
        </Figure>
      </div>
      <div className="etRight" aria-live="polite">
        <small>관리도 읽기</small>
        <div className="etSeg" data-two="" role="group" aria-label="모양 고르기">
          {trends.map((x, i) => (
            <button key={x.id} aria-pressed={i === at} onClick={() => set(i)}>
              {x.name}
            </button>
          ))}
        </div>
        <p className="etMean">{t.mean}</p>
        <p className="etWord">{t.look}</p>
        <dl className="etFacts">
          <div>
            <dt>먼저 볼 것</dt>
            <dd>
              <b>{t.first}</b>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
/* 이상이 나타난 모습: 한 챔버, 모든 챔버, 특정 로트, 가장자리 */
const Sign = ({ n }: { n: number }) => (
  <svg viewBox="0 0 96 64" width="96" height="64" aria-hidden="true">
    {n === 3 ? (
      <svg x="18" y="2" width="60" height="60" viewBox="0 0 320 320"><Wafer map={dies('edge', 12)} /></svg>
    ) : n === 2 ? (
      [0, 1, 2, 3].map((i) => {
        const hot = i === 2
        return (
          <g key={i} transform={`translate(${4 + i * 23} 18)`}>
            <path d="M5 0h9v4h-9z" fill="#8c929b" /><rect y="3" width="19" height="25" rx="3" fill={hot ? HOT : '#c9d0d8'} />
            {[0, 1, 2, 3].map((k) => <path key={k} d={`M3 ${9 + k * 5}h13`} stroke={hot ? '#a34d08' : '#7d8794'} strokeWidth="1.5" />)}
          </g>
        )
      })
    ) : (
      ['A', 'B', 'C'].map((c, i) => {
        const hot = n === 1 || i === 1
        return (
          <g key={c} transform={`translate(${3 + i * 31} 10)`}>
            <rect width="28" height="44" rx="4" fill={hot ? HOT : '#c9d0d8'} /><rect x="4" y="5" width="20" height="14" rx="2" fill={hot ? '#a34d08' : '#7d8794'} /><path d="M6 33h16" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <text x="14" y="29" textAnchor="middle" fontSize="9" fontWeight="700" fill={hot ? '#3a1c04' : '#3f4854'}>{c}</text>
          </g>
        )
      })
    )}
  </svg>
)
/** 판단 순서 */
export const Order = () => (
  <div className="etVersus" ref={useTop<HTMLDivElement>()}>
    <small>{order.title}</small>
    <h3>{order.ask}</h3>
    <p>{order.body}</p>
    <dl className="etOrder">
      {order.rows.map(([see, go, why], i) => (
        <div key={see}>
          <dt><Sign n={i} />{see}</dt>
          <dd>
            <b>{go}</b>
            <span>{why}</span>
          </dd>
        </div>
      ))}
    </dl>
  </div>
)
/** 빛 기록 두 가지: 뚜렷한 신호와 약한 신호 */
export function Glow({ weak, label, end }: { weak: boolean; label: string; /** 다 깎인 때를 표시해요. 실제 화면에는 없어서 답을 맞힌 뒤에만 보여 줘요 */ end: boolean }) {
  const Y = (u: number) => {
      const fall = 1 / (1 + Math.exp((u - 0.68) * 34)),
        shake = weak ? 3.2 * Math.sin(u * 61) + 2.6 * Math.sin(u * 97 + 1) + 1.6 * Math.sin(u * 151) : 1.1 * Math.sin(u * 61)
      return 92 + (weak ? 12 : 150) * (1 - fall) + shake
    },
    line = 'M' + Array.from({ length: 161 }, (_, i) => `${(56 + i * 3.25).toFixed(1)} ${Y(i / 160).toFixed(1)}`).join('L')
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={label}>
      <rect width="600" height="352" fill="var(--et-bg,#fff)" />
      <path d="M56 40V296H584" fill="none" stroke={LINE} strokeWidth="1.5" />
      {end && <path d="M410 64V296" stroke={SOFT} strokeWidth="1.25" strokeDasharray="6 4" />}
      <path d={line} fill="none" stroke="var(--et-edge,#22272e)" strokeWidth="3" strokeLinejoin="round" />
      <g fontSize="16" fill={SOFT}>
        <text x="56" y="28">빛의 세기</text>
        <text x="584" y="324" textAnchor="end">시간</text>
        {end && <text x="410" y="324" textAnchor="middle" fill="var(--et-edge,#22272e)" fontWeight="600">다 깎인 때</text>}
      </g>
    </svg>
  )
}
/** 주제 끝의 확인 문제 하나 */
export function Quick({ of, n, count, pick, set, order }: { of: Check; n: number; count: number; pick: number; set: (i: number) => void; order?: number[] }) {
  const right = pick === of.answer
  return (
    <div className="etGrid" data-one={of.fig ? undefined : ''} ref={useTop<HTMLDivElement>()}>
      {of.fig === 'widths' ? (
        <div className="etLeft">
          <Figure tag="폭 측정 기록" sub="구멍의 윗폭">
            <div className="etPaper" data-short="">
              <Table name="폭 측정 기록" head={['잰 때', '기준', '이 로트']} rows={[{ cells: ['포토 뒤(ADI)', `${width.adi} nm`, `${wide.adi} nm`], hot: [2] }, { cells: ['식각 뒤(AEI)', `${width.aei} nm`, `${wide.aei} nm`], hot: [2] }, { cells: ['식각 바이어스', signed(width.bias), signed(wide.aei - wide.adi)] }]} />
            </div>
          </Figure>
        </div>
      ) : of.fig && (
        <div className="etLeft">
          <Figure tag="OES" sub="플라즈마 빛을 읽는 장치">
            <Glow weak end={right} label={right ? '빛이 아주 조금만 떨어진 기록. 다 깎인 때가 표시돼 있어요' : '빛이 조금씩 흔들리는 기록'} />
          </Figure>
        </div>
      )}
      <div className="etRight">
        <small>
          확인 문제{count > 1 && ` ${n + 1} / ${count}`}
        </small>
        <h3>{of.q}</h3>
        <Choices options={of.options} pick={pick} right={right} set={set} order={order} />
      </div>
    </div>
  )
}
/* 보기. 맞힌 뒤에는 다른 보기가 왜 아닌지도 함께 보여요 */
const Choices = ({ options, pick, right, set, order }: { options: [string, string][]; pick: number; right: boolean; set: (i: number) => void; /** 다시 풀 때 섞은 보기 순서 */ order?: number[] }) => (
  <div className="etOptions">
    {(order ?? options.map((_, i) => i)).map((i) => [...options[i], i] as const).map(([t, why, i]) => (
      <React.Fragment key={t}>
        <button aria-pressed={pick === i} data-right={(right && pick === i) || undefined} disabled={right && pick !== i} onClick={() => set(i)}>
          {t}
        </button>
        {pick === i ? (
          <p role="status">
            <b>{right ? '맞아요.' : '다시 골라 보세요.'}</b> {why}
          </p>
        ) : (
          right && <p>{why}</p>
        )}
      </React.Fragment>
    ))}
  </div>
)
/** 합격 조건 찾기의 원인 고르기만 다시 풀 때 */
export function FindAgain({ at, pick, set, order }: { at: number; pick: number; set: (i: number) => void; order: number[] }) {
  const s = steps[at]
  if (s.kind !== 'find') return null
  const k = { ...base, ...s.start },
    c = etch(k)
  return (
    <div className="etGrid" data-find ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Figure tag="산화막 식각 단면" sub="점선은 합격한 모양">
          <Section k={k} ghost mark={c.flaws} />
        </Figure>
        <Checks c={c} />
      </div>
      <div className="etRight">
        <small>합격 조건 찾기</small>
        <h3>{s.ask}</h3>
        <Choices options={s.options} pick={pick} right={pick === s.answer} set={set} order={order} />
      </div>
    </div>
  )
}
/** 데이터 문제 하나만 다시 풀 때. 데이터는 네 가지 모두 열어 볼 수 있어요 */
export function DataAgain({ n, step, pick, set, order }: { n: 0 | 1 | 2; step: 1 | 2; pick: number; set: (i: number) => void; order: number[] }) {
  const [at, show] = useState<Sheet>('map')
  return (
    <DataSolve
      n={n}
      order={order}
      mark={{ step, picks: step === 1 ? [pick, -1] : [-1, pick], open: [], at }}
      save={(m) => {
        if (m.at && m.at !== at) show(m.at)
        else if (m.picks[step - 1] !== pick) set(m.picks[step - 1])
      }}
    />
  )
}
/* 대시보드 칸의 작은 그림. 열어 보기 전에는 내용 없이 모양만 보여 줘요 */
function Peek({ id, set }: { id: Sheet; set: Set3 | null }) {
  if (id === 'map') return <svg viewBox="0 0 320 128" aria-hidden="true"><svg x="96" width="128" height="128" viewBox="0 0 320 320"><Wafer map={set?.map ?? []} /></svg></svg>
  if (id === 'spc')
    return (
      <svg viewBox="0 0 320 128" aria-hidden="true">
        <rect x="8" y="42" width="304" height="52" fill="#2f9e6a" fillOpacity=".1" />
        <path d="M8 42H312M8 94H312" stroke={SOFT} strokeDasharray="5 4" opacity=".7" />
        {set ? (
          chambers.map((c) => {
            const p = set.lots.filter((l) => l.c === c),
              Y = (v: number) => 94 - ((v - 144) / 12) * 52
            return <g key={c}><path d={'M' + p.map((l) => `${18 + l.d * 22} ${Y(l.v)}`).join('L')} fill="none" stroke={INK} strokeWidth="1.75" />{p.filter((l) => out(l.v)).map((l) => <circle key={l.d} cx={18 + l.d * 22} cy={Y(l.v)} r="4" fill={HOT} />)}</g>
          })
        ) : (
          <path d="M18 68H304" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
        )}
      </svg>
    )
  return (
    <svg viewBox="0 0 320 128" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => {
        const l = id === 'lot' && set ? shownLots(set)[i] : null,
          hot = !!l && (out(l.v) || outPre(l.pre)),
          used = id === 'tool' && set && i < 3 ? set.service[chambers[i]][1] / 600 : 0
        return (
          <g key={i} transform={`translate(8 ${14 + i * 28})`}>
            <path d="M0 22H304" stroke={LINE} />
            {id === 'tool' && i === 3 ? null : <><rect width="44" height="10" rx="5" fill={LINE} /><rect x="76" width="68" height="10" rx="5" fill={LINE} /><rect x="176" width="128" height="10" rx="5" fill={hot ? HOT : LINE} opacity={id === 'tool' ? 0.5 : 1} />{used > 0 && <rect x="176" width={128 * used} height="10" rx="5" fill={INK} />}</>}
          </g>
        )
      })}
    </svg>
  )
}
/** 데이터로 원인 찾기. picks는 [어디부터 볼지, 먼저 할 일], open은 열어 본 데이터를 연 차례대로 */
export type DataMark = Mark & { open: Sheet[]; at?: Sheet }
export const dataStart: DataMark = { step: 0, picks: [-1, -1], open: [] }
export function DataSolve({ n, mark, save, order }: { n: 0 | 1 | 2; mark: DataMark; save: (m: DataMark) => void; order?: number[] }) {
  const c = dataCases[n],
    set = React.useMemo(() => makeSet(n), [n]),
    now = mark.at ?? null,
    sheet = sheets.find((s) => s.id === now),
    ask = mark.step === 1 ? c.where : mark.step === 2 ? c.act : null,
    pick = ask ? mark.picks[mark.step - 1] : -1,
    left = sheets.filter((s) => !mark.open.includes(s.id))
  const show = (id: Sheet) => save({ ...mark, at: id, open: mark.open.includes(id) ? mark.open : [...mark.open, id] })
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        {sheet ? (
          <>
            <div className="etTabs" role="group" aria-label="볼 데이터 고르기">
              <button type="button" aria-label="대시보드로" onClick={() => save({ ...mark, at: undefined })}>
                <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
              </button>
              {sheets.map((s) => (
                <button key={s.id} type="button" aria-pressed={now === s.id} onClick={() => show(s.id)}>{s.name}</button>
              ))}
            </div>
            <Figure tag={sheet.name} sub={now === 'map' || now === 'spc' ? c.what : now === 'tool' ? '챔버 A·B·C' : '이상한 로트와 정상 로트'} note={sheet.hint}>
              {now === 'map' ? <WaferMap map={set.map} label="이상한 로트의 웨이퍼 지도" /> : now === 'spc' ? <Chart lots={set.lots} label="챔버별 관리도" /> : now === 'tool' ? <ToolLog set={set} /> : <LotLog set={set} />}
            </Figure>
          </>
        ) : (
          <div className="etDash" role="group" aria-label="볼 데이터 고르기">
            <p><b>식각 모니터링</b><span>3월 15일 · 챔버 A B C</span></p>
            {sheets.map((s) => {
              const seen = mark.open.includes(s.id)
              return (
                <button key={s.id} type="button" data-seen={seen || undefined} onClick={() => show(s.id)}>
                  <b>{s.name}</b>
                  <span>{s.tell}</span>
                  <Peek id={s.id} set={seen ? set : null} />
                </button>
              )
            })}
          </div>
        )}
      </div>
      <div className="etRight">
        <small>
          데이터로 원인 찾기 · {['데이터 보기', '어디부터', '할 일', '정리'][mark.step]}
        </small>
        <h3>{c.title}</h3>
        {mark.step === 0 && (
          <>
            <p>{c.symptom}</p>
            <h4>데이터를 하나씩 열어 단서를 모아 보세요</h4>
            <p className="etSeen" role="status">
              {mark.open.length === 0 ? '무엇을 먼저 볼지 직접 골라요.' : left.length ? `${mark.open.length}개 열었어요. 부족하면 더 열어 보고, 알 것 같으면 다음으로 가요.` : '모두 열어 봤어요. 이제 원인을 골라 보세요.'}
            </p>
          </>
        )}
        {ask && (
          <>
            <h4>{mark.step === 1 ? '어디부터 확인할까요?' : '무엇을 먼저 할까요?'}</h4>
            <Choices options={ask.options} pick={pick} right={pick === ask.answer} order={order} set={(i) => save({ ...mark, picks: mark.picks.map((x, j) => (j === mark.step - 1 ? i : x)) })} />
          </>
        )}
        {mark.step === 3 && (
          <>
            <p>{c.end}</p>
            <dl className="etSum">
              <dt>결정적인 단서</dt>
              {c.clues.map(([s, t]) => (
                <dd key={s}>
                  {sheets.find((x) => x.id === s)!.name}: {t}
                </dd>
              ))}
              <dt>원인</dt>
              <dd>{c.cause}</dd>
              <dt>먼저 할 일</dt>
              <dd>{c.act.options[c.act.answer][0]}</dd>
            </dl>
          </>
        )}
      </div>
    </div>
  )
}
