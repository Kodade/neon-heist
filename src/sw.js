// The production build supplies files and revision. Let the previous worker
// finish serving its open games before removing the old shell.
const prefix = 'neon-heist-shell-'
const cacheName = prefix + revision
// Pages redirects index.html. A redirected response cannot serve offline navigations.
const urls = files.map(file => new URL(file === 'index.html' ? './' : file, self.registration.scope).href)
const index = new URL('index.html', self.registration.scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url, { cache: 'reload' })))))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(name => name.startsWith(prefix) && name !== cacheName)
    .map(name => caches.delete(name)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  // SVG sprites request individual symbols from the same cached file.
  const url = new URL(request.url)
  url.hash = ''
  let key = url.href
  if (request.mode === 'navigate') {
    url.search = ''
    if (url.href !== self.registration.scope && url.href !== index) return
    key = self.registration.scope
  } else if (!urls.includes(key)) return

  event.respondWith(caches.open(cacheName).then(cache => cache.match(key))
    .catch(() => undefined).then(hit => hit || fetch(request)))
})
