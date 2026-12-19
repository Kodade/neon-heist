import { createHash } from 'node:crypto'
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

copyFileSync('node_modules/three/LICENSE', 'dist/THREE-LICENSE.txt')
const files = [
  'index.html', 'icons/controls.svg', 'icons/instruments.svg',
  'icons/favicon.svg', 'icons/icon-32.png', 'icons/icon-180.png',
  ...readdirSync('dist/assets').sort().map(name => 'assets/' + name),
]
const worker = readFileSync('src/sw.js', 'utf8')
const hash = createHash('sha256').update(worker)
for (const file of files) hash.update(file).update(readFileSync('dist/' + file))
writeFileSync('dist/sw.js',
  `const revision = '${hash.digest('hex')}'\nconst files = ${JSON.stringify(files)}\n` + worker)
