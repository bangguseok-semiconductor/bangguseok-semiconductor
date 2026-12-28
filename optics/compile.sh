#!/bin/sh
set -eu
"${ZIG:-zig}" c++ --target=wasm32-freestanding -ffreestanding -nostdlib -fno-exceptions -fno-rtti -fno-stack-protector -fno-math-errno -fno-builtin -O3 -Wl,--no-entry -Wl,--export-dynamic -Wl,--export-memory -Wl,--strip-all -o optics/lens.wasm optics/lens.cpp
