import type { World } from './kit.ts'
import { crystal, oxide } from './lattice.ts'
import { deposit, photo } from './film.ts'
import { etching } from './etch.ts'
import { pack, polish, probe } from './metal.ts'
/** 8대 공정 순서 */
export const makers: (() => World)[] = [crystal, oxide, photo, etching, deposit, polish, probe, pack]
