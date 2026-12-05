#!/usr/bin/env bash
# build.sh — render poster/ to entry.png (1024×1024) through the local judge-check, which fails on any console error,
# page error, failed load or external request; then save a 300 px preview (the judge's legibility size), report any
# text that had to be cut short, and run main.ts the way the grader does.
# usage: tools/build.sh [shots-dir]
set -euo pipefail
cd "$(dirname "$0")/.."
shots=${1:-out/shots}
rm -rf "$shots"; mkdir -p "$shots"
node ~/.makefun/judge-check.mjs poster / --shots "$shots" --size 1024x1024 --wait 600
cp "$(ls -t "$shots"/*.png | head -1)" entry.png
python3 -I - "$shots" <<'PY'
import sys
from PIL import Image
im = Image.open('entry.png')
print('entry.png', im.size, im.mode)
im.convert('RGB').resize((300, 300), Image.LANCZOS).save(sys.argv[1] + '/preview300.png')
PY
node tools/overflow.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
