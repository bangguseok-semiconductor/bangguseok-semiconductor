export const floors = [
  ['클린룸 위층', 'Fan Deck', '공기를 거르고 온도와 습도를 맞춰 클린룸으로 내려보내요.'],
  ['클린룸', 'Cleanroom', '웨이퍼가 공정 장비와 계측 장비 사이를 오가요.'],
  ['보조 설비층', 'Clean Sub Fab (CSF)', '진공 펌프와 배기 처리 장치, 냉각기가 위층의 공정 장비를 도와요.'],
  ['시설층', 'Facility Sub Fab (FSF)', '물과 공기, 전기를 나눠 보내고 쓴 물을 처리해요.'],
  ['건물 바깥', 'Infrastructure', '냉각탑과 중앙 냉동기, 전기·가스·물류 시설이 모여 있어요.'],
  ['웨이퍼 공장', 'Wafer Fab', '실리콘을 키우고 잘라 웨이퍼를 만드는 별도 공장이에요.'],
  ['패키징 공장', 'Packaging', '웨이퍼를 칩으로 자르고 잇고 감싸는 별도 공장이에요.'],
]
export const steps = [
  [
    '웨이퍼 제조',
    '웨이퍼는 어떻게 얇고 평평해질까요?',
    '용융 실리콘에서 단결정을 성장시켜 잉곳을 만듭니다. 얇게 절단한 뒤 표면을 갈고 연마합니다. 마지막으로 세정과 검사를 거쳐 표면 결함과 평탄도를 확인합니다.',
    '단결정 성장|절단|연삭·연마|세정·검사',
    '잉곳에서 원판을 얻는 설비는?',
    '와이어 소|노광기|프로버',
    0,
  ],
  [
    '산화·확산',
    '실리콘 표면에 절연막을 만듭니다',
    '열산화는 실리콘 표면이 산화제와 반응해 산화막을 만드는 과정입니다. 건식은 산소, 습식은 수증기를 이용합니다. 확산은 열에 의해 불순물이 이동하는 현상입니다. 수직로에서는 보트가 웨이퍼를 지지합니다.',
    '보트 적재|온도 안정|열처리|냉각',
    '수직로 내부에서 여러 장의 웨이퍼를 지지하는 것은?',
    '프로브 카드|웨이퍼 보트|매칭 네트워크',
    1,
  ],
  [
    '포토',
    '빛으로 미세한 패턴을 전사합니다',
    '회전하는 웨이퍼에 감광액을 펴 바르고 열판에서 안정화합니다. 빛을 받은 영역과 받지 않은 영역의 용해도 차이를 현상에 이용합니다. DUV는 렌즈가 중심이고, 흡수가 큰 EUV는 진공 속 반사 광학계를 씁니다.',
    '감광액 도포|베이크|노광|현상',
    'EUV 광학계에서 주로 사용하는 소자는?',
    '유리 렌즈|분사판|다층 반사경',
    2,
  ],
  [
    '식각',
    '마스크가 드러낸 영역을 제거합니다',
    '건식 식각에서는 플라즈마 속 반응종과 이온이 노출된 막을 제거합니다. 정전척은 웨이퍼를 고정하고 포커스 링은 가장자리의 플라즈마 환경에 영향을 줍니다. 습식 식각은 액체와의 화학 반응을 이용합니다.',
    '패턴 확인|반응종 공급|선택 제거|형상 검사',
    '정전척의 주된 역할은?',
    '웨이퍼 고정|전기적 선별|감광액 도포',
    0,
  ],
  [
    '증착·이온주입',
    '막을 쌓거나 전기적 특성을 바꿉니다',
    'PECVD는 플라즈마로 반응을 도와 박막을 형성합니다. ALD는 표면에서 스스로 멈추는 반응을 순차적으로 반복합니다. 이온주입은 이온을 가속해 기판에 넣는 별개 공정입니다. 실습의 SiON 막 두께와 굴절률은 합성값입니다.',
    '이송|압력 안정|박막 형성|막질 계측',
    '이온주입과 구별되는 PECVD의 목적은?',
    '칩 분리|박막 형성|전기 검사',
    1,
  ],
  [
    '금속배선',
    '소자 사이에 전기 경로를 만듭니다',
    '구리 배선의 한 예에서는 확산 방지막을 형성하고 도금의 바탕이 되는 시드층을 만듭니다. 금속을 채운 뒤 화학 반응과 기계 연마를 함께 쓰는 CMP로 여분을 제거해 평탄하게 만듭니다.',
    '방지막|시드층|도금|CMP',
    '금속을 채운 뒤 표면을 평탄하게 만드는 공정은?',
    '현상|이온주입|CMP',
    2,
  ],
  [
    'EDS',
    '웨이퍼 상태에서 개별 칩을 검사합니다',
    '프로버가 칩과 프로브 카드를 정렬합니다. 테스터는 테스트 헤드를 통해 신호를 전달하고 전기적 응답을 판정합니다. 웨이퍼 맵의 공간 분포에서 반복되는 불량 패턴을 찾아봅니다.',
    '정렬|접촉|전기 검사|맵 작성',
    '웨이퍼 맵에서 계산한 양품 비율의 분모는?',
    '판정한 칩 수|웨이퍼 두께|패키지 수',
    0,
  ],
  [
    '패키징',
    '칩을 연결하고 외부 환경으로부터 보호합니다',
    '얇게 가공한 웨이퍼에서 칩을 잘라 기판에 부착합니다. 와이어 본딩은 가는 선을, 플립칩은 뒤집은 칩의 접점을 이용합니다. HBM은 여러 메모리 층을 적층하며 TSV는 수직 연결을 제공합니다. 하이브리드 본딩은 절연체와 금속 접합을 결합합니다.',
    '후면 연삭|다이싱|접합·적층|봉지',
    '실리콘을 관통하는 수직 연결 통로는?',
    'MFC|TSV|FFU',
    1,
  ],
  [
    '세정·계측',
    '공정 사이의 오염과 편차를 확인합니다',
    '세정으로 입자나 잔류물을 줄이고 스트립으로 남은 감광막을 제거합니다. 박막 계측은 두께 등을, CD-SEM은 미세 패턴의 치수를, 오버레이 계측은 서로 다른 층의 정렬 오차를 살핍니다.',
    '세정|잔막 제거|치수 측정|결함 확인',
    '두 층 사이의 정렬 오차를 확인하는 장비는?',
    '칠러|건식 펌프|오버레이 계측기',
    2,
  ],
] as const
export type Tool = { id: string; name: string; kind: string; floor: number; step: number; desc: string }
export const tools: Tool[] = []
function add(step: number, floor: number, entries: string) {
  for (const entry of entries.trim().split('\n')) {
    const [id, name, kind, desc] = entry.split('|')
    tools.push({ id, name, kind, step, floor, desc })
  }
}
add(
  0,
  5,
  `CRYSTAL-PULLER-01|단결정 성장로|pull|회전하며 인상하는 씨앗 결정 아래로 단결정이 자라요.
WIRE-SAW-01|와이어 소|saw|평행한 와이어로 잉곳을 얇은 원판으로 나눠요.
WAFER-GRINDER-01|웨이퍼 연삭기|polish|연삭 휠로 표면을 가공해 두께를 조절해요.
WAFER-POLISHER-01|웨이퍼 연마기|polish|패드와 연마재로 표면 거칠기를 줄여요.`,
)
add(
  1,
  1,
  `FURNACE-300|수직 산화로|oven|석영관 속 보트에 여러 장을 쌓아 열산화해요.
RTP-300|급속 열처리기|heat|복사열을 이용해 웨이퍼를 짧게 가열해요.
DIFFUSION-300|확산로|oven|가열을 통해 고체 속 불순물의 이동을 촉진해요.`,
)
add(
  2,
  1,
  `TRACK-300|도포·현상 장비|track|스핀 코터, 열판과 현상 모듈 사이에서 기판을 옮겨요.
DUV-LITHO-300|DUV 노광기|lens|렌즈를 이용해 마스크의 패턴을 투영해요.
EUV-LITHO-300|EUV 노광기|mirror|진공에서 다층 반사경으로 극자외선을 유도해요.`,
)
add(
  3,
  1,
  `ICP-ETCH-300|ICP 플라즈마 식각기|etch|코일에 의한 유도 전기장으로 플라즈마를 형성해요.
CCP-ETCH-300|CCP 플라즈마 식각기|etch|전극 사이 전기장으로 방전을 유지해요.
HAR-ETCH-300|고종횡비 식각기|etch|폭에 비해 아주 깊은 구멍을 깎아요.
WET-ETCH-300|습식 식각기|bath|액체의 선택적 화학 반응으로 막을 제거해요.`,
)
add(
  4,
  1,
  `PECVD-300|PECVD 증착기|cvd|플라즈마로 기체의 반응을 활성화해 웨이퍼 위에 박막을 만들어요.
LPCVD-300|LPCVD 증착기|oven|낮은 압력의 반응관 안에서 열에너지를 이용해 막을 형성해요.
ALD-300|ALD 증착기|ald|자기 제한적인 표면 반응을 반복해 막을 쌓아요.
PEALD-300|PEALD 증착기|ald|순차적인 표면 반응 중 플라즈마를 활용해요.
PVD-300|PVD 증착기|pvd|물리적으로 방출한 물질을 기판에 응축해요.
EPI-300|에피택시 성장기|heat|기판의 결정 방향을 따라 결정층을 성장시켜요.
ION-IMPLANT-300|이온주입기|ion|이온원과 빔라인을 거쳐 이온이 웨이퍼에 도달해요.`,
)
add(
  5,
  1,
  `METAL-PVD-300|금속 물리 기상 증착|pvd|금속 원자를 기판 위로 이동시켜 얇은 막을 만들어요.
ELECTROPLATING-300|전해 도금기|bath|전해액 속 금속 이온을 환원시켜 금속을 채워요.
CMP-300|구리 배선 CMP|polish|패드와 슬러리의 작용으로 단차를 줄여요.`,
)
add(
  6,
  1,
  `WAFER-PROBER-300|웨이퍼 프로버|test|프로브 카드와 칩의 접점을 정렬해요.
MEMORY-TESTER-01|메모리 테스터|rack|기록하고 다시 읽은 테스트 패턴을 비교해요.
LOGIC-TESTER-01|로직 테스터|rack|입력에 대응하는 논리 출력을 검사해요.`,
)
add(
  7,
  6,
  `BACK-GRINDER-300|후면 연삭기|polish|패키지 두께를 줄이기 위해 웨이퍼 뒷면을 가공해요.
DICING-300|다이싱 장비|saw|웨이퍼를 개별 칩으로 분리해요.
DIE-BONDER-01|다이 본더|bond|분리한 다이를 집어 기판 위에 배치해요.
TC-BONDER-01|열압착 본더|stack|열과 압력으로 접점을 연결하는 개념을 보여 줘요.
WIRE-BONDER-01|와이어 본더|bond|칩과 기판의 패드를 가는 금속선으로 이어요.
HYBRID-BONDER-01|하이브리드 본더|stack|정렬한 절연층과 금속 접점을 함께 접합해요.
MOLDING-01|몰딩 장비|track|봉지재를 이용해 칩과 배선을 보호해요.`,
)
add(
  8,
  1,
  `SINGLE-WAFER-CLEANER|매엽 세정기|bath|회전하는 웨이퍼에서 입자와 잔류물을 줄여요.
DRY-STRIPPER|건식 스트리퍼|etch|반응종을 이용해 남은 감광막을 제거해요.
FILM-METROLOGY|박막 계측기|test|광학 응답을 이용해 박막의 특성을 추정해요.
CD-SEM|임계치수 측정기|scope|전자빔을 이용해 미세 패턴의 폭을 측정해요.
DEFECT-INSPECTOR|결함 검사기|scope|표면 신호에서 국부적인 이상을 찾아요.
OVERLAY-METROLOGY|오버레이 계측기|test|층과 층 사이 패턴 위치의 차이를 측정해요.`,
)
add(
  -1,
  0,
  `AHU-01|공기 조화기|air|순환 공기의 온습도를 조절해요.
MAU-01|외기 처리기|air|들어오는 외기를 처리하고 배기로 빠져나간 양을 보충해요.
FFU-01|팬 필터 유닛|fan|팬과 고성능 필터를 통해 청정 공기를 아래로 보내요.
HEPA-01|고성능 입자 필터|fan|공기 중의 미세 입자를 포집해요.
ULPA-01|초고성능 입자 필터|fan|미세 입자의 통과를 줄이는 여과 단계예요.
DUCT-01|순환 공조 덕트|air|회수한 공기를 공조 계통으로 유도해요.`,
)
add(
  -1,
  2,
  `DRY-PUMP-01|건식 진공 펌프|pump|대향 회전하는 스크루가 기체를 가두어 배기 쪽으로 옮겨요.
BOOSTER-01|루츠 부스터 펌프|roots|두 로터가 기체를 포획해 후단 펌프 쪽으로 이송해요.
TURBO-01|터보 분자 펌프|turbo|다단 회전 날개가 기체 분자에 운동량을 전달해요.
SCRUBBER-01|배기 처리 장치|tank|공정 배기 중 처리 대상 성분을 줄여요.
CHILLER-01|순환 냉각기|air|열교환을 통해 순환 유체에서 열을 제거해요.
RF-GEN-01|RF 전원|rack|고주파 에너지를 공급해요.
MATCH-01|임피던스 매칭 장치|rack|전원과 부하 사이의 임피던스를 조정해요.
GAS-BOX-01|가스 공급 캐비닛|gas|공정용 기체를 분배하는 개념 장치예요.
POWER-01|전장 캐비닛|rack|전력과 제어 신호를 분배해요.
FORELINE-01|진공 배관|pipe|공정 챔버와 진공 펌프 계통을 연결해요.
EXHAUST-01|공정 배기|pipe|배출 기체를 처리 계통으로 전달해요.
CLAW-01|클로 펌프|claw|갈고리 형태의 회전체가 기체를 포획하고 압축해요.`,
)
add(
  -1,
  3,
  `UPW-01|초순수 공급기|tank|처리된 물을 세정 공정으로 공급해요.
PCW-01|공정 냉각수|pump|열을 흡수한 물을 회수해 다시 냉각해요.
CDA-01|청정 건조 공기|tank|공압 기기에 깨끗하고 건조한 공기를 공급해요.
N2-01|질소 공급기|gas|불활성 분위기를 위한 질소를 분배해요.
CHEM-01|약액 공급기|tank|처리 장비에 액체를 분배해요.
ABATE-01|중앙 배기 처리|pipe|배기가스를 모아 처리해요.
WATER-01|폐수 처리기|bath|배출수를 분리해 처리하는 계통이에요.
ELEC-01|배전반|rack|수전 전력을 분기별로 나눠요.
UPS-01|무정전 전원|rack|순간적인 전원 이상 시 전력 공급을 보조해요.`,
)
add(
  -1,
  4,
  `TOWER-01|냉각탑|fan|순환수의 열을 외부로 방출해요.
CENTRAL-01|중앙 냉동기|air|냉수 계통에서 열을 제거해요.
BULK-01|가스 공급 시설|tank|대량 사용 기체의 공급원이에요.
GRID-01|전력 시설|rack|시설에서 필요한 전력을 공급해요.
PURIFY-01|수처리 시설|bath|공급된 물을 용도에 맞게 정화해요.
STOCK-01|물류 시설|track|자재를 보관하고 다음 구역으로 보내요.`,
)
add(
  -1,
  1,
  `OHT-01|천장 주행 이송 장치|oht|천장 레일을 따라 밀폐 용기인 FOUP를 이송해요.
STOCKER-01|웨이퍼 보관 장치|stocker|FOUP를 다음 공정으로 이동하기 전까지 보관해요.`,
)
/** 영어 이름. 한글 이름 아래에 적어요 */
export const english: Record<string, string> = {
  'CRYSTAL-PULLER-01': 'Crystal Puller',
  'WIRE-SAW-01': 'Wire Saw',
  'WAFER-GRINDER-01': 'Wafer Grinder',
  'WAFER-POLISHER-01': 'Wafer Polisher',
  'FURNACE-300': 'Vertical Furnace',
  'RTP-300': 'Rapid Thermal Processor (RTP)',
  'DIFFUSION-300': 'Diffusion Furnace',
  'TRACK-300': 'Coater / Developer Track',
  'DUV-LITHO-300': 'DUV Scanner',
  'EUV-LITHO-300': 'EUV Scanner',
  'ICP-ETCH-300': 'ICP Etcher',
  'CCP-ETCH-300': 'CCP Etcher',
  'HAR-ETCH-300': 'High Aspect Ratio (HAR) Etcher',
  'WET-ETCH-300': 'Wet Etcher',
  'PECVD-300': 'Plasma-Enhanced CVD (PECVD)',
  'LPCVD-300': 'Low-Pressure CVD (LPCVD)',
  'ALD-300': 'Atomic Layer Deposition (ALD)',
  'PEALD-300': 'Plasma-Enhanced ALD (PEALD)',
  'PVD-300': 'Physical Vapor Deposition (PVD)',
  'EPI-300': 'Epitaxy Reactor',
  'ION-IMPLANT-300': 'Ion Implanter',
  'METAL-PVD-300': 'Metal PVD',
  'ELECTROPLATING-300': 'Electroplating System (ECP)',
  'CMP-300': 'Chemical Mechanical Polisher (CMP)',
  'WAFER-PROBER-300': 'Wafer Prober',
  'MEMORY-TESTER-01': 'Memory Tester',
  'LOGIC-TESTER-01': 'Logic Tester',
  'BACK-GRINDER-300': 'Back Grinder',
  'DICING-300': 'Dicing Saw',
  'DIE-BONDER-01': 'Die Bonder',
  'TC-BONDER-01': 'Thermo-Compression (TC) Bonder',
  'WIRE-BONDER-01': 'Wire Bonder',
  'HYBRID-BONDER-01': 'Hybrid Bonder',
  'MOLDING-01': 'Molding System',
  'SINGLE-WAFER-CLEANER': 'Single-Wafer Cleaner',
  'DRY-STRIPPER': 'Dry Stripper (Asher)',
  'FILM-METROLOGY': 'Film Metrology',
  'CD-SEM': 'CD-SEM',
  'DEFECT-INSPECTOR': 'Defect Inspector',
  'OVERLAY-METROLOGY': 'Overlay Metrology',
  'AHU-01': 'Air Handling Unit (AHU)',
  'MAU-01': 'Make-up Air Unit (MAU)',
  'FFU-01': 'Fan Filter Unit (FFU)',
  'HEPA-01': 'HEPA Filter',
  'ULPA-01': 'ULPA Filter',
  'DUCT-01': 'Return Air Duct',
  'DRY-PUMP-01': 'Dry Pump',
  'BOOSTER-01': 'Roots Booster Pump',
  'TURBO-01': 'Turbomolecular Pump (TMP)',
  'SCRUBBER-01': 'Point-of-Use Scrubber',
  'CHILLER-01': 'Chiller',
  'RF-GEN-01': 'RF Generator',
  'MATCH-01': 'RF Matching Network',
  'GAS-BOX-01': 'Gas Box',
  'POWER-01': 'Power Cabinet',
  'FORELINE-01': 'Foreline',
  'EXHAUST-01': 'Process Exhaust',
  'CLAW-01': 'Claw Pump',
  'UPW-01': 'Ultrapure Water (UPW) System',
  'PCW-01': 'Process Cooling Water (PCW)',
  'CDA-01': 'Clean Dry Air (CDA)',
  'N2-01': 'Nitrogen (N₂) Supply',
  'CHEM-01': 'Chemical Supply System',
  'ABATE-01': 'Central Abatement',
  'WATER-01': 'Wastewater Treatment',
  'ELEC-01': 'Switchgear',
  'UPS-01': 'Uninterruptible Power Supply (UPS)',
  'TOWER-01': 'Cooling Tower',
  'CENTRAL-01': 'Central Chiller Plant',
  'BULK-01': 'Bulk Gas Plant',
  'GRID-01': 'Electrical Substation',
  'PURIFY-01': 'Water Purification Plant',
  'STOCK-01': 'Material Warehouse',
  'OHT-01': 'Overhead Hoist Transport (OHT)',
  'STOCKER-01': 'Stocker',
}
/** 같은 장비를 부르는 다른 이름. 이름 아래 회색으로 적어요 */
export const alias: Record<string, string> = {
  'DUV-LITHO-300': '심자외선 노광기',
  'EUV-LITHO-300': '극자외선 노광기',
  'ICP-ETCH-300': '유도 결합 플라즈마 식각기',
  'CCP-ETCH-300': '용량 결합 플라즈마 식각기',
  'PECVD-300': '플라즈마 화학 기상 증착 장비',
  'LPCVD-300': '저압 화학 기상 증착 장비',
  'ALD-300': '원자층 증착 장비',
  'PEALD-300': '플라즈마 원자층 증착 장비',
  'PVD-300': '물리 기상 증착 장비',
  'CMP-300': '화학 기계적 평탄화 장비',
  'CRYSTAL-PULLER-01': '초크랄스키(CZ) 성장로',
}
export const get = (id: string) => tools.find((x) => x.id === id)!
export const utilities = [
  ['N₂', '질소 공급기', '가스 박스', '불활성 분위기', '#8caeff'],
  ['CDA', '건조 공기 계통', '공압 밸브', '공압 전달', '#ffce68'],
  ['PCW 공급', '냉각수 헤더', '열교환기', '공정 열 흡수', '#3cb4ff'],
  ['PCW 회수', '열교환기', '냉각수 헤더', '흡수한 열 회수', '#a492ff'],
  ['UPW', '초순수 공급기', '세정기', '표면 세정', '#48ecdc'],
  ['공정 가스', '가스 박스', '증착 챔버', '반응 물질 이송', '#f89462'],
  ['약액', '약액 공급기', '습식 처리조', '액상 반응', '#ee7de2'],
  ['진공', '공정 챔버', '건식 펌프', '기체 배출', '#60f6b6'],
  ['배기', '건식 펌프', '배기 처리 장치', '배출 기체 처리', '#ffa343'],
  ['배수', '세정기', '폐수 처리기', '사용한 물 회수', '#7ca0fa'],
  ['전력', '배전반', 'RF 전원', '전력 공급', '#ffc957'],
  ['통신', '입출력 모듈', '제어기', '상태 신호 전달', '#96deff'],
]

