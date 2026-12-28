#!/bin/sh
# Optional developer task. Run in project root. Requires Node 24, g++ with OpenMP, Zig 0.14.1 and @napi-rs/canvas.
set -eu
node --experimental-strip-types optics/prepare.mjs
tool=$(mktemp)
trap 'rm -f "$tool"' EXIT
g++ -O3 -ffast-math -fopenmp -std=c++17 optics/bake.cpp -o "$tool"
OMP_NUM_THREADS="${OMP_NUM_THREADS:-8}" "$tool" 96
gzip -9 -n -c optics/irradiance.raw > optics/irradiance.gz
node optics/lettering.mjs
sh optics/compile.sh
