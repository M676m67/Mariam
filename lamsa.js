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
    if (!e.detail || e.target.closest('input, textarea, .picker, .album.single, .lm-bar')) return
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

;(() => {
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const page = (location.pathname.split('/').pop() || 'home.html').replace('.html', '') || 'home'
  const make = (tag, cls) => {
    const x = document.createElement(tag)
    if (cls) x.className = cls
    return x
  }

  function drag(bar) {
    const glass = bar.querySelector('.lm-glass')
    const tabs = [...bar.querySelectorAll('a')]
    tabs.forEach(a => a.draggable = false)
    const current = tabs.find(a => a.classList.contains('on')) || tabs[0]
    let start = null, near = current, lastX = 0

    const light = tab => {
      near = tab
      tabs.forEach(a => a.classList.toggle('on', a === tab))
    }
    const rest = tab => {
      light(tab)
      glass.style.width = tab.offsetWidth + 'px'
      glass.style.translate = tab.offsetLeft + 'px'
      glass.style.scale = bar.style.translate = bar.style.scale = ''
    }
    const follow = e => {
      const half = glass.offsetWidth / 2
      const x = Math.max(half, Math.min(bar.offsetWidth - half, e.clientX - bar.getBoundingClientRect().left))
      const speed = Math.min(Math.abs(e.clientX - lastX) / 40, .35)
      lastX = e.clientX
      glass.style.translate = x - half + 'px'
      glass.style.scale = 1.08 + speed + ' ' + (1.12 - speed / 2)
      const far = a => Math.abs(a.offsetLeft + a.offsetWidth / 2 - x)
      light(tabs.reduce((a, b) => far(b) < far(a) ? b : a))
    }
    const pull = d => Math.sign(d) * Math.sqrt(Math.abs(d)) * 2.2
    bar.addEventListener('pointerdown', e => {
      start = {x: e.clientX, y: e.clientY}
      lastX = e.clientX
      bar.setPointerCapture(e.pointerId)
      bar.classList.add('held')
      follow(e)
    })
    bar.addEventListener('pointermove', e => {
      if (!start) return
      const dx = e.clientX - start.x, dy = e.clientY - start.y
      bar.style.translate = pull(dx) + 'px ' + pull(dy) + 'px'
      bar.style.scale = 1.02 + Math.min(Math.abs(dx) / 4000, .04) + ' ' + (1.04 + Math.min(Math.abs(dy) / 700, .16))
      follow(e)
    })
    const end = go => {
      if (!start) return
      start = null
      bar.classList.remove('held')
      const to = go ? near : current
      rest(to)
      if (to !== current) lamsaGo(to.href)
    }
    bar.addEventListener('pointerup', () => end(true))
    bar.addEventListener('pointercancel', () => end(false))
    bar.addEventListener('click', e => { if (e.detail) e.preventDefault() })
    addEventListener('resize', () => rest(current))
    addEventListener('pageshow', () => rest(current))
    requestAnimationFrame(() => rest(current))
  }

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {})

  if (app) {
    document.documentElement.classList.add('app', 'app-' + (page === 'index' ? 'home' : page))
    let seen = false
    try {
      seen = !!sessionStorage.getItem('lamsaSplash')
      sessionStorage.setItem('lamsaSplash', '1')
    } catch {}
    if (!seen) {
      const splash = make('div', 'lm-splash')
      splash.innerHTML = '<img src="icon-512.png" alt=""><b>لمسة</b><i></i>'
      document.body.append(splash)
      setTimeout(() => splash.classList.add('go'), 1300)
      setTimeout(() => splash.remove(), 2000)
    }
    if (page !== 'message') {
      const now = page === 'index' ? 'home' : page
      const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'
      const tab = (to, label, d) => '<a href="' + to + '.html" class="' + (now === to ? 'on ' : '') + 'tab-' + to + '">' + icon(d) + '<span>' + label + '</span></a>'
      const bar = make('div', 'lm-bar')
      bar.setAttribute('role', 'navigation')
      bar.innerHTML = '<i class="lm-glass" aria-hidden="true"></i>' + tab('home', 'الرئيسية', 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z') +
        tab('create', 'رسالة', 'M12 5v14M5 12h14') +
        tab('mine', 'كتاباتي', 'M12 20C-6 9 5-1 12 7c7-8 18 2 0 13z')
      document.body.append(bar)
      drag(bar)
    }
  }

  if (still || !matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches) return
  const root = document.documentElement
  root.classList.add('desk')
  let x = 0, y = 0, queued = false, lastTrail = 0, held, tile

  const release = () => {
    if (held) held.style.translate = ''
    held = null
  }
  addEventListener('pointermove', e => {
    x = e.clientX
    y = e.clientY
    const target = e.target.closest?.('.main, .go, .fab, .soft') || null
    if (target !== held) release()
    held = target
    const card = e.target.closest?.('.tile, .line li, article') || null
    if (tile && tile !== card) ['--rx', '--ry'].forEach(p => tile.style.removeProperty(p))
    tile = card
    if (!queued) {
      queued = true
      requestAnimationFrame(() => {
        queued = false
        root.style.setProperty('--mx', (x / innerWidth - .5).toFixed(3))
        root.style.setProperty('--my', (y / innerHeight - .5).toFixed(3))
        if (held) {
          const r = held.getBoundingClientRect()
          held.style.translate = (x - r.left - r.width / 2) * .18 + 'px ' + (y - r.top - r.height / 2) * .3 + 'px'
        }
        if (tile) {
          const r = tile.getBoundingClientRect()
          const px = (x - r.left) / r.width, py = (y - r.top) / r.height
          tile.style.setProperty('--rx', ((.5 - py) * 12).toFixed(2) + 'deg')
          tile.style.setProperty('--ry', ((px - .5) * 14).toFixed(2) + 'deg')
          tile.style.setProperty('--px', px * 100 + '%')
          tile.style.setProperty('--py', py * 100 + '%')
        }
      })
    }
    if (e.timeStamp - lastTrail > 90 && !e.target.closest?.('input, textarea, form, .paper')) {
      lastTrail = e.timeStamp
      const dot = make('img', 'lm-trail')
      dot.src = Math.random() < .7 ? 'h-heart.svg' : 'h-star.svg'
      dot.alt = ''
      dot.style.left = x + 'px'
      dot.style.top = y + 'px'
      dot.onanimationend = () => dot.remove()
      document.body.append(dot)
    }
  }, {passive: true})
  document.addEventListener('pointerleave', release)
})()

