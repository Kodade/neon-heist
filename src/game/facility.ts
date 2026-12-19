import { fixedFloor, locate, type Floor } from './floor.ts'
import { flood } from './heist.ts'

export const version = 1
export const attempts = 32

// Mulberry32. Each candidate has its own stream so a rejection is replayable.
export function candidate(seed: number, attempt: number): Floor {
  let state = seed ^ Math.imul(attempt, 0x9e3779b9)
  function pick(count: number) {
    state = (state + 0x6d2b79f5) | 0
    let x = Math.imul(state ^ state >>> 15, state | 1)
    x ^= x + Math.imul(x ^ x >>> 7, x | 61)
    return Math.floor(((x ^ x >>> 14) >>> 0) / 4294967296 * count)
  }

  // Odd cells are junctions. Break up the aisles between them, keeping
  // the L-shaped patrol lane and a straight approach to the relay.
  const north = 4 + 2 * pick(3)
  const end = 7 + 2 * pick(3)
  const south = 4 + 2 * pick((end - 5) / 2)
  const rows = Array.from({ length: 11 }, () => Array<string>(17).fill('#'))
  for (let row = 1; row <= 9; row++) {
    for (let col = 1; col <= 15; col++) {
      if (row % 2) {
        if (col % 2 || pick(5) !== 0) rows[row][col] = '.'
      } else if (col % 2 && pick(2)) rows[row][col] = '.'
    }
  }
  rows[1].fill('.', 1, north)
  rows[1][north] = '#'
  rows[5].fill('.', 1, end + 1)
  rows[5][end + 1] = '#'
  rows[4][1] = '#'
  rows[6][1] = '.'
  // An outer service aisle bypasses the patrol on the return trip.
  for (const row of rows.slice(1, 10)) row[15] = '.'
  rows[1][1] = 'S'
  rows[1 + 2 * pick(2)][13 + 2 * pick(2)] = 'C'
  rows[9][3 + 2 * pick(3)] = 'E'
  return {
    grid: rows.map(row => row.join('')),
    relay: { col: north - 1, row: 1 },
    gates: { north: { col: north, row: 1 }, south: { col: south, row: 5 } },
    patrol: { col: end, row: 5 },
  }
}

export function playable(floor: Floor) {
  const start = locate(floor, 'S')
  // Both gates trade one tile. Require every aisle in either layout so
  // a swap is safe wherever the drone happens to be (except on the gate).
  const size = floor.grid.join('').replaceAll('#', '').length
  for (const open of ['south', 'north'] as const) {
    if (flood(start, open, floor).size !== size) return false
  }

  // Guarantee a continuous escape after an early swap, even if the player
  // avoids the entire patrol sweep. The drone stays east of the shutter.
  const grid = [...floor.grid]
  grid[5] = '#'.repeat(floor.patrol.col + 1) + grid[5].slice(floor.patrol.col + 1)
  const safe = flood(start, 'north', { ...floor, grid })
  return (['C', 'E'] as const).every(tile => {
    const cell = locate(floor, tile)
    return safe.has(cell.col + ',' + cell.row)
  })
}

export function generate(seed: number) {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const floor = candidate(seed, attempt)
    if (playable(floor)) return { floor, attempt }
  }
  return { floor: fixedFloor, attempt: attempts }
}
