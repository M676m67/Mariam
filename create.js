const f = document.getElementById('f')
const $ = id => document.getElementById(id)
const OPENERS = {cake:'الشمع', heart:'النبض', halves:'النصين', rose:'الوردة', scratch:'الكشط', lantern:'الفانوس'}
const COLORS = [['ياقوتي','#ffd9e6','#fff4f7'], ['ملكي','#cfe2ff','#f4f8ff'], ['زمردي','#c8f0e2','#f3fcf8'], ['بنفسجي','#e2d5ff','#f8f5ff'], ['ليلي ذهبي','#ffe7bd','#fffaf0'], ['مرجاني', '#ffd0c4', '#fff5f2'], ['سماوي', '#c4eefa', '#f2fcff'], ['ليموني', '#e9f6b8', '#fbfef0'], ['فوشي', '#ffc4ee', '#fff2fb'], ['لافندر', '#d0d6ff', '#f4f5ff'], ['خوخي', '#ffd6a5', '#fff8ef'], ['نعناعي', '#c9f7e3', '#f3fffa'], ['توتي', '#f7c9dd', '#fff3f8'], ['رملي', '#f1e2c9', '#fdf9f1'], ['غيمي', '#dbe4f0', '#f7f9fc'], ['غروب', '#ffc9a9', '#e9d5ff'], ['بحري', '#b9ecea', '#d5dcff']]
const READY = ['كل يوم معك أحلى من اللي قبله', 'كل عام وأنت بخير، الله يحقق لك كل اللي تتمناه', 'اشتقت لك أكثر مما تتخيل', 'شكرًا لأنك موجود في حياتي']
const FIELDS = ['to', 'from', 'msg', 'top', 'last', 'q', 'date', 'open']
let t = 'cake', c = 0, photos = [], own = '', font = 0, paper = 0
const EXTRAS = {
  font: [[0, 'نسخ'], [1, 'رقعة'], [2, 'عصري']],
  paper: [[0, 'كلاسيكي'], [1, 'دفتر'], [2, 'إطار ذهبي'], [3, 'غيمة']]
}

function box() {
  try { return JSON.parse(localStorage.getItem('lamsaBox') || '[]') } catch { return [] }
}

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), n => (n % 36).toString(36)).join('')
const hash = location.hash.slice(1)
const old = hash.startsWith('edit-') ? box().find(x => x.id === hash.slice(5)) : null
let id = old ? old.id : newId()
if (old) {
  FIELDS.forEach(k => f.elements[k].value = old.data[k] || '')
  if (OPENERS[old.data.t]) t = old.data.t
  if (COLORS[old.data.c]) c = old.data.c
  photos = old.photos || []
  own = old.data.own || ''
  font = old.data.font || 0
  paper = old.data.paper || 0
}
if (OPENERS[hash]) t = hash
try {
  const text = sessionStorage.getItem('lamsaText')
  sessionStorage.removeItem('lamsaText')
  if (text && !old) f.elements.msg.value = text
} catch {}

function persist() {
  const data = read()
  if (!data.to && !data.msg && !photos.length) return
  try {
    const list = [{id, data, photos, updated: Date.now()}, ...box().filter(x => x.id !== id)]
    localStorage.setItem('lamsaBox', JSON.stringify(list))
    history.replaceState(null, '', '#edit-' + id)
  } catch {
    $('photoNote').textContent = 'ما انحفظت، احذفي رسائل قديمة أو قللي الصور'
  }
}

function drawPhotos() {
  $('shots').replaceChildren(...photos.map((src, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.setAttribute('aria-label', 'احذف الصورة')
    const img = document.createElement('img')
    img.src = src
    img.alt = ''
    b.append(img)
    b.onclick = () => { photos.splice(i, 1); savePhotos() }
    return b
  }))
}

function savePhotos() {
  persist()
  drawPhotos()
}

async function shrink(file) {
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, 700 / Math.max(bmp.width, bmp.height))
  const cv = document.createElement('canvas')
  cv.width = bmp.width * k
  cv.height = bmp.height * k
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height)
  return cv.toDataURL('image/jpeg', .75)
}

$('photos').onchange = async e => {
  for (const file of [...e.target.files].slice(0, 5 - photos.length)) {
    try { photos.push(await shrink(file)) } catch { $('photoNote').textContent = 'ما قدرت أقرأ وحدة من الصور' }
  }
  e.target.value = ''
  savePhotos()
}
drawPhotos()

const read = () => ({id, t, c, own, font, paper, pics: photos.length > 0, ...Object.fromEntries(FIELDS.map(k => [k, f.elements[k].value]))})

