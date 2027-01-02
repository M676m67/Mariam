const CACHE = 'lamsa-v17'
const FILES = ['app.html', 'app.js', 'mine.html', 'home.html', 'create.html', 'message.html', 'home.css', 'create.css', 'message.css', 'mine.css', 'lamsa.css', 'home.js', 'create.js', 'message.js', 'mine.js', 'lamsa.js', 'icon-192.png', 'icon-512.png', 'h-heart.svg', 'h-star.svg', 'h-flower.svg', 'h-letter.svg', 'h-balloon.svg', 'cake.svg', 'heart.svg', 'halves.svg', 'rose.svg', 'petal.svg', 'scratch.svg', 'lantern.svg', 'letter.svg', 'flower.svg', 'star.svg', 'balloon.svg']

self.addEventListener('install', e => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(new Request(f, {cache: 'reload'}))))))
})

self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())))

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(url.pathname, {ignoreSearch: true})
    const live = fetch(e.request, {cache: 'no-cache'}).then(res => {
      if (res.ok && !res.redirected) cache.put(url.pathname, res.clone())
      return res
    })
    if (!hit) return live.catch(() => cache.match('home.html'))
    e.waitUntil(live.catch(() => {}))
    return hit
  }))
})
