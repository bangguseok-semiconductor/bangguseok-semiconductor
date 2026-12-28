# 방구석 반도체 × FabScope (결합 버전)

방구석 반도체의 화면과 학습 흐름에 FabScope의 공정 시뮬레이션을 넣은 버전이에요.

| 버전 | 브랜치 | 주소 |
|---|---|---|
| 기존 방구석 반도체 | `main` | https://bangguseok-semiconductor.github.io/bangguseok-semiconductor/ |
| FabScope | `fabscope` | https://bangguseok-semiconductor.github.io/bangguseok-semiconductor/fabscope/ |
| 결합 버전 (이 브랜치) | `bangguseok-fabscope` | https://bangguseok-semiconductor.github.io/bangguseok-semiconductor/bangguseok-fabscope/ |

작업 전 백업: `backup/main-2026-12-28`(소스), `backup/gh-pages-2026-12-28`(배포본)

## 결합하면서 들어간 것

- 8대 공정 학습 완성: 비어 있던 포토 · 증착·이온주입 · 금속 배선 · EDS · 패키징과, 식각 공정 화면을 FabScope 시뮬레이션으로 채웠어요. 메모 · AI 어시스턴스 · 퀴즈 미션 · 워크스페이스도 함께 써요.
- `라인 실습` 탭: 8대 공정 라인(1인칭) · 8대 공정 한눈에 · 이상 진단 · 데이터 분석 · 설비 사전
- 첫 화면, 메뉴, 팹 둘러보기 마지막 단계에서 라인으로 바로 갈 수 있어요.
- 이상 진단을 마치면 워크스페이스 학습 기록에 남아요.

## 결합 코드 위치

- `src/fabscope/engine/`: FabScope 원본 코드(장비 모형 · 공정 시간축 · 렌더러 · 1인칭 라인)
- `src/fabscope/fabLessons.ts`: 여섯 공정의 설명 · 용어 · 퀴즈. 글을 고치려면 이 파일만 보면 돼요.
- `src/fabscope/FabLesson.tsx`: 방구석 반도체 학습 화면에 넣은 시뮬레이션
- `src/fabscope/FabLine.tsx`: 라인 화면. 스타일이 섞이지 않게 섀도 루트에 그려요.
- `public/fabscope/`: 렌더링 이미지 · 조명 · 음원 · `ui.css`(색은 `src/tokens.css`를 따라요)

`npm run test:fabscope`로 엔진과 학습 내용을 검사해요. 배포용 빌드는 `npx vite build`예요.
`npm run build`는 기존 코드에 남아 있던 타입 오류 때문에 아직 멈춰요(결합 전 36개 → 지금 25개, 새로 추가된 오류 없음).

---

# bangguseok-semiconductor
신홍탄 팀 | 방구석 반도체

반도체 입문자를 위한 React · TypeScript · Three.js 기반 학습 웹앱입니다.
2026-11-12의 v23 사이트 작업본을 팀 공동 개발용으로 옮겼습니다.

## 시작하기

Node.js 22 LTS와 npm을 사용합니다.

```sh
npm ci
npm run dev
```

개발 서버: http://127.0.0.1:5173

```sh
npm test
npm run build
npm run preview
```

`npm run build`는 TypeScript 검사와 Vite 빌드를 실행합니다. 정적 배포 파일은 `dist/`에 생성됩니다.
`npm test`는 DOM 기반 회귀 테스트입니다. 실제 GPU 렌더링이나 휴대폰 터치 검증을 대신하지 않습니다.
선택적인 `npm run test:browser`는 별도의 Chromium 설치와 미리보기 서버가 필요하며 환경에 맞는 `CHROMIUM_PATH`, `BASE_URL` 설정 및 화면 경로 점검이 필요합니다.

## 주요 기능

- 선택형 클린룸 소개와 착의 입문 체험
- FFU 구성 요소, 공기 흐름, 메모와 개념 확인
- 잉곳에서 웨이퍼로 이어지는 기초 학습
- MOSFET 구조, 전압·W/L 조절, 전류 그래프와 퀴즈
- 포토공정: PR 도포 → 소프트베이크 개념 → 마스크·노광 → 현상·린스·건조 → 결과와 퀴즈
- 전체 / 8대공정 / 장비 / 설계 탭과 좌우 학습 카드 선택
- 포토공정·MOSFET의 설명/조작, 중앙 모형, 메모/AI 안내 패널

## 콘텐츠 범위와 저장

이 앱은 전문가 검수 전의 교육용 시제품입니다. 실제 장비 운전, 공정 레시피, 현장 안전 절차, 시설별 SOP를 대체하지 않습니다.
포토공정은 양성 포토레지스트의 개념을 보여주는 2D 단면 체험이며 실제 공정 조건·선폭·수율 계산이 아닙니다.
MOSFET은 이상적인 교육 모델입니다. 3D가 지원되지 않는 환경에는 일부 대체 화면이 제공됩니다.

별도 백엔드·API 키 없이 실행할 수 있습니다. AI 어시스턴트는 미연결 상태입니다.
일부 메모와 학습 기록은 현재 브라우저의 localStorage에만 저장되며 기기 간 동기화되지 않습니다.
포토공정과 MOSFET의 진행·퀴즈 상태는 현재 세션에만 유지됩니다.

