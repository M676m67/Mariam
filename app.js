(() => {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
  if (!standalone) return void location.replace('home.html')
  window.lamsaShell = true
  document.documentElement.classList.add('app', 'shell')
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {})

  function drag(bar) {
    const glass = bar.querySelector('.lm-glass')
    const tabs = [...bar.querySelectorAll('a')]
    tabs.forEach(a => a.draggable = false)
    let current = tabs[0], start = null, near = current, lastX = 0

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
      if (to !== current) {
        current = to
        navigator.vibrate?.(12)
        lamsaGo(to.href)
      }
    }
    bar.addEventListener('pointerup', () => end(true))
    bar.addEventListener('pointercancel', () => end(false))
    bar.addEventListener('click', e => { if (e.detail) e.preventDefault() })
    addEventListener('resize', () => rest(current))
    return name => {
      current = tabs.find(a => a.classList.contains('tab-' + name)) || current
      rest(current)
    }
  }

  const stage = document.getElementById('stage')
  const splash = document.querySelector('.lm-splash')
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'
  const tab = (to, label, d) => '<a href="' + to + '.html" class="tab-' + to + '">' + icon(d) + '<span>' + label + '</span></a>'
  const bar = document.createElement('div')
  bar.className = 'lm-bar'
  bar.setAttribute('role', 'navigation')
  bar.innerHTML = '<i class="lm-glass" aria-hidden="true"></i>' +
    tab('home', 'الرئيسية', 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z') +
    tab('create', 'رسالة', 'M12 5v14M5 12h14') +
    tab('mine', 'كتاباتي', 'M12 20C-6 9 5-1 12 7c7-8 18 2 0 13z')
  document.body.append(bar)
  const select = drag(bar)

  const short = url => {
    const u = new URL(url, location.href)
    const file = u.pathname.split('/').pop()
    return (['', 'index.html', 'app.html'].includes(file) ? 'home.html' : file) + u.hash
  }
  let frame = null, pending = null
  const here = () => {
    if (pending || !frame) return history.state.url
    try { return short(frame.contentWindow.location.href) } catch { return history.state.url }
  }
  const born = performance.now()
  const soft = 'cubic-bezier(.22,1,.36,1)'
  const circle = (p, r) => 'circle(' + r + ' at ' + p.x + 'px ' + p.y + 'px)'
  const reveal = () => {
    if (!splash.isConnected || splash.dataset.going) return
    splash.dataset.going = '1'
    setTimeout(() => {
      splash.classList.add('go')
      setTimeout(() => frame.contentWindow.lamsaEnter?.(), 250)
      setTimeout(() => splash.remove(), 900)
    }, Math.max(0, 1700 - (performance.now() - born)))
  }
  const swap = (old, next, back, from) => {
    if (calm) return old.remove()
    const done = run => run.onfinish = () => {
      old.remove()
      next.getAnimations().forEach(a => a.cancel())
    }
    if (from && !back) {
      next.style.zIndex = 2
      const run = next.animate({clipPath: [circle(from, '30px'), circle(from, '150%')]}, {duration: 720, easing: 'cubic-bezier(.65,0,.25,1)'})
      run.onfinish = () => {
        next.style.zIndex = ''
        old.remove()
      }
      return
    }
    if (from) {
      old.style.zIndex = 2
      next.animate([{scale: 1.08}, {scale: 1}], {duration: 650, easing: soft})
      done(old.animate([{clipPath: circle(from, '150%'), opacity: 1}, {opacity: 1, offset: .8}, {clipPath: circle(from, '0px'), opacity: 0}], {duration: 650, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards'}))
      return
    }
    const ease = {duration: 560, easing: soft, fill: 'both'}
    next.animate([{opacity: 0, translate: back ? '30% 0' : '0 40px', scale: .96}, {opacity: 1, translate: '0 0', scale: 1}], ease)
    done(old.animate([{opacity: 1, translate: '0 0', scale: 1}, {opacity: 0, translate: back ? '-30% 0' : '0 0', scale: .94}], {...ease, duration: 420}))
  }
  const show = (url, back, from) => {
    pending?.remove()
    const next = pending = document.createElement('iframe')
    next.title = 'لمسة'
    next.allow = 'clipboard-write'
    next.src = url
    const name = url.split('.')[0]
    bar.classList.toggle('away', name === 'message')
    select(name)
    next.onload = () => {
      if (pending !== next) return
      pending = null
      const old = frame
      frame = next
      next.classList.add('on')
      reveal()
      if (old) swap(old, next, back, from)
    }
    stage.append(next)
  }

  let state
  window.lamsaGo = (url, from) => {
    const to = short(url)
    const now = here()
    if (to === now) return show(to)
    const depth = history.state.depth
    history.replaceState({...history.state, url: now}, '')
    state = {url: to, depth: depth + 1, from: from || null}
    history.pushState(state, '')
    show(to, false, from)
  }
  window.lamsaBack = () => history.state.depth ? history.back() : lamsaGo('home.html')
  bar.addEventListener('click', e => {
    const a = e.target.closest('a')
    if (a && !e.detail) {
      e.preventDefault()
      lamsaGo(a.href)
    }
  })
  addEventListener('popstate', e => {
    if (!e.state) return
    const left = state
    state = e.state
    const back = !left || state.depth < left.depth
    show(state.url, back, back ? left?.from : state.from)
  })

  let start = ''
  try {
    start = sessionStorage.getItem('lamsaStart') || ''
    sessionStorage.removeItem('lamsaStart')
  } catch {}
  const first = start && !start.startsWith('app.html') ? start : history.state?.url || 'home.html'
  history.replaceState({url: first, depth: history.state?.depth || 0}, '')
  state = history.state
  show(first)
})()
