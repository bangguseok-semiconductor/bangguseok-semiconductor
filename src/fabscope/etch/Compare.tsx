import React, { useEffect, useRef, useState } from 'react'
import { asset } from '../engine/host.ts'
import { versus, which, type Side, type Versus } from './course.ts'
import { fields, type FieldId } from './field.ts'
/* 둘 다 쓰는 것을 나란히 보여 주는 화면. 포토나 증착에서도 같은 틀을 써요 */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function ClipView({ side, bare }: { side: Side; bare?: boolean }) {
  const el = useRef<HTMLVideoElement>(null),
    [still] = useState(calm),
    [on, show] = useState(false),
    base = asset('etch/' + side.clip)
  useEffect(() => {
    const v = el.current
    if (!v) return
    v.muted = true
    v.play().catch(() => {})
  }, [])
  return (
    <span className="etClip">
      {/* 그림을 먼저 깔아 두고, 영상이 움직이기 시작하면 그 위에 보여 줘요 */}
      <img src={base + '.jpg'} alt={side.alt} width={960} height={600} />
      {!still && <video ref={el} src={base + '.mp4'} width={960} height={600} muted loop playsInline aria-hidden="true" data-on={on || undefined} onPlaying={() => show(true)} />}
      {!bare &&
        side.tags.map(([t, x, y]) => (
          <i key={t} style={{ left: x * 100 + '%', top: y * 100 + '%' }}>
            {t}
          </i>
        ))}
    </span>
  )
}
/** 현업은 언제 무엇을 쓰는지. 모든 장면에서 맨 아래 같은 자리, 같은 모양이에요 */
export const Field = ({ id }: { id: FieldId }) => (
  <div className="etField">
    <h4>현업에서는</h4>
    <p>
      <b>{fields[id].text}</b>
      <span>{fields[id].why}</span>
    </p>
  </div>
)
/** 그림으로 크게 비교하기: 건식·습식, CCP·ICP */
export function Compare({ of }: { of: Versus }) {
  return (
    <div className="etVersus">
      <small>{of.title}</small>
      <h3>{of.ask}</h3>
      <p>{of.body}</p>
      <div className="etPair">
        {of.sides.map((s) => (
          <section key={s.name}>
            <ClipView side={s} />
            <h4>
              {s.name} <span>{s.full}</span>
            </h4>
            <dl>
              {s.rows.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  )
}
/** order는 다시 풀 때 섞은 보기 순서 */
export function Which({ pass, choose: tell, order = [0, 1] }: { pass?: () => void; choose: (i: number) => void; order?: number[] }) {
  const [pick, choose] = useState(-1),
    right = pick === which.answer
  return (
    <div className="etVersus">
      <small>확인 문제</small>
      <h3>{which.ask}</h3>
      <div className="etPair etWhich">
        {order.map((i) => [versus.tool.sides[i], i] as const).map(([s, i]) => (
          <button
            key={s.clip}
            aria-pressed={pick === i}
            data-right={(right && i === pick) || undefined}
            disabled={right && i !== pick}
            onClick={() => {
              choose(i)
              tell(i)
              if (i === which.answer) pass?.()
            }}
          >
            <ClipView side={s} bare />
            <b>{s.name}</b>
          </button>
        ))}
      </div>
      <p className="etSay" role="status">
        {pick >= 0 && (
          <>
            <b>{right ? '맞아요.' : '다시 골라 보세요.'}</b> {which.whys[pick]}
          </>
        )}
      </p>
    </div>
  )
}
