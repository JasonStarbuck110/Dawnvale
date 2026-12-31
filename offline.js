const integrity = 'sha256-xFzfxImoxCaOoMCv0M8yhJf/C978u9/zZ+OGVp1RIJw='
const release = '000c36bff3c047b8'
// Each release gets one verified copy of the self-contained game. The
// browser's localStorage holds the heroes separately and is never touched.
const base = self.registration.scope
const game = new URL('Dawnvale.html', base).href
const prefix = 'dawnvale-game:' + base + ':'
const current = prefix + integrity
const routes = new Set([base, game, new URL('index.html', base).href])

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // Failed or partial deployments must leave the previous worker intact.
    const response = await fetch(game, {integrity, cache: 'no-cache', redirect: 'error'})
    if (!response.ok) throw new Error('Game download failed')
    const cache = await caches.open(current)
    await cache.put(game, response)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== current)
      .map(key => caches.delete(key)))
    await self.clients.claim()
    const tabs = await self.clients.matchAll({type: 'window'})
    for (const tab of tabs) tab.postMessage({type: 'dawnvale-ready', release})
  })())
})

async function loadGame(request) {
  const backup = await caches.match(game, {cacheName: current}).catch(() => null)
  if (!backup) return fetch(request)
  // Prefer the live release. Also cover a download that stalls after headers.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 3000)
  try {
    // Pages allows fresh browser cache hits for ten minutes. Revalidate
    // even on a normal navigation so stale HTML cannot beat a new backup.
    const response = await fetch(request, {signal: controller.signal, cache: 'no-cache'})
    if (!response.ok) return backup
    await response.clone().arrayBuffer()
    return response
  } catch {
    return backup
  } finally {
    clearTimeout(timer)
  }
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.mode !== 'navigate') return
  const url = new URL(request.url)
  if (routes.has(url.origin + url.pathname)) event.respondWith(loadGame(request))
})