/** 설비 사전의 묶음. 앞은 공정 번호(step), 뒤는 공장을 움직이는 설비의 아이디 */
export const families: { part: string; list: { name: string; text: string; ids: string[] }[] }[] = [
  {
    part: '칩을 만드는 장비',
    list: [
      ['웨이퍼 제조', '실리콘 기둥을 키우고 잘라 웨이퍼를 만들어요'],
      ['산화·확산', '웨이퍼를 데워 막을 기르거나 불순물을 퍼뜨려요'],
      ['포토', '빛으로 회로 그림을 옮겨요'],
      ['식각', '필요 없는 부분을 깎아요'],
      ['증착·이온주입', '막을 쌓거나 이온을 넣어요'],
      ['금속배선', '부품을 잇는 금속 선을 만들어요'],
      ['EDS', '칩을 전기로 검사해요'],
      ['패키징', '칩을 자르고 붙이고 감싸요'],
      ['세정·계측', '공정 사이에 씻고, 재고, 결함을 찾아요'],
    ].map(([name, text], step) => ({ name, text, ids: tools.filter((t) => t.step === step).map((t) => t.id) })),
  },
  {
    part: '공장을 움직이는 설비',
    list: [
      { name: '공기', text: '클린룸 공기를 거르고 온도와 습도를 맞춰요', ids: ['AHU-01', 'MAU-01', 'FFU-01', 'HEPA-01', 'ULPA-01', 'DUCT-01'] },
      { name: '진공·배기', text: '장비 안의 공기를 빼고, 나온 가스를 처리해요', ids: ['DRY-PUMP-01', 'BOOSTER-01', 'TURBO-01', 'CLAW-01', 'FORELINE-01', 'EXHAUST-01', 'SCRUBBER-01', 'ABATE-01'] },
      { name: '가스·약액', text: '공정에 쓸 가스와 약액을 보내요', ids: ['GAS-BOX-01', 'N2-01', 'CDA-01', 'CHEM-01', 'BULK-01'] },
      { name: '물', text: '씻을 물을 만들고, 쓴 물을 처리해요', ids: ['UPW-01', 'PURIFY-01', 'WATER-01'] },
      { name: '냉각', text: '장비에서 나온 열을 식혀요', ids: ['CHILLER-01', 'PCW-01', 'CENTRAL-01', 'TOWER-01'] },
      { name: '전기', text: '전기를 나누고, 플라즈마용 전력을 만들어요', ids: ['GRID-01', 'ELEC-01', 'UPS-01', 'POWER-01', 'RF-GEN-01', 'MATCH-01'] },
      { name: '운반·보관', text: '웨이퍼 통과 자재를 옮기고 보관해요', ids: ['OHT-01', 'STOCKER-01', 'STOCK-01'] },
    ],
  },
]