;(() => {
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
  const page = (location.pathname.split('/').pop() || 'home.html').replace('.html', '') || 'home'
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'
  const make = (tag, cls, html) => {
    const x = document.createElement(tag)
    x.className = cls
    if (html) x.innerHTML = html
    return x
  }
  const own = document.referrer.startsWith(location.origin + '/')

  if (app && page !== 'home' && page !== 'index') {
    const back = make('button', 'lm-back', svg('M9 5l7 7-7 7') + '<span>رجوع</span>')
    back.type = 'button'
    back.onclick = () => {
      back.disabled = true
      try { sessionStorage.setItem('lamsaBack', '1') } catch {}
      slide([{translate: '0', opacity: 1}, {translate: '-45% 0', opacity: 0}], {duration: 300, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards'})
      setTimeout(() => own && history.length > 1 ? history.back() : location.href = 'home.html', calm ? 0 : 290)
    }
    document.body.append(back)
  }

  const hero = document.getElementById('top')
  if (app || !hero) return
  const card = make('section', 'lm-install', '<div class="lm-box"><img src="icon-192.png" alt=""><h2>ثبّت لمسة على جهازك</h2><ul>' +
    '<li>' + svg('M12 3v12M7 10l5 5 5-5M5 21h14') + '<b>بدون متجر</b><small>تثبيت من المتصفح</small></li>' +
    '<li>' + svg('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5') + '<b>شاشة كاملة</b><small>بدون شريط العنوان</small></li>' +
    '<li>' + svg('M13 2L4 14h7l-1 8 9-12h-7z') + '<b>تفتح بدون نت</b><small>بعد أول مرة</small></li>' +
    '<li>' + svg('M12 20C-6 9 5-1 12 7c7-8 18 2 0 13z') + '<b>اختصارات</b><small>اضغط مطولًا على الأيقونة</small></li>' +
    '</ul><button type="button" class="lm-get">ثبّت التطبيق</button>' +
    '<ol hidden><li>في أندرويد: افتح قائمة Chrome ثم «تثبيت التطبيق»</li><li>في آيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»</li><li>في اللابتوب: أيقونة التثبيت في شريط العنوان</li></ol></div>')
  card.id = 'install'
  const after = document.querySelector('.ribbons') || hero
  after.after(card)

  let prompt = null
  const button = card.querySelector('.lm-get')
  const steps = card.querySelector('ol')
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault()
    prompt = e
  })
  addEventListener('appinstalled', () => {
    button.textContent = 'تم التثبيت'
    button.disabled = true
  })
  button.onclick = async () => {
    if (!prompt) return void (steps.hidden = !steps.hidden)
    prompt.prompt()
    await prompt.userChoice.catch(() => {})
    prompt = null
  }
})()

function slide(frames, options) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ;[...document.body.children].filter(x => !x.matches('script, .bg, .lm-sky, .lm-bar, .lm-back, .menu, .lm-splash, .lm-tap')).forEach(x => x.animate(frames, options))
}

addEventListener('pageshow', e => {
  let flag = false
  try {
    flag = !!sessionStorage.getItem('lamsaBack')
    sessionStorage.removeItem('lamsaBack')
  } catch {}
  document.querySelectorAll('.lm-back').forEach(b => b.disabled = false)
  document.getAnimations().forEach(a => a.effect?.getTiming().fill === 'forwards' && a.effect.target?.parentElement === document.body && a.cancel())
  document.querySelector('.lm-mail')?.classList.remove('open')
  const type = performance.getEntriesByType('navigation')[0]?.type
  if (flag || e.persisted || type === 'back_forward') slide([{translate: '45% 0', opacity: 0, scale: .94}, {translate: '0', opacity: 1, scale: 1}], {duration: 520, easing: 'cubic-bezier(.22,1,.36,1)'})
})

;(() => {
  const hero = document.getElementById('top')
  if (!hero || !document.documentElement.classList.contains('app')) return
  const home = document.createElement('div')
  home.id = 'app-home'
  const fly = ['balloon', 'letter', 'flower', 'star', 'heart', 'letter', 'star', 'flower']
  home.innerHTML = '<div class="lm-top"><small>لمسة</small><b>قلها بلمسة</b></div><div class="lm-stage">' +
    fly.map((n, i) => '<img class="lm-fly f' + (i + 1) + '" src="h-' + n + '.svg" alt="">').join('') +
    '<a class="lm-mail" href="create.html" aria-label="اكتب رسالة"><img src="h-heart.svg" alt=""></a></div>' +
    '<a class="lm-write" href="create.html">اكتب رسالة</a><p>تنفتح عندهم كأنها هدية</p>'
  hero.before(home)
  const mail = home.querySelector('.lm-mail')
  mail.addEventListener('click', e => {
    e.preventDefault()
    mail.classList.add('open')
    setTimeout(() => lamsaGo(mail.href), 650)
  })
})()
