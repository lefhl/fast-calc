// A single portrait canvas is both the on-screen card and the downloadable PNG.
window.posterPainter = function (canvas, atlases) {
  const ctx = canvas.getContext('2d')
  const ink = '#1e1929'
  const cream = '#fff9e6'
  const yellow = '#ffdf55'
  const mint = '#acedd7'
  const pink = '#ff9ec8'
  const blue = '#304ac1'
  const lilac = '#cabbff'
  const red = '#b42340'
  const width = 1080
  const height = 1350

  function rect(color, x, y, w, h) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }

  function rotate(x, y, angle, paint) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    paint()
    ctx.restore()
  }

  function label(text, x, y, size, color, maxWidth, align = 'center', bold = false) {
    ctx.font = '700 ' + size + 'px Recap, system-ui, sans-serif'
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    if (bold) {
      ctx.strokeStyle = color
      ctx.lineWidth = size * .045
      ctx.lineJoin = 'round'
      ctx.strokeText(text, x, y, maxWidth)
    }
    ctx.fillText(text, x, y, maxWidth)
  }

  function headline(title, color, center, size = 128) {
    const words = title.toLocaleUpperCase('ru').split(' ')
    if (title.length <= 11 || words.length === 1) {
      label(words.join(' '), 540, center, size, color, 954, 'center', true)
    } else {
      const breaks = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
      const difference = ([a, b]) => Math.abs(a.length - b.length)
      const [first, second] = breaks.sort((a, b) => difference(a) - difference(b))[0]
      label(first, 540, center - size * .46, size, color, 950, 'center', true)
      label(second, 540, center + size * .46, size, color, 950, 'center', true)
    }
  }

  function caption(text, color) {
    let size = 50
    let lines
    do {
      ctx.font = '700 ' + size + 'px Recap, system-ui, sans-serif'
      lines = ['']
      for (const word of text.split(' ')) {
        const line = (lines.at(-1) + ' ' + word).trim()
        if (ctx.measureText(line).width > 947) lines.push(word)
        else lines[lines.length - 1] = line
      }
      if (lines.length <= 3) break
      size -= 2
    } while (size > 36)
    lines.forEach((line, i) => label(line, 540, 1187 + (i - (lines.length - 1) / 2) * size * 1.18, size, color, 952))
  }

  function burst(x, y, outer, inner, points, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    for (let i = 0; i < 2 * points; i++) {
      const radius = i % 2 === 0 ? outer : inner
      const angle = Math.PI * i / points
      ctx.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle))
    }
    ctx.closePath()
    ctx.fill()
  }

  function sticker(id, x, y, side, angle = 0) {
    const image = atlases[Math.floor(id / 9)]
    const cell = id % 9
    // The first sheet has slightly different gutters around each die cut.
    const boxes = [
      [5, 1, 400, 419], [415, 40, 410, 370], [850, 16, 400, 408],
      [10, 426, 380, 407], [392, 418, 427, 404], [817, 439, 430, 380],
      [1, 839, 415, 415], [424, 820, 389, 429], [812, 840, 442, 414],
    ]
    const [sx, sy, sw, sh] = id < 9 ? boxes[cell] :
      [(cell % 3) * 418, Math.floor(cell / 3) * 418, 418, 418]
    const scale = side / Math.max(sw, sh)
    const w = sw * scale
    const h = sh * scale
    rotate(x, y, angle, () => {
      ctx.shadowColor = '#180e2740'
      ctx.shadowOffsetY = 12
      ctx.shadowBlur = 4
      ctx.drawImage(image, sx, sy, sw, sh, -w / 2, -h / 2, w, h)
    })
  }

  function checkers(y, color, size = 36) {
    for (let i = 0; i < width / size; i++) rect(color, size * i, y + (i % 2) * size, size, size)
  }

  function grid(color) {
    for (let x = 0; x < width; x += 72) rect(color, x, 0, 2, height)
    for (let y = 0; y < height; y += 72) rect(color, 0, y, width, 2)
  }

  function cover() {
    rect(lilac, 0, 0, width, height)
    grid('#6242d31c')
    burst(90, 452, 65, 18, 4, cream)
    burst(980, 140, 52, 15, 4, cream)
    label('ЗАКУПКИ', 540, 191, 181, ink, 925, 'center', true)
    rotate(540, 406, -.075, () => {
      rect(blue, -406, -108, 812, 216)
      label('2026', 0, 10, 239, yellow, 770, 'center', true)
    })
    sticker(0, 247, 789, 450, -.24)
    sticker(2, 811, 764, 433, .25)
    sticker(6, 534, 930, 599)
    burst(136, 1114, 60, 14, 4, cream)
    burst(942, 1129, 81, 26, 6, yellow)
    checkers(1278, ink)
  }

  function podium(card) {
    const colors = [[pink, '#ffbad7'], [yellow, '#ffec91'], [mint, '#caf7e7'], [lilac, '#dfd3ff']]
    const [base, beam] = colors[card.art % colors.length]
    rect(base, 0, 0, width, height)
    for (let i = 0; i < 18; i++) {
      rotate(525, 660, i * Math.PI / 9, () => {
        ctx.fillStyle = beam
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(1000, 0)
        ctx.lineTo(1000, 154)
        ctx.fill()
      })
    }
    headline(card.title, ink, 260, 126)
    sticker(card.art, 511, 654, 543, -.09)
    burst(189, 535, 65, 16, 4, cream)
    burst(156, 745, 33, 12, 4, ink)
    burst(877, 722, 52, 14, 4, cream)
    rotate(842, 536, .18, () => {
      burst(0, 0, 136, 113, 15, ink)
      label('№' + card.place, 0, 3, 85, cream, 191, 'center', true)
    })
    rotate(540, 968, -.047, () => {
      rect(ink, -365, -75, 730, 150)
      label(card.value, 0, 0, 110, cream, 660, 'center', true)
    })
  }

  function signature(card) {
    const backgrounds = [blue, '#00634f', '#7024a9', '#a52b44']
    rect(backgrounds[card.art[0] % backgrounds.length], 0, 0, width, height)
    grid('#ffffff17')
    headline(card.title, cream, 239, 115)
    const trio = card.list.length === 3
    const centers = trio ? [207, 540, 873] : [304, 776]
    centers.forEach((x, i) => {
      sticker(card.art[i], x, 562, trio ? 335 : 390, (x - 540) / 1550)
    })
    if (!trio) label('+', 540, 565, 139, yellow, 105, 'center', true)
    burst(82, 354, 41, 11, 4, yellow)
    burst(1000, 370, 56, 14, 4, yellow)
    rotate(540, 905, -.022, () => {
      rect(cream, -475, -123, 950, 252)
      for (let x = -460; x < 475; x += 30) burst(x, 128, 15, 10, 4, cream)
      card.list.forEach((name, i) => {
        const y = (i - (card.list.length - 1) / 2) * 63 + 13
        label(name, 0, y, 47, ink, 889)
      })
      rotate(236, -116, .095, () => {
        rect(yellow, -182, -34, 364, 68)
        label(card.month.toUpperCase(), 0, 0, 39, ink, 310)
      })
    })
  }

  function set(card) {
    rect('#fda6bd', 0, 0, width, height)
    headline(card.title, red, 256, 126)
    rect(red, 64, 425, 952, 620)
    const n = card.list.length
    label(n + '/' + n, 122, 561, 171, cream, 425, 'left', true)
    sticker(card.art, 770, 537, 378, .11)
    card.list.forEach((flavour, i) => {
      const y = 704 + (i + .5) * 313 / n
      rect(cream, 126, y - 18, 36, 36)
      ctx.strokeStyle = ink
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(132, y - 4)
      ctx.lineTo(145, y + 10)
      ctx.lineTo(168, y - 23)
      ctx.stroke()
      label(flavour, 193, y, Math.min(64, 250 / n), cream, 773, 'left')
    })
  }

  function affinity(card) {
    rect('#262144', 0, 0, width, height)
    headline(card.title, pink, 249, 123)
    const fraction = parseInt(card.value, 10) / 100
    for (const [length, color] of [[1, '#514976'], [fraction, mint]]) {
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = 66
      ctx.arc(489, 685, 287, -Math.PI / 2, (length * 2 - .5) * Math.PI)
      ctx.stroke()
    }
    label(card.value, 480, 686, 178, cream, 445, 'center', true)
    sticker(card.art, 797, 898, 392, .12)
    burst(904, 478, 58, 13, 4, yellow)
    burst(161, 965, 74, 16, 4, pink)
  }

  function streak(card) {
    rect('#ff8045', 0, 0, width, height)
    headline(card.title, ink, 237, 112)
    rotate(540, 547, -.12, () => {
      rect(yellow, -600, -95, 1200, 190)
      rect(cream, -600, 113, 1200, 28)
      rect(ink, -600, -140, 1200, 25)
    })
    sticker(8, 548, 536, 460)
    label(card.value, 540, 846, 105, ink, 943, 'center', true)
    const step = 925 / card.list.length
    card.list.forEach((month, i) => {
      const x = 540 + (i - (card.list.length - 1) / 2) * step
      rect(ink, x - step / 2 + 6, 921, step - 12, 111)
      label(month.slice(0, 3).toUpperCase(), x, 978, 49, cream, step - 35)
    })
    checkers(1290, ink, 30)
  }

  function mix(card) {
    rect(mint, 0, 0, width, height)
    grid('#11422313')
    headline(card.title, ink, 237, 117)
    sticker(card.art, 762, 512, 407, .12)
    label(card.value, 296, 517, 101, ink, 451, 'center', true)
    const n = card.list.length
    card.list.forEach(({ name, share }, i) => {
      const y = 665 + (i + .5) * 381 / n
      label(name, 77, y - 22, 46, ink, 724, 'left')
      label(Math.round(share * 100) + '%', 1003, y - 22, 48, ink, 166, 'right')
      rect(cream, 77, y + 16, 926, 31)
      rect([blue, red, ink][i], 77, y + 16, share * 926, 31)
    })
  }

  const layouts = { podium, signature, set, streak, affinity, mix }
  return function paint(card, name) {
    if (!card) return cover()
    layouts[card.type](card)
    const color = ['affinity', 'signature'].includes(card.type) ? cream : ink
    label('ЗАКУПКИ  /  2026', 63, 65, 36, color, 342, 'left')
    label(name, 1017, 65, 40, color, 580, 'right')
    rect(color, 63, 106, 954, 3)
    caption(card.caption, color)
  }
}
