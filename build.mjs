import { notices } from './notices.mjs'
import { build } from 'esbuild'
import fs from 'node:fs'
const files = [
  'main',
  ...Array.from({ length: 8 }, (_, j) => 'bay' + j),
  ...Array.from({ length: 8 }, (_, j) => 'cut' + j),
]
const stills = Object.fromEntries(
  files.map((n) => [n, 'data:image/jpeg;base64,' + fs.readFileSync('art/photos/' + n + '.jpg', 'base64')]),
)
const worker = await build({
  entryPoints: ['src/trace-worker.ts'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'es2020',
})
const resources = [
  ['machine-sound', fs.readFileSync('fx/room.wav')],
  ['tile-worker', Buffer.from(worker.outputFiles[0].contents)],
  ['rays', fs.readFileSync('optics/lens.wasm')],
  ['markings', fs.readFileSync('optics/markings.png')],
  ['illumination', fs.readFileSync('optics/irradiance.gz')],
]
  .map(
    ([id, bytes]) =>
      '<script type="application/octet-stream" id="' + id + '">' + bytes.toString('base64') + '</script>',
  )
  .join('')
const result = await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  minify: true,
  write: false,
  metafile: true,
  format: 'iife',
  target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'inline',
})
fs.mkdirSync('dist', { recursive: true })
const deps = [
  ...new Set(
    Object.keys(Object.values(result.metafile.outputs)[0].inputs)
      .filter((k) => k.startsWith('node_modules/'))
      .map((k) => k.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)[1]),
  ),
]
fs.writeFileSync('runtime.json', JSON.stringify(deps, null, 2))
const terms = notices(deps).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
fs.writeFileSync(
  'dist/index.html',
  `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"><title>FabScope Motion · 1인칭 공정 시뮬레이터</title><style>${fs.readFileSync('src/style.css', 'utf8') + '\n' + fs.readFileSync('src/live.css', 'utf8')}</style></head><body>${resources}<div id="root"></div><script type="application/json" id="stills">${JSON.stringify(stills)}</script><pre hidden id="legal">${terms}</pre><script>${result.outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script')}</script></body></html>`,
)
console.log('Built single-file offline app', fs.statSync('dist/index.html').size, 'bytes')
