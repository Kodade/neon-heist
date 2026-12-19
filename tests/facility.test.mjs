import { test } from 'node:test'
import assert from 'node:assert/strict'
import fixture from './fixtures/isolated-lift.json' with { type: 'json' }
import { candidate, generate, playable, version, attempts } from '../src/game/facility.ts'
import { canEnter, fixedFloor, locate, same } from '../src/game/floor.ts'
import { Heist, canSwap, flood, sight } from '../src/game/heist.ts'

const steps = { w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0] }

// Independent action search. Keep an input trace for each exit configuration.
// For the north route, avoid the whole patrol aisle and swap before entering it.
function escapes(floor) {
  const { relay, patrol } = floor
  const queue = [{ ...locate(floor, 'S'), stolen: false, open: 'south', keys: '' }]
  const seen = new Set()
  const routes = {}
  for (const state of queue) {
    const { col, row, open, keys, stolen } = state
    const id = [col, row, stolen, open].join()
    if (seen.has(id)) continue
    seen.add(id)
    if (stolen && floor.grid[row][col] === 'E') {
      routes[open] = keys
      continue
    }
    for (const [key, [dx, dy]] of Object.entries(steps)) {
      const x = col + dx
      const y = row + dy
      if (!canEnter(x, y, open, floor)) continue
      if (open === 'north' && y === patrol.row && x <= patrol.col) continue
      queue.push({ col: x, row: y, open, stolen: stolen || floor.grid[y][x] === 'C', keys: keys + key })
    }
    const opening = open === 'south' ? 'north' : 'south'
    if (same(state, relay) && canSwap(state, patrol, stolen, opening, floor)) {
      queue.push({ ...state, open: opening, keys: keys + ' ' })
    }
  }
  return routes
}

function play(floor, keys, cadence = 9) {
  const run = new Heist(floor)
  for (const key of keys) {
    if (key === ' ') {
      run.toggle()
      continue
    }
    const direction = { w: 'north', a: 'west', s: 'south', d: 'east' }[key]
    run.press(direction)
    run.release(direction)
    for (let i = 0; i < cadence; i++) run.tick()
  }
  return run
}

test('v1 repeats 1,000 distinct grids with both escape routes and a live patrol', () => {
  const grids = new Set()
  for (let seed = 0; seed < 1000; seed++) {
    const { floor, attempt } = generate(seed)
    assert.ok(attempt < attempts, 'fallback at ' + seed)
    assert.deepEqual(generate(seed), { floor, attempt })
    grids.add(floor.grid.join(''))
    const { west, bonus } = new Heist(floor).loot
    // An early swap confines the patrol to the east side of the shutter.
    const grid = [...floor.grid]
    const shutter = floor.gates.south.col
    const end = floor.patrol.col + 1
    grid[5] = grid[5].slice(0, shutter) + '#'.repeat(end - shutter) + grid[5].slice(end)
    const safe = flood(locate(floor, 'S'), 'north', { ...floor, grid })
    assert.notDeepEqual(west, bonus)
    for (const { col, row } of [west, bonus]) {
      assert.equal(floor.grid[row][col], '.')
      assert.ok(safe.has(col + ',' + row), 'bonus behind patrol on seed ' + seed)
      assert.ok(canEnter(col, row, 'north', floor) && canEnter(col, row, 'south', floor))
    }
    const routes = escapes(floor)
    assert.ok(routes.south && routes.north, 'missing route at ' + seed)
    const run = play(floor, routes.north)
    assert.equal(run.result, 'extracted', 'seed ' + seed + ' ' + routes.north)
    assert.equal(run.openGate, 'north')
    assert.ok(run.stolen)
  }
  assert.equal(grids.size, 1000)
})

test('replay the isolated lift and the deterministic replacement', () => {
  assert.equal(version, fixture.version)
  const rejected = candidate(fixture.seed, fixture.attempt)
  assert.deepEqual(rejected.grid, fixture.grid)
  assert.deepEqual(escapes(rejected), {})
  assert.equal(playable(rejected), false)
  const replacement = generate(fixture.seed)
  assert.equal(replacement.attempt, fixture.acceptedAttempt)
  assert.ok(escapes(replacement.floor).north)
})

test('v1 seed 1219 exhausts the budget and replays the fixed Switchyard', () => {
  for (let i = 0; i < attempts; i++) assert.equal(playable(candidate(1219, i)), false)
  assert.equal(generate(1219).floor, fixedFloor)
})

test('browser traces replay contact, a fresh run and a shuttered patrol', () => {
  const { floor } = generate(0)
  const caught = play(floor, 'ssddddss', 11)
  for (let i = 0; i < 50; i++) caught.tick()
  assert.equal(caught.result, 'captured')
  assert.ok(same(caught.drone, caught.courier))
  const retry = new Heist(floor)
  assert.equal(retry.ticks, 0)
  assert.ok(same(retry.drone, floor.patrol))
  assert.ok(same(retry.courier, locate(floor, 'S')))
  const next = generate(1).floor
  const run = play(next, 'dddd ')
  for (let i = 0; i < 500; i++) {
    run.tick()
    assert.ok(run.drone.col > next.gates.south.col)
    for (const cell of sight(run.drone, run.openGate, next)) {
      assert.ok(cell.col > next.gates.south.col)
    }
  }
  assert.equal(play(next, 'dddd ddddddddddssssssssaaaaaaaaaa').result, 'extracted')
})

test('bonus detours count each socket once and retry clears the haul', () => {
  const { floor } = generate(1)
  const direct = play(floor, 'dddd ddddddddddssssssssaaaaaaaaaa')
  assert.equal(direct.score, 1)
  const full = play(floor, 'dddd aaaasswwsswwddddddddddddddssssssaaddaaddssaaaaaaaaaa')
  assert.equal(full.score, 3)
  assert.equal(full.collected.size, 3)
  const retry = new Heist(floor)
  assert.equal(retry.collected.size, 0)
  assert.equal(retry.score, null)
})
