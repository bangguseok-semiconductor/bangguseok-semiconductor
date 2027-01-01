import React, { useState, useEffect } from 'react'
import { VolumeX, Volume2 } from 'lucide-react'
import { load, realTarget } from './host.ts'
import type { Moment } from './sequence.ts'
import { transfer } from './sequence.ts'
import { carrier } from './line.ts'
import type { Camera } from './render.ts'

// Each loop is a separate crossfaded mono PCM strip from the original room take.
type Mix = {
  air?: number
  rail?: number
  servo?: number
  pump?: number
  wet?: number
  gas?: number
  tone?: number
  freq?: number
  pan?: number
  rate?: number
  event?: string
}
let recording: Uint8Array<ArrayBuffer> | undefined
const prepare = () =>
  load('room.wav').then((b) => {
    recording = b
  })
let mixer: ReturnType<typeof room> | undefined
let volume = 0.46,
  enabled = true,
  error = false
const listeners = new Set<() => void>()
const announce = () => listeners.forEach((f) => f())
function room() {
  const ctx = new AudioContext()
  const gain = (n: number) => {
    const g = ctx.createGain()
    g.gain.value = n
    return g
  }
  const master = gain(0),
    lim = ctx.createDynamicsCompressor()
  lim.threshold.value = -14
  lim.ratio.value = 5
  lim.attack.value = 0.002
  lim.release.value = 0.15
  master.connect(lim).connect(ctx.destination)
  const pan = ctx.createStereoPanner()
  pan.connect(master)
  function set(p: AudioParam, n: number, t = 0.055) {
    p.setTargetAtTime(n, ctx.currentTime, t)
  }
  const samples = new Int16Array(recording!.buffer, 44)
  let i = 0
  const stems = [93760, 46720, 86320, 64960, 93280].map((n, j) => {
    const buf = ctx.createBuffer(1, n, 24000),
      data = buf.getChannelData(0)
    for (let a = 0; a < n; a++) data[a] = samples[i++] / 32768
    const node = ctx.createBufferSource(),
      level = gain(0)
    node.buffer = buf
    node.loop = true
    node.connect(level).connect(j === 0 ? master : pan)
    node.start()
    return { node, level }
  })
  const hiss = gain(0),
    air = ctx.createBufferSource()
  const wind = ctx.createBuffer(1, 64000, 32000),
    windData = wind.getChannelData(0)
  for (let j = 0; j < windData.length; j++) windData[j] = 2 * Math.random() - 1
  air.buffer = wind
  air.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 2750
  filter.Q.value = 0.64
  air.connect(filter).connect(hiss).connect(pan)
  air.start()
  const motor = gain(0)
  motor.connect(pan)
  const coils = [1, 2.01, 4.02].map((mul, i) => {
    const osc = ctx.createOscillator()
    osc.frequency.value = 65 * mul
    osc.connect(gain([0.63, 0.22, 0.076][i])).connect(motor)
    osc.start()
    return { osc, mul }
  })
  function hit(kind: string) {
    const t = ctx.currentTime,
      src = ctx.createBufferSource(),
      g = gain(0.001)
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = kind === 'pin' ? 2900 : 1360
    src.buffer = wind
    src.connect(f).connect(g).connect(pan)
    g.gain.linearRampToValueAtTime(0.26, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.109)
    src.start(t, 0.35, 0.112)
    const thump = ctx.createOscillator(),
      l = gain(0.0001)
    thump.frequency.value = kind === 'pin' ? 640 : 195
    thump.frequency.exponentialRampToValueAtTime(kind === 'pin' ? 335 : 68, t + 0.085)
    l.gain.linearRampToValueAtTime(0.071, t + 0.003)
    l.gain.exponentialRampToValueAtTime(0.0001, t + 0.108)
    thump.connect(l).connect(pan)
    thump.start(t)
    thump.stop(t + 0.12)
  }
  let last = '',
    prev = -1
  function mix(m: Mix) {
    const now = ctx.currentTime
    if (m.event && last && last !== m.event && enabled) hit(m.event.includes('pin') ? 'pin' : 'gate')
    last = m.event || ''
    if (now - prev < 0.021 && m.event) return
    prev = now
    set(pan.pan, Math.max(-0.95, Math.min(0.95, m.pan || 0)), 0.085)
    const z = [m.air, m.rail, m.servo, m.pump, m.wet]
    stems.forEach(({ node, level }, j) => {
      set(level.gain, z[j] || 0)
      if (j > 0) set(node.playbackRate, [1, 0.39, 0.62, 0.88, 0.93][j] * (m.rate || 1), 0.09)
    })
    set(hiss.gain, (m.gas || 0) * 0.115)
    set(motor.gain, (m.tone || 0) * 0.077)
    for (const { osc, mul } of coils) set(osc.frequency, (m.freq || 61) * mul, 0.036)
  }
  const level = () => set(master.gain, enabled && !document.hidden ? volume : 0, 0.028)
  ctx.onstatechange = announce
  level()
  return { mix, level, ctx }
}
function wake() {
  if (!enabled || !volume) return
  if (!recording) {
    prepare().then(wake, () => {
      error = true
      announce()
    })
    return
  }
  try {
    if (!mixer) mixer = room()
    if (mixer.ctx.state === 'suspended')
      mixer.ctx.resume().catch(() => {
        error = true
        announce()
      })
    mixer.level()
    announce()
  } catch {
    error = true
    announce()
  }
}
export function useRoom() {
  useEffect(() => {
    prepare().catch(() => {})
    function unlock(e: Event) {
      if ((realTarget(e) as Element)?.closest?.('.fxctrl')) return
      if (!mixer || mixer.ctx.state !== 'running') wake()
    }
    function key(e: KeyboardEvent) {
      const typing = (realTarget(e) as Element)?.closest?.('textarea,input,[contenteditable=true]')
      if (e.code === 'KeyM' && !e.repeat && !typing) toggleSound()
      else unlock(e)
    }
    const visible = () => mixer?.level()
    window.addEventListener('pointerdown', unlock, true)
    window.addEventListener('keydown', key, true)
    document.addEventListener('visibilitychange', visible)
    return () => {
      window.removeEventListener('pointerdown', unlock, true)
      window.removeEventListener('keydown', key, true)
      document.removeEventListener('visibilitychange', visible)
      quiet()
    }
  }, [])
}
function toggleSound() {
  if (mixer && mixer.ctx.state === 'running') enabled = !enabled
  else enabled = true
  if (!volume) volume = 0.46
  if (enabled) wake()
  mixer?.level()
  announce()
}
export function SoundControl() {
  const [, update] = useState(0)
  useEffect(() => {
    const f = () => update((x) => x + 1)
    listeners.add(f)
    return () => {
      listeners.delete(f)
    }
  }, [])
  const live = enabled && !!volume && mixer?.ctx.state === 'running'
  return (
    <div className="fxctrl">
      <button
        type="button"
        title={error ? '브라우저 소리 권한 확인' : live ? '소리 끄기 (M)' : '소리 켜기 (M)'}
        aria-label={live ? '소리 끄기' : '소리 켜기'}
        aria-pressed={live}
        onClick={toggleSound}
        onPointerDown={(e) => {
          if (!mixer) e.stopPropagation()
        }}
      >
        {live ? <Volume2 size={17} /> : <VolumeX size={17} />}
        <span>{error ? '권한 확인' : live ? '소리' : '소리 켜기'}</span>
      </button>
      <input
        type="range"
        min={0}
        max={100}
        aria-label="설비 음량"
        value={enabled ? Math.round(volume * 100) : 0}
        onChange={(e) => {
          volume = +e.target.value / 100
          enabled = !!volume
          wake()
          mixer?.level()
          announce()
        }}
      />
    </div>
  )
}
/** 아이콘만 있는 소리 단추 */
export function SoundButton() {
  const [, update] = useState(0)
  useEffect(() => {
    const f = () => update((x) => x + 1)
    listeners.add(f)
    return () => {
      listeners.delete(f)
    }
  }, [])
  const live = enabled && !!volume && mixer?.ctx.state === 'running'
  return (
    <button
      type="button"
      className="ov-ic"
      data-tip={error ? '소리 권한 확인' : live ? '음소거' : '소리 켜기'}
      aria-label={live ? '음소거' : '소리 켜기'}
      onClick={toggleSound}
      onPointerDown={(e) => {
        if (!mixer) e.stopPropagation()
      }}
    >
      {live ? <Volume2 size={20} /> : <VolumeX size={20} />}
    </button>
  )
}
export const quiet = () => mixer?.mix({})
export function ohtSound(t: number, c: Camera, running: boolean) {
  if (!mixer) return
  const a = carrier(t),
    b = carrier(t + 0.03)
  const dx = a.x - c.at[0],
    dz = a.z - c.at[2],
    d = Math.hypot(dx, dz, 2.5)
  const att = Math.min(1, 4 / d) ** 1.6
  const roll = Math.min(1, Math.hypot(b.x - a.x, b.z - a.z) * 12)
  const hoist = Math.min(1, Math.abs(b.bottom - a.bottom) * 36 + Math.abs(b.claw - a.claw) * 16)
  mixer.mix(
    running
      ? {
          air: 0.25,
          rail: att * (0.42 * roll + 0.13 * hoist),
          servo: att * hoist * 0.56,
          pump: 0.09,
          tone: att * (0.15 + roll * 0.39 + hoist * 0.45),
          freq: 62 + 170 * roll + 256 * hoist,
          pan: (dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw)) / d,
          rate: 0.72 + roll * 0.48 + hoist * 0.32,
          event: att > 0.24 ? a.status : 'distant',
        }
      : { air: 0.2 },
  )
}
export function machineSound(m: Moment, playing: boolean, speed: number) {
  if (!mixer) return
  if (!playing) {
    quiet()
    return
  }
  const { k, kind, sec, p, f, robot: r } = m
  const base = { air: 0.14, event: k + '-' + kind, rate: Math.min(1.32, 0.91 + speed * 0.06) }
  if (r) {
    const n = transfer(sec + 0.029, r.out)
    const speedArm = (a: typeof r.atm, b: typeof r.atm) =>
      Math.min(1, Math.hypot(a.tip[0] - b.tip[0], a.tip[1] - b.tip[1], (a.lift - b.lift) * 0.25) * 32)
    const x = speedArm(n.atm, r.atm),
      y = speedArm(n.vtm, r.vtm),
      v = x + y
    const gate = +[r.atmosphere, r.vacuum, r.chamber].some((n) => n > 0.01 && n < 0.99)
    const evac = +(r.pressure < 1 && r.pressure > 0)
    mixer.mix({
      ...base,
      pan: x ? -0.39 : y ? 0.41 : 0,
      pump: 0.17 + 0.5 * evac,
      gas: gate * 0.4 + (r.out ? 0.68 : 0.18) * evac,
      servo: v * 0.68 + 0.22 * gate,
      rate: 0.69 + 0.52 * v,
      tone: 0.2 + 0.43 * v,
      freq: 95 + x * 227 + y * 149 + gate * 55,
      event: r.holder + '-' + gate,
    })
    return
  }
  if (kind !== 'process') {
    const v = Math.sin(Math.PI * p)
    mixer.mix({
      ...base,
      servo: kind === 'dice' ? 0.55 : 0.09,
      tone: 0.35 * v,
      wet: kind === 'slice' || kind === 'plate' ? 0.49 : 0,
      gas: kind === 'implant' ? 0.32 : 0.07,
      freq: { slice: 362, plate: 82, implant: 92, dice: 641, seal: 193 }[kind as 'slice'] * v + 66,
    })
    return
  }
  const { spin, gas, rf, step } = f
  const move = Math.sin(Math.PI * f.p)
  const signals: Mix[] = [
    { tone: 0.42, servo: move * 0.21, pump: 0.24, freq: 53 + step * 8 },
    {
      tone: 0.34,
      gas: 0.1 + 0.27 * gas,
      servo: step === 0 || step === 4 ? 0.46 * move : 0,
      freq: 67 + f.boat * 39,
    },
    {
      servo: 0.24 + move * 0.34,
      tone: 0.29,
      wet: step === 0 || step === 4 ? 0.35 : 0,
      freq: 114 + 155 * move,
    },
    { tone: 0.16 + 0.22 * rf, pump: 0.55, gas: 0.41 * gas, freq: 87 + 32 * rf },
    {
      tone: 0.24 + 0.23 * rf,
      pump: 0.39,
      gas: 0.36 * gas,
      servo: step === 1 || step === 4 ? 0.35 * move : 0,
      freq: 67 + 39 * rf,
    },
    { wet: 0.63 * gas, tone: spin * 0.48, servo: move * 0.19, gas: 0.15 * gas, freq: 65 + spin * 48 },
    { tone: 0.27, servo: 0.16 + move * 0.26, freq: 130 + 55 * f.zTouch, pan: f.sx * 0.3 },
    {
      tone: 0.35,
      servo: move * 0.56,
      gas: f.picked ? 0.15 : 0,
      freq: 129 + 140 * move,
      pan: (f.headX - 0.5) * 0.72,
    },
  ]
  mixer.mix({
    ...base,
    ...signals[k],
    event:
      base.event +
      (k === 6 ? 'pin' + f.done : k === 7 ? 'pin' + step : k === 3 || k === 4 ? String(gas > 0) : ''),
  })
}
