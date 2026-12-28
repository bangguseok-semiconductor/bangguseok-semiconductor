export const signals = [
  ['챔버 압력', 'Torr', 1.24, 0.012, 2],
  ['RF 전력', 'W', 520, 3.3, 0],
  ['히터 온도', '°C', 348.5, 0.44, 1],
  ['가스 유량', 'sccm', 125, 1.04, 1],
  ['펌프 전류', 'A', 12, 0.12, 2],
  ['진동', 'mm/s', 1.8, 0.082, 2],
  ['냉각수 유량', 'L/min', 18, 0.24, 1],
  ['막 두께', 'nm', 85, 1.1, 1],
  ['굴절률', 'RI', 1.72, 0.004, 3],
  ['균일도', '%', 98.1, 0.34, 1],
  ['증착 속도', 'nm/min', 24, 0.35, 1],
  ['반사 전력', 'W', 4.2, 0.34, 1],
  ['APC 지연', 'ms', 82, 2, 0],
  ['배관 차압', 'Pa', 18, 0.9, 1],
  ['밸브 지연', 'ms', 75, 3, 0],
  ['이송 시간', 's', 7.1, 0.13, 2],
  ['통신 지연', 'ms', 13, 1, 0],
  ['입자 수', '개', 14, 2, 0],
  ['MFC 설정', 'sccm', 125, 0, 0],
  ['순환 풍량', '㎥/s', 3.4, 0.08, 2],
  ['상대 습도', '%', 45, 0.35, 1],
  ['공기 온도', '°C', 22.5, 0.13, 1],
  ['소비 전력', 'kW', 7.2, 0.056, 2],
  ['이송 건수', '회/h', 59, 1, 0],
  ['스테이지 온도', '°C', 23, 0.12, 1],
] as const
export const faults = [
  [
    'VAC',
    '진공 불안정',
    0,
    10,
    '압력 센서',
    '다른 신호가 안정적인데 압력 표시만 크게 흔들립니다.',
    '가상 압력 신호 교체',
  ],
  ['MFC', 'MFC 유량 편차', 3, -12, 'MFC', '설정값은 일정한데 측정 유량만 낮습니다.', '가상 유량 응답 복원'],
  [
    'APC',
    'APC 응답 지연',
    12,
    13,
    'APC 밸브',
    '압력 제어 명령에 비해 개도 응답이 늦습니다.',
    '가상 응답 지연 해제',
  ],
  [
    'RF',
    '반사 전력 상승',
    11,
    15,
    '매칭 네트워크',
    '공급 전력이 안정적이어도 부하와의 정합이 달라지면 반사 전력이 커집니다.',
    '가상 정합 상태 복원',
  ],
  [
    'TEMP',
    '히터 온도 편차',
    2,
    -17,
    '히터',
    '온도 신호가 기준 아래로 지속적으로 벗어납니다.',
    '가상 발열 상태 복원',
  ],
  [
    'CUR',
    '드라이 펌프 전류 증가',
    4,
    13,
    '모터',
    '회전 부하가 커진 것으로 가정한 데이터입니다.',
    '가상 구동 부하 초기화',
  ],
  [
    'VIB',
    '펌프 진동 증가',
    5,
    15,
    '베어링 1',
    '회전축 지지부의 주기적 진동이 커집니다.',
    '가상 회전부 상태 복원',
  ],
  [
    'PCW',
    '칠러 유량 감소',
    6,
    -16,
    '순환 펌프',
    '냉각수의 순환량이 기준보다 작습니다.',
    '가상 순환 상태 복원',
  ],
  [
    'FORE',
    '포어라인 부산물 증가',
    13,
    14,
    '포어라인',
    '기체 흐름에 대한 저항이 증가한 상황입니다.',
    '가상 배관 저항 초기화',
  ],
  [
    'VAL',
    '밸브 동작 이상',
    14,
    18,
    '게이트 밸브',
    '이송 통로의 개폐 응답 시간이 길어집니다.',
    '가상 개폐 지연 해제',
  ],
  [
    'WFR',
    '웨이퍼 이송 오류',
    15,
    19,
    '진공 이송실',
    '로봇이 기판을 전달하는 시간이 길어집니다.',
    '가상 이송 경로 복원',
  ],
  [
    'COM',
    '통신 응답 이상',
    16,
    18,
    'I/O 컨트롤러',
    '입출력 응답이 늦고 다른 센서값은 안정적입니다.',
    '가상 신호 응답 복원',
  ],
  [
    'PAR',
    '파티클 증가',
    17,
    12,
    '웨이퍼',
    '표면 검사에서 평소보다 많은 입자가 관찰됩니다.',
    '가상 표면 상태 초기화',
  ],
  [
    'THK',
    '막 두께 편차',
    7,
    -12,
    '샤워헤드',
    '시나리오에서는 기체 분포가 고르지 않아 가장자리 막이 얇아집니다.',
    '가상 분포 복원',
  ],
  [
    'RI',
    '굴절률 편차',
    8,
    13,
    '가스 매니폴드',
    '이 실습은 막 조성이 바뀌며 광학 응답이 변한 상황을 가정합니다.',
    '가상 조성 편차 초기화',
  ],
] as const
export function metrics(step: number, floor: number) {
  if (floor === 0) return [19, 20, 21, 22]
  if (floor === 2) return [4, 5, 6, 22]
  if (floor > 2 && floor < 5) return [6, 21, 22, 16]
  if ([3, 4].includes(step)) return [0, 1, 2, 3]
  if (step === 1) return [2, 3, 15, 22]
  if (step === 8) return [7, 8, 9, 17]
  return [24, 15, 22, 16]
}
export function reading(i: number, t: number, f = -1, onset = -1) {
  const [, , base, sd] = signals[i],
    s = t + i * 11
  const noise =
    0.46 * Math.sin(s * 0.41) +
    0.65 * Math.cos(s * 1.7) +
    0.55 * Math.sin(s * 2.56) +
    0.22 * Math.cos(s * 0.22)
  const delta =
    f >= 0 && faults[f][2] === i && t >= onset
      ? faults[f][3] * Math.min(1, (t - onset + 2) / 9) * (f === 0 ? 0.7 + 0.51 * Math.sin(s * 0.92) : 1)
      : 0
  return base + sd * (noise + delta)
}
export const series = (i: number, t: number, f = -1, onset = -1, n = 48) =>
  Array.from({ length: n }, (_, j) => reading(i, t + j + 1 - n, f, onset))
