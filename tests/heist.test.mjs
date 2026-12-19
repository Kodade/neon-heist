import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Heist, cartridge, lift, sight, tickMs } from '../src/game/heist.ts'
import { canEnter } from '../src/game/floor.ts'

function advance(run, ticks) {
  for (let i = 0; i < ticks; i++) run.tick()
}

// One stride per letter. A dot waits in cover.
function play(run, keys) {
  for (const key of keys) {
    const direction = { w: 'north', a: 'west', s: 'south', d: 'east' }[key]
    if (direction) run.press(direction)
    advance(run, 9)
    if (direction) run.release(direction)
  }
}

const loot = 'ddddssddwwddddssddwwdd'
const detour = 'ssssssaassaaaaaaaaaawwaass'
const corner = 'ssdds'

for (const interval of [180, 190]) {
  test(`continuous detour stays unseen at ${interval} ms per tap`, () => {
    const run = new Heist()
    const route = loot + 'aassaawwaaaassssaassddssaaaawwaass'
    for (const [index, key] of [...route].entries()) {
      const direction = { w: 'north', a: 'west', s: 'south', d: 'east' }[key]
      const before = run.courier
      run.press(direction)
      run.release(direction)
      // Use cumulative time so a 190 ms cadence alternates 9 and 10 ticks.
      const nextTap = Math.floor((index + 1) * interval / tickMs)
      while (!run.result && run.ticks < nextTap) {
        run.tick()
        assert.equal(run.exposure, 0, `seen on tick ${run.ticks}`)
      }
      assert.notDeepEqual(run.courier, before)
      if (index + 1 === loot.length) assert.equal(run.stolen, true)
    }
    assert.deepEqual(run.courier, lift)
    assert.equal(run.result, 'extracted')
  })
}

test('walls block movement and an early tap turns at the first opening', () => {
  const run = new Heist()
  play(run, 'wa')
  assert.deepEqual(run.courier, { col: 1, row: 1 })
  run.press('east')
  run.tick()
  run.press('south')
  run.release('south')
  advance(run, 35)
  assert.deepEqual(run.courier, { col: 5, row: 1 })
  run.tick()
  assert.deepEqual(run.courier, { col: 5, row: 2 })
  run.stop()
  advance(run, 30)
  assert.deepEqual(run.courier, { col: 5, row: 2 })
})

test('sight ends at the first rack and never wraps an inside corner', () => {
  assert.deepEqual(sight({ col: 5, row: 5, facing: 'east' }), [
    { col: 6, row: 5 }, { col: 7, row: 5 },
  ])
  assert.deepEqual(sight({ col: 3, row: 4, facing: 'north' }), [{ col: 3, row: 3 }])
  const run = new Heist()
  play(run, corner)
  assert.deepEqual(run.courier, { col: 3, row: 4 })
  assert.equal(run.exposure, 0)
  assert.deepEqual(sight(run.drone).at(-1), { col: 3, row: 5 })
  play(run, 's')
  assert.ok(run.exposure)
  play(run, 'w')
  assert.equal(run.exposure, 0)
  assert.deepEqual(run.lastSeen, { col: 3, row: 5 })
  advance(run, 20)
  assert.equal(run.lastSeen, null)
  assert.equal(run.result, null)
})

test('capture freezes the final sightline and retry starts clean', () => {
  const run = new Heist()
  play(run, corner + 's.')
  assert.equal(run.result, 'captured')
  assert.equal(run.collected.size, 1)
  assert.equal(run.score, null)
  assert.ok(sight(run.drone).some(cell => cell.col === 3 && cell.row === 5))
  const final = structuredClone(run)
  play(run, 'd')
  assert.deepEqual(structuredClone(run), final)
  const retry = new Heist()
  assert.equal(retry.ticks, 0)
  assert.equal(retry.stolen, false)
  play(retry, corner)
  assert.equal(retry.result, null)
  assert.deepEqual(retry.drone, { col: 7, row: 5, facing: 'west' })
})

test('wait for the eastbound pass at the corner, then find the lift locked', () => {
  const run = new Heist()
  play(run, corner)
  advance(run, 225)
  assert.equal(run.drone.facing, 'east')
  play(run, 'saassss')
  assert.deepEqual(run.courier, lift)
  assert.equal(run.collected.size, 1)
  assert.equal(run.stolen, false)
  assert.equal(run.score, null)
  assert.equal(run.result, null)
})

test('steal once, leave the empty socket and escape unseen along the south detour', () => {
  const run = new Heist()
  play(run, loot)
  assert.deepEqual(run.courier, cartridge)
  assert.equal(run.stolen, true)
  play(run, 'ad' + detour.slice(0, -3))
  advance(run, 48)
  play(run, 'ass')
  assert.equal(run.lastSeen, null)
  assert.deepEqual(run.courier, lift)
  assert.equal(run.result, 'extracted')
})

test('rushing the same detour without cover gets caught on the lift approach', () => {
  const run = new Heist()
  play(run, loot + detour.slice(0, -3))
  assert.deepEqual(run.courier, { col: 2, row: 7 })
  play(run, 'ass')
  assert.equal(run.result, 'captured')
})

test('the lens turns before the beam comes on', () => {
  const run = new Heist()
  let turns = 0
  for (let i = 0; i < 355; i++) {
    run.tick()
    assert.ok(canEnter(run.drone.col, run.drone.row))
    if (run.drone.turning) {
      turns++
      assert.deepEqual(sight(run.drone), [])
    }
  }
  assert.ok(turns)
})

test('double back with the cartridge and wait in cover for a clear crossing', () => {
  const run = new Heist()
  play(run, loot + 'aassaawwaaaassaawwaaaassdds')
  assert.deepEqual(run.courier, { col: 3, row: 4 })
  advance(run, 93)
  play(run, 'saassss')
  assert.equal(run.result, 'extracted')
})

test('contact catches the courier even outside the beam', () => {
  const run = new Heist()
  run.courier = { col: 7, row: 4 }
  run.press('south')
  run.tick()
  assert.equal(run.result, 'captured')
  assert.equal(run.exposure, 0)
})
