import * as THREE from 'three'
import { switchyard } from './game/floor.ts'
import './style.css'

function drawFloor(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true })
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b122c)
  const width = switchyard[0].length
  const height = switchyard.length
  const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 50)
  camera.position.set(0, 20, 6)
  camera.lookAt(0, 0, 0)

  const block = new THREE.BoxGeometry()
  const wall = new THREE.MeshLambertMaterial({ color: 0x624694 })
  const marker = {
    S: new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.72, 4), new THREE.MeshBasicMaterial({ color: 0xe6ff32 })),
    C: new THREE.Mesh(block, new THREE.MeshBasicMaterial({ color: 0xd692ff })),
    E: new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 8, 32), new THREE.MeshBasicMaterial({ color: 0x7af5df })),
  }
  marker.S.rotation.z = -Math.PI / 2
  marker.C.scale.set(0.54, 0.36, 0.54)
  marker.C.rotation.y = Math.PI / 4
  marker.E.rotation.x = -Math.PI / 2

  switchyard.forEach((line, row) => {
    for (const [col, tile] of [...line].entries()) {
      if (tile === '.') continue
      const mesh = tile === '#' ? new THREE.Mesh(block, wall) : marker[tile as keyof typeof marker]
      if (tile === '#') mesh.scale.set(0.98, 0.55, 0.98)
      mesh.position.set(col - (width - 1) / 2, 0, row - (height - 1) / 2)
      scene.add(mesh)
    }
  })
  const light = new THREE.DirectionalLight(0xfffaff, 2.5)
  light.position.set(2, 6, -3)
  scene.add(light, new THREE.AmbientLight(0xede0ff, 0.8))
  renderer.render(scene, camera)
}

const canvas = document.querySelector('canvas')!
const context = canvas.getContext('webgl2', { antialias: true })
if (context) {
  drawFloor(canvas, context)
} else {
  canvas.replaceWith('Enable WebGL 2 to see the Switchyard map.')
}
