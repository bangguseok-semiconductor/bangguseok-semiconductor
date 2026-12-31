import React from 'react'
/* 웨이퍼 겉을 크게 본 그림. 바탕은 회색, 이 공정에서 새로 생기거나 바뀌는 것만 주황이에요 */
const si = '#b9c0c8',
  dark = '#7d858f',
  film = '#d9dee3',
  hot = 'var(--c-accent)'
const cap = (n: number) => Math.max(0, Math.min(1, n))
const slots = [24, 65, 107, 148]
export function WaferChange({ k, u }: { k: number; u: number }) {
  return (
    <svg viewBox="0 0 200 96" aria-hidden="true" className="gdChip">
      {draw[k](u)}
    </svg>
  )
}
const draw: ((u: number) => React.ReactNode)[] = [
  (u) =>
    u < 0.5 ? (
      <>
        <path d="M62 78l-10-20 14-18 22 4 8 20-12 14z" fill={si} />
        <path d="M100 78l-6-26 20-20 26 10 6 24-14 12z" fill={dark} />
        <path d="M114 32l4 22 28 12M118 54l-18 24" stroke="#ffffff66" fill="none" strokeWidth="1.5" />
      </>
    ) : (
      <>
        <circle cx="100" cy="48" r="38" fill={si} stroke={hot} strokeWidth="3" />
        <path d="M74 66L118 20M88 74L132 30" stroke="#ffffff80" strokeWidth="5" strokeLinecap="round" />
        <path d="M95 87l5-5 5 5z" fill="#fff" />
      </>
    ),
  /* 막의 절반쯤은 원래 겉면보다 아래로 자라요 */
  (u) => (
    <>
      <rect x="10" y="40" width="180" height="46" rx="2" fill={si} />
      <rect x="10" y={40 - 13 * cap(u)} width="180" height={24 * cap(u)} fill={hot} />
    </>
  ),
  (u) => {
    const h = 20 * cap(u / 0.3),
      lit = cap((u - 0.33) / 0.3),
      gone = cap((u - 0.66) / 0.32)
    return (
      <>
        <rect x="10" y="56" width="180" height="30" rx="2" fill={si} />
        <rect x="10" y="48" width="180" height="8" fill={film} />
        <rect x="10" y={48 - h} width="180" height={h} fill={hot} opacity={gone > 0 ? 0 : 1} />
        {gone > 0 && [10, 58, 106, 154].map((x) => <rect key={x} x={x} y="28" width={x === 154 ? 36 : 24} height="20" fill={hot} />)}
        {[34, 82, 130].map((x) => (
          <rect key={x} x={x} y={28 + 20 * gone} width="24" height={20 * (1 - gone)} fill="#fbcfa3" opacity={lit} />
        ))}
      </>
    )
  },
  (u) => (
    <>
      <rect x="10" y="38" width="180" height="48" rx="2" fill={si} />
      {[10, 58, 106, 154].map((x) => (
        <rect key={x} x={x} y="22" width={x === 154 ? 36 : 24} height="16" fill={dark} />
      ))}
      {u > 0.02 &&
        [34, 82, 130].map((x) => (
          <g key={x}>
            <rect x={x} y="37" width="24" height={1 + 28 * cap(u)} fill="#fff" />
            <path d={`M${x} 38v${28 * cap(u)}h24v${-28 * cap(u)}`} fill="none" stroke={hot} strokeWidth="3" />
          </g>
        ))}
    </>
  ),
  (u) => (
    <>
      <rect x="10" y="46" width="180" height="40" rx="2" fill={si} />
      <rect x="10" y={46 - 20 * cap(u)} width="180" height={20 * cap(u)} fill={hot} />
    </>
  ),
  (u) => {
    const over = u < 0.5 ? cap((u - 0.36) / 0.14) : 1 - cap((u - 0.5) / 0.46)
    return (
      <>
        <rect x="10" y="38" width="180" height="48" rx="2" fill={si} />
        {slots.map((x) => (
          <g key={x}>
            <rect x={x} y="37" width="28" height="29" fill="#fff" />
            <rect x={x} y={66 - 28 * cap(u / 0.36)} width="28" height={28 * cap(u / 0.36)} fill={hot} />
          </g>
        ))}
        <rect x="10" y={38 - 14 * over} width="180" height={14 * over} fill={hot} />
      </>
    )
  },
  (u) => (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const x = 62 + (i % 3) * 27,
          y = 9 + Math.floor(i / 3) * 27,
          bad = i === 5
        return (
          <g key={i}>
            <rect x={x} y={y} width="23" height="23" rx="2" fill={u > 0.5 && bad ? hot : si} />
            {u > 0.5 &&
              (bad ? (
                <path d={`M${x + 8} ${y + 8}l7 7m0-7l-7 7`} stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
              ) : (
                <path d={`M${x + 7} ${y + 12}l3.4 3.4 6-7`} stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ))}
          </g>
        )
      })}
    </>
  ),
  (u) =>
    u < 0.5 ? (
      <>
        <rect x="80" y="28" width="40" height="40" rx="2" fill={dark} />
        <path d="M88 60V38h10v12h14" stroke="#ffffff80" fill="none" strokeWidth="2" />
      </>
    ) : (
      <>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} fill={hot}>
            <rect x="46" y={20 + i * 12} width="16" height="6" rx="1" />
            <rect x="138" y={20 + i * 12} width="16" height="6" rx="1" />
          </g>
        ))}
        <rect x="58" y="12" width="84" height="72" rx="4" fill="#4e555e" />
        <circle cx="68" cy="22" r="3" fill="#8c929b" />
      </>
    ),
]
