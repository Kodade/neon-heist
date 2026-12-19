import { Controls, keys } from './controls.ts'
import { cue, sound } from './audio.ts'
import { localBest } from './best.ts'
import { Heist, sight, tickMs, type Cell, type Direction } from './game/heist.ts'
import { fixedFloor, locate } from './game/floor.ts'
import { generate, version } from './game/facility.ts'
import { drawFloor } from './floor-view.ts'
import './style.css'

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!
const start = find('#start')
const again = find('#again')
const pause = find('#pause')
const mute = find('#mute')
const swap = document.querySelector<HTMLButtonElement>('#swap')!
const arrows = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-dir]'))
const canvas = document.querySelector('canvas')!
const context = canvas.getContext('webgl2', { antialias: true })
const params = new URLSearchParams(location.search)
const seed = params.get('seed') ?? ''
const seeded = params.get('v') === String(version) && /^\d{1,10}$/.test(seed) && Number(seed) <= 0xffffffff
const floor = seeded ? generate(Number(seed)).floor : fixedFloor
const { gates, relay } = floor
if (context) {
  const next = find('#new')
  next.setAttribute('href', `?v=${version}&seed=${crypto.getRandomValues(new Uint32Array(1))[0]}`)
  next.hidden = false
  if (seeded) {
    const id = `v${version} · Seed ${Number(seed)}`
    label('#start', 'Start ' + id)
    label('.title .label', id)
    if (floor !== fixedFloor) {
      label('h2', 'Facility')
      find('.board > svg').setAttribute('aria-label',
        'Facility. Start at upper left, cartridge at upper right, lift in the bottom aisle. Relay A trades the top gate for the patrol gate.')
    }
    find('#fixed').hidden = false
  }
  drawFloor(canvas, context, floor)
} else {
  start.hidden = true
  find('#error').hidden = false
}

function place(selector: string, cell: Cell) {
  find(selector).setAttribute('transform', `translate(${cell.col * 100 + 50} ${cell.row * 80 + 40})`)
}

place('#relay', relay)
place('#north', gates.north)
place('#south', gates.south)
place('#lift', locate(floor, 'E'))

function label(selector: string, text: string) {
  const element = find(selector)
  if (element.textContent !== text) element.textContent = text
}

function icon(selector: string, name: string) {
  const use = find(selector + ' use')
  const href = '/icons/instruments.svg#' + name
  if (use.getAttribute('href') !== href) use.setAttribute('href', href)
}

