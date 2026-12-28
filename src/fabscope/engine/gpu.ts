import * as T from 'three'
import { lighting } from './optical.ts'
import { fingerprint } from './surfaces.ts'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { Model, View } from './mesh.ts'
import type { Camera } from './render.ts'
// Instancing lets small repeated components share a small number of draw calls.
type Batch = { mesh: T.InstancedMesh; keys: string[]; use: number }
export function gpuWalk(canvas: HTMLCanvasElement, model: Model, shuttle: Model, v: View) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
    preserveDrawingBuffer: true,
  })
  gl.setPixelRatio(Math.min(2, Math.max(devicePixelRatio, 1.16)))
  gl.toneMapping = T.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.02
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(64, 1, 0.066, 42)
  scene.background = new T.Color(0xcddcea)
  const room = new RoomEnvironment(),
    envgen = new T.PMREMGenerator(gl)
  const env = envgen.fromScene(room, 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.71
  envgen.dispose()
  room.dispose()
  const light = new T.DirectionalLight(0xf3f9ff, 1.09)
  light.position.set(-2, 11, 2)
  light.castShadow = true
  Object.assign(light.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 0.1, far: 35 })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.set(2048, 2048)
  light.shadow.bias = -0.00018
  light.shadow.normalBias = 0.016
  light.shadow.radius = 3
  scene.add(new T.HemisphereLight(0xf6faff, 0xc3c8cc, 0.995), light)
  for (const x of [-8.25, -2.75, 2.75, 8.25]) {
    const lamp = new T.PointLight(0xe4f4ff, 9, 8, 1.85)
    lamp.position.set(x, 4.22, 0)
    scene.add(lamp)
  }
  const batches = new Map<string, Batch>()
  const mats = [
    new T.MeshStandardMaterial({ metalness: 0.16, roughness: 0.37 }),
    new T.MeshStandardMaterial({ metalness: 0.68, roughness: 0.26 }),
    new T.MeshStandardMaterial({ metalness: 0.07, roughness: 0.16 }),
    new T.MeshBasicMaterial({ toneMapped: false }),
    new T.MeshStandardMaterial({ metalness: 0.24, roughness: 0.22 }),
  ]
  // Keep a mipmapped, anti-aliased grille pattern on raised floor panels while walking.
  const aluminum = document.createElement('canvas')
  aluminum.width = aluminum.height = 384
  const pen = aluminum.getContext('2d')!
  pen.fillStyle = '#f6f7f8'
  pen.fillRect(0, 0, 384, 384)
  pen.fillStyle = '#4b4d53'
  for (let x = 24; x < 376; x += 16)
    for (let y = 24; y < 376; y += 16) {
      pen.beginPath()
      pen.arc(x, y, 3.5, 0, 2 * Math.PI)
      pen.fill()
    }
  const screen = (canvas: HTMLCanvasElement) => {
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    return tex
  }
  mats.push(new T.MeshStandardMaterial({ map: screen(aluminum), metalness: 0.21, roughness: 0.45 }))
  for (let i = 1; i <= 29; i++)
    mats.push(
      new T.MeshBasicMaterial({
        toneMapped: false,
        visible: false,
        polygonOffset: true,
        polygonOffsetUnits: -2,
        polygonOffsetFactor: -1,
      }),
    )
  let closed = false,
    baked: Awaited<ReturnType<typeof lighting>> | undefined
  lighting()
    .then((data) => {
      if (closed) return
      baked = data
      for (let i = 0; i < 29; i++) {
        const raster = document.createElement('canvas')
        raster.width = 512
        raster.height = 256
        raster
          .getContext('2d')!
          .drawImage(data.bmp, (i % 4) * 512, Math.floor(i / 4) * 256, 512, 256, 0, 0, 512, 256)
        const m = mats[i + 6]
        m.map = screen(raster)
        m.visible = true
        m.needsUpdate = true
      }
      sync(model, 'fixed', false)
    })
    .catch(() => {})
  const col = new T.Color()
  function sync(m: Model, prefix: string, create: boolean) {
    const classOf = (p: Model['pieces'][0]) =>
      p.finish
        ? 5 + p.finish
        : p.color === 0xabb5b6
          ? 5
          : p.shine || p.color === 0xfcffff
            ? 3
            : [0xb6bbbe, 0x89959a, 0x626c73, 0xa7afb2, 0x717d82, 0xa55c2c, 0xe18b49].includes(p.color)
              ? 1
              : [0x263739, 0x97550d, 0x39485c, 0x273e44, 0x79531c].includes(p.color)
                ? 2
                : p.mat.elements[13] < 0.07
                  ? 4
                  : 0
    const label = (p: Model['pieces'][0]) =>
      prefix + p.geo.uuid + '_' + classOf(p) + (p.mat.elements[13] > 5 ? 'roof' : '')
    const counts = new Map<string, number>()
    if (create)
      for (const p of m.pieces) {
        const k = label(p)
        counts.set(k, 1 + (counts.get(k) || 0))
      }
    for (const [k, b] of batches) if (k.startsWith(prefix)) b.use = 0
    for (const p of m.pieces) {
      const k = label(p)
      let batch = batches.get(k)
      if (!batch) {
        const mesh = new T.InstancedMesh(p.geo, mats[classOf(p)], (counts.get(k) || 0) + 16)
        mesh.frustumCulled = false
        mesh.castShadow = classOf(p) < 3 && p.mat.elements[13] < 5.01
        mesh.receiveShadow = true
        batch = { mesh, keys: [], use: 0 }
        mesh.userData.names = batch.keys
        batches.set(k, batch)
        scene.add(mesh)
      }
      const { mesh, keys } = batch,
        j = batch.use++
      mesh.setMatrixAt(j, p.mat)
      col.setHex(p.finish ? 0xffffff : p.key === 'PART:' + v.part ? 0x13cdeb : p.color)
      if (baked && prefix === 'fixed' && !p.shine && !p.finish && p.geo.type === 'BoxGeometry') {
        const a = baked.layout.coordinates.get(fingerprint(p))
        if (a) {
          let brightest = 0
          for (let face = 0; face < 24; face += 4) {
            const x = a[face] + (a[face + 2] >> 1),
              y = a[face + 1] + (a[face + 3] >> 1)
            brightest = Math.max(brightest, baked.ambient[2048 * y + x])
          }
          const scale = T.MathUtils.clamp(brightest / 198, 0.56, 1.1)
          col.multiplyScalar(scale * scale)
        }
      }

      mesh.setColorAt(j, col)
      keys[j] = p.key
    }
    for (const [k, b] of batches)
      if (k.startsWith(prefix)) {
        b.mesh.count = b.use
        b.mesh.instanceMatrix.needsUpdate = true
        if (b.mesh.instanceColor) b.mesh.instanceColor.needsUpdate = true
        b.mesh.computeBoundingSphere()
      }
  }
  sync(model, 'fixed', true)
  if (v.oht) sync(shuttle, 'car', true)
  const pointer = new T.Raycaster()
  return {
    render(c: Camera, car: Model, w: number, h: number) {
      camera.position.set(...c.at)
      camera.rotation.set(-c.pitch, c.yaw, 0, 'YXZ')
      camera.aspect = w / h
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(h / (2 * Math.min(w * 0.905, h * 0.735) * c.zoom)))
      camera.updateProjectionMatrix()
      if (
        canvas.width !== Math.floor(w * gl.getPixelRatio()) ||
        canvas.height !== Math.floor(h * gl.getPixelRatio())
      )
        gl.setSize(w, h, false)
      if (v.oht) sync(car, 'car', false)
      gl.render(scene, camera)
    },
    pick(x: number, y: number) {
      pointer.setFromCamera(new T.Vector2(x * 2 - 1, 1 - 2 * y), camera)
      const res = pointer.intersectObjects(
        Array.from(batches.values()).map((b) => b.mesh),
        false,
      )[0]
      return res?.object.userData.names[res.instanceId || 0] || ''
    },
    dispose() {
      for (const b of batches.values()) b.mesh.dispose()
      light.shadow.dispose()
      closed = true
      for (const m of mats) {
        m.map?.dispose()
        m.dispose()
      }
      env.dispose()
      gl.dispose()
    },
  }
}
