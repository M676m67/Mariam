const LOGO = '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="#fffaf5" stroke="#b98a35" stroke-width="3"/><g class="spin" fill="#b98a35"><circle cx="100" cy="6" r="3" transform="rotate(0 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(12 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(24 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(36 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(48 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(60 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(72 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(84 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(96 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(108 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(120 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(132 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(144 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(156 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(168 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(180 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(192 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(204 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(216 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(228 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(240 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(252 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(264 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(276 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(288 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(300 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(312 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(324 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(336 100 100)"/><circle cx="100" cy="6" r="3" transform="rotate(348 100 100)"/></g><circle cx="100" cy="100" r="80" fill="none" stroke="#b98a35"/><g fill="#f3a8bd" opacity=".6"><path d="M100 20q9 14 0 24q-9-10 0-24" transform="rotate(0 100 100)"/><path d="M100 20q9 14 0 24q-9-10 0-24" transform="rotate(45 100 100)"/><path d="M100 20q9 14 0 24q-9-10 0-24" transform="rotate(90 100 100)"/><path d="M100 20q9 14 0 24q-9-10 0-24" transform="rotate(135 100 100)"/><path d="M100 20q9 14 0 24q-9-10 0-24" transform="rotate(180 100 100)"/><path d="M100 20q9 14 0 24q-9-10 0-24" transform="rotate(225 100 100)"/><path d="M100 20q9 14 0 24q-9-10 0-24" transform="rotate(270 100 100)"/><path d="M100 20q9 14 0 24q-9-10 0-24" transform="rotate(315 100 100)"/></g><circle cx="100" cy="100" r="54" fill="#fffaf5" stroke="#b98a35" stroke-width="2"/><path d="M100 72c-9-13-27-5-20 8l20 17 20-17c7-13-11-21-20-8z" fill="#e85a85"/><text x="100" y="132" text-anchor="middle" font-family="Aref Ruqaa,serif" font-size="34" font-weight="700" fill="#8a5f1d">لمسة</text></svg>'
const scene = document.getElementById('scene')
const COLORS = [['#ffd9e6','#fff4f7'], ['#cfe2ff','#f4f8ff'], ['#c8f0e2','#f3fcf8'], ['#e2d5ff','#f8f5ff'], ['#ffe7bd','#fffaf0'], ['#ffd0c4','#fff5f2'], ['#c4eefa','#f2fcff'], ['#e9f6b8','#fbfef0'], ['#ffc4ee','#fff2fb'], ['#d0d6ff','#f4f5ff'], ['#ffd6a5','#fff8ef'], ['#c9f7e3', '#f3fffa'], ['#f7c9dd', '#fff3f8'], ['#f1e2c9', '#fdf9f1'], ['#dbe4f0', '#f7f9fc'], ['#ffc9a9', '#e9d5ff'], ['#b9ecea', '#d5dcff']]
const DEFAULT = {t:'cake', c:0, to:'حبيبي', msg:'كل يوم معك أحلى من اللي قبله'}
let timer, run = 0

async function load() {
  let raw = decodeURIComponent(location.hash.slice(1))
  if (!raw) try { raw = sessionStorage.getItem('lamsaPreview') } catch {}
  try {
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw), x => x.charCodeAt(0))))
    return {...d, to: d.to || DEFAULT.to, msg: d.msg || DEFAULT.msg}
  } catch {
    return DEFAULT
  }
}

function el(tag, text, cls) {
  const e = document.createElement(tag)
  if (text) e.textContent = text
  if (cls) e.className = cls
  return e
}

function art(name, cls = 'ico') {
  const i = el('img', '', cls)
  i.src = '' + name + '.svg'
  i.alt = ''
  return i
}

