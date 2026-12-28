#!/bin/sh
set -eu
node --experimental-strip-types art/scene.mjs
blender -b -t 8 --python-exit-code 1 --python art/render.py -- 1920 12 main
blender -b -t 8 --python-exit-code 1 --python art/render.py -- 1440 8 bay0 bay1 bay2 bay3 bay4 bay5 bay6 bay7 cut0 cut1 cut2 cut3 cut4 cut5 cut6 cut7
