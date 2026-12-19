import type { Direction, Heist } from './game/heist.ts'

export const keys = new Map<string, Direction>([
  ['w', 'north'], ['arrowup', 'north'], ['s', 'south'], ['arrowdown', 'south'],
  ['a', 'west'], ['arrowleft', 'west'], ['d', 'east'], ['arrowright', 'east'],
])

// Multiple fingers and key aliases can own the same direction.
export class Controls {
  private held = new Map<string | number, Direction>()
  private run: Heist

  constructor(run: Heist) {
    this.run = run
  }

  down(source: string | number, direction: Direction) {
    if (this.held.has(source)) return
    if (!this.active(direction)) this.run.press(direction)
    this.held.set(source, direction)
  }

  active(direction: Direction) {
    return Array.from(this.held.values()).includes(direction)
  }

  up(source: string | number, cancelled = false) {
    const direction = this.held.get(source)
    if (!direction) return
    this.held.delete(source)
    if (!this.active(direction)) this.run.release(direction, cancelled)
  }

  reset() {
    this.held.clear()
    this.run.stop()
  }
}
