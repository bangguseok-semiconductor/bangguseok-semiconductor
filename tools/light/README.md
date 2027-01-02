# 라인의 빛 계산하기

8대 공정 라인의 조명은 미리 계산해 둔 그림(`public/fabscope/light.webp`, `light.bin`)을 써요.
라인의 벽·장비 모양이나 색을 많이 바꾸면 다시 계산해 주세요. 계산하지 않은 새 부품은 방 안의 평균 빛으로 그려져요.

```
node --experimental-strip-types tools/light/export.ts scene.txt
g++ -O3 -march=native -ffast-math -fopenmp tools/light/bake.cpp -o bake
./bake scene.txt light.ppm light.raw 0.9     # 2코어에서 약 10분. 0.1이면 2분짜리 시험용
cwebp -q 90 light.ppm -o public/fabscope/light.webp   # 또는 Pillow
gzip -9nc light.raw > public/fabscope/light.bin
```