function clock(ticks: number) {
  const seconds = Math.floor(ticks * tickMs / 1000)
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

let run: Heist
let controls: Controls
let muted = false
let best: number | null
let paused = false
let previous = 0
let remainder = 0

function renderRelay() {
  const preview = paused ? null : run.preview()
  for (const gate of ['north', 'south'] as const) {
    const element = find('#' + gate)
    element.classList.toggle('clear', run.openGate === gate)
    element.classList.toggle('preview', !!preview)
  }
  swap.disabled = !preview || !!preview.blocked
  let hint = 'Move near A · Esc to pause'
  if (preview) {
    const action = preview.blocked ?? 'Space or Relay'
    hint = `${action} · Open\u00a0${preview.opening} · Shut\u00a0${preview.closing}`
  }
  label('footer .keys', hint)
}

function render() {
  renderRelay()
  const { courier, drone, stolen, result, lastSeen, exposure } = run
  place('#courier', courier)
  const angle = { north: -90, east: 0, south: 90, west: 180 }
  find('#pointer').setAttribute('transform', `rotate(${angle[run.facing]})`)
  place('#patrol', drone)
  const length = sight(drone, run.openGate, floor).length
  const vertical = drone.facing === 'north' || drone.facing === 'south'
  const edge = (length + .5) * (vertical ? 80 : 100)
  const rotation = `rotate(${angle[drone.facing]})`
  find('#shell').setAttribute('transform', rotation)
  find('#beam').setAttribute('transform', rotation)
  find('#beam path').setAttribute('d', length ? `M25 -5L${edge} -37V37L25 5Z` : '')
  find('#beam line').setAttribute('x2', String(length ? edge : 0))
  const searching = lastSeen && !exposure && !result
  find('#search').style.display = searching ? '' : 'none'
  if (searching) {
    find('#search').setAttribute('cx', String((lastSeen.col - drone.col) * 100))
    find('#search').setAttribute('cy', String((lastSeen.row - drone.row) * 80))
  }

  for (const id of run.ids) {
    find('#' + id + ' .pickup').style.display = run.collected.has(id) ? 'none' : ''
  }
  find('#lift').classList.toggle('open', stolen)
  icon('#lift', stolen ? 'lift' : 'lock')
  const count = run.collected.size
  const tally = `${count} / ${run.ids.length}`
  const counter = find('#count')
  if (count && counter.textContent !== tally && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    counter.animate([{ transform: 'scale(1.15)', color: 'white' }, {}], 120)
  }
  label('#count', tally)
  const time = clock(run.ticks)
  label('time', time)
  const alarm = result === 'captured' || (!result && exposure > 0)
  find('#status').classList.toggle('alarm', alarm)
  icon('#status', alarm ? 'drone' : 'seen')
  label('#status span', paused ? 'Paused' : result ?? (alarm ? 'Alarm' : searching ? 'Searching' : 'Unseen'))
  icon('strong', alarm ? 'drone' : stolen ? 'lift' : 'cartridge')
  find('strong').classList.toggle('open', stolen && !alarm)
  let objective = stolen ? 'Reach the lift' : 'Steal the cartridge'
  if (paused) objective = 'Paused · Tap ▶ or Esc to resume'
  if (result === 'captured') {
    const contact = drone.col === courier.col && drone.row === courier.row
    objective = contact ? 'Drone contact' : 'Caught in the beam'
  }
  if (result === 'extracted') {
    objective = `${count} cartridge${count === 1 ? '' : 's'} · ${time}\nScore ${run.score} · Local best ${best ?? 'unavailable'}`
  }
  label('#objective', objective)
  pause.hidden = !!result
  again.hidden = !result
  find('footer .keys').hidden = !!result || paused
  for (const button of arrows) button.disabled = paused || !!result
  if (result) {
    resetInputs()
    again.focus({ preventScroll: true })
  }
}

function frame(now: number) {
  remainder += Math.max(0, Math.min(200, now - previous))
  previous = now
  const { ticks, courier, drone, lastSeen, exposure } = run
  const count = run.collected.size
  while (remainder >= tickMs && !run.result) {
    run.tick()
    remainder -= tickMs
  }
  if (run.result) cue(run.result)
  else if (!exposure && run.exposure) cue('alarm')
  else if (count !== run.collected.size) cue('pickup')
  else if (courier !== run.courier) cue('step')
  else if (drone !== run.drone && run.drone.turning) cue('scan')
  if (run.result === 'extracted') best = localBest(run, seeded ? Number(seed) : null)
  if (run.result || !!exposure !== !!run.exposure || courier !== run.courier || lastSeen !== run.lastSeen ||
      drone !== run.drone || clock(ticks) !== clock(run.ticks)) render()
  if (!run.result) animation = requestAnimationFrame(frame)
}

let animation = 0
function showPressed() {
  for (const button of arrows) {
    button.classList.toggle('pressed', controls.active(button.dataset.dir as Direction))
  }
}

function resetInputs() {
  controls.reset()
  showPressed()
}

function setPaused(value: boolean) {
  paused = value
  resetInputs()
  sound(!paused && !muted)
  find('#game').classList.toggle('paused', paused)
  cancelAnimationFrame(animation)
  if (!paused) {
    find('#game').focus({ preventScroll: true })
    previous = performance.now()
    animation = requestAnimationFrame(frame)
  }
  pause.setAttribute('aria-label', paused ? 'Resume' : 'Pause')
  find('#pause use').setAttribute('href', '/icons/controls.svg#' + (paused ? 'play' : 'pause'))
  render()
}

function begin() {
  find('#intro').hidden = true
  find('#game').hidden = false
  run = new Heist(floor)
  controls = new Controls(run)
  best = null
  for (const id of run.ids) place('#' + id, run.loot[id])
  remainder = 0
  setPaused(false)
}

start.onclick = again.onclick = begin
pause.onclick = () => setPaused(!paused)
function suspend() {
  if (run && !run.result && !paused) setPaused(true)
}
window.addEventListener('blur', suspend)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend()
})

mute.onclick = () => {
  muted = !muted
  mute.setAttribute('aria-pressed', String(muted))
  find('#mute use').setAttribute('href', '/icons/controls.svg#' + (muted ? 'muted' : 'sound'))
  sound(!muted && !paused)
}

function toggleRelay() {
  if (swap.disabled) return
  run.toggle()
  cue('relay')
  render()
}
swap.onclick = toggleRelay

for (const button of arrows) {
  const direction = button.dataset.dir as Direction
  button.onpointerdown = event => {
    if (button.disabled || event.button !== 0) return
    event.preventDefault()
    button.setPointerCapture(event.pointerId)
    controls.down(event.pointerId, direction)
    showPressed()
  }
  button.onpointerup = button.onpointercancel = button.onlostpointercapture = event => {
    controls.up(event.pointerId, event.type !== 'pointerup')
    showPressed()
  }
  // Keyboard and assistive activation have no pointerdown.
  button.onclick = event => {
    if (event.detail !== 0) return
    controls.down('tap', direction)
    controls.up('tap')
  }
}

window.addEventListener('keydown', event => {
  if (!run || event.altKey || event.metaKey || event.ctrlKey) return
  const key = event.key.toLowerCase()
  const direction = keys.get(key)
  if (direction) event.preventDefault()
  if (event.repeat) {
    if (key === ' ' || key === 'enter') event.preventDefault()
    return
  }
  if (run.result) {
    if (key === 'r') begin()
  } else if (key === 'escape') setPaused(!paused)
  else if (direction && !paused) {
    find('#game').focus({ preventScroll: true })
    controls.down(key, direction)
    showPressed()
  } else if (key === ' ' && !paused && !(event.target instanceof HTMLButtonElement)) {
    event.preventDefault()
    toggleRelay()
  }
})
window.addEventListener('keyup', event => {
  if (!run) return
  controls.up(event.key.toLowerCase())
  showPressed()
})

async function enableOffline() {
  try {
    await navigator.serviceWorker?.register('/sw.js')
  } catch {
    // Storage or service workers may be blocked. Online play still works.
  }
}
if (import.meta.env.PROD) void enableOffline()
