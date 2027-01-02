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
  window.lamsaSmooth = 'onpagereveal' in window && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true)
  addEventListener('pagereveal', e => {
    if (!e.viewTransition || window.navigation?.activation?.navigationType !== 'traverse') return
    document.documentElement.classList.add('vt-back')
    e.viewTransition.finished.finally(() => document.documentElement.classList.remove('vt-back'))
  })

  window.lamsaGo = url => {
    clearTimeout(leaving)
    if (window.lamsaSmooth) {
      const same = new URL(url, location.href).href.split('#')[0] === location.href.split('#')[0]
      location.href = url
      if (same) location.reload()
      return
    }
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
      glass.style.scale = ''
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
    bar.addEventListener('pointerdown', e => {
      start = true
      lastX = e.clientX
      bar.setPointerCapture(e.pointerId)
      bar.classList.add('held')
      follow(e)
    })
    bar.addEventListener('pointermove', e => {
      if (!start) return
      follow(e)
    })
    const end = go => {
      if (!start) return
      start = null
      bar.classList.remove('held')
      const to = go ? near : current
      rest(to)
      if (to !== current) setTimeout(() => lamsaGo(to.href), 180)
    }
    bar.addEventListener('pointerup', () => end(true))
    bar.addEventListener('pointercancel', () => end(false))
    bar.addEventListener('click', e => { if (e.detail) e.preventDefault() })
    addEventListener('resize', () => rest(current))
    addEventListener('pageshow', () => rest(current))
    glass.style.transition = 'none'
    rest(current)
    glass.offsetWidth
    glass.style.transition = ''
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
      if (lamsaSmooth) return void (own && history.length > 1 ? history.back() : lamsaGo('home.html'))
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

  const panel = card.querySelector('.lm-box')
  new IntersectionObserver(([x]) => {
    if (x.intersectionRatio >= .15) panel.classList.add('in')
    else if (!x.isIntersecting) panel.classList.remove('in')
  }, {threshold: [0, .15]}).observe(card)
  let waiting = false
  const move = () => {
    waiting = false
    const r = card.getBoundingClientRect()
    const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight))
    panel.style.setProperty('--p', p.toFixed(3))
    panel.style.setProperty('--a', Math.max(0, Math.abs(p) - .25).toFixed(3))
  }
  addEventListener('scroll', () => {
    if (waiting) return
    waiting = true
    requestAnimationFrame(move)
  }, {passive: true})
  move()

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
  if (!window.lamsaSmooth && (flag || e.persisted || type === 'back_forward')) slide([{translate: '45% 0', opacity: 0, scale: .94}, {translate: '0', opacity: 1, scale: 1}], {duration: 520, easing: 'cubic-bezier(.22,1,.36,1)'})
})

