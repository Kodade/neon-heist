// # wall, . aisle, S start, C cartridge, E extraction lift
export const switchyard = [
  '#################',
  '#S....#.....#..C#',
  '#.###.#.###.#.#.#',
  '#...#...#.....#.#',
  '###.###.#.#####.#',
  '#.......#.......#',
  '#.###.#####.###.#',
  '#...#...#...#...#',
  '#.#.###.#.###.#.#',
  '#E#...........#.#',
  '#################',
] as const

export type Cell = { col: number, row: number }
export const relay = { col: 5, row: 1 }
export const gates = {
  north: { col: 6, row: 1 },
  south: { col: 4, row: 5 },
}
export type Gate = keyof typeof gates

export function same(a: Cell, b: Cell) {
  return a.col === b.col && a.row === b.row
}

export type Floor = {
  grid: readonly string[]
  relay: Cell
  gates: Record<Gate, Cell>
  patrol: Cell
}

export const fixedFloor: Floor = { grid: switchyard, relay, gates, patrol: { col: 7, row: 5 } }

export function locate(floor: Floor, tile: 'S' | 'C' | 'E'): Cell {
  const row = floor.grid.findIndex(line => line.includes(tile))
  return { col: floor.grid[row].indexOf(tile), row }
}

export function canEnter(col: number, row: number, open: Gate = 'south', floor = fixedFloor): boolean {
  const { gates, grid } = floor
  // The initial configuration exactly reproduces the M1 fixture.
  if (same({ col, row }, gates.north)) return open === 'north'
  if (same({ col, row }, gates.south)) return open === 'south'
  const tile = grid[row]?.[col]
  return tile !== undefined && tile !== '#'
}
