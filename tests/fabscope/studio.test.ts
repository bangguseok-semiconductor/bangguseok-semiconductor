import { surface } from '../../src/fabscope/engine/optics.ts'
import { order } from '../../src/fabscope/engine/line.ts'
import { make } from '../../src/fabscope/engine/mesh.ts'
import test from 'node:test'
import { strict as assert } from 'node:assert'
import fs from 'node:fs'
const v = {
  id: order[4],
  fp: true,
  detail: false,
  floor: 1,
  oht: true,
  utility: -1,
  xray: false,
  part: '',
  removed: [],
  exploded: 0,
  cut: false,
}
const parts = [
  ['인상축', '단결정 잉곳', '저항 히터', '전원 캐비닛'],
  ['석영관', '웨이퍼 보트', '웨이퍼 이송 로봇', '보트 승강축'],
  ['코팅·현상 트랙', '조명 광학계', '투영 렌즈', '듀얼 웨이퍼 스테이지'],
  ['로드 록', '진공 로봇', '유도 코일', '정전척 ESC'],
  ['진공 이송실', '히터', '샤워헤드', 'MFC'],
  ['연마 정반 1', '캐리어 헤드', '브러시 세정기', '스핀 건조기'],
  ['테스터 케이블', '테스트 헤드', '프로브 카드', 'XYθ 스테이지'],
  ['다이싱 프레임', '픽업 헤드', '정렬 카메라', '기판 이송 레일'],
]
test('Distinct interfaces and stand-alone buffers at CZ and die bonding bays', () => {
  const world = make(v)
  for (let i = 0; i < 8; i++) {
    const m = make({ ...v, id: order[i], detail: true })
    assert.equal(m.parts.includes('로드 포트'), i !== 0 && i !== 7)
    assert.equal(
      world.pieces.filter((p) => p.key === 'LP:' + i && Math.abs(p.mat.elements[13] - 0.937) < 1e-4).length,
      [1, 3, 2, 3, 4, 2, 1, 1][i],
    )
  }
})
test('32 internal hotspots map to the corresponding visible part; selected parts can be isolated', () => {
  const ctx = {
    canvas: { width: 800, height: 500 },
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: () => {},
  } as unknown as CanvasRenderingContext2D
  for (let k = 0; k < 8; k++) {
    const map = surface(k, ctx)
    for (const name of parts[k]) {
      const [x, y] = map.targetsByKey[name]
      assert.equal(map.pick(x, y), name)
      const detached = make({ ...v, id: order[k], cut: true, detail: true, removed: [name] })
      assert(!detached.pieces.some((p) => p.key === name))
    }
  }
})
test('17 local renders are served as distinct JPEG files', () => {
  const ids = ['main', ...order.flatMap((_, k) => ['bay' + k, 'cut' + k])]
  const images = ids.map((id) => fs.readFileSync('public/fabscope/' + id + '.jpg'))
  for (const raw of images) assert.equal(raw.readUInt16BE(), 0xffd8)
  assert.equal(new Set(images.map((b) => b.toString('base64'))).size, 17)
})
