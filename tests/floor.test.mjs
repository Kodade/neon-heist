import { test } from 'node:test'
import assert from 'node:assert/strict'
import { switchyard, canEnter } from '../src/game/floor.ts'

test('the floor has a single start, cartridge and lift', () => {
  const width = switchyard[0].length
  for (const row of switchyard) {
    assert.equal(row.length, width)
    assert.match(row, /^[#.SCE]+$/)
  }
  for (const symbol of 'SCE') {
    assert.equal([...switchyard.join('')].filter(t => t === symbol).length, 1)
  }
})

test('walls and out-of-bounds cells block movement', () => {
  for (const [x, y] of [[0, 1], [2, 2], [-1, 1], [1, -1], [17, 2], [1, 11]]) {
    assert.equal(canEnter(x, y), false)
  }
  assert.equal(canEnter(2, 1), true)
})

test('every aisle and both objectives connect to the start by cardinal steps', () => {
  const row = switchyard.findIndex(line => line.includes('S'))
  const queue = [[switchyard[row].indexOf('S'), row]]
  const seen = new Set()
  for (const [x, y] of queue) {
    if (!canEnter(x, y) || seen.has(x + ',' + y)) continue
    seen.add(x + ',' + y)
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
  }
  assert.equal(seen.size, switchyard.join('').replaceAll('#', '').length)
})
