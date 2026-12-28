import fs from 'node:fs'
export function notices(runtime) {
  const root = 'docs/'
  const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'))
  const items = Object.entries(lock.packages)
    .filter(([key]) => key)
    .map(([key, p]) => {
      const name = key.split('node_modules/').pop()
      return {
        name,
        version: p.version,
        license: p.license ?? 'NOASSERTION',
        resolved: p.resolved,
        integrity: p.integrity,
        scope: runtime.includes(name) ? 'runtime' : p.dev ? 'development' : 'not-in-bundle',
        os: p.os,
        cpu: p.cpu,
      }
    })
  fs.mkdirSync(root, { recursive: true })
  fs.writeFileSync(
    root + 'SBOM.json',
    JSON.stringify(
      {
        project: lock.name,
        version: lock.version,
        build: 'offline-local-test',
        date: '2026-12-27',
        components: items,
      },
      null,
      2,
    ),
  )
  const esc = (a) => a.map((s) => '"' + String(s ?? '').replaceAll('"', '""') + '"').join(',')
  const fields = [
    'Asset ID',
    'Asset Name',
    'Author',
    'Rights Holder',
    'Source URL',
    'Access Date',
    'License',
    'License Version',
    'Commercial Use Permission',
    'Modification Permission',
    'Redistribution Permission',
    'Attribution Requirement',
    'Permission Evidence',
    'Review Status',
  ]
  let lines = [esc(fields)],
    licenses = [],
    list = []
  for (const [j, n] of runtime.entries()) {
    const path = 'node_modules/' + n + '/',
      pkg = JSON.parse(fs.readFileSync(path + 'package.json', 'utf8'))
    const fiber = n === '@react-three/fiber'
    const url = fiber
      ? 'https://raw.githubusercontent.com/pmndrs/react-three-fiber/master/LICENSE'
      : items.find((p) => p.name === n).resolved
    if (!['MIT', 'ISC'].includes(pkg.license)) throw Error('Please review dependency ' + n)
    // The two Poimandres packages have the same MIT notice and years.
    const full = fs
      .readFileSync(fiber ? 'node_modules/react-use-measure/LICENSE' : path + 'LICENSE', 'utf8')
      .replaceAll('\r', '')
    if (!/copyright/i.test(full) || !full.includes('Permission')) throw Error('Missing notice for ' + n)
    const holder = full.split('\n').find((r) => /^copyright/i.test(r))
    const title = n + ' ' + pkg.version + ' · ' + (n === 'lucide-react' ? 'ISC + MIT' : pkg.license)
    licenses.push(title + '\n\n' + full.trim())
    list.push(title + '\n' + holder + '\n' + url)
    lines.push(
      esc([
        'LIB-' + (j + 1),
        n + ' ' + pkg.version,
        pkg.author?.name || pkg.author || holder,
        holder,
        url,
        '2026-12-26',
        n === 'lucide-react' ? 'ISC + MIT' : pkg.license,
        'Unversioned',
        'Conditional',
        'Conditional',
        'Conditional',
        'Keep notices and terms',
        fiber
          ? 'package.json MIT and upstream LICENSE compared with identical Poimandres notice'
          : 'Packaged LICENSE and package.json',
        fiber ? 'Upstream checked, tag review pending' : 'Bundled notice checked. Sales review pending',
      ]),
    )
  }
  for (const [j, n] of [
    'Geometry and GLB models',
    'Korean UI and simulator code',
    'Synthetic data',
    'Procedural shapes and surface details',
    '17 Cycles renders from local geometry and built-in text labels',
    'Eight live process diagrams and animated 3D assemblies',
    'Offline WASM renderer, ray-traced irradiance atlas and procedural finishes',
    'Original equipment signs, interface graphics and faux barcode decals',
    'Original field-style mechanical sound textures using Sound and runtime Web Audio synthesis',
    'Atmospheric and vacuum robots, timed wafer journey and process diagrams',
  ].entries()) {
    lines.push(
      esc([
        'LOCAL-' + (j + 1),
        n,
        'AI-assisted local implementation',
        'Unverified',
        'Local source tree',
        j >= 5 ? '2026-12-27' : '2026-12-26',
        'Undetermined',
        'N/A',
        'Unreviewed',
        'Unreviewed',
        'Unreviewed',
        'Unreviewed',
        'Source tree and development log',
        'No sales clearance',
      ]),
    )
  }
  lines.push(
    esc([
      'SYS-FONT',
      'Browser system fonts',
      'Platform vendor',
      'Platform vendor',
      'Not bundled',
      '2026-12-26',
      'N/A',
      'N/A',
      'N/A',
      'N/A',
      'N/A',
      'N/A',
      'CSS system font stack',
      'No font files included',
    ]),
  )
  fs.writeFileSync(root + 'ASSET_LICENSE_REGISTER.csv', '\ufeff' + lines.join('\r\n'))
  fs.writeFileSync(
    root + 'THIRD_PARTY_NOTICES.txt',
    'FabScope local test build · third-party components\n\n' +
      list.join('\n\n') +
      '\n\nFull license texts are included in OPEN_SOURCE_LICENSES.txt and in the HTML file.',
  )
  const all = licenses.join('\n\n------------------------\n\n')
  fs.writeFileSync(root + 'OPEN_SOURCE_LICENSES.txt', all)
  return all
}
