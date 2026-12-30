/* FabScope 화면은 방구석 반도체 스타일과 섞이지 않게 섀도 루트 안에 그려요.
   document에서 직접 찾던 부분(대화상자 · 누른 요소 · 내장 데이터)을 여기서 대신 처리해요. */
export const fabHost: { root: ShadowRoot | null; solo?: boolean } = { root: null }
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
