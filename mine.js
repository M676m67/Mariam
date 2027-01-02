const list = document.getElementById('list')
const pack = d => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))))

function box() {
  try { return JSON.parse(localStorage.getItem('lamsaBox') || '[]') } catch { return [] }
}

function el(tag, text, cls) {
  const e = document.createElement(tag)
  if (text) e.textContent = text
  if (cls) e.className = cls
  return e
}

function link(text, href) {
  const a = el('a', text)
  a.href = href
  return a
}

function draw() {
  const items = box()
  if (!items.length) {
    list.replaceChildren(el('p', 'ما كتبت شي لسه'), link('اكتب أول رسالة', 'create.html'))
    list.lastChild.className = 'start'
    return
  }
  list.replaceChildren(...items.map((x, i) => {
    const card = el('article')
    card.style.animationDelay = i * .08 + 's'
    const url = 'message.html#' + encodeURIComponent(pack({...x.data, pics: (x.photos || []).length > 0}))
    const acts = el('div', '', 'acts')
    const copy = el('button', 'انسخ الرابط')
    copy.onclick = async () => {
      copy.disabled = true
      copy.textContent = 'أقصّر...'
      const {copied, short} = await lamsaCopy(new URL(url, location.href).href)
      copy.disabled = false
      copy.textContent = !copied ? 'افتحها وانسخ من فوق' : short ? 'تم النسخ' : 'نسخت الطويل'
    }
    const del = el('button', 'حذف', 'del')
    del.onclick = async () => {
      if (del.textContent === 'حذف') {
        del.textContent = 'أكيد؟'
        setTimeout(() => del.textContent = 'حذف', 3000)
        return
      }
      await card.animate([{opacity: 1, translate: '0', scale: 1}, {opacity: 0, translate: '-60% 0', scale: .9}], {duration: 360, easing: 'ease-in', fill: 'forwards'}).finished
      try { localStorage.setItem('lamsaBox', JSON.stringify(box().filter(y => y.id !== x.id))) } catch {}
      draw()
    }
    acts.append(link('افتح', url), link('عدّل', 'create.html#edit-' + x.id), copy, del)
    card.append(el('h2', x.data.to || 'بدون اسم'), el('p', (x.data.msg || '').slice(0, 90)), el('small', new Date(x.updated).toLocaleDateString('ar-EG')), acts)
    return card
  }))
}

addEventListener('pageshow', draw)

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
  document.querySelectorAll('h1, #note, #list>*').forEach((x, i) => {
    if (x.classList.contains('rv')) return
    x.classList.add('rv')
    x.style.transitionDelay = (i % 3) * .07 + 's'
    seen.observe(x)
  })
}
new MutationObserver(reveal).observe(document.body, {childList: true, subtree: true})
reveal()
