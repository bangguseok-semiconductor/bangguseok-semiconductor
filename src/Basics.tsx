import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { basics } from './fabscope/processIntro'
/* 반도체가 처음인 사람을 위한 다섯 장. 공정 고르기 화면에서 열어요 */
const Bulb = ({ x, on, name, sub }: { x: number; on: 'on' | 'off' | 'half'; name: string; sub: string }) => (
  <g transform={`translate(${x} 0)`}>
    <circle cx="0" cy="84" r="40" fill={on === 'off' ? '#3a414b' : on === 'on' ? '#ffd27a' : 'url(#bs-half)'} stroke="#ffffff59" strokeWidth="2" />
    {on === 'on' && <circle cx="0" cy="84" r="54" fill="none" stroke="#ffd27a66" strokeWidth="6" />}
    <rect x="-14" y="124" width="28" height="18" rx="4" fill="#8c929b" />
    <text y="176" textAnchor="middle" fontSize="18" fontWeight="600" fill="#fff">{name}</text>
    <text y="202" textAnchor="middle" fontSize="15" fill="#e3e6e9">{sub}</text>
  </g>
)
const dies = Array.from({ length: 81 }, (_, i) => [(i % 9) - 4, Math.floor(i / 9) - 4]).filter(([x, y]) => Math.hypot(Math.abs(x) + 0.5, Math.abs(y) + 0.5) < 4.75)
const Pic = ({ n }: { n: number }) => {
  if (n === 4) return <img src="thumbs/tour.jpg" alt="방진복을 입는 갱의실" />
  return (
    <svg viewBox="0 0 520 230" role="img" aria-label={basics[n].key}>
      <defs><linearGradient id="bs-half"><stop offset=".5" stopColor="#ffd27a" /><stop offset=".5" stopColor="#3a414b" /></linearGradient><linearGradient id="bs-w" x2="1" y2="1"><stop stopColor="#dfe4ea" /><stop offset="1" stopColor="#8d98a6" /></linearGradient></defs>
      {n === 0 && <><Bulb x={100} on="on" name="금속" sub="잘 통해요" /><Bulb x={260} on="half" name="반도체" sub="켜고 끌 수 있어요" /><Bulb x={420} on="off" name="유리" sub="안 통해요" /></>}
      {n === 1 && (
        <>
          <rect x="40" y="36" width="150" height="150" rx="10" fill="#2d323a" stroke="#aab0b7" strokeWidth="2" />
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${58 + i * 19} 36V22M${58 + i * 19} 186v14M40 ${54 + i * 19}H26M190 ${54 + i * 19}h14`} stroke="#aab0b7" strokeWidth="5" />)}
          <rect x="82" y="78" width="66" height="66" rx="4" fill="url(#bs-w)" />
          <path d="M148 90L286 34M148 132L286 196" stroke="#ffffff59" strokeWidth="1.5" strokeDasharray="5 5" />
          <rect x="286" y="28" width="206" height="174" rx="12" fill="#21252b" stroke="#ffffff38" />
          {Array.from({ length: 24 }, (_, i) => { const x = 306 + (i % 6) * 29, y = 46 + Math.floor(i / 6) * 38, on = [0, 3, 4, 8, 9, 13, 16, 18, 21, 22].includes(i); return <g key={i}><rect x={x} y={y} width="22" height="28" rx="6" fill={on ? '#ffd27a' : '#4e555e'} /><text x={x + 11} y={y + 19} textAnchor="middle" fontSize="13" fontWeight="700" fill={on ? '#3a2615' : '#cfd3d8'}>{on ? 1 : 0}</text></g> })}
        </>
      )}
      {n === 2 && (
        <>
          <circle cx="170" cy="115" r="100" fill="url(#bs-w)" />
          {dies.map(([x, y]) => <rect key={x + ' ' + y} x={170 + x * 20 - 9} y={115 + y * 20 - 9} width="18" height="18" rx="2" fill={x === 2 && y === 0 ? '#ffd27a' : '#56616e'} />)}
          <path d="M222 115H344" stroke="#fff" strokeWidth="2" markerEnd="" strokeDasharray="5 5" />
          <rect x="356" y="72" width="86" height="86" rx="8" fill="#ffd27a" /><rect x="372" y="88" width="54" height="54" rx="4" fill="#56616e" />
          <text x="399" y="190" textAnchor="middle" fontSize="18" fontWeight="600" fill="#fff">칩 하나</text>
        </>
      )}
      {n === 3 && (
        <>
          {(['웨이퍼', '막 만들기', '그리기', '깎기', '채우기', '검사', '포장'] as const).map((t, i) => { const x = 8 + i * 73, mid = i > 0 && i < 5; return <g key={t}><rect x={x} y="84" width="66" height="60" rx="10" fill={mid ? '#fff' : '#4e555e'} /><text x={x + 33} y="119" textAnchor="middle" fontSize="14" fontWeight="600" fill={mid ? '#161a1f' : '#fff'}>{t}</text></g> })}
          <path d="M354 72C354 34 114 34 114 66" fill="none" stroke="#ffd27a" strokeWidth="3" strokeLinecap="round" /><path d="M106 58L114 68L123 59" fill="none" stroke="#ffd27a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <text x="234" y="30" textAnchor="middle" fontSize="16" fontWeight="600" fill="#ffd27a">수십 번 되풀이</text>
          <text x="260" y="186" textAnchor="middle" fontSize="15" fill="#e3e6e9">왼쪽에서 오른쪽으로 지나가요</text>
        </>
      )}
    </svg>
  )
}
export function Basics({ close }: { close: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null),
    [n, go] = useState(0),
    last = n === basics.length - 1,
    b = basics[n]
  useEffect(() => {
    dlg.current?.showModal()
    dlg.current?.querySelector<HTMLElement>('h2')?.focus()
  }, [])
  return (
    <dialog ref={dlg} className="bs" aria-label="반도체 기초" onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => e.target === dlg.current && close()} onKeyDown={(e) => { if (e.key === 'ArrowRight' && !last) go(n + 1); if (e.key === 'ArrowLeft' && n) go(n - 1) }}>
      <div>
        <button type="button" className="bsX" aria-label="닫기" onClick={close}><Icon name="x-lg" size={18} /></button>
        <div className="bsPic" key={n}><Pic n={n} /></div>
        <div className="bsText" aria-live="polite">
          <h2 tabIndex={-1}>{b.title}</h2>
          <p>{b.text}</p>
          <p className="bsKey">{b.key}</p>
        </div>
        <footer>
          <ol aria-label={`${basics.length}장 중 ${n + 1}장`}>{basics.map((x, i) => <li key={x.title}><button type="button" aria-label={x.title} aria-current={i === n || undefined} onClick={() => go(i)} /></li>)}</ol>
          {n > 0 && <button type="button" className="bsBack" onClick={() => go(n - 1)}>이전</button>}
          <button type="button" className="catalog-cta is-primary" onClick={() => (last ? close() : go(n + 1))}>{last ? '공정 고르러 가기' : '다음'}</button>
        </footer>
      </div>
    </dialog>
  )
}
