(() => {
  const SHAPES = ['heart', 'star', 'flower', 'letter', 'balloon']
  const make = (tag, cls) => {
    const x = document.createElement(tag)
    if (cls) x.className = cls
    return x
  }
  const shape = name => {
    const img = make('img')
    img.src = 'h-' + name + '.svg'
    img.alt = ''
    return img
  }
  const sky = make('div', 'lm-sky')
  sky.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 12; i++) {
    const img = shape(document.getElementById('scene') ? 'heart' : SHAPES[i % SHAPES.length])
    const time = 12 + (i * 3) % 9
    img.style.left = (i * 37 + 4) % 92 + '%'
    img.style.width = 18 + (i * 7) % 22 + 'px'
    img.style.animationDuration = time + 's'
    img.style.animationDelay = -(time * i / 12) + 's'
    sky.append(img)
  }
  document.body.prepend(sky)

  let leaving
  window.lamsaGo = url => {
    clearTimeout(leaving)
    document.body.classList.add('lm-leave')
    leaving = setTimeout(() => {
      const same = new URL(url, location.href).href.split('#')[0] === location.href.split('#')[0]
      location.href = url
      if (same) location.reload()
    }, 280)
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]')
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || a.target === '_blank') return
    const href = a.getAttribute('href')
    if (!/^[\w-]+\.html(#.*)?$/.test(href)) return
    e.preventDefault()
    lamsaGo(a.href)
  })
  addEventListener('pageshow', () => document.body.classList.remove('lm-leave'))

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const ease = {duration: calm ? 0 : 560, easing: 'cubic-bezier(.22,1,.36,1)'}
  const slide = (box, from, to, done) => {
    box.style.overflow = 'hidden'
    box.style.boxSizing = 'border-box'
    const run = box.animate({height: [from + 'px', to + 'px']}, ease)
    run.onfinish = () => {
      box.style.overflow = ''
      done && done()
    }
    return run
  }
  const fade = (items, show) => items.forEach(x => x.animate(
    show ? [{opacity: 0, transform: 'translateY(-10px)'}, {opacity: 1, transform: 'none'}] : [{opacity: 1}, {opacity: 0}],
    {...ease, fill: show ? 'none' : 'forwards'}))

  document.querySelectorAll('details').forEach(box => {
    const head = box.querySelector('summary')
    let run, opening = box.open, faded = []
    head.addEventListener('click', e => {
      e.preventDefault()
      const from = box.offsetHeight
      if (run) run.cancel()
      faded.forEach(x => x.getAnimations().forEach(a => a.cancel()))
      opening = !opening
      box.open = false
      const closed = box.offsetHeight
      box.open = true
      const full = box.offsetHeight
      faded = [...box.children].filter(x => x !== head)
      box.classList.toggle('shut', !opening)
      fade(faded, opening)
      run = slide(box, from, opening ? full : closed, () => {
        box.open = opening
        faded.forEach(x => x.getAnimations().forEach(a => a.cancel()))
      })
    })
  })

  const toggle = document.getElementById('ownToggle')
  if (toggle) {
    const panel = document.getElementById('ownPanel')
    let run, opening = !panel.hidden
    toggle.onclick = () => {
      const from = panel.hidden ? 0 : panel.offsetHeight
      if (run) run.cancel()
      opening = !opening
      panel.hidden = false
      toggle.setAttribute('aria-expanded', opening)
      run = slide(panel, from, opening ? panel.scrollHeight : 0, () => { panel.hidden = !opening })
    }
  }

  const menu = document.querySelector('.menu')
  if (menu) {
    const fab = menu.querySelector('.fab')
    document.addEventListener('click', e => {
      const open = !!e.target.closest('.fab') && !menu.classList.contains('open')
      menu.classList.toggle('open', open)
      fab.setAttribute('aria-expanded', open)
    })
  }

  addEventListener('click', e => {
    if (!e.detail || e.target.closest('input, textarea, .picker, .album.single')) return
    const box = make('div', 'lm-tap')
    box.setAttribute('aria-hidden', 'true')
    box.style.left = e.clientX + 'px'
    box.style.top = e.clientY + 'px'
    const word = make('b')
    word.textContent = 'لمسة'
    box.append(make('i', 'lm-ring'), word)
    for (let i = 0; i < 7; i++) {
      const img = shape(i % 2 ? 'star' : 'heart')
      const a = i / 7 * Math.PI * 2
      img.style.setProperty('--x', Math.cos(a) * 60 + 'px')
      img.style.setProperty('--y', Math.sin(a) * 60 + 'px')
      box.append(img)
    }
    document.body.append(box)
    setTimeout(() => box.remove(), 1000)
  }, true)
})()