## 팀 협업 / Codex

이 저장소를 개발 기준으로 사용하세요. 새 작업은 별도 브랜치에서 진행하고 변경 내용을 검토한 뒤 합치는 것을 권장합니다.
Codex에서 이 저장소를 선택하거나 복제한 작업 환경을 사용하고, 설치 명령은 `npm ci`, 검증 명령은 `npm test && npm run build`로 지정할 수 있습니다.
저장소 선택이나 Codex 환경 설정이 자동으로 완료된 것은 아닙니다.

GitHub에 코드를 반영하는 것과 기존 사이트에 배포하는 것은 별개입니다. 이 저장소에는 자동 배포 연결이나 워크플로가 설정되어 있지 않습니다.
기존 Sites 전용 호스팅 식별 설정은 이 저장소에 포함하지 않았습니다.

API 키, 비밀번호, `.env` 파일, 개인 학습 기록을 커밋하지 마세요. 사용자 정보나 실제 성과를 가정한 예시도 넣지 마세요.

## 디자인 시스템

- 토큰: `src/tokens.css` — 색, 글자 크기 6단계(36/20/16/14/13/12), 간격(모두 4px 배수), 모서리, 그림자
- 아이콘: [Lucide Icons](https://lucide.dev/icons) 1.73.0 (ISC) — `src/Icon.tsx`에 쓰는 아이콘만 원본 SVG로 들어 있어요. 새 아이콘은 lucide.dev에서 SVG 안쪽을 복사해 같은 형식으로 추가하세요.
- 학습 화면 셸: `src/LessonShell.tsx`, `src/lesson-shell.css` — 떠 있는 좌우 패널(접기/펼치기, `Ctrl/⌘ + \`), 가운데 캔버스, 하단 도구 막대(둘러보기 · 조절)
- 메모: `src/NoteSheet.tsx` — 입력하는 즉시 이 브라우저에 저장돼요.
- 블렌더 3D 모형: `.glb`로 내보내 `public/models/`에 넣고 `src/lessonModels.ts`에 등록하면 그 화면의 가운데 캔버스가 기본 모형 대신 그 파일을 보여 줘요. 내보내기 설정과 분해하기 규칙은 파일 맨 위 주석에 있어요. 조절 패널은 분해하기 · 초기화 · 보기(좌우 패널 닫기)예요.
- 구성 요소 이미지·영상: `src/lessonMedia.tsx`에 경로를 등록하면 왼쪽 패널에 나타나고, 등록하지 않으면 보이지 않아요. 파일은 `public/media/`에 넣으세요.

## 구조

- `src/`: 화면, 학습 로직, 3D 모형과 스타일
- `public/`: 화면에 사용하는 이미지
- `tests/`: DOM 및 선택적 브라우저 테스트
- `package-lock.json`: 재현 가능한 의존성 설치

최근 반영 기준: 사이트 v23, 원본 작업 커밋 `17639a46a44c5a0eb3bd5a76b74dccb37cd465ec`.

## 에어샤워 v23

시작 화면과 실습 선택에서 별도 탭으로 에어샤워를 열 수 있습니다. 360도 탐색, 바람 입자, 합성 바람 소리와 음량 조절, 화면 아래 이동 조작부를 포함합니다. 복구된 컴파일 번들을 포함하며 원본 편집용 Three.js 소스나 완성된 실사 방진복 착용 동작을 뜻하지 않습니다. 자세한 범위는 `AIRSHOWER-RELEASE.md`를 확인하세요.

추가 검증: `node tests/airshower.cjs && node tests/airshower-layout.cjs`.

## 버튼 시스템 (`src/buttons.css`)

| 위계 | 모양 | 쓰는 곳 |
|---|---|---|
| Primary | 주황 바탕 · 흰 글자 | 그 영역에서 가장 중요한 다음 행동 (영역마다 하나) |
| Secondary | 흰 바탕 · 회색 테두리 · 진한 글자 | 함께 고를 수 있는 보조 행동, 켜고 끄는 버튼(선택 시 주황 테두리 + 연주황 바탕) |
| Tertiary | 바탕 없는 글자 버튼(마우스를 올리면 옅은 바탕) | 되돌리기 · 부가 행동 |

- 크기: 큰 48 / 좌우 24 · 기본 40 / 좌우 16 · 작은 32 / 좌우 12(패널 머리의 퀴즈 풀기만)
- 상태: 기본 · 호버 · 누름 · 포커스(주황 링) · 선택됨 · 비활성(회색)
- 바탕이 있는 버튼은 반투명으로 쓰지 않아요(단색만). 글자 버튼과 아이콘 도구 버튼은 바탕 없이 써요.
- **3D(받침 있는 입체)**: 글자가 적고 버튼이 주인공인 화면 — 첫 화면, 시작 방법 선택, 학습 선택, 퀴즈 미션
- **2D(평면)**: 읽을 거리가 많은 작업 화면 — 학습하기 패널, 클린룸 공부하기 패널, 워크스페이스, 메모·AI 패널
- 새 버튼은 `class="btn btn--primary btn--lg"`처럼 써요.
