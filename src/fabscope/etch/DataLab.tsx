import React, { useState } from 'react'
import { CdSem, Figure, Oes, Section, useTop, type Mark } from './EtchLab.tsx'
import { Field } from './Compare.tsx'
import { base } from './model.ts'
import { chambers, day, dies, makeSet, out, outPre, shownLots, signed, spec, type Chamber, type Die, type Lot, type Set3 } from './data.ts'
import { wide, width } from './link.ts'
import { chartTip, dataCases, order, shapes, sheets, trends, type Check, type Sheet } from './inspect.ts'
/* 웨이퍼 지도 · 관리도 · 기록을 읽는 화면. 주황은 한계를 벗어난 것에만 써요 */
const INK = '#4d545e',
  SOFT = '#5b636e',
  LINE = '#c9ced5',
  HOT = '#f2862b'
export function WaferMap({ map, label, plain = false }: { map: Die[]; label: string; plain?: boolean }) {
  return (
    <svg className="etSvg etMap" viewBox={plain ? '0 0 240 240' : '0 0 600 352'} role="img" aria-label={label}>
      <g transform={plain ? 'translate(8 8) scale(.7)' : 'translate(140 16)'}>
        <circle cx="160" cy="160" r="159" fill="#f4f5f7" stroke={LINE} strokeWidth="1.5" />
        {map.map((d) => (
          <rect key={d.x + '-' + d.y} x={18 + d.x * 22} y={18 + d.y * 22} width="20" height="20" rx="2" fill={d.v > spec.high - 1 ? HOT : '#c3c9d0'} />
        ))}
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
      <rect width="600" height="352" fill="#fff" />
      {rows.map((c, i) => {
        const top = only ? 48 : 16 + i * 104,
          Y = (v: number) => top + H - ((Math.max(140, Math.min(168, v)) - 140) / 28) * H,
          p = lots.filter((l) => l.c === c)
        return (
          <g key={c}>
            <path d={`M${X(-0.5)} ${Y(spec.high)}H${X(13.5)}M${X(-0.5)} ${Y(spec.low)}H${X(13.5)}`} stroke={SOFT} strokeWidth="1.25" strokeDasharray="6 4" />
            <path d={'M' + p.map((l) => `${X(l.d)} ${Y(l.v).toFixed(1)}`).join('L')} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            {p.map((l) => (
              <circle key={l.d} cx={X(l.d)} cy={Y(l.v)} r={out(l.v) ? 6 : 3.5} fill={out(l.v) ? HOT : INK} stroke="#fff" strokeWidth="1.5">
                <title>{`${day(l.d)} 챔버 ${c}: ${l.v} nm`}</title>
              </circle>
            ))}
            <g fontSize="13" fill={SOFT} className="etAxis">
              {!only && (
                <text x="8" y={Y(150) + 5} fill="#22272e" fontWeight="600">
                  챔버 {c}
                </text>
              )}
              <text x="108" y={Y(spec.high) + 5} textAnchor="end">{spec.high}</text>
              <text x="108" y={Y(spec.low) + 5} textAnchor="end">{spec.low}</text>
            </g>
          </g>
        )
      })}
      <g fontSize="13" fill={SOFT} className="etAxis">
        {[0, 4, 8, 13].map((d) => (
          <text key={d} x={X(d)} y="340" textAnchor="middle">{day(d)}</text>
        ))}
        {only && <text x="16" y="28">윗폭 (nm)</text>}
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
    <Table name="챔버별 정비 기록" head={['챔버', '마지막 정비', '포커스 링을 쓴 시간']} rows={chambers.map((c) => ({ cells: [c, set.service[c][0], `${set.service[c][1]}시간`] }))} />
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
        <Figure tag="웨이퍼 지도" sub="주황은 폭이 한계를 벗어난 칩">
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
        <Figure tag="관리도(SPC)" sub="점 하나가 로트 하나" note={chartTip}>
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
/** 판단 순서 */
export const Order = () => (
  <div className="etVersus" ref={useTop<HTMLDivElement>()}>
    <small>{order.title}</small>
    <h3>{order.ask}</h3>
    <p>{order.body}</p>
    <dl className="etOrder">
      {order.rows.map(([see, go, why]) => (
        <div key={see}>
          <dt>{see}</dt>
          <dd>
            <b>{go}</b>
            <span>{why}</span>
          </dd>
        </div>
      ))}
    </dl>
    <Field text={order.field} why={order.why} />
  </div>
)
/** 반복되는 구멍에 빛을 비추고, 돌아온 빛을 계산한 모양과 맞춰 보는 그림 */
export const OcdPic = ({ label }: { label: string }) => {
  const wave = (e: number) => 'M' + Array.from({ length: 41 }, (_, i) => `${330 + i * 5.5} ${(150 - 46 * Math.sin(i / 4.2) * Math.exp(-i / 60) + e * Math.sin(i / 2)).toFixed(1)}`).join('L')
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={label}>
      <rect width="600" height="352" fill="#fff" />
      <rect x="24" y="196" width="248" height="92" fill="#e3e7ec" />
      <rect x="24" y="288" width="248" height="32" fill="#b4bcc5" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${44 + i * 46} 196V288H${68 + i * 46}V196`} fill="#fff" stroke={INK} strokeWidth="1.5" />
      ))}
      <g fill="none" stroke={HOT} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 60L148 184L256 60" />
        <path d="M130 180l18 4l-2-18M238 64l18-4l-1 18" />
      </g>
      <path d="M318 60V232H568" fill="none" stroke={LINE} strokeWidth="1.5" />
      <path d={wave(0)} fill="none" stroke={INK} strokeWidth="3" />
      <path d={wave(4)} fill="none" stroke={SOFT} strokeWidth="2" strokeDasharray="5 5" />
      <g fontSize="16" fill={SOFT}>
        <text x="24" y="40">빛</text>
        <text x="318" y="40">돌아온 빛</text>
        <path d="M330 268H362" stroke={INK} strokeWidth="3" />
        <text x="372" y="274">잰 것</text>
        <path d="M446 268H478" stroke={SOFT} strokeWidth="2" strokeDasharray="5 5" />
        <text x="488" y="274">계산한 것</text>
      </g>
    </svg>
  )
}
/** 빛 기록 두 가지: 뚜렷한 신호와 약한 신호 */
export function Glow({ weak, label }: { weak: boolean; label: string }) {
  const Y = (u: number) => {
      const fall = 1 / (1 + Math.exp((u - 0.68) * 34)),
        shake = weak ? 3.2 * Math.sin(u * 61) + 2.6 * Math.sin(u * 97 + 1) + 1.6 * Math.sin(u * 151) : 1.1 * Math.sin(u * 61)
      return 92 + (weak ? 12 : 150) * (1 - fall) + shake
    },
    line = 'M' + Array.from({ length: 161 }, (_, i) => `${(56 + i * 3.25).toFixed(1)} ${Y(i / 160).toFixed(1)}`).join('L')
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={label}>
      <rect width="600" height="352" fill="#fff" />
      <path d="M56 40V296H584" fill="none" stroke={LINE} strokeWidth="1.5" />
      <path d="M410 64V296" stroke={SOFT} strokeWidth="1.25" strokeDasharray="6 4" />
      <path d={line} fill="none" stroke="#22272e" strokeWidth="3" strokeLinejoin="round" />
      <g fontSize="16" fill={SOFT}>
        <text x="56" y="28">빛의 세기</text>
        <text x="584" y="324" textAnchor="end">시간</text>
        <text x="410" y="324" textAnchor="middle" fill="#22272e" fontWeight="600">다 깎인 때</text>
      </g>
    </svg>
  )
}
export const gaugePics = [<CdSem key="cd" k={base} bare />, <OcdPic key="ocd" label="반복되는 구멍에 빛을 비추고, 돌아온 빛을 계산한 것과 맞춰요" />, <Section key="sem" k={base} sem label="잘라서 옆에서 본 구멍" />]
/** 주제 끝의 확인 문제 하나 */
export function Quick({ of, n, count, pick, set }: { of: Check; n: number; count: number; pick: number; set: (i: number) => void }) {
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
            {of.fig === 'weak' ? <Glow weak label="빛이 아주 조금만 떨어진 기록" /> : <Oes k={{ ...base, t: -1.4 }} />}
          </Figure>
        </div>
      )}
      <div className="etRight">
        <small>
          확인 문제 {n + 1} / {count}
        </small>
        <h3>{of.q}</h3>
        <Choices options={of.options} pick={pick} right={right} set={set} />
      </div>
    </div>
  )
}
/* 보기. 맞힌 뒤에는 다른 보기가 왜 아닌지도 함께 보여요 */
const Choices = ({ options, pick, right, set }: { options: [string, string][]; pick: number; right: boolean; set: (i: number) => void }) => (
  <div className="etOptions">
    {options.map(([t, why], i) => (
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
/** 데이터로 원인 찾기. picks는 [어디부터 볼지, 먼저 할 일], open은 열어 본 데이터를 연 차례대로 */
export type DataMark = Mark & { open: Sheet[]; at?: Sheet }
export const dataStart: DataMark = { step: 0, picks: [-1, -1], open: [] }
export function DataSolve({ n, mark, save }: { n: 0 | 1 | 2; mark: DataMark; save: (m: DataMark) => void }) {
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
        <div className="etSheets" role="group" aria-label="볼 데이터 고르기">
          {sheets.map((s) => (
            <button key={s.id} aria-pressed={now === s.id} data-seen={mark.open.includes(s.id) || undefined} onClick={() => show(s.id)}>
              <b>{s.name}</b>
              <span>{s.tell}</span>
            </button>
          ))}
        </div>
        {sheet ? (
          <Figure tag={sheet.name} sub={now === 'map' || now === 'spc' ? c.what : now === 'tool' ? '챔버 A·B·C' : '이상한 로트와 정상 로트'} note={sheet.hint}>
            {now === 'map' ? <WaferMap map={set.map} label="이상한 로트의 웨이퍼 지도" /> : now === 'spc' ? <Chart lots={set.lots} label="챔버별 관리도" /> : now === 'tool' ? <ToolLog set={set} /> : <LotLog set={set} />}
          </Figure>
        ) : (
          <p className="etEmpty">무엇부터 볼까요? 위에서 하나를 골라 열어 보세요.</p>
        )}
      </div>
      <div className="etRight">
        <small>
          데이터로 원인 찾기 {n + 1} / {dataCases.length} · {['데이터 보기', '어디부터', '할 일', '정리'][mark.step]}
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
            <Choices options={ask.options} pick={pick} right={pick === ask.answer} set={(i) => save({ ...mark, picks: mark.picks.map((x, j) => (j === mark.step - 1 ? i : x)) })} />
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
