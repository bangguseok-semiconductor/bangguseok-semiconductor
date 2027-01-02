/* 위에서 내려다본 진짜 같은 웨이퍼 한 장. 한 번만 그려서 여러 곳에 써요.
   좌표는 지름 320 안의 값이에요: 칩은 18 + 22칸, 크기 20 */
let made: string | null = null
export function waferPic() {
  if (made !== null) return made
  if (typeof document === 'undefined') return ''
  const S = 3,
    c = document.createElement('canvas')
  c.width = c.height = 320 * S
  const g = c.getContext('2d')
  if (!g) return (made = '')
  g.scale(S, S)
  let s = 11
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const round = (r: number) => {
    g.beginPath()
    /* 아래쪽의 작은 홈(노치) */
    const a = Math.PI / 2
    g.arc(160, 160, r, a + 0.035, a - 0.035 + Math.PI * 2)
    g.lineTo(160, 160 + r - 6)
    g.closePath()
  }
  round(158)
  const rim = g.createLinearGradient(40, 20, 280, 300)
  rim.addColorStop(0, '#f4f6f8')
  rim.addColorStop(0.5, '#aeb5bd')
  rim.addColorStop(1, '#7d858f')
  g.fillStyle = rim
  g.fill()
  g.save()
  round(154.5)
  g.clip()
  g.fillStyle = '#98a0aa'
  g.fillRect(0, 0, 320, 320)
  /* 칩의 회로: 같은 그림이 칸마다 되풀이돼요 */
  const die = (x: number, y: number) => {
    g.fillStyle = '#5f6b78'
    g.fillRect(x, y, 20, 20)
    const box = (a: number, b: number, w: number, h: number, f: string) => { g.fillStyle = f; g.fillRect(x + a, y + b, w, h) }
    box(1.2, 1.2, 8, 7.6, '#7d8794')
    box(10.4, 1.2, 8.4, 7.6, '#77828f')
    box(1.2, 10, 11.4, 8.8, '#8b8f93')
    box(13.8, 10, 5, 3.8, '#a39a86')
    box(13.8, 15, 5, 3.8, '#6b7c86')
    g.strokeStyle = 'rgba(28,36,46,.34)'
    g.lineWidth = 0.35
    g.beginPath()
    for (let i = 1; i < 8; i++) { g.moveTo(x + 1.2 + i, y + 1.2); g.lineTo(x + 1.2 + i, y + 8.8); g.moveTo(x + 10.4, y + 1.2 + i * 0.95); g.lineTo(x + 18.8, y + 1.2 + i * 0.95) }
    for (let i = 1; i < 11; i++) { g.moveTo(x + 1.2 + i, y + 10); g.lineTo(x + 1.2 + i, y + 18.8) }
    g.stroke()
  }
  for (let y = -1; y < 15; y++) for (let x = -1; x < 15; x++) die(18 + x * 22, 18 + y * 22)
  /* 빛이 회로에 부딪혀 생기는 옅은 무지개 */
  const turn = g.createConicGradient(-0.6, 160, 160),
    hue = ['#5fa0b4', '#7f8fc4', '#b58ab0', '#c9a36e', '#8fb083', '#5fa0b4']
  for (let k = 0; k < 2; k++) hue.slice(0, 5).forEach((h, i) => turn.addColorStop((k + i / 5) / 2, h))
  turn.addColorStop(1, hue[5])
  g.globalCompositeOperation = 'overlay'
  g.globalAlpha = 0.72
  g.fillStyle = turn
  g.fillRect(0, 0, 320, 320)
  const shine = g.createConicGradient(0.5, 160, 160)
  for (const [at, v] of [[0, 0], [0.09, 0.05], [0.14, 0.62], [0.19, 0.05], [0.3, 0], [0.56, 0], [0.61, 0.08], [0.66, 0.5], [0.71, 0.06], [0.8, 0], [1, 0]]) shine.addColorStop(at, `rgba(255,255,255,${v})`)
  g.globalCompositeOperation = 'screen'
  g.globalAlpha = 1
  g.fillStyle = shine
  g.fillRect(0, 0, 320, 320)
  g.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.05 * rnd()})`; g.fillRect(rnd() * 320, rnd() * 320, 1, 1) }
  const dusk = g.createRadialGradient(130, 110, 60, 160, 160, 160)
  dusk.addColorStop(0, 'rgba(10,18,28,0)')
  dusk.addColorStop(1, 'rgba(10,18,28,.3)')
  g.fillStyle = dusk
  g.fillRect(0, 0, 320, 320)
  g.restore()
  return (made = c.toDataURL('image/webp', 0.9))
}
