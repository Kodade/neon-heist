import * as THREE from 'three'
import { canEnter, type Floor } from './game/floor.ts'

// Bake panel details once. Only the SVG pieces above this layer move.
function panel(vent: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#302148'
  ink.fillRect(0, 0, 96, 96)
  ink.fillStyle = '#201531'
  ink.beginPath()
  ink.roundRect(7, 8, 82, 82, 7)
  ink.fill()
  ink.fillStyle = vent ? '#231837' : '#3b2859'
  ink.roundRect(8, 6, 80, 80, 7)
  ink.fill()
  ink.fillStyle = '#573a80'
  ink.fillRect(13, 6, 70, 2)
  if (vent) {
    for (let i = 18; i < 84; i += 12) {
      ink.fillStyle = '#4c316f'
      ink.fillRect(15, i, 66, 8)
      ink.fillStyle = '#150e22'
      ink.fillRect(15, i, 66, 6)
    }
  } else {
    ink.transform(1, 0, -0.5, 1, 0, 0)
    for (let i = 84; i < 111; i += 9) ink.fillRect(i, 68, 4, 9)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshBasicMaterial({ map })
}

export function drawFloor(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, floor: Floor) {
  const { grid } = floor
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true })
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#181223')
  const width = grid[0].length
  const height = grid.length
  // cos(tilt) = 0.8, matching the 100 × 80 projected SVG cells.
  const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height * .4, -height * .4, .1, 50)
  camera.position.set(0, 20, 15)
  camera.lookAt(0, 0, 0)

  const geometry = new THREE.BoxGeometry()
  const color = (value: string) => new THREE.MeshBasicMaterial({ color: value })
  const side = color('#241539')
  const rim = color('#9261cb')
  const light = color('#d8acff')
  const tile = color('#1e172c')
  const panels = [panel(false), panel(true)]
  function block(material: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.scale.set(w, h, d)
    mesh.position.set(x, y, z)
    scene.add(mesh)
  }

  grid.forEach((line, row) => {
    for (const [col, cell] of [...line].entries()) {
      const x = col - (width - 1) / 2
      const z = row - (height - 1) / 2
      if (cell !== '#' || canEnter(col, row, 'north', floor)) {
        block(tile, x, -.02, z, .975, .04, .975)
        continue
      }
      // Center the cap on the grid, leaving only a narrow lip over the aisle.
      block(side, x, .1, z + .15, 1, .2, 1)
      block(panels[Number((col * 3 + row * 7) % 11 < 3)], x, .2, z + .15, 1, .01, 1)
      if (grid[row + 1]?.[col] !== '#') {
        block(rim, x, .21, z + .65, 1, .025, .025)
        if ((row + col) % 3 === 0) block(light, x, .12, z + .66, .52, .035, .03)
      }
    }
  })
  renderer.render(scene, camera)
  canvas.addEventListener('webglcontextrestored', () => renderer.render(scene, camera))
}
