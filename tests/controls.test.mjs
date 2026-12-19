import test from 'node:test'
import assert from 'node:assert/strict'
import { Controls, keys } from '../src/controls.ts'
import { Heist } from '../src/game/heist.ts'

function setup() {
  const run = new Heist()
  const input = new Controls(run)
  function advance(n) {
    for (let i = 0; i < n; i++) run.tick()
    return [run.courier.col, run.courier.row]
  }
  return { input, advance }
}

test('quick tap survives release, cancel and pause discard pending taps', () => {
  const { input, advance } = setup()
  input.down(1, 'east')
  input.up(1)
  assert.deepEqual(advance(10), [2, 1])
  input.down(2, 'east')
  input.up(2, true)
  input.down(3, 'west')
  input.reset()
  assert.deepEqual(advance(12), [2, 1])
})

test('held finger, early turn and duplicate keys share one buffer', () => {
  const { input, advance } = setup()
  input.down(1, 'east')
  advance(1)
  input.down(2, 'south')
  input.up(2)
  input.down('d', keys.get('d'))
  input.up(1)
  input.down('arrowright', keys.get('arrowright'))
  input.up('d')
  assert.deepEqual(advance(36), [5, 2])
  input.up('arrowright')
  assert.deepEqual(advance(18), [5, 2])
})

test('lost capture cancels an early turn without releasing another finger', () => {
  const { input, advance } = setup()
  input.down(1, 'east')
  advance(1)
  input.down(2, 'south')
  input.up(2, true)
  assert.deepEqual(advance(36), [5, 1])
  input.up(1)
  input.down(3, 'south')
  input.up(3, true)
  assert.deepEqual(advance(10), [5, 1])
})
