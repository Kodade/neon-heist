import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const scope = 'https://example.org/'
function worker() {
  const events = {}
  const deleted = []
  const store = new Set()
  const cache = {
    addAll: requests => requests.forEach(request => store.add(request.url)),
    match: key => store.has(key) && key,
  }
  const caches = {
    keys: async () => ['other', 'neon-heist-shell-old', 'neon-heist-shell-current'],
    delete: name => deleted.push(name),
    open: async () => cache,
  }
  const self = {
    addEventListener: (name, fn) => { events[name] = fn },
    registration: { scope }, clients: { claim() {} },
  }
  runInNewContext(readFileSync('src/sw.js', 'utf8'), {
    self, caches, URL, Request, revision: 'current', files: ['index.html', 'assets/game.js', 'icons/controls.svg'],
    fetch: () => 'network',
  })
  function request(path, mode = 'navigate', method = 'GET') {
    let result
    events.fetch({ request: { url: new URL(path, scope).href, mode, method },
      respondWith(value) { result = value } })
    return result
  }
  return { events, deleted, request, cache }
}

test('offline shell handles both floors and only the listed assets', async () => {
  const { events, request, deleted } = worker()
  await new Promise(resolve => events.install({ waitUntil: resolve }))
  await new Promise(resolve => events.activate({ waitUntil: resolve }))
  assert.deepEqual(deleted, ['neon-heist-shell-old'])
  for (const path of ['/', '/index.html', '/?v=1&seed=4294967295']) {
    assert.equal(await request(path), scope + 'index.html')
  }
  assert.equal(await request('/assets/game.js', 'cors'), scope + 'assets/game.js')
  assert.equal(await request('/icons/controls.svg#sound', 'same-origin'), scope + 'icons/controls.svg')
  assert.equal(request('/another-game'), undefined)
  assert.equal(request('/', 'navigate', 'POST'), undefined)
  assert.equal(request('https://other.org/assets/game.js', 'cors'), undefined)
  assert.equal(request('/assets/unlisted.js', 'cors'), undefined)
})

test('missing or unreadable storage falls back to the original request', async () => {
  const { request, cache } = worker()
  assert.equal(await request('/'), 'network')
  cache.match = () => { throw Error('blocked') }
  assert.equal(await request('/?v=1&seed=1'), 'network')
})
