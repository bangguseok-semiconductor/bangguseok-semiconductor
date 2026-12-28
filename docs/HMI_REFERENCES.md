# 8대 공정 시연의 근거와 적용 범위

2026-12-27 · FabScope Motion 로컬 테스트

각 장비에서 **공개 자료**를 누르면 해당 실험이나 공개 사양을 볼 수 있습니다. 각 핵심 공정의 25초 시간축, 온도 상승·하강 곡선, 배기 응답, 움직임, 색, 가스 입자 수와 판정 맵은 단계를 알아보기 위한 합성 데이터입니다. 실제 생산 장비의 상태를 읽거나 제어하지 않습니다.

장치마다 공개 실험의 시편 크기와 목적이 다릅니다. 5번 장치의 5인치 증착 실험과 6번 장치의 3인치 연마 실험을 포함하며, 이 수치들을 300 mm 양산 라인의 연속 레시피로 조합할 수 없습니다. 히터 상승률은 모델의 이송 위치를 0%, 반응 위치를 100%로 정규화한 값입니다. RF 조건은 해당 전원을 쓰는 공정에서만 표시합니다.

공정 단계별 진행률과 산화막 성장, 식각 깊이는 개념적으로 표현했습니다. 플라즈마 광량과 입자 표시도 정량 모델에 해당하지 않습니다. 3D에서는 관찰용으로 외장과 일부 챔버 벽을 생략했습니다.

## 01 단결정 성장로

가열 → 종결정 접촉 → 어깨 성장 → 직선부 인상 → 꼬리 분리

직선부 인상 0.6–1.0 mm/min, 잉곳 약 15 rpm, 도가니 약 6–8 rpm, 측면 히터 약 120–130 kW.

범위 안의 중간값을 선택한 시연입니다. 실제 직경 제어와 열 이력은 계산하지 않습니다.