async function start() {
  const mine = ++run
  const d = await load()
  if (mine !== run) return
  clearInterval(timer)
  document.querySelectorAll('.bird, .burst, .rain, .gate').forEach(x => x.remove())
  scrollTo(0, 0)
  const [a, b] = /^#[0-9a-f]{6}$/i.test(d.own) ? [d.own, '#fffafc'] : COLORS[d.c] || COLORS[0]
  document.body.style.setProperty('--a', a)
  document.body.style.setProperty('--b', b)
  scene.replaceChildren(el('p', d.top || 'رسالة إلى'), el('div', d.to, 'to'))
  const when = d.open ? new Date(d.open).getTime() : 0
  if (when > Date.now()) {
    const count = el('h2')
    scene.append(el('p', 'تنفتح بعد'), count)
    const tick = () => {
      const s = Math.ceil((when - Date.now()) / 1000)
      if (s <= 0) return start()
      count.textContent = `${Math.floor(s / 86400)} يوم ${Math.floor(s / 3600) % 24} ساعة ${Math.floor(s / 60) % 60} دقيقة ${s % 60} ثانية`
    }
    timer = setInterval(tick, 1000)
    tick()
    return
  }
  const box = el('div', '', 'obj')
  const hint = el('p')
  scene.append(box, hint)
  let done = false
  const open = () => {
    if (done) return
    done = true
    burst()
    setTimeout(() => {
      if (mine !== run) return
      const gate = el('div', '', 'gate')
      gate.append(el('i'), el('i'), el('div', '', 'emblem'))
      gate.lastChild.innerHTML = LOGO
      document.body.append(gate)
      setTimeout(() => {
        if (mine === run) { box.remove(); hint.remove(); letter(d) }
        gate.classList.add('go')
      }, 1600)
      setTimeout(() => gate.remove(), 3600)
      setTimeout(() => { if (mine === run) bird(d.id || d.to + d.msg) }, 3000)
    }, 900)
  }
  const [make, text] = OPEN[d.t] || OPEN.cake
  hint.textContent = text
  make(box, open, d)
}

