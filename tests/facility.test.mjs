import { test } from 'node:test'
import assert from 'node:assert/strict'
import fixture from './fixtures/isolated-lift.json' with { type: 'json' }
import { candidate, generate, playable, version, attempts } from '../src/game/facility.ts'
import { canEnter, fixedFloor, locate, same } from '../src/game/floor.ts'
import { Heist, canSwap, sight } from '../src/game/heist.ts'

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

// Search after the early swap, tracking pickups and stopping at extraction.
function scoreRoutes(floor, loot) {
  const queue = [{ ...floor.relay, mask: 0, keys: 'd'.repeat(floor.relay.col - 1) + ' ' }]
  const seen = new Set()
  const routes = {}
  for (const state of queue) {
    const { col, row, mask, keys } = state
    const id = [col, row, mask].join()
    if (seen.has(id)) continue
    seen.add(id)
    if ((mask & 1) && floor.grid[row][col] === 'E') {
      routes[mask] = keys
      if (routes[1] && routes[7]) break
      continue
    }
    for (const [key, [dx, dy]] of Object.entries(steps)) {
      const next = { col: col + dx, row: row + dy }
      if (!canEnter(next.col, next.row, 'north', floor)) continue
      if (next.row === floor.patrol.row && next.col >= floor.gates.south.col && next.col <= floor.patrol.col) continue
      const pickup = same(next, loot.required) ? 1 : same(next, loot.west) ? 2 : same(next, loot.bonus) ? 4 : 0
      queue.push({ ...next, mask: mask | pickup, keys: keys + key })
    }
  }
  return routes
}

test('seed 143 leaves the only lift approach at (13, 7) clear', () => {
  const { floor } = generate(143)
  assert.equal(play(floor, 'dddddd ddddddddssssssaaaaaassaa', 11).score, 1)
})

test('v1 repeats 1,000 distinct grids with both escape routes and a live patrol', () => {
  const grids = new Set()
  for (let seed = 0; seed < 1000; seed++) {
    const { floor, attempt } = generate(seed)
    assert.ok(attempt < attempts, 'fallback at ' + seed)
    assert.deepEqual(generate(seed), { floor, attempt })
    grids.add(floor.grid.join(''))
    const loot = new Heist(floor).loot
    const { west, bonus } = loot
    const scores = scoreRoutes(floor, loot)
    for (const [mask, score] of [[1, 1], [7, 3]]) {
      assert.ok(scores[mask], 'missing score ' + score + ' on seed ' + seed)
      assert.equal(play(floor, scores[mask]).score, score, 'seed ' + seed)
    }
    assert.notDeepEqual(west, bonus)
    for (const { col, row } of [west, bonus]) {
      assert.equal(floor.grid[row][col], '.')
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
