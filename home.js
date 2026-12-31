const $ = id => document.getElementById(id)
const nav = $('nav')
const links = [...$('links').children]

const menu = open => {
  nav.classList.toggle('open', open)
  $('burger').setAttribute('aria-expanded', open)
}
$('burger').onclick = () => menu(!nav.classList.contains('open'))
links.forEach(a => a.onclick = () => menu(false))

function spy() {
  nav.classList.toggle('small', scrollY > 20)
  let current = 0
  links.forEach((a, i) => {
    if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight / 2) current = i
  })
  links.forEach((a, i) => a.classList.toggle('on', i === current))
}
addEventListener('scroll', spy, {passive: true})

const LIST = [
  ['cake', 'cake', 'شمع الميلاد', '#ffe0ea'],
  ['heart', 'heart', 'نبض القلب', '#ffd9d9'],
  ['halves', 'halves', 'نصّين قلب', '#f1e0ff'],
  ['rose', 'rose', 'وردة يحبني', '#e4ddff'],
  ['scratch', 'scratch', 'اكشط واعرف', '#fff0c9'],
  ['lantern', 'lantern', 'الفانوس', '#d6f3ea']
]
$('bento').innerHTML = LIST.map(([id, icon, name, c], i) => `<a class="tile${i === 0 || i === 5 ? ' wide' : ''}" style="--c:${c}" href="create.html#${id}"><img src="${icon}.svg" alt=""><b>${name}</b></a>`).join('')

const watcher = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) x.target.classList.add('in')
}), {threshold: .15})
document.querySelectorAll('h2, .tile, .line li, details').forEach((x, i) => {
  x.classList.add('reveal')
  x.style.transitionDelay = (i % 2) * .1 + 's'
  watcher.observe(x)
})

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
    $('pIcon').src = '' + icon + '.svg'
    $('pText').textContent = text
    $('word').textContent = WORDS[step % WORDS.length]
    screen.classList.remove('out')
    $('word').classList.remove('out')
  }, 350)
}
setInterval(next, 2600)
$('phone').onclick = next
spy()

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
