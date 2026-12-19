import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Heist, rulesVersion } from '../src/game/heist.ts'
import { localBest } from '../src/best.ts'

function finish(count) {
  const run = new Heist()
  for (const id of run.ids.slice(0, count)) run.collected.add(id)
  run.result = 'extracted'
  return run
}

function memory() {
  const data = new Map()
  return {
    data,
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  }
}

test('unfinished and captured runs never access storage even with loot', () => {
  const run = new Heist()
  run.collected.add('required')
  let reads = 0
  for (const result of [null, 'captured']) {
    run.result = result
    assert.equal(localBest(run, null, () => { reads++ }), null)
  }
  assert.equal(reads, 0)
})

test('separate fixed, fallback, seed zero and rules versions, keep the highest finish', () => {
  const store = memory()
  const save = (score, seed) => localBest(finish(score), seed, () => store)
  store.setItem(`neon-heist:best:${rulesVersion + 1}:v1:0:3`, '3')
  assert.equal(save(3, null), 3)
  assert.equal(save(2, 1219), 2)
  assert.equal(save(1, 0), 1)
  assert.equal(save(3, 0), 3)
  assert.equal(save(1, 0), 3)
  assert.equal(save(1, 1219), 2)
  assert.equal(save(1, null), 3)
})

test('blocked access, damaged values and interrupted upgrades cannot report a false best', () => {
  const fail = () => { throw new Error('denied') }
  const store = memory()
  const save = score => localBest(finish(score), null, () => store)
  assert.equal(localBest(finish(1), null, fail), null)
  assert.equal(localBest(finish(1), null, () => ({ getItem: fail })), null)
  assert.equal(save(3), 3)
  const [key] = store.data.keys()
  store.setItem(key, '3x')
  assert.equal(save(1), 1)
  const write = store.setItem
  store.setItem = fail
  assert.equal(save(3), null)
  store.setItem = () => {}
  assert.equal(save(3), null)
  store.setItem = write
  assert.equal(save(1), 1)
  assert.equal(save(3), 3)
})
