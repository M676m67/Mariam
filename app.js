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

    const peek = document.createElement('div')
    peek.className = 'lm-peek'
    peek.setAttribute('aria-hidden', 'true')
    peek.innerHTML = '<div><i></i><i></i><span></span>' + ['heart', 'star', 'heart', 'flower', 'heart', 'star'].map((n, i) => '<img style="--i:' + i + '" src="h-' + n + '.svg" alt="">').join('') + '</div><b></b><small>ارفع إصبعك تفتح</small>'
    document.body.append(peek)
    const face = peek.querySelector('span')
    let timer
    const paintPeek = () => {
      face.replaceChildren(near.querySelector('svg').cloneNode(true))
      peek.querySelector('b').textContent = near.textContent
      face.animate([{scale: .4, rotate: '-25deg', opacity: 0}, {scale: 1, rotate: '0deg', opacity: 1}], {duration: 420, easing: 'cubic-bezier(.3,1.7,.4,1)'})
    }
    const openPeek = () => {
      if (!start || peek.classList.contains('show')) return
      clearTimeout(timer)
      paintPeek()
      peek.classList.add('show')
    }
    const burst = () => {
      const box = document.createElement('div')
      box.className = 'lm-boom'
      box.setAttribute('aria-hidden', 'true')
      box.innerHTML = '<b>لمسة</b>' + Array.from({length: 14}, (_, i) => {
        const a = i / 14 * Math.PI * 2, r = i % 2 ? 170 : 115
        return '<img style="--x:' + Math.round(Math.cos(a) * r) + 'px;--y:' + Math.round(Math.sin(a) * r) + 'px" src="h-' + (i % 3 ? 'heart' : 'star') + '.svg" alt="">'
      }).join('')
      document.body.append(box)
      setTimeout(() => box.remove(), 1200)
    }

    const light = tab => {
      const changed = tab !== near
      near = tab
      if (changed && peek.classList.contains('show')) {
        paintPeek()
        navigator.vibrate?.(8)
      }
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
      start = {x: e.clientX, y: e.clientY}
      timer = setTimeout(openPeek, 220)
      lastX = e.clientX
      bar.setPointerCapture(e.pointerId)
      bar.classList.add('held')
      follow(e)
    })
    bar.addEventListener('pointermove', e => {
      if (!start) return
      follow(e)
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) openPeek()
    })
    const end = go => {
      if (!start) return
      start = null
      clearTimeout(timer)
      const peeked = peek.classList.contains('show')
      peek.classList.remove('show')
      bar.classList.remove('held')
      const to = go ? near : current
      rest(to)
      bar.classList.add('say')
      clearTimeout(bar.say)
      bar.say = setTimeout(() => bar.classList.remove('say'), 900)
      if (to !== current) {
        current = to
        navigator.vibrate?.(12)
        if (!peeked) return void lamsaGo(to.href)
        burst()
        lamsaGo(to.href, {x: innerWidth / 2, y: innerHeight * .42})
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
  const bloom = (from, closing) => {
    const dot = document.createElement('div')
    dot.className = 'lm-bloom'
    dot.style.left = from.x + 'px'
    dot.style.top = from.y + 'px'
    dot.innerHTML = '<img src="h-heart.svg" alt="">'
    const full = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y)) / 40 + .5
    document.body.append(dot)
    dot.full = full
    dot.ready = closing
      ? dot.animate([{transform: 'scale(' + full + ')', opacity: 0}, {transform: 'scale(' + full + ')', opacity: 1}], {duration: 180, fill: 'forwards'}).finished
      : dot.animate([{transform: 'scale(.6)'}, {transform: 'scale(' + full + ')'}], {duration: 460, easing: 'cubic-bezier(.55,0,.2,1)', fill: 'forwards'}).finished
    return dot
  }
  const swap = (old, next, back, from) => {
    if (calm) return old.remove()
    const done = run => run.onfinish = () => {
      old.remove()
      next.getAnimations().forEach(a => a.cancel())
    }
    const ease = {duration: 560, easing: soft, fill: 'both'}
    next.animate([{opacity: 0, translate: back ? '30% 0' : '0 40px', scale: .96}, {opacity: 1, translate: '0 0', scale: 1}], ease)
    done(old.animate([{opacity: 1, translate: '0 0', scale: 1}, {opacity: 0, translate: back ? '-30% 0' : '0 0', scale: .94}], {...ease, duration: 420}))
  }
  const show = (url, back, from) => {
    pending?.remove()
    document.querySelectorAll('.lm-bloom').forEach(x => x.remove())
    const dot = from && !calm && frame ? bloom(from, back) : null
    const next = pending = document.createElement('iframe')
    next.title = 'لمسة'
    next.allow = 'clipboard-write'
    next.src = url
    const name = url.split('.')[0]
    bar.classList.toggle('away', name === 'message')
    select(name)
    next.onload = async () => {
      if (dot) await dot.ready
      if (pending !== next) return
      pending = null
      const old = frame
      frame = next
      next.classList.add('on')
      reveal()
      if (!dot) {
        if (old) swap(old, next, back)
        return
      }
      old.remove()
      const end = back
        ? dot.animate([{transform: 'scale(' + dot.full + ')', opacity: 1}, {transform: 'scale(.2)', opacity: 0}], {duration: 480, easing: 'cubic-bezier(.55,0,.2,1)', fill: 'forwards'})
        : dot.animate([{opacity: 1}, {opacity: 0}], {duration: 320, fill: 'forwards'})
      end.onfinish = () => dot.remove()
    }
    if (dot && back) dot.ready.then(() => pending === next && stage.append(next))
    else stage.append(next)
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
  const asked = location.hash.slice(1)
  if (/^(home|create|mine)\.html$/.test(asked) && !history.state) start = asked
  if (location.hash) history.replaceState(history.state, '', 'app.html')
  const first = start && !start.startsWith('app.html') ? start : history.state?.url || 'home.html'
  history.replaceState({url: first, depth: history.state?.depth || 0}, '')
  state = history.state
  show(first)
})()
