import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canEnter, gates, relay, switchyard } from '../src/game/floor.ts'
import { Heist, cartridge, lift, sight, canSwap } from '../src/game/heist.ts'

function walk(run, keys) {
  for (const key of keys) {
    const direction = { w: 'north', a: 'west', s: 'south', d: 'east' }[key]
    run.press(direction)
    run.release(direction)
    for (let i = 0; i < 9; i++) run.tick()
  }
}

test('preview is local, reversible and leaves the actual passages unchanged', () => {
  const run = new Heist()
  assert.equal(run.preview(), null)
  run.toggle()
  walk(run, 'ddd')
  assert.deepEqual(run.preview(), { opening: 'north', closing: 'south', blocked: null })
  walk(run, 'dd')
  assert.deepEqual(run.courier, relay)
  run.toggle()
  assert.deepEqual(run.preview(), { opening: 'south', closing: 'north', blocked: null })
  run.toggle()
  assert.equal(run.openGate, 'south')
  walk(run, 'aa')
  assert.equal(run.preview(), null)
})

test('neither the courier nor the patrol can be shuttered in', () => {
  const run = new Heist()
  walk(run, 'dddd')
  while (run.ticks < 86) run.tick()
  assert.equal(run.preview().blocked, 'Gate occupied')
  run.toggle()
  assert.equal(run.openGate, 'south')
  while (run.ticks < 98) run.tick()
  run.toggle()
  walk(run, 'd')
  assert.deepEqual(run.courier, gates.north)
  assert.equal(run.preview().blocked, 'Gate occupied')
  run.toggle()
  assert.equal(run.openGate, 'north')
  walk(run, 'a')
  run.toggle()
  assert.equal(run.openGate, 'south')
})

test('a closed gate stops the beam, detection and movement on either side', () => {
  for (const [col, facing, other] of [[5, 'west', 3], [3, 'east', 5]]) {
    const run = new Heist()
    run.courier = relay
    run.toggle()
    run.drone = { col, facing, row: 5 }
    assert.equal(sight(run.drone, 'south')[1].col, other)
    assert.deepEqual(sight(run.drone, run.openGate), [])
    run.courier = { col: other, row: 5 }
    walk(run, other === 3 ? 'd' : 'a')
    assert.equal(run.courier.col, other)
    const visited = new Set()
    for (let tick = 0; tick < 500; tick++) {
      run.tick()
      visited.add(run.drone.col)
      assert.ok(canEnter(run.drone.col, run.drone.row, run.openGate))
      assert.equal(run.exposure, 0)
    }
    assert.equal(run.result, null)
    assert.equal(visited.size, 3)
  }
})

test('every remaining aisle connects to the drone, cartridge and lift in both layouts', () => {
  for (const open of ['north', 'south']) {
    const closed = open === 'north' ? 'south' : 'north'
    assert.equal(canSwap(relay, gates[closed], false, open), false)
    assert.equal(canSwap(gates[closed], relay, true, open), false)
    for (const [row, line] of switchyard.entries()) {
      for (let col = 0; col < line.length; col++) {
        if (!canEnter(col, row, open)) continue
        assert.ok(canSwap({ col, row }, gates[open], false, open))
      }
    }
  }
})

test('take the shortcut, extract unseen and reset the pair on retry', () => {
  const run = new Heist()
  walk(run, 'dddd')
  run.toggle()
  walk(run, 'ddddddssddwwdd')
  assert.deepEqual(run.courier, cartridge)
  assert.ok(run.stolen)
  walk(run, 'ssssssaassaaaaaaaaaawwaass')
  assert.deepEqual(run.courier, lift)
  assert.equal(run.lastSeen, null)
  assert.equal(run.result, 'extracted')
  assert.equal(run.preview(), null)
  const retry = new Heist()
  assert.equal(retry.openGate, 'south')
  assert.equal(retry.stolen, false)
  assert.equal(retry.preview(), null)
})

test('reject a proposed shutter that cuts off the lift even after pickup', t => {
  // Move the shutter to the only approach to the lift for this fixture.
  const original = gates.south
  t.after(() => { gates.south = original })
  gates.south = { col: 1, row: 8 }
  const run = new Heist()
  walk(run, 'dddd')
  for (const stolen of [false, true]) {
    if (stolen) run.collected.add('required')
    assert.equal(run.preview().blocked, 'Route blocked')
    run.toggle()
    assert.equal(run.openGate, 'south')
  }
})