const OPEN = {
  cake: [(box, open, d) => {
    const candles = [110, 145, 180, 215, 250].map(x => `<g class="candle" role="button" tabindex="0" aria-label="اطفي الشمعة"><rect x="${x - 17}" y="0" width="34" height="120" fill="transparent"/><path class="smoke" d="M${x} 45q-12-14 0-28t0-28"/><path class="flame" d="M${x} 18q19 30 0 42q-19-12 0-42"/><path stroke="#4a2c12" stroke-width="3" d="M${x} 60v12"/><rect x="${x - 6}" y="70" width="12" height="70" rx="4" fill="#fdf3dc"/><path stroke="#d9a94f" stroke-width="4" d="M${x - 5} 92l10-9m-10 28l10-9m-10 28l10-9"/></g>`).join('')
    const drip = (x, y, w, n) => `M${x} ${y}q0-14 14-14h${w - 28}q14 0 14 14v14` + Array.from({length: n}, (_, i) => `q${-w / n / 2} ${i % 2 ? 44 : 18} ${-w / n} 0`).join('') + 'z'
    box.innerHTML = `<svg class="cake" viewBox="0 0 360 340"><defs><radialGradient id="fire" cy=".75"><stop offset="0" stop-color="#fff7c2"/><stop offset=".5" stop-color="#ffc43d"/><stop offset="1" stop-color="#ff6a1f"/></radialGradient></defs><ellipse cx="180" cy="315" rx="172" ry="18" fill="#d5ae62"/><rect x="40" y="210" width="280" height="105" rx="14" fill="#fcefd9"/><path fill="#d24469" d="${drip(40, 224, 280, 8)}"/><rect x="85" y="135" width="190" height="78" rx="12" fill="#fcefd9"/><path fill="#d24469" d="${drip(85, 147, 190, 7)}"/>${candles}<text x="180" y="297" text-anchor="middle"></text></svg>`
    box.querySelector('text').textContent = d.to
    const all = [...box.querySelectorAll('.candle')]
    const blow = c => {
      if (!c || c.classList.contains('out')) return
      c.classList.add('out')
      if (all.every(x => x.classList.contains('out'))) open()
    }
    const svg = box.querySelector('svg')
    svg.onpointerdown = svg.onpointermove = e => blow(document.elementFromPoint(e.clientX, e.clientY)?.closest('.candle'))
    all.forEach(c => c.onkeydown = e => { if (e.key === 'Enter') blow(c) })
  }, 'مرّر إصبعك على الشمع واطفيه'],
  heart: [(box, open) => {
    const b = el('button', '', 'big beat')
    b.append(art('heart', ''))
    b.setAttribute('aria-label', 'القلب')
    let n = 0
    b.onclick = () => {
      b.style.setProperty('--s', Math.max(.25, 1 - ++n * .13) + 's')
      if (n >= 6) open()
    }
    box.append(b)
  }, 'اضغط على القلب لين ينفتح'],
  halves: [(box, open) => {
    const heart = el('div', '', 'big')
    heart.append(art('halves', ''))
    const r = el('input')
    r.type = 'range'
    r.value = 0
    r.setAttribute('aria-label', 'قرب النصين')
    r.oninput = () => {
      heart.style.transform = `scale(${1 + r.value / 300})`
      if (+r.value === 100) { heart.replaceChildren(art('heart', '')); open() }
    }
    box.append(heart, r)
  }, 'اسحب لين يلتم القلب'],
  rose: [(box, open) => {
    const angles = [-62, 62, -40, 40, -20, 20, 0]
    const petals = angles.map((a, i) => `<g transform="rotate(${a} 120 150)"><path class="leaf" role="button" tabindex="0" aria-label="بتلة" fill="url(#tp${i % 2})" stroke="#fff" stroke-width="2" d="M120 152C88 128 86 76 120 42C154 76 152 128 120 152Z"/></g>`).join('')
    const wrap = el('div')
    wrap.innerHTML = `<svg class="tulip" viewBox="0 0 240 340"><defs><linearGradient id="tp0" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff9fbd"/><stop offset="1" stop-color="#d92d68"/></linearGradient><linearGradient id="tp1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffc1d4"/><stop offset="1" stop-color="#ee4c80"/></linearGradient></defs><path d="M120 150Q108 240 122 330" fill="none" stroke="#3f9b69" stroke-width="10" stroke-linecap="round"/><path d="M118 282C60 272 42 224 40 190C84 204 116 236 118 282ZM121 300C176 290 198 250 200 220C160 232 124 258 121 300Z" fill="#62bd8b"/><circle cx="120" cy="150" r="13" fill="#3f9b69"/>${petals}</svg>`
    box.append(wrap)
    const all = [...wrap.querySelectorAll('.leaf')]
    let n = 0
    const pluck = p => {
      if (p.classList.contains('gone')) return
      p.classList.add('gone')
      n++
      if (n === all.length) setTimeout(open, 1100)
    }
    all.forEach(p => {
      p.onclick = () => pluck(p)
      p.onkeydown = e => { if (e.key === 'Enter') pluck(p) }
    })
  }, 'انتف البتلات لين يبقى الجذع'],
  scratch: [(box, open, d) => {
    const card = el('div', `عندي لك كلام يا ${d.to}`, 'scratch')
    const cv = el('canvas')
    cv.width = 320
    cv.height = 190
    const k = cv.getContext('2d')
    k.fillStyle = '#c9a15a'
    k.fillRect(0, 0, 320, 190)
    k.fillStyle = '#fff'
    k.font = '22px Tajawal'
    k.textAlign = 'center'
    k.fillText('اكشط هنا', 160, 100)
    k.globalCompositeOperation = 'destination-out'
    const cells = new Set()
    cv.onpointerdown = cv.onpointermove = e => {
      const r = cv.getBoundingClientRect()
      const x = (e.clientX - r.left) * 320 / r.width, y = (e.clientY - r.top) * 190 / r.height
      k.beginPath()
      k.arc(x, y, 24, 0, 7)
      k.fill()
      cells.add(Math.floor(x / 40) + ',' + Math.floor(y / 40))
      if (cells.size > 22) open()
    }
    card.append(cv)
    box.append(card)
  }, 'اكشط الذهب'],
  lantern: [(box, open) => {
    const b = el('button', '', 'big')
    b.append(art('lantern', ''))
    b.setAttribute('aria-label', 'الفانوس')
    b.style.filter = 'brightness(.4)'
    b.onclick = () => {
      b.style.filter = 'drop-shadow(0 0 45px #ffcf6b)'
      open()
    }
    box.append(b)
  }, 'المس الفانوس']
}

function seal() {
  const b = el('button', '', 'seal')
  b.innerHTML = LOGO
  b.setAttribute('aria-label', 'شعار لمسة')
  b.onclick = () => b.animate([{rotate: '0deg'}, {rotate: '360deg'}], {duration: 900, easing: 'ease-in-out'})
  return b
}

function album(list) {
  const wrap = el('div', '', 'album')
  const cards = list.map((src, i) => {
    const card = el(list.length > 1 ? 'button' : 'div', '', 'polaroid')
    const img = el('img')
    img.src = src
    img.alt = 'ذكرى ' + (i + 1)
    card.append(img)
    return card
  })
  const stack = () => cards.forEach((c, i) => {
    c.style.zIndex = cards.length - i
    c.style.transform = `translateY(${i * 7}px) rotate(${i ? (i % 2 ? 9 : -9) : -5}deg)`
  })
  if (cards.length > 1) cards.forEach(c => c.onclick = () => {
    if (cards[0] !== c) return
    c.style.transform = 'translateX(120%) rotate(22deg)'
    setTimeout(() => { cards.push(cards.shift()); stack() }, 350)
  })
  if (cards.length > 1) stack()
  else wrap.classList.add('single')
  wrap.append(...cards)
  return wrap
}