;(() => {
  const hero = document.getElementById('top')
  if (!hero || !document.documentElement.classList.contains('app')) return
  const home = document.createElement('div')
  home.id = 'app-home'
  const fly = ['balloon', 'letter', 'flower', 'star', 'heart', 'letter', 'star', 'flower']
  const make = (list, fn) => list.map(fn).join('')
  const head = (title, text) => '<h3>' + title + '</h3><p class="lm-sub">' + text + '</p>'
  const kinds = [['cake', 'شمع الميلاد', 'يطفّي الشمع وتنفتح له رسالتك', '#ffd6e2'], ['heart', 'نبض القلب', 'يلمس القلب ويحس بكلامك', '#ffe0dc'], ['halves', 'نصّين قلب', 'يجمع النصين وترجعون واحد', '#e6dbff'], ['rose', 'وردة البتلات', 'ينتف الوردة بتلة بتلة لين توصل', '#ffe6c7'], ['scratch', 'اكشط واعرف', 'يكشط بإصبعه ويطلع المستخبي', '#d8f5e6'], ['lantern', 'الفانوس', 'ينوّر الفانوس لرمضان والمناسبات', '#fff1b8']]
  const texts = ['كل يوم معك أحلى من اللي قبله', 'كل عام وأنت بخير، الله يحقق لك كل اللي تتمناه', 'اشتقت لك أكثر مما تتخيل', 'شكرًا لأنك موجود في حياتي', 'أنا آسف، وغلاتك عندي أكبر من أي زعل']
  home.innerHTML = '<div class="lm-first"><div class="lm-top"><small>لمسة</small><b>قلها بلمسة</b></div><div class="lm-stage">' +
    fly.map((n, i) => '<img class="lm-fly f' + (i + 1) + '" src="h-' + n + '.svg" alt="">').join('') +
    '<a class="lm-mail" href="create.html" aria-label="اكتب رسالة"><img src="h-heart.svg" alt=""></a></div>' +
    '<a class="lm-write" href="create.html">اكتب رسالة</a><p>تنفتح عندهم كأنها هدية</p><i class="lm-down" aria-hidden="true"></i></div>' +
    '<div class="lm-sec">' + head('رسالة ما تنقرأ وبس', 'في لمسة تكتب كلامك، وتختار طريقة فتحه، وترسله رابط. اللي يستلمه يتفاعل معه بإصبعه قبل ما يقرأه، فتصير الرسالة لحظة يتذكرها.') + '</div>' +
    '<div class="lm-sec">' + head('اختار المفاجأة', 'كل وحدة لها طريقة فتح خاصة') +
    make(kinds, ([id, name, text, c]) => '<a class="lm-row" href="create.html#' + id + '"><i style="--c:' + c + '"><img src="' + id + '.svg" alt=""></i><div><b>' + name + '</b><small>' + text + '</small></div></a>') + '</div>' +
    '<div class="lm-sec">' + head('كيف تشتغل', 'ثلاث خطوات وخلصت') + '<ol class="lm-steps"><li><b>اختار المفاجأة</b><small>شمع، قلب، وردة وغيرها</small></li><li><b>اكتب ولوّن</b><small>كلامك بالخط واللون اللي تحبه</small></li><li><b>أرسل الرابط</b><small>بالواتساب أو أي مكان</small></li></ol></div>' +
    '<div class="lm-sec">' + head('كلام جاهز', 'اضغط على أي جملة وتنكتب لك') +
    make(texts, text => '<a class="lm-quote" href="create.html">' + text + '</a>') + '</div>' +
    '<div class="lm-sec">' + head('ليش لمسة؟', 'بسيطة وخفيفة') + '<div class="lm-why"><div><b>بدون تسجيل</b><small>افتح واكتب على طول</small></div><div><b>تحفظ كتاباتك</b><small>ترجع لها وتعدّلها</small></div><div><b>صور تذكارية</b><small>تظهر في رسالتك على جهازك</small></div><div><b>بدون نت</b><small>التطبيق يفتح حتى لو انقطع</small></div></div></div>' +
    '<div class="lm-sec">' + head('رسائلك', 'كمّل من وين ما وقفت') + '<a class="lm-row lm-last" href="create.html"><i style="--c:#ffe3ec"><img src="h-letter.svg" alt=""></i><div><b></b><small></small></div></a></div>' +
    '<div class="lm-sec">' + head('أسئلة', 'أكثر شي ينسأل') + '<details><summary>هل هي مجانية؟</summary><p>إيه، وما تحتاج تسجيل.</p></details><details><summary>وين تنحفظ الرسالة؟</summary><p>داخل الرابط نفسه، فأي أحد معه الرابط يقدر يقرأها.</p></details><details><summary>الصور تروح مع الرابط؟</summary><p>لا، الصور تبقى على جهازك.</p></details></div>' +
    '<div class="lm-sec lm-end">' + head('جاهز تفرّح أحد؟', 'كلمة حلوة منك تفرق') + '<a class="lm-write" href="create.html">ابدأ الحين</a></div>'

  let saved = []
  try { saved = JSON.parse(localStorage.getItem('lamsaBox') || '[]') } catch {}
  const first = saved[0]
  const last = home.querySelector('.lm-last')
  last.querySelector('b').textContent = first ? 'إلى ' + (first.data?.to || 'بدون اسم') : 'ما عندك رسائل للحين'
  last.querySelector('small').textContent = first ? 'عندك ' + saved.length + ' في كتاباتي' : 'اكتب أول رسالة'
  if (first) last.href = 'create.html#edit-' + encodeURIComponent(first.id)
  home.querySelectorAll('.lm-quote').forEach(a => a.addEventListener('click', () => {
    try { sessionStorage.setItem('lamsaText', a.textContent) } catch {}
  }))
  const seen = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return
    x.target.classList.add('seen')
    seen.unobserve(x.target)
  }), {threshold: .15})
  home.querySelectorAll('.lm-sec>*').forEach(x => seen.observe(x))
  hero.before(home)
  const mail = home.querySelector('.lm-mail')
  mail.addEventListener('click', e => {
    e.preventDefault()
    mail.classList.add('open')
    setTimeout(() => lamsaGo(mail.href), 650)
  })
})()

