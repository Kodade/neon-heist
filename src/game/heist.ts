import { canEnter, fixedFloor, locate, same, type Floor, type Cell, type Gate } from './floor.ts'

export type { Cell } from './floor.ts'
const offsets = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] }
export type Direction = keyof typeof offsets
type Patrol = Cell & { facing: Direction, turning?: boolean }
export const tickMs = 20
const stride = 9
const patrolStride = 12

export const cartridge = locate(fixedFloor, 'C')
export const lift = locate(fixedFloor, 'E')

function ahead(cell: Cell, direction: Direction) {
  const [dx, dy] = offsets[direction]
  return { col: cell.col + dx, row: cell.row + dy }
}

// One aisle wide. The renderer uses exactly these cells, including the far edge.
export function sight(drone: Patrol, open: Gate = 'south', floor = fixedFloor) {
  const cells: Cell[] = []
  if (drone.turning) return cells
  let next = ahead(drone, drone.facing)
  while (cells.length < 4 && canEnter(next.col, next.row, open, floor)) {
    cells.push(next)
    next = ahead(next, drone.facing)
  }
  return cells
}

// With a fixed gate configuration every step is reversible. One flood
// from the courier proves both legs of the escape and patrol connectivity.
export function flood(courier: Cell, opening: Gate, floor: Floor) {
  const queue = [courier]
  const seen = new Set<string>()
  for (const cell of queue) {
    const key = cell.col + ',' + cell.row
    if (seen.has(key) || !canEnter(cell.col, cell.row, opening, floor)) continue
    seen.add(key)
    for (const direction of Object.keys(offsets) as Direction[]) queue.push(ahead(cell, direction))
  }
  return seen
}

export function canSwap(courier: Cell, drone: Cell, stolen: boolean, opening: Gate, floor = fixedFloor) {
  const seen = flood(courier, opening, floor)
  const reachable = (cell: Cell) => seen.has(cell.col + ',' + cell.row)
  return reachable(drone) && reachable(locate(floor, 'E')) && (stolen || reachable(locate(floor, 'C')))
}

export const rulesVersion = 1

// Overlay existing aisles so v1 candidate selection and routes never change.
function cartridges(floor: Floor) {
  const required = locate(floor, 'C')
  const west = { col: 1, row: 3 }
  if (floor === fixedFloor) return { required, west, bonus: { col: 15, row: 9 } }

  // Reserve a shortest path for each leg after the early swap. Other cells
  // reached before that leg ends are reversible detours, even on a floor
  // where stepping onto the unlocked lift cuts off part of the maze.
  const route = new Set<string>()
  const reachable = new Map<string, Cell>()
  const key = ({ col, row }: Cell) => col + ',' + row
  function reserve(start: Cell, end: Cell) {
    const queue = [start]
    const parent = new Map<string, Cell | null>([[key(start), null]])
    for (const cell of queue) {
      if (same(cell, end)) continue
      for (const direction of Object.keys(offsets) as Direction[]) {
        const next = ahead(cell, direction)
        const { col, row } = next
        if (row === floor.patrol.row && col >= floor.gates.south.col && col <= floor.patrol.col) continue
        if (!canEnter(col, row, 'north', floor) || parent.has(key(next))) continue
        parent.set(key(next), cell)
        reachable.set(key(next), next)
        queue.push(next)
      }
    }
    for (let cell: Cell | null | undefined = end; cell; cell = parent.get(key(cell))) route.add(key(cell))
  }
  reserve(floor.relay, required)
  reserve(required, locate(floor, 'E'))
  const detours = [...reachable.values()].filter(cell =>
    floor.grid[cell.row][cell.col] === '.' && !route.has(key(cell)) &&
    !(cell.row === 1 && cell.col <= floor.relay.col))
  const first = detours.find(cell => same(cell, west)) ?? detours[0]
  const remaining = detours.filter(cell => cell !== first)
  const bonus = remaining.find(cell => cell.col === 13 && cell.row === 7) ?? remaining[remaining.length - 1]
  return { required, west: first, bonus }
}

type CartridgeId = keyof ReturnType<typeof cartridges>

export class Heist {
  openGate: Gate = 'south'
  readonly floor: Floor
  readonly loot: ReturnType<typeof cartridges>
  readonly collected = new Set<CartridgeId>()
  readonly ids: CartridgeId[]
  private readonly exit: Cell
  courier: Cell
  facing: Direction = 'east'
  drone: Patrol
  ticks = 0
  get stolen() { return this.collected.has('required') }
  get score() { return this.result === 'extracted' ? this.collected.size : null }
  result: 'captured' | 'extracted' | null = null
  lastSeen: Cell | null = null
  exposure = 0
  private held: Direction[] = []
  private buffered: Direction | null = null
  private moveIn = 0
  private patrolIn = 62 // Let the first approach reach the illustrated corner.

  constructor(floor = fixedFloor) {
    this.floor = floor
    this.loot = cartridges(floor)
    this.ids = Object.keys(this.loot) as CartridgeId[]
    this.exit = locate(floor, 'E')
    this.courier = locate(floor, 'S')
    this.drone = { ...floor.patrol, facing: 'west' }
  }

  preview() {
    const { relay, gates } = this.floor
    const distance = Math.abs(this.courier.col - relay.col) + Math.abs(this.courier.row - relay.row)
    if (this.result || distance > 1) return null
    const closing = this.openGate
    const opening = closing === 'north' ? 'south' : 'north'
    const occupied = same(this.courier, gates[closing]) || same(this.drone, gates[closing])
    const blocked = occupied ? 'Gate occupied' :
      canSwap(this.courier, this.drone, this.stolen, opening, this.floor) ? null : 'Route blocked'
    return { opening, closing, blocked } as const
  }

  toggle() {
    const trade = this.preview()
    if (!trade || trade.blocked) return
    this.openGate = trade.opening
  }

  press(direction: Direction) {
    if (this.result) return
    this.held = this.held.filter(key => key !== direction)
    this.held.push(direction)
    this.buffered = direction
  }

  release(direction: Direction, cancelled = false) {
    if (cancelled && this.buffered === direction) this.buffered = null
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
      if (!canEnter(next.col, next.row, this.openGate, this.floor)) continue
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
    } else if (!canEnter(next.col, next.row, this.openGate, this.floor)) {
      const turns = { west: 'south', north: 'east', east: 'west', south: 'north' } as const
      // A shutter in the middle of the patrol aisle has no south turn.
      drone.facing = same(next, this.floor.gates.south) && drone.facing === 'west' ? 'east' : turns[drone.facing]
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
    if (sight(this.drone, this.openGate, this.floor).some(cell => same(cell, this.courier))) {
      this.lastSeen = this.courier
      this.patrolIn = Math.min(this.patrolIn, stride)
      if (++this.exposure >= 2 * stride) {
        this.result = 'captured'
        return
      }
    } else {
      this.exposure = 0
    }
    for (const id of this.ids) {
      if (same(this.courier, this.loot[id])) this.collected.add(id)
    }
    if (this.stolen && same(this.courier, this.exit)) this.result = 'extracted'
  }
}