export function detect(i: number, x: number) {
  let z = Math.abs(x - signals[i][2]) / (signals[i][3] || 1)
  return z > 3
}
export function predict(age: number) {
  // Least squares over the last 20 samples of a synthetic degradation index.
  const ys = Array.from(
    { length: 20 },
    (_, i) => 11 + 0.68 * (age + i - 19) + 1.6 * Math.cos((age + i - 19) * 1.5),
  )
  const mean = ys.reduce((a, b) => a + b) / ys.length,
    b = ys.reduce((a, y, i) => a + (i - 9.5) * (y - mean), 0) / 665
  return { ys, slope: b, rul: Math.max(0, Math.round((90 - mean - b * 9.5) / b)) }
}
export function wafer(severity: number) {
  const list = []
  for (let y = -7; y <= 7; y++)
    for (let x = -7; x <= 7; x++) {
      const r = Math.hypot(x, y)
      if (r > 7.47) continue
      const bad = (Math.sin(x * 52.4 + y * 13.71 + 0.67) + 1) / 2 < (severity / 100) * (r > 5 ? 0.93 : 0.19)
      list.push({ x, y, bad })
    }
  return list
}
export function film(energy: number, composition: number, duration: number) {
  const rate = 24 * (1 + 0.25 * Math.tanh((energy - 50) / 42))
  return {
    rate,
    thickness: (rate * duration) / 60,
    ri: 1.72 + (composition - 50) * 0.002,
    uniform: 98.5 - Math.abs(energy - 50) * 0.067,
  }
}
export const faultTool = (i: number) =>
  ['DRY-PUMP-01', 'DRY-PUMP-01', 'CHILLER-01', 'FORELINE-01'][i - 5] || (i === 11 ? 'POWER-01' : 'PECVD-300')
