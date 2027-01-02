import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { screens, screenSvg } from './screens.ts'

/* 장비 옆 조작 화면을 크게 보고, 번호마다 무엇을 보여 주는지 읽는 창 */
export function ScreenSheet({ k, name, close }: { k: number; name: string; close: () => void }) {
  const box = useRef<HTMLDialogElement>(null),
    c = screens[k]
  useEffect(() => {
    const d = box.current
    d?.showModal()
    return () => d?.close()
  }, [])
  const picture = (half: number) => (
    <>
      <g dangerouslySetInnerHTML={{ __html: screenSvg(k) }} />
      {c.notes.map(({ at: [x, y, w, h] }, i) => half === (x < 580 ? 2 : 1) ? null : (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} rx="6" fill="none" stroke="#161a1f" strokeWidth="3" />
          <circle cx={x - 10} cy={y + Math.min(h / 2, 24)} r="17" fill="#161a1f" stroke="#fff" strokeWidth="3" />
          <text x={x - 10} y={y + Math.min(h / 2, 24) + 7} fontSize="20" fontWeight="700" fill="#fff" textAnchor="middle">
            {i + 1}
          </text>
        </g>
      ))}
    </>
  )
  return (
    <dialog ref={box} className="scrSheet" aria-label={`${name} 조작 화면`} onClose={close} onClick={(e) => e.target === box.current && close()}>
      <div className="scrIn">
        <div className="scrHead">
          <div>
            <h2>{name} 조작 화면</h2>
            <p>맨 윗줄에서 상태와 경보를 먼저 보고, 설정값(SET)과 지금 값(ACT)이 같은지 봐요.</p>
          </div>
          <button aria-label="닫기" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <div className="scrBody">
          <div className="scrView" tabIndex={0} aria-label="조작 화면 그림">
            {/* 휴대폰에서는 왼쪽 그림과 오른쪽 값을 위아래로 나눠 글씨가 작아지지 않게 해요 */}
            {(['0 0 1000 612', '0 0 584 542', '568 72 432 470'] as const).map((view, i) => (
              <svg key={view} viewBox={view} data-half={i || undefined} role="img" aria-label={c.notes.map((n) => n.name).join(', ')}>
                {picture(i)}
              </svg>
            ))}
          </div>
          <ol>
            {c.notes.map((n, i) => (
              <li key={i}>
                <i>{i + 1}</i>
                <div>
                  <b>{n.name}</b>
                  <p>{n.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <small>실제 화면은 회사와 장비마다 달라요. 이 화면은 어떤 정보가 나오는지 배우려고 새로 그렸어요.</small>
      </div>
    </dialog>
  )
}
