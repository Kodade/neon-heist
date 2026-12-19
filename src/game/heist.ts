import { canEnter, switchyard } from './floor.ts'

export type Cell = { col: number, row: number }
const offsets = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] }
export type Direction = keyof typeof offsets
type Patrol = Cell & { facing: Direction, turning?: boolean }
export const tickMs = 20
const stride = 9
const patrolStride = 12

function locate(tile: string): Cell {
  const row = switchyard.findIndex(line => line.includes(tile))
  return { col: switchyard[row].indexOf(tile), row }
}

export const cartridge = locate('C')
export const lift = locate('E')

function same(a: Cell, b: Cell) {
  return a.col === b.col && a.row === b.row
}

function ahead(cell: Cell, direction: Direction) {
  const [dx, dy] = offsets[direction]
  return { col: cell.col + dx, row: cell.row + dy }
}

// One aisle wide. The renderer uses exactly these cells, including the far edge.
export function sight(drone: Patrol) {
  const cells: Cell[] = []
  if (drone.turning) return cells
  let next = ahead(drone, drone.facing)
  while (cells.length < 4 && canEnter(next.col, next.row)) {
    cells.push(next)
    next = ahead(next, drone.facing)
  }
  return cells
}

export class Heist {
  courier = locate('S')
  facing: Direction = 'east'
  drone: Patrol = { col: 7, row: 5, facing: 'west' }
  ticks = 0
  stolen = false
  result: 'captured' | 'extracted' | null = null
  lastSeen: Cell | null = null
  exposure = 0
  private held: Direction[] = []
  private buffered: Direction | null = null
  private moveIn = 0
  private patrolIn = 62 // Let the first approach reach the illustrated corner.

  press(direction: Direction) {
    if (this.result) return
    this.held = this.held.filter(key => key !== direction)
    this.held.push(direction)
    this.buffered = direction
  }

  release(direction: Direction) {
    this.held = this.held.filter(key => key !== direction)
    // Releasing forward cancels a previously queued turn. A tap on its
    // own still gets one step, even if released between simulation ticks.
    if (!this.held.length && direction !== this.buffered) this.buffered = null
  }

  stop() {
    this.held = []
    this.buffered = null
  }

  private move() {
    if (this.moveIn > 0) this.moveIn--
    if (this.moveIn) return
    const turn = this.buffered
    this.buffered = null
    for (const direction of [turn, ...this.held.toReversed()]) {
      if (!direction) continue
      const next = ahead(this.courier, direction)
      if (!canEnter(next.col, next.row)) continue
      this.courier = next
      this.facing = direction
      this.moveIn = stride
      // Keep an early turn through blocked cells while moving forward.
      if (direction !== turn && this.held.includes(direction)) this.buffered = turn
      return
    }
  }

  private patrol() {
    if (--this.patrolIn > 0) return
    const drone = { ...this.drone }
    this.drone = drone
    const next = ahead(drone, drone.facing)
    // Sweep the approach to the lift, then retrace the aisle. The lens
    // faces the new direction for half a beat before the beam switches on.
    if (drone.turning) {
      drone.turning = false
    } else if (drone.facing === 'south' && drone.row >= 7 && !this.lastSeen) {
      drone.facing = 'north'
      drone.turning = true
    } else if (!canEnter(next.col, next.row)) {
      const turns = { west: 'south', north: 'east', east: 'west', south: 'north' } as const
      drone.facing = turns[drone.facing]
      drone.turning = true
    } else {
      Object.assign(drone, next)
    }
    if (drone.turning) {
      this.patrolIn = patrolStride / 2
      return
    }
    if (this.lastSeen && same(drone, this.lastSeen)) this.lastSeen = null
    this.patrolIn = this.lastSeen ? stride : patrolStride
  }

  tick() {
    if (this.result) return
    this.ticks++
    this.move()
    // Resolve contact before advancing the drone so they can't swap cells.
    if (!same(this.courier, this.drone)) this.patrol()
    if (same(this.courier, this.drone)) {
      this.result = 'captured'
      return
    }
    if (sight(this.drone).some(cell => same(cell, this.courier))) {
      this.lastSeen = this.courier
      this.patrolIn = Math.min(this.patrolIn, stride)
      if (++this.exposure >= 2 * stride) {
        this.result = 'captured'
        return
      }
    } else {
      this.exposure = 0
    }
    if (same(this.courier, cartridge)) this.stolen = true
    if (this.stolen && same(this.courier, lift)) this.result = 'extracted'
  }
}
