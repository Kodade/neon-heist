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

export function canEnter(col: number, row: number, open: Gate = 'south'): boolean {
  // The initial configuration exactly reproduces the M1 fixture.
  if (same({ col, row }, gates.north)) return open === 'north'
  if (same({ col, row }, gates.south)) return open === 'south'
  const tile = switchyard[row]?.[col]
  return tile !== undefined && tile !== '#'
}
