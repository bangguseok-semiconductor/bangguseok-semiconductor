import { useEffect, useState } from 'react'
import { Facts, Figure, looks, Skin, useEased, useTop } from './EtchLab.tsx'
import { scenes, shapeOf, width, type Scene, type Stage } from './link.ts'
/* 앞뒤 공정의 단면 그림. 포토부터 금속 배선까지 같은 구멍 두 개가 이어서 바뀌어요 */
const TOP = 132,
  DEEP = 140,
  XS = [176, 424],
  METAL = '#59626d',
  CRUMB = '#e2ab3f',
  p = looks.plain
/* 벽과 바닥에 붙은 찌꺼기. [벽(-1, 1) 또는 바닥(0), 자리, 크기] */
const bits = ([-1, 1] as const).flatMap((e) => [0.1, 0.22, 0.36, 0.48, 0.63, 0.76, 0.9].map((v, i) => [e, v + 0.02 * e * (i % 2), 4 + ((i * 5 + (e > 0 ? 3 : 0)) % 4)] as const)),
  floor = [-0.82, -0.56, -0.3, -0.06, 0.2, 0.44, 0.7, 0.9].map((v, i) => [v, 5 + ((i * 3) % 4)] as const)
export function FlowCut({ stage, label }: { stage: Stage; label: string }) {
  const v = useEased(shapeOf[stage]),
    low = TOP + DEEP * v.deep,
    h = v.half,
    dirty = v.flaw
  const gap = (x: number) => `M${x - h},${TOP - 1}V${low - 4}Q${x - h},${low} ${x - h + 4},${low}H${x + h - 4}Q${x + h},${low} ${x + h},${low - 4}V${TOP - 1}`
  return (
    <svg className="etSvg" viewBox="0 0 600 352" role="img" aria-label={label}>
      <rect width="600" height="352" fill={p.bg} />
      <Skin id="lks" />
      <rect y={TOP + DEEP} width="600" height={352 - TOP - DEEP} fill="url(#lkssi)" />
      {/* 구멍 아래의 아래쪽 회로 */}
      {XS.map((x) => (
        <path key={x} d={`M${x - 78},${TOP + DEEP}H${x + 78}Q${x + 74},${TOP + DEEP + 30} ${x + 50},${TOP + DEEP + 30}H${x - 50}Q${x - 74},${TOP + DEEP + 30} ${x - 78},${TOP + DEEP}Z`} fill="#98a3af" />
      ))}
      <rect y={TOP} width="600" height={DEEP} fill="url(#lksox)" />
      {v.mask > 0.5 && [[0, XS[0] - h], [XS[0] + h, XS[1] - h], [XS[1] + h, 600]].map(([a, b]) => <rect key={a} x={a} y={TOP - v.mask} width={Math.max(0, b - a)} height={v.mask} fill="url(#lkspr)" />)}
      {v.deep > 0.01 &&
        XS.map((x, n) => (
          <g key={x}>
            <path d={gap(x) + 'Z'} fill="url(#lksoxIn)" />
            {v.metal > 0.01 && (
              <clipPath id={`lk${n}`}>
                <path d={gap(x) + 'Z'} />
              </clipPath>
            )}
            {/* 금속은 바닥부터 차올라요 */}
            {v.metal > 0.01 && <rect x={x - h} y={low - (low - TOP) * v.metal} width={h * 2} height={(low - TOP) * v.metal + 2} fill={METAL} clipPath={`url(#lk${n})`} />}
            {/* 찌꺼기를 안 씻으면: 왼쪽은 바닥이 막히고 오른쪽은 속이 비어요 */}
            {dirty > 0.01 && n === 1 && <ellipse cx={x + 4} cy={low - 50} rx={15 * dirty} ry={34 * dirty} fill={p.bg} stroke={p.edge} strokeWidth="1.5" />}
            {v.crumb > 0.01 && (
              <g fill={CRUMB}>
                {bits.map(([e, at, r]) => (
                  <ellipse key={e + ' ' + at} cx={x + e * (h - 1)} cy={TOP + (low - TOP) * at} rx={r * v.crumb} ry={r * 1.7 * v.crumb} />
                ))}
                {floor.map(([at, r]) => (
                  <ellipse key={at} cx={x + at * (h - 6)} cy={low - 1} rx={r * 1.7 * v.crumb} ry={r * v.crumb} />
                ))}
              </g>
            )}
            {/* 벽 밖으로 나간 찌꺼기를 산화막으로 덮어요 */}
            {v.crumb > 0.01 && (
              <>
                <rect x={x - h - 12} y={TOP} width="12" height={low - TOP} fill="url(#lksox)" />
                <rect x={x + h} y={TOP} width="12" height={low - TOP} fill="url(#lksox)" />
                <rect x={x - h - 12} y={low} width={h * 2 + 24} height="14" fill="#98a3af" />
              </>
            )}
            <path d={gap(x)} fill="none" stroke={p.edge} strokeWidth="1.75" strokeLinejoin="round" />
          </g>
        ))}
      {v.over > 0.01 && <rect y={TOP - 26 * v.over} width="600" height={26 * v.over + 1} fill={METAL} />}
      {v.wire > 0.01 && XS.map((x) => <rect key={x} x={x - 88} y={TOP - 34} width="176" height="34" rx="2" fill={METAL} opacity={v.wire} />)}
      {v.wire > 0.01 && <path d={`M0 ${TOP}H600`} stroke={p.edge} strokeWidth="1" opacity=".3" />}
      {/* 이어진 길: 위쪽 배선 → 금속 → 아래쪽 회로 */}
      {stage === 'joined' && (
        <g className="etPath" fill="none" stroke="var(--c-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity={v.wire}>
          {XS.map((x) => (
            <path key={x} d={`M${x - 64} ${TOP - 17}H${x}V${TOP + DEEP + 14}M${x - 7} ${TOP + DEEP + 6}L${x} ${TOP + DEEP + 14}L${x + 7} ${TOP + DEEP + 6}`} />
          ))}
        </g>
      )}
      <g fill={p.text} fontSize="14" fontWeight="500">
        {stage === 'photo' && <Size x={XS[0]} half={shapeOf.photo.half} y={TOP - 14} name="ADI" nm={width.adi} up={TOP - 86} />}
        {stage === 'etched' && (
          <>
            <path d={[-1, 1].map((e) => `M${XS[0] + e * shapeOf.photo.half} ${TOP - 30}V${TOP + 70}`).join('')} stroke={p.edge} strokeWidth="1.5" strokeDasharray="4 4" />
            <Size x={XS[0]} half={shapeOf.etched.half} y={TOP + 12} name="AEI" nm={width.aei} up={TOP - 48} />
          </>
        )}
        {v.mask > 20 && <text x="300" y={TOP - v.mask / 2 + 5} textAnchor="middle" fill="#fff">감광막</text>}
        {stage !== 'joined' && v.over > 0.5 && <text x="300" y={TOP - 8} textAnchor="middle" fill="#fff">금속</text>}
        {stage === 'joined' && <text x={XS[1] + 82} y={TOP - 12} textAnchor="end" fill="#fff">위쪽 배선</text>}
        <text x="300" y={TOP + DEEP / 2 + 5} textAnchor="middle">산화막</text>
        <text x="300" y={TOP + DEEP + 20} textAnchor="middle" fill="#3a414a">실리콘</text>
        {stage === 'bare' && (
          <>
            <text x={XS[0]} y={TOP - 20} textAnchor="middle" fill={p.edge} fontWeight="600">찌꺼기</text>
            <path d={`M${XS[0]} ${TOP - 12}V${low - 20}M${XS[0] - 5} ${low - 27}L${XS[0]} ${low - 20}L${XS[0] + 5} ${low - 27}`} fill="none" stroke={p.edge} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {(stage === 'dirty' ? ['바닥이 막혔어요', '속이 비었어요'] : ['아래쪽 회로', '아래쪽 회로']).map((t, i) => (
          <text key={i} x={XS[i]} y="334" textAnchor="middle" fill={stage === 'dirty' ? p.edge : p.text} fontWeight={stage === 'dirty' ? 600 : 500}>
            {t}
          </text>
        ))}
      </g>
      {stage === 'dirty' && v.flaw > 0.9 && (
        <g fill="none" stroke="var(--c-accent)" strokeWidth="2.5">
          <ellipse cx={XS[0]} cy={low} rx="60" ry="18" />
          <ellipse cx={XS[1] + 4} cy={low - 50} rx="28" ry="46" />
        </g>
      )}
    </svg>
  )
}
/* 폭을 재는 자. 숫자는 위쪽에 적어요 */
const Size = ({ x, half, y, name, nm, up }: { x: number; half: number; y: number; name: string; nm: number; up: number }) => (
  <>
    <path d={`M${x - half} ${y}H${x + half}M${x - half} ${y - 7}v14M${x + half} ${y - 7}v14`} stroke="var(--c-accent)" strokeWidth="2.5" fill="none" />
    <text x={x} y={up} textAnchor="middle" fill={p.edge} fontWeight="600">
      {name} {nm} nm
    </text>
  </>
)
export function Link({ id }: { id: keyof typeof scenes }) {
  const s: Scene = scenes[id],
    [at, pick] = useState<Stage>(s.from)
  /* 앞 장면의 마지막 모습에서 이어서 바뀌어요 */
  useEffect(() => pick(s.tabs[0][0]), [])
  const tab = s.tabs.find((t) => t[0] === at) ?? s.tabs[0]
  const n = Object.keys(scenes).indexOf(id)
  return (
    <div className="etGrid" ref={useTop<HTMLDivElement>()}>
      <div className="etLeft">
        <Figure tag="구멍 두 개의 단면" sub="보기 쉽게 크게 그렸어요" note={tab[2]}>
          <FlowCut stage={at} label={tab[2]} />
        </Figure>
        <div className="etSeg" data-n={s.tabs.length} role="group" aria-label="단계 고르기">
          {s.tabs.map(([t, name]) => (
            <button key={t} aria-pressed={t === tab[0]} onClick={() => pick(t)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="etRight">
        <small>
          앞뒤 공정 {n + 1} / 3 · {s.title}
        </small>
        <h3>{s.ask}</h3>
        <p className="etMean">{s.mean}</p>
        <Facts list={s.facts} />
        <p className="etWord">{s.word}</p>
      </div>
    </div>
  )
}
