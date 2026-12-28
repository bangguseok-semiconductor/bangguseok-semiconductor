import fs from 'node:fs'
import * as T from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { make } from './src/mesh.ts'
import { tools } from './src/data.ts'
import { order, aux } from './src/line.ts'
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend?.()
  }
}
const v = {
  floor: 1,
  id: 'PECVD-300',
  part: '',
  oht: true,
  utility: -1,
  exploded: 0,
  removed: [],
  cut: false,
  xray: false,
  detail: false,
}
fs.mkdirSync('models', { recursive: true })
const exported = []
async function glb(name, parts) {
  const scene = new T.Scene(),
    mats = new Map(),
    groups = new Map()
  for (const p of parts) {
    if (!groups.has(p.key)) {
      const group = new T.Group()
      group.name = p.key || 'Facility'
      scene.add(group)
      groups.set(p.key, group)
    }
    if (!mats.has(p.color))
      mats.set(
        p.color,
        new T.MeshStandardMaterial({
          color: p.color,
          metalness: [0xb6bbbe, 0x89959a, 0x626c73, 0xa7afb2, 0x717d82, 0xa55c2c].includes(p.color)
            ? 0.83
            : 0.08,
          roughness: [0x263739, 0x79531c, 0x97550d, 0x39485c].includes(p.color) ? 0.14 : 0.33,
          emissive: p.shine ? p.color : 0,
          emissiveIntensity: 0.23,
        }),
      )
    const mesh = new T.Mesh(p.geo, mats.get(p.color))
    mesh.applyMatrix4(p.mat)
    groups.get(p.key).add(mesh)
  }
  const data = await new GLTFExporter().parseAsync(scene, { binary: true, trs: true })
  const buf = Buffer.from(data)
  if (buf.toString('ascii', 0, 4) !== 'glTF' || buf.readUInt32LE(8) !== buf.byteLength)
    throw Error(name + ' invalid size')
  const doc = JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)))
  if (!doc.nodes.length || doc.buffers[0].uri) throw Error(name + ' missing assets')
  fs.writeFileSync('models/' + name + '.glb', buf)
  exported.push({ name, nodes: doc.nodes.length, bytes: buf.byteLength })
}
for (const t of tools) {
  const view = { ...v, id: t.id, floor: t.floor, detail: true }
  await glb(t.id, make(view).pieces)
  if (order.includes(t.id) && !aux(t.id)) await glb(t.id + '-cutaway', make({ ...view, cut: true }).pieces)
}
for (const i of [1, 2, 3])
  await glb(
    ['', 'FAB-2F-8BAY', 'CSF-1F', 'FSF-1F'][i],
    make({ ...v, floor: i, id: ['', 'PECVD-300', 'DRY-PUMP-01', 'UPW-01'][i] }).pieces,
  )
await glb('FAB-2F-WALK', make({ ...v, fp: true }).pieces)
await glb('OHT-FOUP-DOCKED', [
  ...make({ ...v, car: 4 }).pieces,
  ...make(v).pieces.filter((p) => p.key === 'LP:0'),
])
fs.writeFileSync('models/index.json', JSON.stringify(exported, null, 2))
console.log(
  'Checked GLB headers, lengths, local binary buffers and scene nodes for',
  exported.length,
  'outputs.',
)
