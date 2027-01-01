const $ = id => document.getElementById(id)
const LIST = [
  ['cake', 'cake', 'شمع الميلاد', '#ffe0ea'],
  ['heart', 'heart', 'نبض القلب', '#ffd9d9'],
  ['halves', 'halves', 'نصّين قلب', '#f1e0ff'],
  ['rose', 'rose', 'وردة البتلات', '#e4ddff'],
  ['scratch', 'scratch', 'اكشط واعرف', '#fff0c9'],
  ['lantern', 'lantern', 'الفانوس', '#d6f3ea']
]
$('bento').innerHTML = LIST.map(([id, icon, name, c], i) => `<a class="tile${i === 0 || i === 5 ? ' wide' : ''}" style="--c:${c}" href="create.html#${id}"><img src="${icon}.svg" alt=""><b>${name}</b></a>`).join('')

const DEMO = [['سارة', 'cake', 'طفّي الشمع'], ['نور', 'heart', 'المس القلب'], ['ماما', 'rose', 'انتف الوردة'], ['ريم', 'scratch', 'اكشط واعرف']]
const WORDS = ['مفاجأة', 'ذكرى', 'فرحة', 'لحظة']
const screen = document.querySelector('.screen')
let step = 0

function next() {
  step++
  screen.classList.add('out')
  $('word').classList.add('out')
  setTimeout(() => {
    const [name, icon, text] = DEMO[step % DEMO.length]
    $('pName').textContent = name
    $('pIcon').src = icon + '.svg'
    $('pText').textContent = text
    $('word').textContent = WORDS[step % WORDS.length]
    screen.classList.remove('out')
    $('word').classList.remove('out')
  }, 350)
}
setInterval(next, 2600)
$('phone').onclick = next

const nav = $('nav')
const links = [...$('links').children]
const menu = open => {
  nav.classList.toggle('open', open)
  $('burger').setAttribute('aria-expanded', open)
}
$('burger').onclick = () => menu(!nav.classList.contains('open'))
links.forEach(a => a.onclick = () => menu(false))
document.addEventListener('click', e => { if (!e.target.closest('nav')) menu(false) })
function spy() {
  nav.classList.toggle('small', scrollY > 20)
  let current = 0
  links.forEach((a, i) => {
    if (a.hash && document.querySelector(a.hash).getBoundingClientRect().top < innerHeight / 2) current = i
  })
  links.forEach((a, i) => a.classList.toggle('on', i === current))
}
addEventListener('scroll', spy, {passive: true})
spy()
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
  document.querySelectorAll('.hero>*, section>h2, .tile, .line li, details, footer>*, .ribbons').forEach((x, i) => {
    if (x.classList.contains('rv')) return
    x.classList.add('rv')
    x.style.transitionDelay = (i % 3) * .07 + 's'
    seen.observe(x)
  })
}
new MutationObserver(reveal).observe(document.body, {childList: true, subtree: true})
reveal()
