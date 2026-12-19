#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

npm run lint
npm test
npm run build
test -s dist/index.html
test -s dist/sw.js
node --check dist/sw.js
for asset in icons/favicon.svg icons/icon-32.png icons/icon-180.png icons/controls.svg icons/instruments.svg neon-heist-social.png; do
  test -s "dist/$asset"
  cmp "public/$asset" "dist/$asset"
done
cmp node_modules/three/LICENSE dist/THREE-LICENSE.txt
echo "accept: ok"
