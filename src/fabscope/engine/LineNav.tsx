import React from 'react'
import { ArrowLeft } from 'lucide-react'
/* 라인 화면 공통 머리글 — 방구석 반도체로 돌아가기 */
export type LineView = 'walk' | 'studio' | 'map'
export const lineExit: { go: () => void } = { go: () => {} }
/* 다른 보기로 가는 메뉴는 라인 화면의 왼쪽 위 버튼에만 있어요. 여기서는 돌아가기만 둬요 */
export function LineNav({ go }: { go: (v: LineView) => void }) {
  return (
    <button className="tLogo" onClick={() => go('walk')}>
      <ArrowLeft size={18} />
      <span>8대 공정 라인</span>
    </button>
  )
}
