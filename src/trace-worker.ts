// Per-view jobs are tiled so that continuous movement can cancel a render in progress.
import { initRenderer, type Lens } from './tracer.ts'
let engine: Lens
self.onmessage = (ev: MessageEvent) => {
  const a = ev.data
  if (a.type === 'start') {
    engine = initRenderer(a.binary, a.prints, a.ambient)
    self.postMessage({ type: 'ready' })
    return
  }
  if (a.type === 'update') {
    engine.load(a.scene)
    return
  }
  const { camera, id, x, y, w, h, samples } = a
  engine.camera(camera)
  const block = engine.tile(x, y, w, h, samples)
  const rgba = block.rgba.slice(),
    z = block.z.slice(),
    parts = block.parts.slice()
  self.postMessage({ id, x, y, w, h, rgba, z, parts }, { transfer: [rgba.buffer, z.buffer, parts.buffer] })
}
