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

export function canEnter(col: number, row: number): boolean {
  const tile = switchyard[row]?.[col]
  return tile !== undefined && tile !== '#'
}