function rain() {
  if (document.querySelector('.rain')) return
  const box = el('div', '', 'rain')
  box.setAttribute('aria-hidden', 'true')
  const shapes = ['petal', 'h-heart', 'petal', 'h-star', 'h-flower']
  for (let i = 0; i < 14; i++) {
    const img = art(shapes[i % shapes.length], '')
    img.style.left = (i * 29 + 3) % 96 + '%'
    img.style.width = 14 + (i * 7) % 16 + 'px'
    img.style.setProperty('--x', ((i * 53) % 120) - 60 + 'px')
    img.style.animationDuration = 9 + (i * 3) % 4 + 's'
    img.style.animationDelay = 1 + i * .8 + 's'
    img.style.animationIterationCount = 'infinite'
    box.append(img)
  }
  document.body.append(box)
}

function burst() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const cv = el('canvas', '', 'burst')
  cv.setAttribute('aria-hidden', 'true')
  document.body.append(cv)
  const W = innerWidth, H = innerHeight, k = Math.min(devicePixelRatio || 1, 2)
  cv.width = W * k
  cv.height = H * k
  const g = cv.getContext('2d')
  const colors = ['#f0648f', '#ff9ab8', '#8b5cf6', '#b9a2ff', '#f5b83d', '#ffd66b', '#5aa9f0']
  const heart = new Path2D('M0 6C-14-3-9-13 0-6C9-13 14-3 0 6Z')
  const petal = new Path2D('M0-10Q9 0 0 10Q-9 0 0-10Z')
  const star = new Path2D('M0-10Q2-2 10 0Q2 2 0 10Q-2 2-10 0Q-2-2 0-10Z')
  const dot = new Path2D('M5 0A5 5 0 1 1-5 0A5 5 0 1 1 5 0Z')
  const shapes = [heart, petal, heart, star, dot]
  let parts = Array.from({length: 170}, (_, i) => {
    const a = Math.random() * Math.PI * 2, v = 180 + Math.random() * 620
    return {x: W / 2, y: H / 2, vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v - 260, r: Math.random() * 6, turn: Math.random() * 8 - 4, size: .6 + Math.random(), color: colors[i % colors.length], shape: shapes[i % shapes.length]}
  })
  let last = performance.now()
  const frame = now => {
    const t = Math.min((now - last) / 1000, .033)
    last = now
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, cv.width, cv.height)
    const drag = Math.pow(.2, t)
    parts.forEach(p => {
      p.vx *= drag
      p.vy = p.vy * drag + 420 * t
      p.x += (p.vx + Math.sin(p.r * 2) * 30) * t
      p.y += p.vy * t
      p.r += p.turn * t
      g.setTransform(k, 0, 0, k, p.x * k, p.y * k)
      g.rotate(p.r)
      g.scale(p.size * Math.max(.25, Math.abs(Math.cos(p.r * 1.7))), p.size)
      g.fillStyle = p.color
      g.fill(p.shape)
    })
    parts = parts.filter(p => p.y < H + 30)
    if (parts.length && cv.isConnected) requestAnimationFrame(frame)
    else cv.remove()
  }
  requestAnimationFrame(frame)
}

const BIRD = '<svg viewBox="0 0 120 120"><defs><linearGradient id="bb" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffa6c1"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><path d="M82 72q22 0 32-16q-2 20-8 22q8 2 10 4q-16 14-36 6z" fill="#8b5cf6"/><circle cx="58" cy="66" r="34" fill="url(#bb)"/><ellipse cx="46" cy="78" rx="19" ry="17" fill="#fff4f7"/><path d="M52 34q-2-16 10-20q-3 9 2 11q7-7 13-3q-10 3-12 15z" fill="#f0648f"/><circle cx="43" cy="54" r="6" fill="#3b2352"/><circle cx="41" cy="52" r="2" fill="#fff"/><circle cx="36" cy="66" r="5" fill="#ff7fa6" opacity=".7"/><path d="M28 56L12 63L29 69Z" fill="#f5b83d"/><g transform="rotate(-10 18 74)"><rect x="4" y="65" width="28" height="19" rx="3" fill="#fffaf0" stroke="#d9a94f" stroke-width="2"/><path d="M5 67l13 9l13-9" fill="none" stroke="#d9a94f" stroke-width="2"/><path d="M18 81c-9-6-4-11 0-7c4-4 9 1 0 7z" fill="#e85a85"/></g><path class="wing" d="M62 58q34-22 44 6q-8-2-10 4q-6-3-10 3q-14 6-24-13z" fill="#b9a2ff" stroke="#fff" stroke-width="2.5"/></svg>'

