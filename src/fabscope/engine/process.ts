// The preset table contains reported values or capabilities. The motion clock and interpolation are illustrative.
export const profiles = [
  {
    name: '단결정 성장로',
    en: 'CZ PULLER',
    stages: ['가열', '종결정 접촉', '어깨 성장', '직선부 인상', '꼬리 분리'],
    notes: [
      '도가니 주변에서 열을 공급해 실리콘을 녹힙니다.',
      '종결정을 아래로 이동시켜 용융 실리콘 표면에 접촉시킵니다.',
      '결정을 회전하며 들어 올려 성장 직경을 넓힙니다.',
      '인상 속도를 조절하면서 일정한 직경의 잉곳을 성장시킵니다.',
      '성장 직경을 줄여 잉곳을 융액에서 분리합니다.',
    ],
    source: 'US 2004/0055527 A1 · CZ 성장 실험',
    url: 'https://www.freepatentsonline.com/y2004/0055527.html',
    evidence: '직선부 인상 0.6–1.0 mm/min, 잉곳 약 15 rpm, 도가니 약 6–8 rpm, 측면 히터 약 120–130 kW.',
    caveat: '범위 안의 중간값을 선택한 시연입니다. 실제 직경 제어와 열 이력은 계산하지 않습니다.',
  },
  {
    name: '수직 산화로',
    en: 'DRY OXIDATION',
    stages: ['보트 삽입', '승온', '산소 공급', '산화막 성장', '퍼지·하강'],
    notes: [
      '웨이퍼를 쌓은 보트가 반응관 안으로 올라갑니다.',
      '질소 분위기에서 반응관의 온도를 올립니다.',
      '질소에서 산소로 분위기를 바꾸면 실리콘 표면에서 산화가 시작됩니다.',
      '산소가 기존 산화막을 통과해 실리콘과 반응하면서 산화막이 두꺼워집니다.',
      '질소로 잔여 산소를 밀어낸 뒤 온도를 낮추고 보트를 꺼냅니다.',
    ],
    source: 'ETRI · Dry Oxidation 공정규격서, p.122',
    url: 'https://ksp.etri.re.kr/ksp/report/file/10293.pdf#page=122',
    evidence:
      '건식 산화 예시에서 반입 800 °C, 산화 1,200 °C, 산화 중 O₂ 9 slm, 승온 중 N₂ 9 slm. 기재된 막 두께는 600 Å입니다.',
    caveat:
      '공개된 열산화 예시를 수직로 모델에 적용했습니다. 반응관 형식, 보트 이동 및 막 두께 변화는 개념도입니다.',
  },
  {
    name: 'DUV 노광기',
    en: 'IMMERSION DUV',
    stages: ['감광액 도포', '스테이지 정렬', '스캔 노광', '필드 이동', '현상'],
    notes: [
      '트랙에서 감광액을 분사한 뒤 웨이퍼를 회전시켜 도포합니다.',
      '웨이퍼의 기준점을 계측하고 레티클 패턴과 정렬합니다.',
      '광학계가 레티클 패턴을 축소 투영합니다. 자외선 경로를 보라색으로 표시합니다.',
      '스테이지가 다음 필드로 이동한 뒤 스캔을 반복합니다.',
      '노광 후 열처리를 거친 양성 감광막에서 노광된 부분이 현상액에 녹아 나갑니다.',
    ],
    source: 'ASML · TWINSCAN NXT:2000i 제품 사양',
    url: 'https://www.asml.com/en/products/duv-lithography-systems/twinscan-nxt2000i',
    evidence: '300 mm 웨이퍼, 193 nm, NA 1.35, 4배 축소 투영, 최대 필드 26 × 33 mm.',
    caveat:
      '도포와 현상은 트랙에서 진행합니다. 노광량과 회전 속도 등 공개 사양에 없는 설정은 적용하지 않았습니다.',
  },
  {
    name: 'ICP 플라즈마 식각기',
    en: 'ICP ETCH',
    stages: ['척 안착', '가스 안정화', '소스 RF', '바이어스 식각', 'RF 종료·배기'],
    notes: [
      '웨이퍼를 하부 정전척 위로 옮긴 뒤 고정합니다.',
      '가스 유량 제어기가 SF₆, O₂, Ar을 공급합니다.',
      '코일에 고주파 전력이 인가되면 기체가 이온화되어 플라즈마가 형성됩니다.',
      '바이어스로 이온을 웨이퍼 쪽으로 가속합니다. 노출된 실리콘이 제거됩니다.',
      '바이어스와 소스 전력을 끄고 공정 가스 공급을 멈춘 뒤 잔류 기체를 배출합니다.',
    ],
    source: 'Plasma Science and Technology · 10.1088/2058-6272/ac24f4',
    url: 'https://doi.org/10.1088/2058-6272/ac24f4',
    evidence:
      '300 mm ICP 실험에서 소스 13.56 MHz, 800 W, 바이어스 50–150 W, 척 25 °C, SF₆ 167–188 sccm, O₂ 112–133 sccm, Ar 10 sccm.',
    caveat:
      '시연값은 소스 800 W, 바이어스 100 W, 유량 180 / 120 / 10 sccm입니다. 범위 안에서 선택한 조합이며 식각 깊이를 예측하지 않습니다.',
  },
  {
    name: 'PECVD 증착기',
    en: 'TEOS · PECVD',
    stages: ['핀 안착', '히터 상승', '가스 공급', 'RF 증착', '배기·하강'],
    notes: [
      '진공 로봇에서 인계받은 웨이퍼가 리프트 핀 위에 놓입니다.',
      '히터가 내장된 지지대가 올라와 웨이퍼를 받습니다. 전극 간격은 반응 위치에서 표시합니다.',
      'He가 버블러를 지나면서 TEOS 증기를 운반합니다. O₂와 첨가 기체가 함께 유입됩니다.',
      '13.56 MHz RF가 플라즈마를 형성합니다. 기체의 반응으로 웨이퍼 위에 산화막이 쌓입니다.',
      'RF와 공급을 차단하고 잔류 기체를 배출합니다. 지지대가 하강하면 리프트 핀이 웨이퍼를 받습니다.',
    ],
    source: 'US 5,013,691 A · 실리콘 산화막 증착 실험',
    url: 'https://patents.google.com/patent/US5013691A/en',
    evidence:
      '5인치 웨이퍼 실험. RF 350 W · 13.56 MHz, 압력 9 Torr, 웨이퍼 390 °C, 전극 간격 200 mil (5.08 mm). He 300 sccm, O₂ 300 sccm, NH₃ 20 sccm 예시. TEOS 액 온도 34 °C.',
    caveat:
      'He 값은 운반 기체의 유량입니다. TEOS 자체의 유량이나 300 mm 장비의 양산 조건을 뜻하지 않습니다. 전극 간격과 축의 절대 좌표는 다릅니다.',
  },
  {
    name: '구리 배선 CMP',
    en: 'COPPER CMP',
    stages: ['캐리어 정렬', '슬러리 공급', '가압·회전', '구리 평탄화', '이탈·세정'],
    notes: [
      '캐리어 헤드가 시편을 패드 위에 정렬합니다.',
      '노즐에서 연마 입자가 포함된 슬러리를 공급합니다.',
      '헤드가 시편을 누르고 정반과 헤드가 회전합니다.',
      '화학 반응과 기계적 마찰로 돌출된 구리층이 제거됩니다.',
      '헤드를 들어 올리고 남은 슬러리를 씻어냅니다.',
    ],
    source: 'Zhou 외 · ECS J. Solid State Sci. Technol. 8, P99, 표 I',
    url: 'https://doi.org/10.1149/2.0101902jss',
    evidence:
      '3인치 구리·코발트 시편의 연마 실험. 정반 93 rpm, 헤드 87 rpm, 가압 1.5 psi, 슬러리 300 mL/min.',
    caveat:
      '실험 시편 조건을 배선 평탄화의 동작 설명에 사용합니다. 제거량과 세정 시간은 축척을 적용하지 않았습니다.',
  },
  {
    name: '웨이퍼 프로버',
    en: 'WAFER PROBE',
    stages: ['웨이퍼 고정', 'XY 정렬', '탐침 접촉', '전기 검사', '맵 작성'],
    notes: [
      '웨이퍼를 척 위에 놓습니다.',
      '스테이지가 첫 번째 검사 위치에 정렬됩니다.',
      'Z축을 올려 프로브 카드의 탐침과 칩 패드를 접촉시킵니다.',
      '측정 후 척을 내려 다음 칩으로 이동합니다. 각 접촉 위치의 판정을 기록합니다.',
      '탐침에서 웨이퍼를 분리하고 검사 맵에서 통과와 불량을 구분합니다.',
    ],
    source: 'Tokyo Electron · Precio 시리즈 제품 설명',
    url: 'https://www.tel.com/product/precio.html',
    evidence: '300 mm 자동 프로버의 XY 정렬과 Z축 접촉 제어, 다중 칩 검사 기능을 참고했습니다.',
    caveat:
      '검사점 9개와 통과 8개, 불량 1개는 예시 데이터입니다. 실제 칩 검사 전압, 접촉 하중이나 수율을 나타내지 않습니다.',
  },
  {
    name: '다이 본더',
    en: 'DIE BOND',
    stages: ['비전 정렬', '다이 픽업', '헤드 이송', '안착·접합', '헤드 복귀'],
    notes: [
      '카메라가 분리된 다이와 기판의 기준점을 인식합니다.',
      '하단 이젝터가 칩을 밀어 올리고 픽업 툴이 다이를 잡습니다.',
      '본딩 헤드가 다이를 들어 기판 위로 이동합니다.',
      '다이와 기판을 맞춘 뒤 헤드가 내려와 다이를 접합합니다.',
      '픽업 툴이 다이를 놓고 원위치로 복귀합니다.',
    ],
    source: 'ASMPT AMICRA · CoS Die Bonder 제품 사양',
    url: 'https://amicra.semi.asmpt.com/en/products/die-flip-chip-bonder/cos-die-bonder-high-precision-chip-on-substrate-bonding/',
    evidence:
      '공개 사양에 기재된 배치 정밀도는 ±1.5 µm (3σ), 가열 헤드는 최대 350 °C, 세라믹 펄스 히터는 최대 400 °C입니다.',
    caveat:
      '온도 수치는 장비의 한계 사양입니다. 시연에서는 가열 설정이나 공정 온도를 추정하지 않고 위치와 픽업 상태를 보여줍니다.',
  },
]
export const unitTime = 5
export const total = unitTime * 5
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const ease = (t: number, a: number, b: number) => {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export function phase(k: number, sec: number) {
  const t = 5 * clamp(sec / total),
    step = Math.min(4, Math.floor(t)),
    p = t - step
  const E = (a: number, b: number) => ease(t, a, b)
  const gate = (a: number, b: number, c: number, d: number) => E(a, b) * (1 - E(c, d))
  const gas =
    k === 3
      ? gate(1, 1.63, 4.22, 4.52)
      : k === 4
        ? gate(2, 2.62, 4.04, 4.25)
        : k === 1
          ? gate(2, 2.1, 4, 4.08)
          : gate(1, 1.4, 4, 4.18)
  const rf = k === 3 ? gate(2, 2.29, 4.09, 4.21) : gate(3, 3.18, 4, 4.04)
  const bias = gate(3, 3.19, 4, 4.085)
  const heat = k === 1 ? gate(1, 1.97, 4.08, 4.56) : gate(1, 1.82, 4.42, 4.74)
  const film = k === 1 ? E(2, 4) : E(3, 4)
  const insert = gate(0.03, 0.61, 4.78, 5)
  const contact = gate(2, 2.46, 4, 4.54)
  const scan = clamp(t - 3) * 9,
    site = Math.min(8, Math.floor(scan)),
    fraction = scan - Math.floor(scan)
  const done = t < 3 ? 0 : Math.min(9, Math.floor(scan + 0.32))
  const zTouch =
    t < 3 ? E(2, 2.91) : t >= 4 ? 1 - E(4, 4.28) : 1 - ease(fraction, 0.68, 0.8) + ease(fraction, 0.92, 1)
  const seek = t >= 3 && t < 4 ? ease(fraction, 0.8, 0.92) : 0
  const next = Math.min(8, site + 1)
  const sx = (((site % 3) - 1) * (1 - seek) + ((next % 3) - 1) * seek) * E(1, 1.96)
  const sy = ((Math.floor(site / 3) - 1) * (1 - seek) + (Math.floor(next / 3) - 1) * seek) * E(1, 1.96)
  const headX = gate(2.25, 2.94, 4.35, 5)
  const headZ = gate(1, 1.62, 2, 2.25) + gate(3, 3.54, 4, 4.35)
  const picked = t >= 1.68 && t < 3.92
  const placed = t >= 3.92
  const spin = gate(2, 2.65, 4, 4.33)
  const boat = gate(0.04, 0.94, 4.58, 5)
  const pulse = t >= 2 && t < 3 ? 1 : t >= 3.42 && t < 4 ? 1 : 0
  return {
    k,
    t,
    step,
    p,
    gas,
    rf,
    bias,
    heat,
    film,
    insert,
    contact,
    done,
    zTouch,
    site,
    sx,
    sy,
    headX,
    headZ,
    picked,
    placed,
    spin,
    boat,
    pulse,
  }
}
export type Frame = ReturnType<typeof phase> & { docked?: boolean }
export type Signal = { name: string; value: number; unit: string; max: number; places: number; ref: string }
export function signalsAt(f: Frame): Signal[] {
  const {
    k,
    t,
    gas,
    rf,
    bias,
    heat,
    film,
    insert,
    contact,
    done,
    zTouch,
    sx,
    sy,
    headX,
    headZ,
    picked,
    placed,
    spin,
    boat,
    pulse,
  } = f
  const R = (name: string, value: number, unit: string, max: number, ref: string, places = 0) => ({
    name,
    value,
    unit,
    max,
    places,
    ref,
  })
  const E = (a: number, b: number) => ease(t, a, b)
  const pct = (name: string, v: number) => R(name, 100 * v, '%', 100, '상대 위치')
  const other = '시연값'
  switch (k) {
    case 0: {
      const pull = E(1.04, 2.09) * (1 - E(4.47, 4.91))
      return [
        R('측면 히터', 125 * E(0, 0.88), 'kW', 130, '120–130'),
        R('잉곳 회전', 15 * pull, 'rpm', 15, '약 15'),
        R('도가니 회전', 7 * E(0.35, 1), 'rpm', 8, '6–8'),
        R('인상 속도', 0.8 * E(2.05, 3) * (1 - E(4.5, 4.96)), 'mm/min', 1, '0.6–1.0', 2),
        pct('인상축', 1 - E(0.98, 1.78) + E(2, 5)),
      ]
    }
    case 1:
      return [
        R('반응관 온도', 800 + 400 * heat, '°C', 1200, '800 → 1,200'),
        R('O₂', 9 * gas, 'slm', 9, '9', 1),
        R('N₂', 9 * (1 - gas), 'slm', 9, '9', 1),
        pct('보트 상승', boat),
        R('산화 진행', film * 100, '%', 100, other),
      ]
    case 2:
      return [
        R('광원 파장', 193, 'nm', 193, '193'),
        R('개구수 NA', 1.35, '', 1.35, '1.35', 2),
        R('투영 축소비', 4, '×', 4, '4'),
        R('셔터', pulse * 100, '%', 100, other),
        pct('필드 이동', E(3, 3.42)),
      ]
    case 3:
      return [
        R('소스 RF', 800 * rf, 'W', 800, '800'),
        R('바이어스 RF', 100 * bias, 'W', 150, '50–150'),
        R('SF₆', 180 * gas, 'sccm', 188, '167–188'),
        R('O₂', 120 * gas, 'sccm', 133, '112–133'),
        R('Ar', 10 * gas, 'sccm', 10, '10'),
        R('척 온도', 25, '°C', 25, '25'),
        R('소스 주파수', 13.56, 'MHz', 13.56, '13.56', 2),
      ]
    case 4:
      return [
        R('RF 전력', 350 * rf, 'W', 350, '350'),
        R('He → TEOS', 300 * gas, 'sccm', 300, '300'),
        R('O₂', 300 * gas, 'sccm', 300, '300'),
        R('NH₃', 20 * gas, 'sccm', 20, '20'),
        R('웨이퍼 온도', 25 + 365 * heat, '°C', 390, '390'),
        pct('히터 상승', heat),
        R('압력', 9 * gas, 'Torr', 9, '9', 1),
        R('RF 주파수', 13.56, 'MHz', 13.56, '13.56', 2),
      ]
    case 5:
      return [
        R('정반 회전', 93 * spin, 'rpm', 93, '93'),
        R('헤드 회전', 87 * spin, 'rpm', 87, '87'),
        R('가압', 1.5 * contact, 'psi', 1.5, '1.5', 2),
        R('슬러리', 300 * gas, 'mL/min', 300, '300'),
        pct('헤드 하강', contact),
      ]
    case 6:
      return [
        R('검사 완료', done, '/ 9', 9, other),
        R('통과', done - +(done >= 6), '개', 9, other),
        R('불량', +(done >= 6), '개', 1, other),
        pct('척 상승', zTouch),
        R('웨이퍼 직경', 300, 'mm', 300, '300'),
      ]
    default:
      return [
        pct('X축 이송', headX),
        pct('헤드 하강', headZ),
        R('다이 흡착', +picked, '', 1, other),
        R('접합 완료', +placed, '개', 1, other),
        pct('이젝터', E(1, 1.58) * (1 - E(1.81, 2.28))),
      ]
  }
}