[US 2004/0055527 A1 · CZ 성장 실험](https://www.freepatentsonline.com/y2004/0055527.html)

## 02 수직 산화로

보트 삽입 → 승온 → 산소 공급 → 산화막 성장 → 퍼지·하강

건식 산화 예시에서 반입 800 °C, 산화 1,200 °C, 산화 중 O₂ 9 slm, 승온 중 N₂ 9 slm. 기재된 막 두께는 600 Å입니다.

공개된 열산화 예시를 수직로 모델에 적용했습니다. 반응관 형식, 보트 이동 및 막 두께 변화는 개념도입니다.

[ETRI · Dry Oxidation 공정규격서, p.122](https://ksp.etri.re.kr/ksp/report/file/10293.pdf#page=122)

## 03 DUV 노광기

감광액 도포 → 스테이지 정렬 → 스캔 노광 → 필드 이동 → 현상

300 mm 웨이퍼, 193 nm, NA 1.35, 4배 축소 투영, 최대 필드 26 × 33 mm.

도포와 현상은 트랙에서 진행합니다. 노광량과 회전 속도 등 공개 사양에 없는 설정은 적용하지 않았습니다.

[ASML · TWINSCAN NXT:2000i 제품 사양](https://www.asml.com/en/products/duv-lithography-systems/twinscan-nxt2000i)

## 04 ICP 플라즈마 식각기

척 안착 → 가스 안정화 → 소스 RF → 바이어스 식각 → RF 종료·배기

300 mm ICP 실험에서 소스 13.56 MHz, 800 W, 바이어스 50–150 W, 척 25 °C, SF₆ 167–188 sccm, O₂ 112–133 sccm, Ar 10 sccm.

시연값은 소스 800 W, 바이어스 100 W, 유량 180 / 120 / 10 sccm입니다. 범위 안에서 선택한 조합이며 식각 깊이를 예측하지 않습니다.

[Plasma Science and Technology · 10.1088/2058-6272/ac24f4](https://doi.org/10.1088/2058-6272/ac24f4)

## 05 PECVD 증착기

웨이퍼 반입 → 히터 상승 → 가스 공급 → RF 증착 → 배기·반출

5인치 웨이퍼 실험. RF 350 W · 13.56 MHz, 압력 9 Torr, 웨이퍼 390 °C, 전극 간격 200 mil (5.08 mm). He 300 sccm, O₂ 300 sccm, NH₃ 20 sccm 예시. TEOS 액 온도 34 °C.

He 값은 운반 기체의 유량입니다. TEOS 자체의 유량이나 300 mm 장비의 양산 조건을 뜻하지 않습니다. 전극 간격과 축의 절대 좌표는 다릅니다.

[US 5,013,691 A · 실리콘 산화막 증착 실험](https://patents.google.com/patent/US5013691A/en)

## 06 구리 배선 CMP

캐리어 정렬 → 슬러리 공급 → 가압·회전 → 구리 평탄화 → 이탈·세정

3인치 구리·코발트 시편의 연마 실험. 정반 93 rpm, 헤드 87 rpm, 가압 1.5 psi, 슬러리 300 mL/min.

실험 시편 조건을 배선 평탄화의 동작 설명에 사용합니다. 제거량과 세정 시간은 축척을 적용하지 않았습니다.

[Zhou 외 · ECS J. Solid State Sci. Technol. 8, P99, 표 I](https://doi.org/10.1149/2.0101902jss)

## 07 웨이퍼 프로버

웨이퍼 고정 → XY 정렬 → 탐침 접촉 → 전기 검사 → 맵 작성

300 mm 자동 프로버의 XY 정렬과 Z축 접촉 제어, 다중 칩 검사 기능을 참고했습니다.

검사점 9개와 통과 8개, 불량 1개는 예시 데이터입니다. 실제 칩 검사 전압, 접촉 하중이나 수율을 나타내지 않습니다.

[Tokyo Electron · Precio 시리즈 제품 설명](https://www.tel.com/product/precio.html)

## 08 다이 본더

비전 정렬 → 다이 픽업 → 헤드 이송 → 안착·접합 → 헤드 복귀

공개 사양에 기재된 배치 정밀도는 ±1.5 µm (3σ), 가열 헤드는 최대 350 °C, 세라믹 펄스 히터는 최대 400 °C입니다.

온도 수치는 장비의 한계 사양입니다. 시연에서는 가열 설정이나 공정 온도를 추정하지 않고 위치와 픽업 상태를 보여줍니다.

[ASMPT AMICRA · CoS Die Bonder 제품 사양](https://amicra.semi.asmpt.com/en/products/die-flip-chip-bonder/cos-die-bonder-high-precision-chip-on-substrate-bonding/)


## 전체 시연과 로봇 이송

이송 로봇 두 대와 단일 로드 록을 이용해 감압과 복압 전후의 인계 동작을 확대했습니다. 링크 길이, 게이트 위치, 시간, 음향 및 압력 막대는 교육용입니다. 다단 클러스터의 실제 제어 사양이나 장비 운용 절차로 사용할 수 없습니다. 이온 주입과 PECVD는 서로 다른 장비입니다. 구리 충전과 평탄화 역시 별개입니다. 이 흐름은 웨이퍼 한 장이 변화하는 과정을 압축해 설명합니다.

| 관찰 대상 | 참고한 공개 자료 |
|---|---|
| 대기·진공 로봇과 로드 록 | [US 7246985 B2, 도 7 이송 순서](https://patents.google.com/patent/US7246985B2) |
| 잉곳 성장과 웨이퍼 준비 | [삼성반도체](https://semiconductor.samsung.com/kr/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-1-what-is-a-wafer/) |
| 이온 주입 및 증착 | [삼성반도체](https://semiconductor.samsung.com/kr/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-6-deposition-and-ion-implantation-for-the-electrical-properties/) |
| 구리 배선과 평탄화 | [Applied Materials](https://ir.appliedmaterials.com/news-releases/news-release-details/applied-materials-demonstrates-complete-copper-interconnect/) |
| 전기 검사와 다이 선별 | [삼성반도체](https://semiconductor.samsung.com/kr/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-8-eds-electrical-die-sorting-for-the-perfect-chips/) |
| 절단과 패키징 | [삼성반도체](https://semiconductor.samsung.com/kr/support/tools-resources/fabrication-process/eight-essential-semiconductor-fabrication-processes-part-9-packaging-to-protect-the-chips-from-external-elements/) |