function bird(key) {
  const seenKey = 'lamsaBird:' + key
  try { if (localStorage.getItem(seenKey)) return } catch {}
  const b = el('button', '', 'bird')
  b.type = 'button'
  b.setAttribute('aria-label', 'طائر لمسة')
  b.innerHTML = BIRD
  b.onclick = () => {
    try { localStorage.setItem(seenKey, '1') } catch {}
    b.classList.add('away')
    const r = b.getBoundingClientRect()
    b.animate([
      {transform: 'none'},
      {transform: 'translate(-20px, 20px) scale(1.15)', offset: .15},
      {transform: `translate(${-r.left * .6}px, ${-r.top * .45}px) rotate(14deg)`, offset: .55},
      {transform: `translate(${-r.left - 160}px, ${-r.top - 160}px) scale(.5) rotate(22deg)`}
    ], {duration: 2000, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards'}).onfinish = () => b.remove()
  }
  document.body.append(b)
}

function letter(d) {
  rain()
  const paper = el('div', '', `paper p${Number(d.paper) || 0} f${Number(d.font) || 0}`)
  const words = d.msg.split(/(\s+)/).map(w => w.trim() ? el('span', w, 'word') : document.createTextNode(w))
  paper.append(seal(), ...words)
  if (d.from) paper.append(el('span', 'من كل قلبي، ' + d.from, 'sign'))
  scene.append(paper)
  if (d.pics) {
    let list = []
    try { list = JSON.parse(localStorage.getItem('lamsaBox') || '[]').find(x => x.id === d.id)?.photos || [] } catch {}
    if (list.length) scene.append(el('h2', 'ذكرياتنا'), album(list))
    if (list.length > 1) scene.append(el('p', 'المس الصورة وشوف اللي بعدها'))
  }
  words.filter(w => w.classList).forEach((w, i) => setTimeout(() => w.classList.add('see'), 1200 + i * 180))
  if (d.date) {
    const days = Math.floor((Date.now() - new Date(d.date)) / 86400000)
    if (days >= 0) scene.append(el('h2', `صار لنا ${days} يوم سوا`))
  }
  if (d.q) {
    const q = el('div', '', 'box')
    const yes = el('button', 'إيه', 'btn')
    const no = el('button', 'لا', 'btn')
    let size = 1
    yes.onclick = () => { q.replaceChildren(art('heart', 'answer')) }
    no.onclick = () => yes.style.fontSize = (size += .25) + 'em'
    q.append(el('h2', d.q), yes, no)
    scene.append(q)
  }
  const reply = el('div', '', 'box')
  const area = el('textarea')
  area.placeholder = 'اكتب وش حسيت...'
  area.setAttribute('aria-label', 'ردك')
  const send = el('a', 'أرسل الرد بالواتساب', 'btn')
  send.target = '_blank'
  send.rel = 'noopener'
  const fill = () => send.href = 'https://wa.me/?text=' + encodeURIComponent(area.value || 'وصلتني رسالتك')
  area.oninput = fill
  fill()
  reply.append(el('h2', 'رد عليّ'), area, send)
  const again = el('button', 'افتحها من جديد', 'btn')
  again.onclick = start
  scene.append(reply, el('div', d.last || 'الله لا يحرمني منك', 'last'), again)
}

addEventListener('hashchange', start)
start()

let scrollWait
addEventListener('scroll', () => {
  document.documentElement.classList.add('scrolling')
  clearTimeout(scrollWait)
  scrollWait = setTimeout(() => document.documentElement.classList.remove('scrolling'), 180)
}, {passive: true})

const seen = new IntersectionObserver(list => list.forEach(x => {
  if (x.intersectionRatio >= .12) x.target.classList.add('in')
  else if (!x.isIntersecting) x.target.classList.remove('in')
}), {threshold: [0, .12]})
function reveal() {
  document.querySelectorAll('#scene>*').forEach((x, i) => {
    if (x.classList.contains('rv') || x.classList.contains('single')) return
    x.classList.add('rv')
    x.style.transitionDelay = (i % 3) * .07 + 's'
    seen.observe(x)
  })
}
new MutationObserver(reveal).observe(document.body, {childList: true, subtree: true})
reveal()
