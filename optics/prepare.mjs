import {seed,packLights,stream} from '../src/surfaces.ts'
import fs from 'node:fs'
const model=seed()
const map=packLights(model)
console.log('Surface maps',map.height,model.pieces.length)
fs.writeFileSync('optics/room.bin',Buffer.from(stream(model,map).buffer))