;(() => {
  if (!document.documentElement.classList.contains('app')) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (calm) return
  const soft = 'cubic-bezier(.22,1,.36,1)'
  const press = 'button, .lm-write, .lm-row, .lm-quote, .lm-why>div, article a, label.upload, summary, .lm-mail, .start'
  let held = null
  addEventListener('pointerdown', e => {
    held = e.target.closest(press)
    if (!held || held.closest('.lm-bar')) return held = null
    held.animate([{scale: 1}, {scale: .94}], {duration: 140, easing: soft, fill: 'forwards', id: 'press'})
  }, {passive: true})
  const release = () => {
    if (!held) return
    held.getAnimations().filter(a => a.id === 'press').forEach(a => a.cancel())
    held.animate([{scale: .94}, {scale: 1.035, offset: .55}, {scale: 1}], {duration: 420, easing: soft})
    held = null
  }
  addEventListener('pointerup', release, {passive: true})
  addEventListener('pointercancel', release, {passive: true})

  document.querySelectorAll('#app-home details').forEach(box => {
    const head = box.querySelector('summary')
    let run, open = false
    head.addEventListener('click', e => {
      e.preventDefault()
      const from = box.offsetHeight
      if (run) run.cancel()
      open = !open
      box.open = true
      const full = box.offsetHeight
      box.open = false
      const shut = box.offsetHeight
      box.open = true
      box.style.overflow = 'hidden'
      box.style.boxSizing = 'border-box'
      run = box.animate({height: [from + 'px', (open ? full : shut) + 'px']}, {duration: 480, easing: soft})
      run.onfinish = () => {
        box.open = open
        box.style.overflow = ''
      }
    })
  })

  const seen = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return
    x.target.classList.remove('lm-wait')
    seen.unobserve(x.target)
  }), {threshold: .1})
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('section>*, #list>article').forEach(x => {
    if (x.closest('#app-home') || x.getBoundingClientRect().top < innerHeight) return
    x.classList.add('lm-soft', 'lm-wait')
    seen.observe(x)
  }))

  const first = document.querySelector('.lm-first')
  if (!first) return
  let queued = false
  addEventListener('scroll', () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      const k = Math.min(1, scrollY / (first.offsetHeight || 1))
      const stage = first.querySelector('.lm-stage')
      stage.style.translate = '0 ' + k * 70 + 'px'
      stage.style.scale = 1 - k * .18
      first.style.opacity = 1 - k * .7
    })
  }, {passive: true})
  first.querySelector('.lm-down').addEventListener('click', () => scrollTo({top: first.offsetHeight - 10, behavior: 'smooth'}))
})()

;(() => {
  const done = new Map()
  const shorten = async long => {
    if (done.has(long)) return done.get(long)
    try {
      const res = await fetch('api/short', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({url: long}), signal: AbortSignal.timeout(8000)})
      const data = await res.json()
      if (!data.status) return long
      done.set(long, data.shortUrl)
      return data.shortUrl
    } catch {
      return long
    }
  }
  window.lamsaCopy = async long => {
    const link = shorten(long)
    let copied = true
    try {
      if (window.ClipboardItem && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({'text/plain': link.then(text => new Blob([text], {type: 'text/plain'}))})])
      } else await navigator.clipboard.writeText(await link)
    } catch {
      try { await navigator.clipboard.writeText(await link) } catch { copied = false }
    }
    const text = await link
    return {text, copied, short: text !== long}
  }
})()
