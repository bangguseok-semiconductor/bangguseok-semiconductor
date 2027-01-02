/* 장비를 길게 누르면 배경을 지운 그림이 떠오르고, 메모장에 끌어다 놓으면 들어가요 */
/** 장비만 오려 낸 그림. 오려 낼 자리는 부품을 찾는 그림(hit)에서 가져와요 */
export function cutOut(photo: HTMLCanvasElement, at: { x: number; y: number; w: number; h: number }, mask: { hit: Uint16Array; w: number; h: number; empty: (n: number) => boolean }) {
  const { w, h, hit, empty } = mask
  let l = w,
    t = h,
    r = 0,
    b = 0
  const hole = document.createElement('canvas')
  hole.width = w
  hole.height = h
  const g = hole.getContext('2d')!,
    img = g.createImageData(w, h)
  for (let i = 0; i < w * h; i++) {
    if (empty(hit[i])) continue
    img.data[i * 4 + 3] = 255
    const x = i % w,
      y = (i / w) | 0
    if (x < l) l = x
    if (x > r) r = x
    if (y < t) t = y
    if (y > b) b = y
  }
  if (r - l < 8 || b - t < 8) return null
  g.putImageData(img, 0, 0)
  const pad = 4
  l = Math.max(0, l - pad)
  t = Math.max(0, t - pad)
  r = Math.min(w, r + pad)
  b = Math.min(h, b + pad)
  const kx = at.w / w,
    ky = at.h / h,
    sw = (r - l) * kx,
    sh = (b - t) * ky,
    k = Math.min(1, 900 / Math.max(sw, sh)),
    out = document.createElement('canvas')
  out.width = Math.round(sw * k)
  out.height = Math.round(sh * k)
  const o = out.getContext('2d')!
  o.imageSmoothingQuality = 'high'
  /* 가장자리가 톱니처럼 보이지 않게 살짝 번지게 */
  o.filter = `blur(${Math.max(0.6, (kx * k) / 2).toFixed(1)}px)`
  o.drawImage(hole, l, t, r - l, b - t, 0, 0, out.width, out.height)
  o.filter = 'none'
  o.globalCompositeOperation = 'source-in'
  o.drawImage(photo, at.x + l * kx, at.y + t * ky, sw, sh, 0, 0, out.width, out.height)
  return out.toDataURL('image/png')
}
/** 떠오른 그림을 손끝에 붙여 옮겨요 */
export function carry(url: string, x: number, y: number, done: () => void) {
  const ghost = document.createElement('div')
  ghost.className = 'shot-ghost'
  ghost.dataset.cut = ''
  ghost.innerHTML = `<img alt="" src="${url}"><span>메모장에 놓기</span>`
  document.body.append(ghost)
  document.body.classList.add('is-shot-dragging')
  let to: HTMLElement | null = null
  const tell = (name: string, detail: unknown) => to?.dispatchEvent(new CustomEvent(name, { detail })),
    move = (e: PointerEvent) => place(e.clientX, e.clientY)
  function place(px: number, py: number) {
    const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1
    ghost.style.transform = `translate(${px / z}px,${py / z}px)`
    const t = document.elementFromPoint(px, py)?.closest('.note-rich')?.querySelector<HTMLElement>('.note-rich-editor') ?? null
    if (t === to) return
    tell('note-drop-hover', false)
    to = t
    tell('note-drop-hover', true)
    ghost.dataset.over = to ? '1' : ''
  }
  function end(e: PointerEvent | KeyboardEvent) {
    if (e instanceof KeyboardEvent && e.key !== 'Escape') return
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', end)
    window.removeEventListener('keydown', end)
    const ok = e.type === 'pointerup' && !!to
    if (ok) tell('note-drop-image', { url, x: (e as PointerEvent).clientX, y: (e as PointerEvent).clientY })
    else tell('note-drop-hover', false)
    ghost.dataset.drop = ok ? '1' : '0'
    setTimeout(() => ghost.remove(), ok ? 10 : 180)
    document.body.classList.remove('is-shot-dragging')
    done()
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
  window.addEventListener('keydown', end)
  place(x, y)
}
