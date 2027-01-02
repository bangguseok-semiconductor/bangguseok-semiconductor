import { type Frame, ease, clamp } from './process.ts'
// Front sections in a common design coordinate system. All movement is a pure function of the playback clock.
/* aim을 주면 그 자리를 가운데 두고 확대해서 그려요 */
export type Aim = { x: number; y: number; z: number; /** 처음 배우는 화면에서는 수치 글자를 빼요 */ plain?: boolean }
export function section(c: CanvasRenderingContext2D, f: Frame, labels: boolean, aim: Aim = { x: 400, y: 240, z: 1 }) {
  const {
    k,
    t,
    gas,
    rf,
    bias,
    heat,
    film,
    boat,
    pulse,
    insert,
    contact,
    spin,
    sx,
    sy,
    done,
    site,
    zTouch,
    headX,
    headZ,
    picked,
    placed,
  } = f
  const W = c.canvas.width,
    H = c.canvas.height,
    scale = Math.min(W / 800, H / 480)
  const E = (a: number, b: number) => ease(t, a, b)
  const tau = 2 * Math.PI
  const blue = '#66ceff',
    teal = '#55f1ce',
    violet = '#b596ff',
    gold = '#ffbd62',
    red = '#ff755f',
    paper = '#e7eef5',
    black = '#111b26'
  type Paint = string | CanvasGradient
  c.clearRect(0, 0, W, H)
  c.save()
  c.translate(W / 2, H / 2)
  c.scale(scale * aim.z, scale * aim.z)
  c.translate(-aim.x, -aim.y)
  function path(d: string, s: Paint, weight = 1) {
    c.strokeStyle = s
    c.lineWidth = weight
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.stroke(new Path2D(d))
  }
  function fill(d: string, s: Paint) {
    c.fillStyle = s
    c.fill(new Path2D(d))
  }
  function rect(x: number, y: number, w: number, h: number, s: Paint, r = 0) {
    if (w <= 0 || h <= 0) return
    c.fillStyle = s
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  function dot(x: number, y: number, r: number, s: Paint, h = r) {
    c.beginPath()
    c.ellipse(x, y, r, h, 0, 0, tau)
    c.fillStyle = s
    c.fill()
  }
  function grad(x: number, y: number, w: number, h: number, colors: string[]) {
    let g = c.createLinearGradient(x, y, x + w, y + h)
    colors.forEach((s, j) => g.addColorStop(j / (colors.length - 1), s))
    return g
  }
  function label(s: string, x: number, y: number, col = paper, align: CanvasTextAlign = 'center', sz = 15) {
    c.save()
    c.fillStyle = col
    c.font = '600 ' + sz + 'px "Segoe UI", "Malgun Gothic", sans-serif'
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillText(s, x, y)
    c.restore()
  }
  const taken = { left: [] as number[], right: [] as number[] }
  function note(s: string, x: number, y: number, right = false, col = paper) {
    if (!labels) return
    const edge = right ? 653 : 147,
      tx = right ? 665 : 135,
      /* 그림이 작아지는 좁은 화면에서도 부품 이름은 읽을 수 있는 크기로 */
      shrink = Math.hypot(c.getTransform().a, c.getTransform().b) / (globalThis.devicePixelRatio || 1),
      size = Math.min(23, Math.max(14, 11.5 / (shrink || 1))),
      rows = right ? taken.right : taken.left
    let ty = y
    for (const q of rows) if (Math.abs(ty - q) < size * 1.15) ty = q + size * 1.15
    rows.push(ty)
    path('M' + x + ' ' + y + ' H' + edge, '#9bb4c3ac', 1.15)
    dot(x, y, 2.6, col)
    label(s, tx, ty, col, right ? 'left' : 'right', size)
  }
  function glow(x: number, y: number, w: number, h: number, col: string, level: number) {
    if (level < 0.003) return
    c.save()
    c.translate(x, y)
    c.scale(w, h)
    c.globalAlpha = clamp(level)
    let g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, col)
    g.addColorStop(0.46, col + '8a')
    g.addColorStop(1, col + '00')
    dot(0, 0, 1, g)
    c.restore()
  }
  const axis = ['#505f70', '#c4d3dc', '#f9fbfc', '#acb9c8', '#788999', '#596976', '#8999ac', '#435164']
  const face = ['#eff5f8', '#a6b6c4', '#6b7d90', '#3e4d5c', '#7d8b98']
  function metal(x: number, y: number, w: number, h: number, horiz = true, r = 3) {
    rect(x - 1, y - 1, w + 2, h + 2, '#07121d', r)
    rect(x, y, w, h, grad(x, y, horiz ? 0 : w, horiz ? h : 0, horiz ? face : axis), r)
    rect(x + 2, y + 1, w - 4, 1.1, '#ffffff8c')
    if (h > 16) rect(x + 2, y + h - 3, w - 4, 1.4, '#141e2c77')
  }
  function disk(x: number, y: number, r: number, h: number, s: Paint, col: Paint = '#dce4eb', turn?: number) {
    rect(x - r, y, 2 * r, h, s)
    dot(x, y + h, r, s, r * 0.098)
    dot(x, y, r, col, r * 0.098)
    if (turn !== undefined)
      for (let i = 0; i < 13; i++) {
        let a = tau * (i / 13 + turn)
        if (Math.sin(a) < 0) continue
        rect(x + r * Math.cos(a) - 1, y + r * 0.098 * Math.sin(a) + 1, 2, h - 2, i === 0 ? gold : '#2634469e')
      }
  }
  function bolt(x: number, y: number) {
    dot(x, y, 4.4, black)
    dot(x, y, 3.15, '#a5b3c1')
    path('M' + (x - 1.3) + ' ' + (y - 1.3) + 'l2.6 2.6', black, 1.4)
  }
  function bar(x: number, y: number, w: number, h = 20) {
    metal(x, y, w, h)
    for (const i of [x + 12, x + w - 12]) bolt(i, y + h / 2)
  }
  function tube(d: string, w = 11) {
    path(d, '#121d29', w + 3)
    path(d, '#6b7e8b', w)
    path(d, '#c4d3db', w * 0.67)
    path(d, '#71869d', w * 0.35)
  }
  function flow(d: string, col: string, v: number, len = 12, rate = 72) {
    if (v <= 0.01) return
    c.save()
    c.globalAlpha = clamp(v)
    c.setLineDash([len * 0.42, len])
    c.lineDashOffset = -rate * t
    c.shadowColor = col
    c.shadowBlur = 6
    path(d, col, 3.4)
    c.restore()
  }
  function chip(x: number, y: number, w: number, s = blue) {
    rect(x, y, w, 6, '#d4d9f5', 2)
    rect(x + 1, y + 1, w - 2, 2, s)
    rect(x + 1, y + 4, w - 2, 1.5, '#636d96')
  }
  function heatGrid(x: number, y: number, w: number, h: number, b: number) {
    rect(x, y, w, h, '#593831', 4)
    for (let a = 0; a < 8; a++)
      rect(
        x + 3 + (a * (w - 4)) / 8,
        y + 2,
        (w - 4) / 8 - 3,
        h - 4,
        grad(x, y, 0, h, ['#ab4835', '#ffbd58', '#a14228']),
        2,
      )
    glow(x + w / 2, y + h / 2, w * 0.88, h * 2.5, '#ff7d18', b * 0.77)
  }
  function pedestal(x: number, y: number, w: number) {
    metal(x - 24, y, 48, 422 - y, false)
    bar(x - w / 2, y, w, 28)
    bar(x - 87, 422, 174, 23)
  }
  function plasma() {
    const etch = k === 3,
      top = etch ? 162 : 171,
      bottom = etch ? 310 : 346 - 48 * heat
    // Gas box and valve manifold
    const gases = etch ? ['SF₆', 'O₂', 'Ar'] : ['He → TEOS', 'O₂', 'NH₃']
    for (let j = 0; j < 3; j++) {
      const x = 268 + j * 132,
        col = [blue, teal, gold][j]
      const d = 'M' + x + ' 28 V83 Q' + x + ' 91 ' + (x + (j === 2 ? -9 : 9)) + ' 91 H400 V138'
      tube(d, 8)
      flow(d, col, gas, 9, 114)
      rect(x - 51, 22, 102, 44, '#253745', 6)
      rect(x - 49, 24, 98, 40, '#0c1927', 5)
      label(gases[j], x, aim.plain ? 44 : 37, col, 'center', 14)
      if (!aim.plain) label(
        (gas * (etch ? [180, 120, 10] : [300, 300, 20])[j]).toFixed(0) + ' sccm',
        x,
        53,
        '#c5d4e7',
        'center',
        12,
      )
      dot(x - 42, 32, 2.3, gas > 0.1 ? teal : '#6e818f')
    }
    rect(194, 141, 412, 246, grad(0, 140, 0, 257, ['#060f1c', '#1d3043', '#050f1a']), 10)
    for (let i of [0, 1]) {
      const x = 175 + i * 422
      metal(x, 139, 29, 240, false)
      for (const y of [157, 181, 337, 365]) bolt(x + 14, y)
      bar(x - 10, 132, 49, 14)
      bar(x - 10, 367, 49, 14)
      const out = i ? 'M578 349 V406 H638' : 'M222 349 V406 H140'
      tube(out, 18)
      flow(out, blue, Math.max(gas * 0.66, (1 - E(4.7, 4.93)) * E(4, 4.03)), 13)
    }
    bar(191, 378, 418)
    if (etch) {
      for (let j = 0; j < 3; j++) {
        let y = 103 + 10 * j
        rect(242, y, 316, 8, grad(0, y, 0, 8, ['#72362b', '#ffd0a1', '#b4552a', '#723128']), 5)
        glow(400, y + 4, 220, 10, '#ffb264', rf * 0.55)
      }
      rect(210, 133, 380, 18, grad(0, 133, 0, 18, ['#ffffff', '#a9cbdc', '#7190a9']), 2)
    } else {
      bar(212, 110, 376, 24)
      metal(231, 135, 338, 19)
      rect(246, 154, 308, 9, '#647584')
      for (let j = 0; j < 25; j++) rect(252 + j * 12, 155, 4, 8, black)
    }
    const z = bottom - 7
    // Bottom-face heater and loading blade
    pedestal(400, bottom, 318)
    if (etch) rect(246, bottom + 2, 308, 10, '#b6cecc', 2)
    else heatGrid(246, bottom + 4, 308, 15, heat)
    const yy = etch ? z - 32 * (1 - E(0.57, 0.88)) : z - 28 * (1 - E(0.65, 1)) + 28 * E(4.45, 4.74) * -1
    if (!etch) {
      for (let x of [297, 503]) metal(x, yy + 6, 5, bottom - yy + 4, false)
    }
    const blade = f.docked ? 0 : E(0.05, 0.57) * (1 - E(0.63, 0.97)) + E(4.52, 4.77) * (1 - E(4.8, 5))
    if (blade > 0.01) {
      rect(146, yy + 6, 394 * blade, 7, '#a2b8c9', 2)
      rect(159, yy + 7, 360 * blade, 1, '#fff')
    }
    c.save()
    c.beginPath()
    c.rect(168, 170, 445, 201)
    c.clip()
    const shift = -430 * (1 - insert)
    chip(253 + shift, yy, 294)
    if (etch) {
      for (let j = 0; j < 9; j++) {
        rect(253 + shift + j * 33, yy - 15, 31, 16, '#7a9bc2')
        rect(253 + shift + j * 33, yy - 19, 16, 5, gold)
        rect(269 + shift + j * 33, yy - 15, 17, 14 * film, '#101d2a')
      }
    } else rect(253 + shift, yy - film * 10, 294, 10 * film, '#b8a3ff', 1)
    c.restore()
    if (gas > 0.001) {
      for (let j = 0; j < 17; j++) {
        const xx = 263 + j * 17,
          ff = (j * 1.671 + t * 2.6) % 1
        const y = top + ff * (z - top - 25)
        const col = [blue, teal, gold][j % 3]
        c.save()
        c.globalAlpha = gas * (1 - ff * 0.63)
        path(
          'M' +
            xx +
            ' ' +
            (top - 7) +
            'Q' +
            xx +
            ' ' +
            (top + 26) +
            ' ' +
            (xx + (xx - 400) * 0.12) +
            ' ' +
            (z - 28),
          col + '41',
          1,
        )
        dot(xx + (xx - 400) * 0.12 * ff, y, 2.3, col, 3.7)
        c.restore()
      }
    }
    if (rf > 0.001) {
      glow(400, (top + z) / 2 - 12, 232, 101, '#7c46ff', rf)
      glow(400, (top + z) / 2, 193, 47, '#e3bbff', rf * 0.9)
      for (let j = 0; j < 84; j++) {
        const x = 252 + ((j * 77.3 + t * 11) % 290),
          y = (top + z) / 2 + 28 * Math.sin(j * 31.13 + t * 6.3)
        dot(x, y, 0.45 + rf * (j % 4) * 0.37, '#f6edff')
      }
      if (etch) for (let j = 0; j < 9; j++) flow('M' + (278 + 33 * j) + ' 222 v59', violet, bias, 9, 98)
    }
    const signal = rf
    let wave = 'M86 116'
    for (let j = 0; j < 79; j++)
      wave += ' L' + (86 + j) + ' ' + (116 + 9 * Math.sin(j * 0.32 - t * 33) * signal)
    if (!aim.plain) path(wave, signal ? violet : '#6589a3', 2)
    if (!etch && heat > 0.99 && !aim.plain) {
      path('M572 164h9v' + (yy - 164) + 'h-9', paper, 1)
      label('5.08 mm', 574, 227, paper, 'right', 13)
    }
    note('가스 유량 제어', 218, 49)
    note(etch ? '유도 코일' : '샤워헤드', 245, etch ? 105 : 148, true)
    note(etch ? '소스 RF' : 'RF 전원', 170, 89, false, violet)
    if (rf > 0.01) note('플라즈마', 264, 205, false, violet)
    if (insert > 0.94)
      note(
        etch ? '식각 영역' : film > 0.01 ? '산화막' : '웨이퍼',
        509,
        yy - (etch ? 7 : film * 7),
        true,
        gold,
      )
    note(etch ? '정전척' : '히터 지지대', 252, bottom + 15, false, etch ? paper : gold)
    note('배기', 636, 406, true, blue)
    if (!aim.plain) label(
      etch
        ? 'BIAS  ' + Math.round(100 * bias) + ' W'
        : heat > 0.994
          ? '반응 위치'
          : heat < 0.003
            ? '이송 위치'
            : '승강 중',
      400,
      460,
      heat > 0.99 || bias > 0.2 ? teal : paper,
      'center',
      14,
    )
  }
  function crystal() {
    const rise = E(2, 4.82),
      seed = 1 - E(1, 1.84)
    const tip = 311 - 152 * seed - 37 * E(4.35, 5)
    const shoulder = tip - 16 - 23 * E(2, 2.94) - 156 * rise
    const radius = 5 + 57 * E(2, 2.88)
    bar(204, 35, 392, 23)
    for (const a of [0, 1]) {
      metal(213 + a * 346, 60, 28, 354, false)
      bar(211 + a * 346, 184, 32, 15)
      for (let j = 0; j < 10; j++) heatGrid(251 + 265 * a, 239 + 15 * j, 31, 12, E(0, 1))
    }
    bar(205, 414, 390, 26)
    metal(383, 375, 34, 39, false)
    fill(
      'M285 265H302V334Q303 360 335 360H465Q498 360 498 334V265H515V340Q515 380 472 380H328Q285 380 285 340Z',
      grad(285, 0, 230, 0, axis),
    )
    rect(301, 305, 198, 56, grad(0, 305, 0, 60, ['#ffe9ab', '#ff9b47', '#c3441c']), 15)
    dot(400, 308, 98, '#ffd36c', 9)
    glow(400, 311, 156, 86, '#ff9424', 0.32 + 0.46 * E(0, 1))
    metal(392, 11, 16, shoulder - 11, false)
    bar(372, shoulder - 11, 56, 21)
    const d =
      'M395 ' +
      (shoulder + 9) +
      'L' +
      (400 - radius) +
      ' ' +
      Math.min(shoulder + 32, tip) +
      'V' +
      (tip - 28 * E(4, 4.51)) +
      'L395 ' +
      tip +
      'H405L' +
      (400 + radius) +
      ' ' +
      (tip - 28 * E(4, 4.51)) +
      'V' +
      Math.min(shoulder + 32, tip) +
      'L405 ' +
      (shoulder + 9) +
      'Z'
    fill(
      d,
      grad(400 - radius, 0, 2 * radius, 0, [
        '#343e4b',
        '#647491',
        '#b0bfda',
        '#535f7f',
        '#172541',
        '#455676',
      ]),
    )
    if (t > 2.6) {
      c.save()
      c.clip(new Path2D(d))
      rect(400 + radius * Math.sin(t * 6) - 9, 55, 13, 260, '#ffffff29')
      c.restore()
    }
    for (let j = 0; j < 6; j++)
      dot(400 + 83 * Math.sin(t * 4 + j * 1.04), 311 + Math.cos(t * 4 + j * 1.04) * 6, 3, gold, 1.5)
    note('인상축', 399, 79)
    note('종결정', 400, shoulder + 13, true)
    note('도가니', 294, 344)
    note('측면 히터', 532, 333, true, gold)
    note('실리콘 융액', 417, 355, true, gold)
  }
  function oxide() {
    const bottom = 358 - 135 * boat,
      top = bottom - 136
    rect(296, 42, 208, 346, grad(296, 0, 208, 0, ['#42566c', '#192a3d', '#1e2e42', '#596c7c']), 26)
    bar(260, 32, 280, 22)
    for (let i = 0; i < 2; i++) {
      metal(263 + i * 250, 62, 24, 301, false)
      for (let j = 0; j < 14; j++) heatGrid(291 + i * 188, 65 + j * 15, 21, 11, 0.24 + heat * 0.67)
      metal(322 + i * 148, top - 1, 8, 145, false)
      for (const y of [0, 1, 2]) bar(257 + i * 252, 75 + y * 122, 36, 15)
    }
    for (let j = 0; j < 15; j++) {
      chip(328, top + j * 9, 144, '#7098d6')
      rect(328, top + j * 9 - 1, 144, film * 2.5, '#ffd598')
    }
    glow(400, 161, 129, 155, '#fe872a', heat * 0.38)
    bar(298, bottom, 204, 18)
    metal(384, bottom + 18, 32, 415 - bottom, false)
    bar(307, 428, 186, 20)
    const supply = 'M112 74 H222 V16 H400 V41',
      out = 'M493 342 V395 H634'
    tube(supply, 11)
    tube(out, 11)
    flow(supply, gas > 0.5 ? blue : teal, 1, 14, 91)
    flow(out, gas > 0.5 ? blue : teal, 1, 14)
    for (let j = 0; j < 20; j++)
      dot(313 + (j % 2) * 174, 60 + ((t * 130 + j * 47) % 270), 2.7, gas > 0.5 ? blue : teal)
    label(gas > 0.5 ? 'O₂' : 'N₂', 100, 73, gas > 0.5 ? blue : teal)
    note('히터', 302, 119, false, gold)
    note('석영 반응관', 496, 77, true)
    note('웨이퍼 보트', 327, bottom - 38)
    note('배기', 619, 395, true, blue)
    note('승강축', 400, 401)
  }
  function litho() {
    const track = t < 1 || t >= 4
    const slide = E(3, 3.42) * 115
    const x = track ? 400 : 457 - slide
    pedestal(400, 344, 453)
    const base = grad(200, 0, 400, 0, axis)
    disk(x, 323, 180, 15, base, '#758c9a', track ? t * 2.7 : 0)
    disk(x, 312, 166, 7, base, '#697d99', track ? t * 2.7 : 0)
    if (track) {
      const m = t < 1 ? E(0, 0.9) : 1
      rect(200, 84, 400, 161, '#354457', 8)
      for (const s of [210, 564]) metal(s, 82, 26, 196, false)
      bar(193, 59, 414, 28)
      const a = t < 1 ? E(0, 0.67) * (1 - E(0.69, 1)) : E(4, 4.52) * (1 - E(4.72, 5))
      tube('M237 135 H400 V206', 26)
      metal(381, 165, 38, 52, false)
      metal(393, 216, 14, 24, false)
      if (a > 0.01) flow('M400 243V307', t < 1 ? gold : blue, a, 12, 95)
      dot(400, 308, m * 162, t < 1 ? '#c48547' : '#708ac2', m * 16)
      for (let j = -7; j <= 7; j++)
        if (t >= 4 && j % 2 === 0) rect(400 + j * 19, 303, 11, 8 * (1 - E(4.38, 4.97)), gold)
      note(t < 1 ? '감광액 노즐' : '현상액 노즐', 400, 182, true)
      note('회전 척', 260, 336)
      note(t < 1 ? '감광막' : '현상 패턴', 504, 306, true, gold)
    } else {
      bar(249, 31, 302, 29)
      metal(367, 59, 66, 27, false)
      rect(278, 100, 244, 9, '#abdbff')
      for (let j = 0; j < 12; j++) rect(280 + j * 21, 97, 9, 11, black)
      for (let j = 0; j < 5; j++) {
        const w = 161 - 14 * j
        bar(400 - w / 2, 138 + 23 * j, w, 20)
        dot(400, 156 + j * 23, w * 0.41, '#8db6d2', 6)
      }
      const flash = pulse > 0.5,
        beam = flash ? 375 + 50 * ((t * 2.5) % 1) : 400
      if (flash) {
        fill('M362 75H438L' + (beam + 16) + ' 139H' + (beam - 16) + 'Z', '#aa80ff94')
        fill('M350 251H450L' + (beam + 7) + ' 308H' + (beam - 7) + 'Z', '#9c6fff95')
        glow(beam, 294, 52, 55, '#b880ff', 0.74)
      }
      for (let j = -6; j <= 6; j++)
        for (let m = -2; m <= 2; m++) {
          const on = (j < 0 && t >= 3) || (j >= 0 && t >= 3.42)
          rect(x + j * 22 - 9, 308 + m * 4, 19, 3, on ? '#bfa0fc' : '#dab07b')
        }
      note('레티클', 493, 101, true)
      note('투영 렌즈', 345, 177)
      note('웨이퍼', x + 104, 310, true)
      note('XY 스테이지', 237, 354)
      if (!aim.plain) label('193 nm', 193, 66, violet)
    }
  }

  function polish() {
    const plate = grad(184, 0, 432, 0, axis)
    metal(363, 345, 74, 87, false)
    bar(240, 428, 320)
    disk(400, 325, 220, 36, plate, '#95a6b2', spin > 0 ? (Math.min(4.33, t) - 2) * 1.902 : 0)
    disk(400, 307, 216, 14, grad(0, 305, 0, 24, ['#d7cb98', '#645b36']), '#c2b67a')
    for (let j = 0; j < 9; j++) {
      c.strokeStyle = '#807337'
      c.lineWidth = 1.4
      c.beginPath()
      c.ellipse(400, 308, 212 - j * 21, 21 - j * 2.1, 0, 0, tau)
      c.stroke()
    }
    const xx = 427 - 85 * (1 - E(0, 0.85)) + 18 * Math.sin(t * 8) * spin,
      h = 205 + 90 * contact
    metal(xx - 35, 34, 70, h - 114, false)
    bar(258, 34, 284, 20)
    disk(xx, h - 78, 91, 34, plate, '#c5d0d6', t * spin)
    disk(
      xx,
      h - 47,
      116,
      42,
      grad(xx - 116, 0, 232, 0, axis),
      '#667689',
      Math.max(0, Math.min(t - 2, 2.33)) * 1.816,
    )
    disk(xx, h - 6, 113, 9, '#bb7549', '#ea9b5a')
    tube('M166 122 H230 V219', 19)
    metal(221, 216, 18, 28, false)
    if (gas > 0.02) {
      flow('M230 246V309', teal, gas, 10, 140)
      for (let j = 0; j < 33; j++) {
        let a = j * 6.99 + t * 7
        dot(400 + (146 + (j % 5) * 13) * Math.cos(a), 310 + 17 * Math.sin(a), 2.2, teal, 1.3)
      }
    }
    if (t > 4.51) for (let j = -2; j <= 2; j++) flow('M607 159L' + (420 + j * 37) + ' 245', blue, 1, 9, 91)
    note('슬러리', 211, 121, false, teal)
    note('캐리어 헤드', xx + 92, h - 32, true)
    note('연마 패드', 235, 308)
    note('정반', 603, 345, true)
  }
  function probe() {
    const raised = zTouch * 34,
      dx = 320 - 62 * sx,
      dy = 331 - raised
    bar(201, 48, 238, 20)
    metal(241, 69, 158, 86, false)
    for (let j = 0; j < 6; j++) rect(251, 79 + j * 12, 138, 6, black)
    disk(320, 172, 119, 24, grad(201, 0, 238, 0, axis), '#818e9d')
    rect(182, 196, 276, 13, '#397f72', 2)
    for (let j = -4; j <= 4; j++) {
      const x = 320 + j * 26
      rect(x - 5, 209, 10, 13, gold)
      path('M' + x + ' 222 V244 l' + -j * 17 + ' 50', gold, 2.4)
      if (zTouch > 0.98) flow('M' + x + ' 216V244l' + -j * 17 + ' 50', teal, 1, 8, 74)
    }
    if (zTouch > 0.98) glow(320, 294, 80, 27, teal, 0.63)
    metal(dx - 42, dy + 25, 84, 401 - dy, false)
    bar(148, 404, 350, 26)
    disk(dx, dy + 12, 132, 26, grad(dx - 132, 0, 264, 0, axis), '#8a96b4')
    disk(dx, dy + 1, 129, 8, '#98bacd', '#35436b')
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) rect(dx - 91 + 62 * i, dy - 6 + 5 * (j - 1 - sy), 58, 4, '#bbd2e2')
    rect(504, 118, 224, 243, '#0e1928', 14)
    label('검사 맵', 616, 143)
    for (let j = 0; j < 9; j++) {
      const x = 527 + 61 * (j % 3),
        y = 166 + 52 * Math.floor(j / 3)
      const col = j < done ? (j === 5 ? red : teal) : site === j && t >= 1 ? gold : '#455a73'
      rect(x, y, 55, 46, col, 4)
      rect(x + 2, y + 2, 51, 42, '#172937', 3)
      label(j < done ? (j === 5 ? 'NG' : 'OK') : '0' + (j + 1), x + 27, y + 23, col)
    }
    label(done + ' / 9', 617, 340, teal)
    note('테스트 헤드', 244, 119)
    note('프로브 카드', 195, 203)
    note('탐침', 281, 266, false, gold)
    note('척', dx - 85, dy + 29)
  }
  function bond() {
    bar(157, 53, 486, 25)
    bar(157, 85, 486, 13)
    for (const x of [171, 597]) metal(x, 97, 29, 287, false)
    const x = 291 + 218 * headX,
      y = 219 + 89 * headZ
    metal(x - 54, 77, 108, 61, false)
    metal(x - 26, 137, 52, y - 161, false)
    metal(x - 43, y - 63, 86, 38)
    metal(x - 18, y - 26, 36, 26, false)
    for (let i = 0; i < 4; i++) rect(x - 39, y - 56 + i * 6, 78, 3, black)
    bar(136, 384, 528, 40)
    disk(291, 329, 118, 14, grad(173, 0, 236, 0, axis), '#78869c')
    rect(182, 320, 218, 9, '#4a7eaf')
    for (let j = -2; j <= 2; j++) if (j != 0) rect(271 + j * 42, 308, 38, 11, '#8ba6d1', 2)
    const eject = E(1, 1.58) * (1 - E(1.81, 2.28))
    metal(282, 335 - 16 * eject, 18, 48 + 16 * eject, false)
    metal(269, 362, 44, 20)
    for (let j = 0; j < 3; j++) rect(427, 328 + j * 18, 189, 16, '#4d6379', 3)
    rect(424, 319, 195, 11, '#3f947b')
    for (let j = 0; j < 6; j++) rect(487 + j * 8, 316, 5, 4, gold)
    const X = picked ? x : placed ? 509 : 291,
      Y = picked ? y : 308
    rect(X - 19, Y, 38, 11, grad(X - 19, 0, 38, 0, ['#3970af', '#dae9ff', '#516bb1']), 2)
    if (t < 1) {
      path('M260 233L270 304 M322 233L312 304', blue)
      glow(291, 305, 39, 13, blue, 0.52)
    }
    if (picked) glow(x, y + 3, 40, 17, teal, 0.47)
    if (t > 3.49 && t < 4.05) glow(509, 315, 50, 13, gold, 0.8)
    note('본딩 헤드', x + 33, y - 46, true)
    note('다이싱 프레임', 191, 329)
    note('이젝터', 279, 364)
    note('기판', 582, 326, true)
    note('선형 가이드', 590, 65, true)
  }
  // soft floor shadow behind the section
  glow(400, 432, 309, 28, '#050911', 0.84)
  ;[crystal, oxide, litho, plasma, plasma, polish, probe, bond][k]()
  c.restore()
}
