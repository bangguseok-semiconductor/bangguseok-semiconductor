import React, { useEffect, useRef, useState } from 'react'
import { asset } from '../engine/host.ts'
import { versus, which, type Side, type Versus } from './course.ts'
/* 둘 다 쓰는 것을 나란히 보여 주는 화면. 포토나 증착에서도 같은 틀을 써요 */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function ClipView({ side, bare }: { side: Side; bare?: boolean }) {
  const el = useRef<HTMLVideoElement>(null),
    [still] = useState(calm),
    [on, show] = useState(false),
    base = asset('etch/' + side.clip!)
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
        side.tags?.map(([t, x, y]) => (
          <i key={t} style={{ left: x * 100 + '%', top: y * 100 + '%' }}>
            {t}
          </i>
        ))}
    </span>
  )
}
/** 현업은 언제 무엇을 쓰는지. 이 모양은 여기서만 써요 */
export const Field = ({ text, why }: { text: string; why?: string }) => (
  <div className="etField">
    <h4>현업에서는</h4>
    <p>
      <b>{text}</b>
      {why && <span>{why}</span>}
    </p>
  </div>
)
/** pics는 영상 대신 쓰는 그림. 두 쪽이나 세 쪽을 나란히 놓아요 */
export function Compare({ of, pics }: { of: Versus; pics?: React.ReactNode[] }) {
  return (
    <div className="etVersus" data-n={of.sides.length}>
      <small>{of.title}</small>
      <h3>{of.ask}</h3>
      <p>{of.body}</p>
      <div className="etPair" data-n={of.sides.length}>
        {of.sides.map((s, i) => (
          <section key={s.name}>
            {pics ? <div className="etPic">{pics[i]}</div> : <ClipView side={s} />}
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
      {of.note && <p className="etNote">{of.note}</p>}
      <Field text={of.field} why={of.why} />
    </div>
  )
}
export function Which({ pass }: { pass: () => void }) {
  const [pick, choose] = useState(-1),
    right = pick === which.answer
  return (
    <div className="etVersus">
      <small>확인 문제</small>
      <h3>{which.ask}</h3>
      <div className="etPair etWhich">
        {versus.tool.sides.map((s, i) => (
          <button
            key={s.clip}
            aria-pressed={pick === i}
            data-right={(right && i === pick) || undefined}
            disabled={right && i !== pick}
            onClick={() => {
              choose(i)
              if (i === which.answer) pass()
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
