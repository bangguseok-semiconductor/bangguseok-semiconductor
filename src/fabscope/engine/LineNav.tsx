import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { fabHost } from './host.ts'
/* 라인 화면 공통 머리글 — 방구석 반도체로 돌아가기 + 라인 안의 메뉴 */
export type LineView = 'walk' | 'studio' | 'map'
export const lineExit: { go: () => void } = { go: () => {} }
export function LineNav({
  view,
  go,
  menu,
}: {
  view: LineView
  go: (v: LineView) => void
  menu: (sheet: number) => void
}) {
  return (
    <>
      <button className="tLogo" onClick={() => lineExit.go()} title={fabHost.solo ? '방진복 입기부터 다시' : '실습 선택으로 나가기'}>
        <ArrowLeft size={18} />
        <span>8대 공정 라인</span>
      </button>
      {!fabHost.solo && (
      <div className="tLinks">
        {(
          [
            ['walk', '1인칭'],
            ['studio', '설비 관찰'],
            ['map', '3D 전경'],
          ] as const
        ).map(([id, name]) => (
          <button key={id} className={view === id ? 'isOn' : ''} onClick={() => go(id)}>
            {name}
          </button>
        ))}
        <i className="tSep" />
        <button onClick={() => menu(1)}>공정 학습</button>
        <button onClick={() => menu(2)}>이상 진단</button>
        <button onClick={() => menu(3)}>데이터 분석</button>
        <button onClick={() => menu(4)}>설비 사전</button>
      </div>
      )}
    </>
  )
}
