const f = document.getElementById('f')
const $ = id => document.getElementById(id)
const OPENERS = {cake:'الشمع', heart:'النبض', halves:'النصين', rose:'الوردة', scratch:'الكشط', lantern:'الفانوس'}
const COLORS = [['ياقوتي','#ffd9e6','#fff4f7'], ['ملكي','#cfe2ff','#f4f8ff'], ['زمردي','#c8f0e2','#f3fcf8'], ['بنفسجي','#e2d5ff','#f8f5ff'], ['ليلي ذهبي','#ffe7bd','#fffaf0'], ['مرجاني', '#ffd0c4', '#fff5f2'], ['سماوي', '#c4eefa', '#f2fcff'], ['ليموني', '#e9f6b8', '#fbfef0'], ['فوشي', '#ffc4ee', '#fff2fb'], ['لافندر', '#d0d6ff', '#f4f5ff'], ['خوخي', '#ffd6a5', '#fff8ef']]
const READY = ['كل يوم معك أحلى من اللي قبله', 'كل عام وأنت بخير، الله يحقق لك كل اللي تتمناه', 'اشتقت لك أكثر مما تتخيل', 'شكرًا لأنك موجود في حياتي']
const FIELDS = ['to', 'from', 'msg', 'top', 'last', 'q', 'date', 'open']
let t = 'cake', c = 0

try {
  const saved = JSON.parse(localStorage.getItem('lamsa') || '{}')
  FIELDS.forEach(k => f.elements[k].value = saved[k] || '')
  if (OPENERS[saved.t]) t = saved.t
  if (COLORS[saved.c]) c = saved.c
} catch {}
if (OPENERS[location.hash.slice(1)]) t = location.hash.slice(1)

let photos = []
try { photos = JSON.parse(localStorage.getItem('lamsaPhotos') || '[]') } catch {}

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
  try {
    localStorage.setItem('lamsaPhotos', JSON.stringify(photos))
  } catch {
    $('photoNote').textContent = 'الصور ما انحفظت، جربي صور أقل'
  }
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

const read = () => ({t, c, pics: photos.length > 0, ...Object.fromEntries(FIELDS.map(k => [k, f.elements[k].value]))})

function update() {
  $('mTop').textContent = f.elements.top.value || 'رسالة إلى'
  $('mTo').textContent = f.elements.to.value || 'حبيبي'
  $('mMsg').textContent = f.elements.msg.value || 'كلامك يظهر هنا'
  $('mTo').animate([{transform:'scale(1.12)'}, {transform:'scale(1)'}], {duration:350, easing:'ease-out'})
  $('mini').style.setProperty('--a', COLORS[c][1])
  $('mini').style.setProperty('--b', COLORS[c][2])
  try { localStorage.setItem('lamsa', JSON.stringify(read())) } catch {}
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
      const i = document.createElement('img')
      i.src = '' + key + '.svg'
      i.alt = ''
      i.className = 'ico'
      b.prepend(i, ' ')
    }
    b.className = key === active() ? 'on' : ''
    b.onclick = () => { pick(key); chips(box, items, active, pick, true); if (box === 'colors') paint(); update() }
    return b
  }))
}

chips('openers', Object.entries(OPENERS), () => t, k => t = k)
chips('colors', COLORS.map((x, i) => [i, x[0]]), () => c, k => c = k)
paint()
chips('ready', READY.map(x => [x, x]), () => f.elements.msg.value, k => f.elements.msg.value = k)

document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-page]').forEach(p => p.hidden = p.dataset.page !== b.dataset.tab)
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === b.dataset.tab))
  scrollTo({top: 0, behavior: 'smooth'})
})

const pack = d => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))))
const url = () => new URL('message.html#' + encodeURIComponent(pack(read())), location.href).href

f.oninput = update
f.onsubmit = e => e.preventDefault()
$('preview').onclick = () => {
  try { sessionStorage.setItem('lamsaPreview', pack(read())) } catch {}
  location.href = url()
}
$('copy').onclick = async () => {
  if (!location.protocol.startsWith('http') || /claude/.test(location.hostname)) {
    $('status').textContent = 'الرابط يشتغل بعد رفع الملفات على استضافة مثل Netlify. هنا جرّبي المعاينة'
    return
  }
  $('link').value = url()
  $('link').hidden = false
  try {
    await navigator.clipboard.writeText($('link').value)
    $('status').textContent = photos.length ? 'تم النسخ. تنبيه: الصور ما تنتقل مع الرابط' : 'تم النسخ'
  } catch {
    $('link').select()
    $('status').textContent = 'انسخ الرابط من الخانة'
  }
}
update()

const floaties = document.createElement('div')
floaties.className = 'floaties'
floaties.setAttribute('aria-hidden', 'true')
const SHAPES = ['heart', 'star', 'flower', 'letter', 'balloon']
for (let i = 0; i < 14; i++) {
  const img = document.createElement('img')
  img.src = '' + SHAPES[i % SHAPES.length] + '.svg'
  img.alt = ''
  img.style.left = (i * 37) % 96 + '%'
  img.style.width = 18 + (i * 7) % 26 + 'px'
  img.style.animationDuration = 11 + (i * 3) % 9 + 's'
  img.style.animationDelay = -(i * 1.7) + 's'
  floaties.append(img)
}
document.body.prepend(floaties)

document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button')
  if (!b) return
  for (let i = 0; i < 6; i++) {
    const s = document.createElement('img')
    s.src = '' + (i % 2 ? 'heart' : 'star') + '.svg'
    s.alt = ''
    s.className = 'spark'
    s.style.left = e.clientX - 8 + 'px'
    s.style.top = e.clientY - 8 + 'px'
    document.body.append(s)
    const a = i * Math.PI / 3
    s.animate([{transform:'none', opacity:1}, {transform:`translate(${Math.cos(a) * 46}px,${Math.sin(a) * 46}px) scale(.3) rotate(180deg)`, opacity:0}], {duration:650, easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => s.remove()
  }
})
