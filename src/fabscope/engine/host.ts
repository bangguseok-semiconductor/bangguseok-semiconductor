import type { Flow } from './journey.ts'
/* FabScope 화면은 방구석 반도체 스타일과 섞이지 않게 섀도 루트 안에 그려요.
   document에서 직접 찾던 부분(대화상자 · 누른 요소 · 내장 데이터)을 여기서 대신 처리해요. */
/** 장비 하나를 볼 때 학습 패널(왼쪽 단계 · 부품, 오른쪽 메모)에 넘겨주는 정보 */
export type Equip = {
  id: string
  name: string
  desc: string
  /** 0~7: 8대 공정, 8: 세정 · 계측, -1: 부대설비 */
  step: number
  /** 이 장비가 공정 단계를 직접 움직여 보여 줄 수 있는지 */
  acts: boolean
  parts: string[]
  part: string
  /** 고른 부품이 하는 일 */
  note: string
  removed: string[]
  exploded: number
  playing: boolean
  cycle: boolean | null
  alert: string
  /** 설비 사전에서 열었는지. 뒤로 가면 사전으로 돌아가요 */
  dict?: boolean
}
export type EquipActs = {
  back: () => void
  play: () => void
  /** 부품을 벌려 놓은 모습으로 */
  explode: () => void
  part: (name: string) => void
  process: (k: number) => void
  cycle: () => void
  list: () => void
  diagnose: () => void
  read: () => void
}
/** 안을 열어 본 장비. 처음 만나는 장비는 닫힌 겉모습부터, 다시 온 장비는 벌려 놓은 부품부터 보여 줘요 */
export const opened = new Set<string>()
export const fabHost: {
  root: ShadowRoot | null
  solo?: boolean
  /** 갱의실이 보이는 동안: 라인은 첫 장면까지만 그려 두고 쉬어요 */
  asleep?: boolean
  ready?: boolean
  /** 문을 지나 들어올 때 / 문 앞으로 돌아갈 때 카메라 */
  enter?: () => void
  leave?: (done: () => void) => void
  nav?: (id: string) => void
  /** 작업 태블릿에서 그 장비 앞으로 걸어가기 */
  goBay?: (k: number) => void
  /** 지금 서 있는 장비의 조작 화면 크게 보기 */
  readScreen?: () => void
  /** 태블릿이 오른쪽에 떠 있어서 장면을 왼쪽으로 비켜야 하는지 */
  aside?: boolean
  /** 이 공정을 학습하기에서 자세히 공부하기 */
  study?: (k: number) => void
  /** 8대 공정 이어보기 */
  playAll?: () => void
  onPanel?: (on: boolean) => void
  onWalkView?: (on: boolean) => void
  /** 운반 따라가기를 켜고 끌 때: 위쪽 메뉴를 감춰요 */
  onFollow?: (on: boolean) => void
  onEquip?: (e: Equip | null) => void
  equip?: EquipActs
  /** 학습 패널이 정하는 지금 순간. 왼쪽 그림과 가운데 장비가 같은 시계로 움직여요 */
  flow?: Flow | null
  /** 양쪽 패널을 함께 접고 펴기 */
  toggleWide?: () => void
  setWide?: (on: boolean) => void
} = { root: null }
export const findDialog = (selector: string) =>
  (fabHost.root ?? document).querySelector(selector) as HTMLElement | null
export const realTarget = (e: Event) => (e.composedPath?.()[0] ?? e.target) as EventTarget | null
export const asset = (name: string) => 'fabscope/' + name
const cache = new Map<string, Promise<Uint8Array<ArrayBuffer>>>()
export function load(name: string) {
  let p = cache.get(name)
  if (!p) {
    p = fetch(asset(name)).then(async (r) => {
      if (!r.ok) throw Error('FabScope 파일을 불러오지 못했어요: ' + name)
      return new Uint8Array(await r.arrayBuffer())
    })
    p.catch(() => cache.delete(name))
    cache.set(name, p)
  }
  return p
}