function update(keep = true) {
  $('mTop').textContent = f.elements.top.value || 'رسالة إلى'
  $('mTo').textContent = f.elements.to.value || 'حبيبي'
  $('mMsg').textContent = f.elements.msg.value || 'كلامك يظهر هنا'
  $('mTo').animate([{transform:'scale(1.12)'}, {transform:'scale(1)'}], {duration:350, easing:'ease-out'})
  $('mini').style.setProperty('--a', own || COLORS[c][1])
  $('mini').style.setProperty('--b', own ? '#fffafc' : COLORS[c][2])
  if (keep) persist()
}

function paint() {
  [...$('colors').children].forEach((b, i) => {
    b.style.setProperty('--dot', COLORS[i][1])
    b.classList.add('dot')
  })
}

function chips(box, items, active, pick, still) {
  $(box).classList.toggle('still', !!still)
  $(box).replaceChildren(...items.map(([key, label]) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    if (box === 'openers') {
      const img = document.createElement('img')
      img.src = key + '.svg'
      img.alt = ''
      b.prepend(img)
    }
    b.className = key === active() ? 'on' : ''
    b.onclick = () => { pick(key); chips(box, items, active, pick, true); if (box === 'colors') paint(); update() }
    return b
  }))
}

chips('openers', Object.entries(OPENERS), () => t, k => t = k)
chips('colors', COLORS.map((x, i) => [i, x[0]]), () => own ? -1 : c, k => { c = k; own = ''; paintPicker() })
function toHex(h, l) {
  const k = n => (n + h / 30) % 12
  const a = .9 * Math.min(l, 1 - l)
  return '#' + [0, 8, 4].map(n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))).toString(16).padStart(2, '0')).join('')
}

function paintPicker() {
  const h = +$('hue').value
  $('tone').style.setProperty('--from', toHex(h, .68))
  $('tone').style.setProperty('--to', toHex(h, .92))
  $('hue').style.setProperty('--now', toHex(h, .75))
  $('ownDot').style.background = own || toHex(h, $('tone').value / 100)
  $('tone').style.setProperty('--now', toHex(h, $('tone').value / 100))
}

if (own) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(own.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b)
  if (d) $('hue').value = Math.round(((max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360)
  $('tone').value = Math.round((max - d / 2) * 100)
}

$('hue').oninput = $('tone').oninput = e => {
  e.stopPropagation()
  own = toHex(+$('hue').value, $('tone').value / 100)
  ;[...$('colors').children].forEach(b => b.classList.remove('on'))
  paintPicker()
  update()
}
paintPicker()
chips('font', EXTRAS.font, () => font, k => font = k)
chips('paper', EXTRAS.paper, () => paper, k => paper = k)
paint()
chips('ready', READY.map(x => [x, x]), () => f.elements.msg.value, k => f.elements.msg.value = k)

document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-page]').forEach(p => p.hidden = p.dataset.page !== b.dataset.tab)
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === b.dataset.tab))
  scrollTo({top: 0, behavior: 'smooth'})
})

const pack = d => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))))
const url = () => new URL('message.html#' + encodeURIComponent(pack(read())), location.href).href

f.oninput = () => update()
f.onsubmit = e => e.preventDefault()
$('preview').onclick = () => {
  try { sessionStorage.setItem('lamsaPreview', pack(read())) } catch {}
  lamsaGo(url())
}
$('copy').onclick = async () => {
  if (!location.protocol.startsWith('http') || /claude/.test(location.hostname)) {
    $('status').textContent = 'الرابط يشتغل بعد رفع الملفات على استضافة مثل Netlify. هنا جرّبي المعاينة'
    return
  }
  persist()
  $('copy').disabled = true
  $('status').textContent = 'أقصّر الرابط...'
  const {text, copied, short} = await lamsaCopy(url())
  $('copy').disabled = false
  $('link').value = text
  $('link').hidden = false
  if (!copied) {
    $('link').select()
    $('status').textContent = 'انسخ الرابط من الخانة'
    return
  }
  $('status').textContent = (short ? 'تم نسخ الرابط القصير' : 'ما قدرت أقصّره، نسخت الرابط الطويل') + (photos.length ? '. تنبيه: الصور ما تنتقل مع الرابط' : '')
}
update(false)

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
  document.querySelectorAll('.mini, .tabs, section>*').forEach((x, i) => {
    if (x.classList.contains('rv')) return
    x.classList.add('rv')
    x.style.transitionDelay = (i % 3) * .07 + 's'
    seen.observe(x)
  })
}
new MutationObserver(reveal).observe(document.body, {childList: true, subtree: true})
reveal()
