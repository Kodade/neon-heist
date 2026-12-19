#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."

npm run lint
npm test
npm run build
test -s dist/index.html
cmp node_modules/three/LICENSE dist/THREE-LICENSE.txt
echo "accept: ok"
