const CACHE = 'lamsa-v6'
const FILES = ['home.html', 'create.html', 'message.html', 'mine.html', 'home.css', 'create.css', 'message.css', 'mine.css', 'lamsa.css', 'home.js', 'create.js', 'message.js', 'mine.js', 'lamsa.js', 'icon-192.png', 'icon-512.png', 'h-heart.svg', 'h-star.svg', 'h-flower.svg', 'h-letter.svg', 'h-balloon.svg', 'cake.svg', 'heart.svg', 'halves.svg', 'rose.svg', 'petal.svg', 'scratch.svg', 'lantern.svg', 'letter.svg', 'flower.svg', 'star.svg', 'balloon.svg']

self.addEventListener('install', e => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))))
})

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  const cached = () => caches.match(url.pathname, {ignoreSearch: true})
  const live = fetch(e.request).then(res => {
    if (res.ok) {
      const copy = res.clone()
      caches.open(CACHE).then(c => c.put(url.pathname, copy))
    }
    return res
  })
  const slow = new Promise(done => setTimeout(done, 900)).then(cached).then(hit => hit || live)
  e.respondWith(Promise.race([live, slow]).catch(() => cached().then(hit => hit || caches.match('home.html'))))
})
