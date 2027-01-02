/* 학습 홈의 공정 카드와 공정 안의 주제 카드에 쓰는 그림. 회색 선은 웨이퍼와 부품, 주황은 그 공정에서 달라지는 것이에요 (직접 그림) */
const L = { fill: 'none', stroke: 'var(--c-ink-2)', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const O = { ...L, stroke: 'var(--c-accent)' }
const SOFT = 'var(--c-selected)',
  WARM = 'color-mix(in srgb, var(--c-accent) 32%, var(--c-surface))'
const down = (x: number, y: number, h = 12) => <path key={x} d={`M${x} ${y}v${h}m-4-4l4 4l4-4`} {...O} />
const art: Record<string, React.ReactNode> = {
  wafer: (
    <>
      <ellipse cx="60" cy="68" rx="27" ry="8" fill={WARM} {...{ stroke: 'var(--c-accent)', strokeWidth: 2 }} />
      <path d="M60 8v10M45 64V40c0-9 8-10 12-18h6c4 8 12 9 12 18v24c-6 4-24 4-30 0z" {...L} fill={SOFT} />
    </>
  ),
  oxidation: (
    <>
      {[44, 60, 76].map((x) => down(x, 10, 14))}
      <path d="M26 46h68v22H26z" {...L} fill={SOFT} />
      <path d="M26 34h68v12H26z" fill={WARM} {...{ stroke: 'var(--c-accent)', strokeWidth: 2, strokeLinejoin: 'round' }} />
    </>
  ),
  litho: (
    <>
      <path d="M28 20h18M56 20h8M74 20h18" {...L} strokeWidth={5} strokeLinecap="butt" />
      <path d="M47 24h8v30h-8zM65 24h8v30h-8z" fill={WARM} />
      <path d="M47 8v6M60 8v6M73 8v6" {...O} />
      <path d="M26 56h68v14H26z" {...L} fill={SOFT} />
    </>
  ),
  etch: (
    <>
      {[46, 74].map((x) => down(x, 6, 16))}
      <path d="M26 38h14v18h12V38h16v18h12V38h14v32H26z" {...L} fill={SOFT} />
      <path d="M26 30h14v8H26zM52 30h16v8H52zM80 30h14v8H80z" fill={WARM} {...{ stroke: 'var(--c-accent)', strokeWidth: 2, strokeLinejoin: 'round' }} />
    </>
  ),
  deposition: (
    <>
      {[[40, 12], [56, 20], [70, 10], [82, 20], [48, 28]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" {...O} />)}
      <path d="M26 50h20v8h28v-8h20v20H26z" {...L} fill={SOFT} />
      <path d="M26 42h28v8h12v-8h28v8H74v8H46v-8H26z" fill={WARM} {...{ stroke: 'var(--c-accent)', strokeWidth: 2, strokeLinejoin: 'round' }} />
    </>
  ),
  metal: (
    <>
      <rect x="30" y="10" width="60" height="60" rx="6" {...L} fill={SOFT} />
      <path d="M30 26h22v14h20V24h18M30 54h16M58 70V54h32" {...O} strokeWidth={4} />
    </>
  ),
  eds: (
    <>
      <circle cx="58" cy="44" r="28" {...L} fill={SOFT} />
      <path d="M34 32h48M30 44h56M34 56h48M46 20v48M58 16v56M70 20v48" {...L} strokeWidth={1.25} />
      <path d="M58 44h12v12H58z" fill={WARM} />
      <path d="M92 8L66 48" {...O} strokeWidth={2.5} />
    </>
  ),
  package: (
    <>
      <path d="M46 10v10M60 10v10M74 10v10M46 60v10M60 60v10M74 60v10M28 26h10M28 40h10M28 54h10M82 26h10M82 40h10M82 54h10" {...L} />
      <rect x="38" y="18" width="44" height="44" rx="4" {...L} fill={SOFT} />
      <rect x="50" y="30" width="20" height="20" rx="2" fill={WARM} {...{ stroke: 'var(--c-accent)', strokeWidth: 2 }} />
    </>
  ),
  /* 식각의 주제 */
  'etch-gear': (
    <>
      <path d="M26 14h68v54H26z" {...L} fill={SOFT} />
      <path d="M40 22h40M38 58h44" {...L} strokeWidth={5} strokeLinecap="butt" />
      <ellipse cx="60" cy="39" rx="20" ry="8" fill={WARM} {...{ stroke: 'var(--c-accent)', strokeWidth: 2 }} />
    </>
  ),
  'etch-material': (
    <>
      <path d="M24 18h28v50H24zM68 18h28v50H68z" {...L} fill={SOFT} />
      <path d="M33 26h10v32H33z" fill="var(--c-surface)" {...{ stroke: 'var(--c-accent)', strokeWidth: 2, strokeLinejoin: 'round' }} />
      <path d="M77 26h10c8 8 6 30-5 32c-11-2-13-24-5-32z" fill="var(--c-surface)" {...{ stroke: 'var(--c-accent)', strokeWidth: 2, strokeLinejoin: 'round' }} />
    </>
  ),
  'etch-condition': (
    <>
      <path d="M26 20h68M26 40h68M26 60h68" {...L} />
      {[[74, 20], [44, 40], [62, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill={WARM} stroke="var(--c-accent)" strokeWidth="2" />)}
    </>
  ),
  'etch-flaw': (
    <>
      <path d="M26 20h68v50H26z" {...L} fill={SOFT} />
      <path d="M50 12v8c-2 8-10 12-10 18s8 12 10 22h20c2-10 10-16 10-22s-8-10-10-18v-8" {...L} fill="var(--c-surface)" />
      <path d="M41 32c-1 3-1 7 1 11M79 32c1 3 1 7-1 11" {...O} strokeWidth={4} />
    </>
  ),
  'etch-measure': (
    <>
      <circle cx="60" cy="46" r="22" {...L} fill={SOFT} />
      <circle cx="60" cy="46" r="11" {...L} fill="var(--c-surface)" />
      <path d="M38 14h44M38 9v10M82 9v10" {...O} />
    </>
  ),
  'etch-data': (
    <>
      <path d="M28 10v58h66" {...L} />
      <path d="M34 28h58M34 60h58" {...L} strokeWidth={1.25} strokeDasharray="4 4" />
      <path d="M36 50l10-6l10 5l10-8l10-6l12-16" {...L} />
      <circle cx="88" cy="19" r="5" fill={WARM} stroke="var(--c-accent)" strokeWidth="2" />
    </>
  ),
}
export const ProcessArt = ({ id }: { id: string }) => (
  <svg viewBox="0 0 120 80" aria-hidden="true">
    {art[id]}
  </svg>
)
