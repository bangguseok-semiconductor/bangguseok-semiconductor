import type { Flaw, Gas, Knob, Knobs, Wafer } from './model.ts'
/* 식각 중급의 글. 모든 문장은 model.ts가 그리는 그림과 같은 방향이어야 해요(tests/fabscope/etch.test.ts) */
/** 원인 → 안에서 생긴 일 → 결과 */
export type Chain = [cause: string, inside: string, result: string]
/** 고친 이유에는 왜 그래야 하는지(회로에 좋은 점)를 한 줄 더 */
export type Fixed = [...Chain, good: string]
type Pair = [good: string, bad: string]
export type KnobText = {
  id: Knob
  name: string
  what: string
  ends: [string, string]
  words: string[]
  up: Chain
  down: Chain
  /** 양 끝의 좋은 점과 나쁜 점, 그래서 어떻게 정하는지 */
  low: Pair
  high: Pair
  so: string
  /** 불합격을 고쳤을 때의 이유 */
  raised?: Fixed
  lowered?: Fixed
}
/** 단위의 뜻. 처음 나오는 장면에서만 눌러 볼 수 있어요 */
export const units: Record<string, string> = {
  nm: '1 nm는 10억분의 1 m예요. 머리카락 굵기가 수만 nm예요.',
  mTorr: '압력의 단위예요. 15 mTorr는 우리가 숨 쉬는 공기 압력의 약 5만분의 1이에요.',
  W: '전력의 단위예요. 가정용 전자레인지가 약 1,000 W예요.',
  sccm: '1분에 흐르는 기체의 양이에요. 0 °C, 1기압일 때의 부피(cm³)로 세요.',
  선택비: '산화막이 지킬 막보다 몇 배 빨리 깎이는지예요. 20이면 산화막 20 nm를 깎는 동안 실리콘은 1 nm만 깎여요.',
}
const step5 = ['아주 낮음', '낮음', '기준', '높음', '아주 높음']
export const knobs: KnobText[] = [
  {
    id: 'p', name: '압력', what: '챔버 안에 기체가 얼마나 빽빽한지예요.', ends: ['낮음', '높음'], words: step5,
    up: ['압력이 높아요', '이온이 기체와 부딪혀 흩어져요', '벽 가운데가 불룩해져요'],
    down: ['압력이 낮아요', '이온은 곧지만 기체가 적어요', '벽은 곧고, 느리게 깎여요'],
    low: ['벽이 곧아요', '반응할 기체가 적어 느려요'],
    high: ['기체가 많아 조금 빨라요', '이온이 흩어져 벽이 불룩해져요'],
    so: '곧게 뚫으려면 압력을 낮게 둬요. 대신 너무 느려지지 않는지 함께 봐요.',
    lowered: ['압력을 낮췄어요', '이온이 곧게 내려와요', '벽 가운데가 곧아졌어요', '벽이 곧아야 금속이 빈틈없이 채워져요.'],
  },
  {
    id: 's', name: '소스 파워', what: '전극판에 거는 높은 주파수의 전력이에요. 플라즈마를 얼마나 진하게 만들지 정해요.', ends: ['낮음', '높음'], words: step5,
    up: ['소스 파워가 높아요', '플라즈마가 진해져 빨리 뚫려요', '남은 시간 동안 실리콘이 더 깎여요'],
    down: ['소스 파워가 낮아요', '깎는 입자가 줄어요', '같은 시간에 덜 깎여요'],
    low: ['실리콘이 덜 깎여요', '느려서 덜 뚫려요'],
    high: ['빨리 뚫려요', '시간이 그대로면 실리콘이 더 깎여요'],
    so: '빨라진 만큼 시간을 줄이면 실리콘을 지킬 수 있어요.',
  },
  {
    id: 'b', name: '바이어스 파워', what: '아래쪽 전극판에 거는 낮은 주파수의 전력이에요. 이온이 때리는 세기를 정해요.', ends: ['낮음', '높음'], words: step5,
    up: ['바이어스가 높아요', '이온이 세게 부딪혀요', '빨리 뚫리고 실리콘도 깎이기 쉬워요'],
    down: ['바이어스가 낮아요', '이온이 약하게 내려와요', '바닥까지 못 뚫어요'],
    low: ['감광막과 실리콘이 덜 닳아요', '힘이 모자라 덜 뚫려요'],
    high: ['곧고 빠르게 뚫려요', '감광막과 실리콘도 깎여요'],
    so: '바닥까지 뚫릴 만큼만 높이고, 그보다 더 높이지 않아요.',
    raised: ['바이어스를 높였어요', '이온이 바닥까지 닿아요', '작은 구멍도 뚫렸어요', '바닥까지 뚫려야 금속이 아래 실리콘과 이어져요.'],
    lowered: ['바이어스를 낮췄어요', '이온이 덜 세게 부딪혀요', '실리콘이 덜 깎였어요', '실리콘이 멀쩡해야 전류가 새지 않아요.'],
  },
  {
    id: 'o', name: '산소 양', what: '산화막은 불소·탄소 가스가 깎고, 산소는 옆벽 보호막을 얇게 해요. 산소가 보호막을 만드는 실리콘 식각과는 반대예요.', ends: ['적음', '많음'],
    words: ['아주 적음', '적음', '기준', '많음', '아주 많음'],
    up: ['산소가 많아요', '옆벽 보호막이 얇아져요', '벽이 불룩해지고 실리콘도 깎이기 쉬워요'],
    down: ['산소가 적어요', '보호막이 두꺼워져요', '실리콘은 지키지만 바닥이 막히기 쉬워요'],
    low: ['보호막이 실리콘을 지켜요', '너무 쌓이면 식각이 멈춰요'],
    high: ['바닥이 막히지 않아요', '벽이 불룩해지고 실리콘도 깎여요'],
    so: '깎는 일은 불소·탄소 가스가 해요. 산소는 바닥이 막히지 않고 벽도 지켜질 만큼만 섞어요.',
    lowered: ['산소를 줄였어요', '보호막이 다시 두꺼워져요', '벽이 곧고 실리콘도 지켜져요', '벽이 곧아야 금속이 빈틈없이 채워져요.'],
  },
  {
    id: 't', name: '시간', what: '플라즈마를 켜고 깎는 시간이에요.', ends: ['짧음', '긺'],
    words: ['아주 짧음', '짧음', '기준', '긺', '아주 긺'],
    up: ['시간이 길어요', '뚫린 뒤에도 계속 깎여요', '아래 실리콘까지 깎이기 쉬워요'],
    down: ['시간이 짧아요', '다 깎기 전에 멈춰요', '바닥에 산화막이 남아요'],
    low: ['실리콘이 깎이지 않아요', '바닥에 산화막이 남아요'],
    high: ['작은 구멍까지 확실히 뚫려요', '뚫린 뒤 실리콘이 깎여요'],
    so: '다 뚫린 때를 확인하고, 조금만 더 깎은 뒤 멈춰요.',
    raised: ['시간을 늘렸어요', '산화막을 끝까지 깎았어요', '구멍이 모두 뚫렸어요', '바닥까지 뚫려야 금속이 아래 실리콘과 이어져요.'],
  },
]
/* 그림으로 크게 비교하는 것은 건식·습식과 CCP·ICP 둘뿐이에요. 나머지는 field.ts의 한 칸으로 짧게 보여 줘요.
   그림은 tools/etch-compare에서 만든 짧은 영상이에요. 이름표 자리는 그림 안의 비율(0~1) */
export type Clip = 'icp' | 'ccp' | 'dry' | 'wet'
export type Side = { clip: Clip; name: string; full: string; alt: string; tags: [text: string, x: number, y: number][]; rows: [label: string, text: string][] }
export type Versus = { title: string; ask: string; body: string; sides: Side[] }
export const versus: Record<'tool' | 'way', Versus> = {
  way: {
    title: '방법 비교', ask: '깎는 방법에는 무엇이 있을까요?', body: '플라즈마로 깎는 건식과, 약액에 담그는 습식이 있어요. 다 깎인 뒤 벽 모양이 어떻게 다른지 보세요.',
    sides: [
      {
        clip: 'dry', name: '건식 식각', full: '플라즈마로 깎아요', alt: '이온이 곧게 내려와 가림막이 열린 곳만 아래로 깎여요', tags: [['가림막', 0.2, 0.28], ['깎을 막', 0.2, 0.62]],
        rows: [['깎이는 방향', '주로 아래로만 깎여서 벽이 곧아요'], ['쓰는 곳', '작고 촘촘한 회로 모양 만들기']],
      },
      {
        clip: 'wet', name: '습식 식각', full: '약액에 담가 녹여요', alt: '약액이 닿는 곳이 사방으로 깎여서 가림막 아래까지 파여요', tags: [['약액', 0.5, 0.12], ['가림막', 0.2, 0.28], ['깎을 막', 0.13, 0.84]],
        rows: [['깎이는 방향', '사방으로 깎여서 가림막 아래까지 파여요'], ['쓰는 곳', '세정하거나 한 가지 막만 골라 없애기']],
      },
    ],
  },
  tool: {
    title: '장비 비교', ask: '같은 식각인데 왜 장비가 두 가지일까요?', body: '플라즈마를 만드는 방법이 달라서, 잘 깎는 재료도 달라요.',
    sides: [
      {
        clip: 'icp', name: 'ICP', full: '유도 결합 플라즈마', alt: '챔버 위쪽 코일 아래에 플라즈마가 넓게 생겨요', tags: [['코일', 0.5, 0.1], ['플라즈마', 0.5, 0.36], ['웨이퍼', 0.5, 0.76]],
        rows: [['만드는 방법', '위쪽 코일이 플라즈마를 만들어요'], ['주로 깎는 것', '실리콘, 금속'], ['잘 맞는 이유', '플라즈마 진하기와 때리는 세기를 따로 맞추기 쉬워요']],
      },
      {
        clip: 'ccp', name: 'CCP', full: '용량 결합 플라즈마', alt: '마주 보는 두 전극판 사이에 플라즈마가 생기고 이온이 많이 내려와요', tags: [['위쪽 전극판', 0.5, 0.28], ['플라즈마', 0.5, 0.44], ['아래쪽 전극판', 0.5, 0.78]],
        rows: [['만드는 방법', '마주 보는 두 전극판 사이에 만들어요'], ['주로 깎는 것', '산화막, 질화막'], ['잘 맞는 이유', '이온을 세게 때려야 깎이는 막에 잘 맞아요']],
      },
    ],
  },
}
/** 장비 비교 바로 뒤의 확인 문제 */
export const which = {
  ask: '산화막에 깊은 구멍을 뚫어야 해요. 어떤 장비가 더 어울릴까요?',
  answer: 1,
  whys: [
    'ICP는 실리콘과 금속을 깎을 때 주로 써요. 산화막은 이온을 세게 때려야 잘 깎이는 막이에요.',
    '산화막은 원자끼리 단단히 붙어 있어서 이온을 세게 때려야 잘 깎여요. 두 전극판 사이에서 이온을 세게 때리는 CCP가 잘 맞아요.',
  ],
}
/* 조건 바꾸기의 순서: 배우는 방법 → 조건 하나씩 알아보기 → 합격 조건 찾기 → 다섯 조건 함께.
   알아보기는 예상 → 바꿔 보기 → 이유, 찾기는 원인 고르기 → 고치기 → 왜 합격인지.
   한 쪽에서 할 일은 하나뿐이고, 그때 필요한 것만 화면에 보여요 */
export type Step =
  | { kind: 'intro'; ask: string; body: string; list: string[] }
  | { kind: 'try'; knob: Knob; to: number; ask: string; /** 보기와, 예상이 빗나갔을 때 보여 줄 이유 */ guess: [text: string, why: string][]; right: 0 | 1 | 2; go: string }
  | { kind: 'find'; start: Partial<Knobs>; show: Knob[]; ask: string; options: [text: string, why: string][]; answer: number; fix: string; done: string }
  | { kind: 'free'; ask: string; body: string }
export const steps: Step[] = [
  {
    kind: 'intro', ask: '조건을 바꿔 구멍을 합격시켜요', body: '산화막에 구멍을 뚫고 금속을 채우면, 위쪽 회로와 아래 실리콘이 이어져요. 웨이퍼 한 장에는 큰 구멍과 작은 구멍이 함께 있어서, 자리가 다른 구멍 세 개를 모아 그렸어요. 셋 모두 뚫리고 그림 아래 네 가지가 모두 맞으면 합격이에요.',
    list: ['어디가 불합격인지 봐요', '원인이 되는 조건을 골라요', '그 조건을 고치고, 왜 나아졌는지 확인해요'],
  },
  { kind: 'try', knob: 'p', to: 2, ask: '압력을 높이면 벽은 어떻게 될까요?', right: 2, guess: [
      ['더 곧아져요', '곧아지는 것은 압력을 낮출 때예요. 기체와 덜 부딪혀서 이온이 똑바로 내려와요.'],
      ['입구만 넓어져요', '입구는 거의 그대로예요. 흩어진 이온은 벽 가운데에 더 많이 닿아요.'],
      ['가운데가 불룩해져요', '이온이 기체와 부딪혀 비스듬히 들어와요.'],
    ], go: '+ 를 눌러 압력을 25 mTorr까지 높여 보세요.' },
  { kind: 'try', knob: 's', to: 2, ask: '소스 파워를 높이면 실리콘은 어떻게 될까요?', right: 1, guess: [
      ['그대로 남아요', '플라즈마가 진해져 구멍이 일찍 뚫려요. 남은 시간 동안 실리콘이 깎여요.'],
      ['함께 깎여요', '일찍 뚫린 만큼 실리콘이 더 오래 깎여요.'],
      ['보호막이 덮여요', '보호막의 두께는 산소 양으로 맞춰요. 소스 파워는 플라즈마의 진하기를 정해요.'],
    ], go: '+ 를 눌러 소스 파워를 3,000 W까지 높여 보세요.' },
  { kind: 'try', knob: 'b', to: -2, ask: '바이어스를 낮추면 구멍은 어떻게 될까요?', right: 0, guess: [
      ['덜 뚫려요', '이온이 약해져서 천천히 깎여요.'],
      ['더 깊어져요', '깊어지는 것은 바이어스를 높일 때예요. 이온이 더 세게 때려요.'],
      ['입구가 막혀요', '이온이 약해져 천천히 깎일 뿐, 입구는 그대로 열려 있어요.'],
    ], go: '− 를 눌러 바이어스를 1,000 W까지 낮춰 보세요.' },
  { kind: 'try', knob: 'o', to: 2, ask: '산소를 많이 섞으면 벽은 어떻게 될까요?', right: 1, guess: [
      ['더 곧아져요', '산화막을 깎을 때 산소는 보호막을 얇게 해요. 지켜 주던 막이 줄어 옆벽도 깎여요.'],
      ['가운데가 불룩해져요', '보호막이 얇아져 옆벽이 깎여요.'],
      ['보호막이 두꺼워져요', '두꺼워지는 것은 산소를 줄일 때예요. 많이 섞으면 오히려 얇아져요.'],
    ], go: '+ 를 눌러 산소를 28 sccm까지 늘려 보세요.' },
  { kind: 'try', knob: 't', to: -2, ask: '시간을 줄이면 바닥은 어떻게 될까요?', right: 2, guess: [
      ['실리콘이 깎여요', '실리콘은 산화막이 다 뚫린 뒤에 깎여요. 시간이 짧으면 거기까지 못 가요.'],
      ['감광막이 다 닳아요', '감광막은 오래 깎을수록 많이 닳아요. 짧게 깎으면 오히려 많이 남아요.'],
      ['산화막이 남아요', '바닥에 닿기 전에 멈춰요.'],
    ], go: '− 를 눌러 시간을 150초까지 줄여 보세요.' },
  {
    kind: 'find', start: { t: -1 }, show: ['t'], ask: '구멍 바닥이 안 뚫렸어요. 왜 그럴까요?', answer: 0,
    options: [
      ['깎는 시간이 짧았어요', '산화막을 다 깎기 전에 멈췄어요.'],
      ['압력이 너무 높았어요', '그랬다면 벽 가운데가 불룩해요. 지금 벽은 곧아요.'],
      ['바이어스가 너무 높았어요', '그랬다면 더 빨리 뚫렸을 거예요. 지금은 덜 뚫렸어요.'],
    ],
    fix: '시간을 바꿔 합격시켜 보세요', done: '벽이 멀쩡하고 깊이만 모자라면 시간부터 봐요. 다른 조건은 그대로 두고 모자란 만큼만 더 깎을 수 있어요.',
  },
  {
    kind: 'find', start: { p: 2, b: -1 }, show: ['p', 'b'], ask: '벽이 불룩하고 작은 구멍도 남았어요. 산소는 기준 그대로예요. 무엇부터 의심할까요?', answer: 2,
    options: [
      ['옆벽 보호막이 얇았어요', '보잉이라고 늘 보호막 탓은 아니에요. 산소가 기준 그대로라 보호막도 그대로예요.'],
      ['시간이 너무 길었어요', '그랬다면 작은 구멍까지 뚫리고 실리콘이 깎였을 거예요.'],
      ['압력이 너무 높았어요', '이온이 흩어져 벽 가운데를 깎고, 좁은 바닥에는 덜 닿아요.'],
    ],
    fix: '압력부터 고치고, 남은 깊이는 바이어스로 맞춰 보세요', done: '압력은 벽 모양과 작은 구멍에 함께 영향을 줘요. 벽을 먼저 고치고, 모자란 힘은 바이어스로 채웠어요.',
  },
  {
    kind: 'find', start: { o: 2 }, show: ['b', 'o'], ask: '실리콘이 깎이고 벽 가운데도 불룩해요. 감광막은 남아 있어요. 원인은 무엇일까요?', answer: 1,
    options: [
      ['압력이 높고, 시간이 짧았어요', '시간이 짧으면 실리콘까지 깎이지 않아요. 지금은 너무 많이 깎였어요.'],
      ['산소가 너무 많았어요', '보호막이 얇아져서 옆벽과 실리콘이 함께 깎였어요.'],
      ['바이어스가 너무 높았어요', '그랬다면 벽은 거의 곧고, 감광막이 거의 남지 않았을 거예요.'],
    ],
    fix: '산소를 줄여 합격시켜 보세요', done: '불합격이 두 개여도 원인은 하나일 수 있어요. 산소만 줄였는데 벽도 실리콘도 합격이에요.',
  },
  { kind: 'free', ask: '다섯 조건을 함께 바꿔 보세요', body: '조건끼리 서로 영향을 줘요. 하나를 바꾸면 다른 조건의 합격 범위도 달라지는지 보세요. 현장에서는 실험 계획(DOE)을 세워 이 범위를 찾아요.' },
]
/** 이번 웨이퍼의 합격 기준 네 가지. 숫자는 model.ts의 limit과 같아야 해요(테스트에서 확인).
    불합격이면 무엇이 문제인지와 먼저 볼 조건을 알려 줘요 */
export const checks: { id: 'depth' | 'bow' | 'silicon' | 'mask'; name: string; good: string; limit: string; why: string; bad: Partial<Record<Flaw, [state: string, look: Knob[]]>> }[] = [
  { id: 'depth', name: '구멍 깊이', good: '모두 뚫림', limit: '2,000 nm', why: '덜 뚫리면 금속이 실리콘에 닿지 못해요', bad: { under: ['덜 뚫림', ['t', 's']], arde: ['작은 구멍이 남음', ['p', 'b']] } },
  { id: 'bow', name: '불룩한 벽', good: '곧음', limit: '10 nm 이하', why: '불룩하면 금속 속이 비어요', bad: { bow: ['가운데가 불룩함', ['o', 'p']] } },
  { id: 'silicon', name: '깎인 실리콘', good: '조금', limit: '50 nm 이하', why: '많이 깎이면 전류가 샐 수 있어요', bad: { silicon: ['너무 깎임', ['b', 't', 'o']] } },
  { id: 'mask', name: '남은 감광막', good: '충분함', limit: '60 nm 이상', why: '다 닳으면 지켜야 할 산화막까지 깎여요', bad: { mask: ['모자람', ['b', 't']] } },
]
/** 이름표와 굵은 핵심, 그 아래 짧은 이유 */
export type Fact = [label: string, key: string, sub: string]
/** 가능한 원인 하나: 원인 · 가려내는 단서 · 그림에서 볼 곳. 원인을 누르면 그림이 그 원인의 모양으로 바뀌어요.
    film은 옆벽 보호막, path는 이온이 지나는 길을 함께 그려요 */
export type Cause = Wafer & { cause: string; clue: string; see: string; film?: boolean; path?: 'mask' | 'ion' }
/** 불량 카드: 모양(mean) → 가능한 원인 → 가려내는 단서 → 먼저 확인할 것(first).
    mean은 한 줄 뜻('…모양'으로 끝나요), word는 이름의 뜻과 그대로 두면 생기는 일 */
export type Card<C> = { name: string; short?: string; mean: string; word: string; causes: C[]; first: [key: string, sub: string] }
export const flaws: (Card<Cause> & { id: Flaw })[] = [
  {
    id: 'under', name: '덜 뚫림', mean: '바닥까지 못 뚫고 멈춘 모양', word: '현장에서는 언더 에치(under etch)라고도 해요. 그대로 두면 금속이 실리콘에 닿지 못해요.',
    causes: [
      { cause: '깎는 시간이 짧았어요', clue: '기록된 식각 시간이 기준보다 짧아요', see: '벽은 곧은데 깊이만 모자라요', knobs: { t: -2 } },
      { cause: '식각이 느려졌어요', clue: '시간은 기준과 같은데 깊이가 모자라요', see: '플라즈마가 약해 덜 깎인 모습이에요', knobs: { s: -2 } },
      { cause: '바닥에 보호막이 쌓였어요', clue: '시간을 늘려도 깊이가 거의 그대로예요', see: '벽과 바닥을 보호막이 두껍게 덮었어요', knobs: { o: -2 }, film: true },
    ],
    first: ['장비 기록의 식각 시간', '시간이 기준과 같다면 단면에서 바닥의 보호막을 봐요'],
  },
  {
    id: 'bow', name: '보잉', mean: '입구는 거의 그대로인데 벽 가운데가 불룩한 모양', word: '활(bow)처럼 휘었다는 뜻이에요. 그대로 두면 금속을 채울 때 속이 비어요.',
    causes: [
      { cause: '감광막 벽에서 이온이 튀었어요', clue: '감광막 모서리가 비스듬히 닳았어요', see: '닳은 모서리에 부딪힌 이온이 옆벽을 때려요', knobs: { b: 1 }, worn: 0.4, path: 'mask' },
      { cause: '옆벽 보호막이 얇았어요', clue: '감광막은 멀쩡하고 산소 기록이 높아요', see: '옆벽의 보호막이 거의 안 보여요', knobs: { o: 1.5 }, film: true },
      { cause: '이온이 비스듬히 들어왔어요', clue: '감광막은 멀쩡하고 압력 기록이 높아요', see: '기체와 부딪혀 기울어진 이온이 벽에 닿아요', knobs: { p: 2 }, path: 'ion' },
    ],
    first: ['단면에서 감광막 모서리', '닳지 않았다면 산소와 압력 기록을 차례로 봐요'],
  },
  {
    id: 'silicon', name: '아래층 깎임', mean: '뚫린 뒤 아래 실리콘까지 파인 모양', word: '리세스(recess)라고도 해요. 그대로 두면 전기가 흐르는 자리가 다쳐 전류가 샐 수 있어요.',
    causes: [
      { cause: '너무 오래 깎았어요', clue: '기록된 식각 시간이 기준보다 길어요', see: '벽은 곧은데 실리콘이 파였어요', knobs: { t: 2 } },
      { cause: '이온이 너무 셌어요', clue: '바이어스 기록이 높고 감광막도 얇아요', see: '감광막이 거의 다 닳았어요', knobs: { b: 2 } },
      { cause: '보호막이 얇았어요', clue: '산소 기록이 높고 벽도 불룩해요', see: '실리콘과 옆벽이 함께 깎였어요', knobs: { o: 2 }, film: true },
    ],
    first: ['단면에 남은 감광막과 벽', '그다음 장비 기록에서 바이어스, 시간, 산소를 봐요'],
  },
  {
    id: 'arde', name: '작은 구멍만 덜 뚫림', short: '작은 구멍만', mean: '큰 구멍은 뚫렸는데 작은 구멍만 남은 모양', word: 'ARDE라고 해요. 좁고 깊을수록 느리게 깎인다는 뜻이에요. 큰 구멍은 정상이라 놓치기 쉬워요.',
    causes: [
      { cause: '좁아서 바닥에 덜 닿았어요', clue: '구멍이 작을수록 더 얕아요', see: '조건은 기준인데 좁은 구멍만 얕아요', knobs: {}, fine: 1.9 },
      { cause: '이온이 흩어졌어요', clue: '압력 기록이 높아요', see: '기울어진 이온은 좁은 바닥까지 못 가요', knobs: { p: 1 }, fine: 1.6 },
      { cause: '좁은 바닥에 보호막이 쌓였어요', clue: '산소 기록이 낮아요', see: '보호막이 두꺼워 좁은 구멍부터 막혀요', knobs: { o: -1 }, fine: 1.6, film: true },
    ],
    first: ['큰 구멍과 작은 구멍의 깊이', '단면에서 나란히 비교한 뒤 압력과 산소 기록을 봐요'],
  },
]
/** 언더컷은 실리콘을 깎는 ICP 쪽 불량으로 배워요 */
export const undercut: Card<{ cause: string; clue: string; see: string; gas: Partial<Gas>; film?: boolean }> = {
  name: '언더컷', mean: '감광막 바로 아래가 옆으로 파인 모양', word: '아래(under)가 깎였다(cut)는 뜻이에요. 그대로 두면 회로가 가늘어지거나 옆 홈과 붙어요.',
  causes: [
    { cause: '불소가 옆벽도 깎았어요', clue: 'SF₆ 비율이 기준보다 높아요', see: '감광막 아래가 둥글게 파였어요', gas: { f: 2 } },
    { cause: '옆벽 보호막이 모자랐어요', clue: '산소 기록이 기준보다 낮아요', see: '옆벽을 지키던 보호막이 얇아졌어요', gas: { o: -2 }, film: true },
    { cause: '압력이 높았어요', clue: '압력 기록이 기준보다 높아요', see: '이온이 흩어지고 옆벽에 닿는 입자가 늘었어요', gas: { p: 2 } },
  ],
  first: ['가스 비율 기록', 'SF₆과 산소의 비율을 본 다음 압력을 확인해요'],
}
/** 재료에 따라 산소가 하는 일이 반대예요 */
export const oxygen = '산소가 하는 일은 재료에 따라 반대예요. 실리콘에서는 옆벽에 보호막을 만들고, 산화막에서는 보호막을 얇게 해요.'
export type Tool = 'oes' | 'cd' | 'sem'
/** when·doubt는 왜 재는지 보여 주는 시간 순서 그림에, place는 화면 테두리에 적어요 */
export const tools: { id: Tool; name: string; full: string; ask: string; when: string; doubt: string; place: string; mean: string; word: string; facts: Fact[] }[] = [
  {
    id: 'oes', name: 'OES', full: '플라즈마 빛을 읽는 장치', ask: '언제 끝났나', when: '식각하는 동안', doubt: '지금 멈춰도 될까?', place: '식각 장비 모니터', mean: '다 깎인 때를 빛으로 알아요', word: 'O는 Optical, 빛이에요. 산화막이 다 깎이면 플라즈마 빛이 달라져요.',
    facts: [['언제 써요', '식각하는 동안 계속', '장비가 빛을 읽다가 멈출 때를 정해요'], ['화면 보는 법', '뚝 떨어지면 다 깎인 거예요', '이때를 종점이라고 해요'], ['아쉬운 점', '폭과 모양은 몰라요', '웨이퍼 전체를 합친 신호예요'], ['이 웨이퍼는', '이상 없음', '빛이 제때 떨어졌어요']],
  },
  {
    id: 'cd', name: 'CD-SEM', full: '위에서 폭을 재는 전자현미경', ask: '얼마나 넓나', when: '식각이 끝난 뒤', doubt: '폭이 맞을까?', place: 'CD-SEM 장비 모니터', mean: '위에서 구멍의 폭을 재요', word: 'CD는 꼭 맞춰야 하는 폭, 선폭이에요.',
    facts: [['언제 써요', '식각이 끝난 뒤', '몇 장만 골라 재고, 맞으면 다음 공정으로 보내요'], ['화면 보는 법', '검은 동그라미의 폭을 봐요', '구멍을 위에서 내려다본 거예요'], ['아쉬운 점', '속은 안 보여요', '깊이와 옆벽 모양은 알기 어려워요'], ['이 웨이퍼는', '이상 없음', '윗폭이 기준과 거의 같아요']],
  },
  {
    id: 'sem', name: '단면 SEM', full: '잘라서 옆을 보는 전자현미경', ask: '어떤 모양인가', when: '이상이 의심될 때만', doubt: '속이 잘못됐을까?', place: '분석실 전자현미경 화면', mean: '잘라서 구멍 속 모양을 봐요', word: '단면은 잘라서 본 옆모습이에요.',
    facts: [['언제 써요', '이상이 의심될 때만', '불량 원인을 찾거나 새 조건을 정할 때 잘라 봐요'], ['화면 보는 법', '벽이 곧은지 봐요', '구멍을 옆에서 본 거예요'], ['아쉬운 점', '웨이퍼를 잘라야 해요', '자른 웨이퍼는 다시 못 써요'], ['이 웨이퍼는', '보잉 발견!', '잘라 보고서야 벽이 불룩한 걸 찾았어요']],
  },
]
/** 측정을 배우기 전에: 왜, 언제 재는지 */
export const whyMeasure = {
  ask: '잘 뚫렸는지는 어떻게 확인할까요?',
  mean: '빛은 다 깎인 때만 알려 줘요. 폭과 모양은 따로 재야 해요.',
  word: '머리카락 굵기의 천 분의 일쯤 되는 구멍도 있어서 눈으로는 볼 수 없어요. 그래서 빛과 전자현미경으로 재요.',
  /** 재는 차례: 언제, 무엇이 궁금하고, 무엇으로 보는지 */
  when: [
    ['식각이 끝난 뒤', '폭과 깊이가 맞을까?', 'CD-SEM과 OCD로 몇 장만 골라 재요'],
    ['이상이 의심될 때만', '속이 잘못됐을까?', '단면 SEM으로 잘라서 속 모양을 봐요'],
  ],
  facts: [['안 재면', '불량인 채로 다음 공정에 가요', '뒤늦게 알면 웨이퍼를 버려야 해요'], ['재면', '바로 멈추거나 조건을 고쳐요', '다음 웨이퍼부터는 제대로 만들 수 있어요']] as Fact[],
}
/** 측정 장면에서 함께 재 보는 웨이퍼 */
export const sample: Partial<Knobs> = { o: 1 }
type Option = [text: string, why: string]
export type Case = {
  flaw: Flaw
  title: string
  /** 증상만 적어요. 원인이 되는 조건이나 기록은 학생이 찾아요 */
  symptom: string
  knobs: Partial<Knobs>
  fine?: number
  worn?: number
  fixed: Partial<Knobs>
  /** 처음부터 잘라 본 단면으로 시작해요 */
  cut?: boolean
  /** 첫 문제를 맞히면 열리는 자료. 그다음부터는 단면과 장비 기록을 함께 봐요 */
  tool: 'log' | 'sem'
  /** 단면에서 함께 읽는 숫자 */
  read?: 'depth' | 'small' | 'mask'
  /** 이번 불량과 상관없는 기록과 그 이유 */
  aside?: [what: string, why: string]
  asks: { q: string; options: Option[]; answer: number }[]
  end: string
}
export const cases: Case[] = [
  {
    flaw: 'under', title: '구멍이 연결되지 않아요', symptom: '전기 검사에서 구멍 대부분이 아래층과 연결되지 않았어요. 윗폭은 기준과 같아요.',
    knobs: { t: -1.4 }, fixed: { t: 0 }, tool: 'log', read: 'depth',
    asks: [
      { q: '가장 먼저 무엇을 볼까요?', answer: 1, options: [
        ['CD-SEM으로 윗폭을 한 번 더 재요', '윗폭은 이미 기준과 같았어요. 바닥이 뚫렸는지는 위에서 보기 어려워요.'],
        ['장비 기록에서 식각 조건을 봐요', '이미 남아 있는 기록이라 바로 볼 수 있고, 웨이퍼를 자르지 않아도 돼요.'],
        ['OES에서 빛이 떨어진 때를 찾아요', '작은 접촉 구멍은 빛 신호가 약해요. 이것만으로는 뚫렸는지 알기 어려워요.'],
      ] },
      { q: '잘라 보니 바닥에 산화막이 남았어요. 장비 기록을 기준과 비교하면, 가장 그럴듯한 원인은?', answer: 0, options: [
        ['깎는 시간이 기준보다 짧았어요', '기준은 270초인데 186초만 깎았어요. 다른 조건은 모두 기준과 같아요.'],
        ['플라즈마가 기준보다 약했어요', '압력과 두 파워가 모두 기준과 같아요. 약해질 이유가 기록에 없어요.'],
        ['보호막이 기준보다 두꺼웠어요', '산소 기록은 기준 그대로예요. 보호막이 더 쌓일 이유가 기록에 없어요.'],
      ] },
      { q: '무엇을 먼저 바꿔 볼까요?', answer: 2, options: [
        ['압력을 낮춰 이온을 곧게 보내요', '벽은 이미 곧아요. 반응할 기체가 줄어 오히려 더 느려져요.'],
        ['산소를 줄여 보호막을 늘려요', '보호막이 늘면 식각이 더 느려지거나 멈출 수 있어요.'],
        ['식각 시간을 270초로 되돌려요', '다른 조건은 그대로 두고, 모자란 만큼만 더 깎을 수 있어요.'],
      ] },
    ],
    end: '식각 시간이 짧아서 산화막이 남았어요. 시간을 기준으로 되돌리니 바닥까지 뚫렸어요.',
  },
  {
    flaw: 'bow', title: '채운 금속 속이 비었어요', symptom: '구멍에 채운 금속 가운데에 빈틈이 생겼어요. 윗폭도 기준보다 조금 넓어요.',
    knobs: { b: 1 }, worn: 0.4, fixed: { b: 0 }, tool: 'sem',
    aside: ['로드 록 펌프 교체', '로드 록은 웨이퍼를 넣고 뺄 때만 써요. 식각하는 챔버의 압력은 기준과 같았어요.'],
    asks: [
      { q: '벽과 감광막 모양을 한 번에 보려면?', answer: 2, options: [
        ['OES 기록에서 빛의 세기를 봐요', '빛은 언제 멈출지 정할 때 봐요. 모양은 알 수 없어요.'],
        ['CD-SEM으로 윗폭을 더 재요', '입구가 넓어진 건 이미 알아요. 벽 가운데는 위에서 보이지 않아요.'],
        ['단면 SEM으로 잘라서 봐요', '웨이퍼를 잘라야 하지만, 벽과 감광막 모서리를 함께 볼 수 있어요.'],
      ] },
      { q: '단면과 장비 기록을 함께 보세요. 벽 가운데가 불룩해진 가장 그럴듯한 원인은?', answer: 0, options: [
        ['닳은 감광막에서 이온이 튀었어요', '감광막 모서리가 비스듬해요. 여기에 부딪힌 이온이 방향을 바꿔 옆벽을 때려요.'],
        ['산소가 많아 보호막이 얇았어요', '산소 기록은 기준 그대로예요. 보호막 탓이라면 감광막 모서리는 멀쩡해요.'],
        ['펌프를 바꿔 챔버 압력이 높아졌어요', '바꾼 것은 로드 록 펌프예요. 식각하는 챔버의 압력 기록은 기준 그대로예요.'],
      ] },
      { q: '무엇을 먼저 바꿔 볼까요?', answer: 1, options: [
        ['산소를 줄여 보호막을 늘려요', '보호막은 원인이 아니었어요. 닳은 모서리에서는 이온이 계속 튀어요.'],
        ['바이어스를 1,800 W로 내려요', '기준보다 높았던 조건이에요. 낮추면 감광막이 덜 닳아 옆으로 튀는 이온이 줄어요.'],
        ['식각 시간을 기준보다 늘려요', '감광막이 더 닳아서 이온이 더 많이 튀어요.'],
      ] },
    ],
    end: '바이어스가 세서 감광막 모서리가 닳았고, 거기서 튄 이온이 벽을 깎았어요. 바이어스를 낮추니 벽이 곧아졌어요.',
  },
  {
    flaw: 'bow', title: '다른 장비에서도 속이 비었어요', symptom: '이번에도 금속 가운데에 빈틈이 있어요. 그런데 윗폭은 기준과 같아요.',
    knobs: { o: 1 }, fixed: { o: 0 }, cut: true, tool: 'sem',
    asks: [
      { q: '지난번과 원인이 같은지 보려고 잘랐어요. 단면에서 어디를 볼까요?', answer: 0, options: [
        ['감광막 모서리가 닳았는지 봐요', '벽 모양이 같아도 감광막 모서리가 다르면 원인도 달라요.'],
        ['아래 실리콘이 얼마나 파였는지 봐요', '얼마나 더 깎였는지는 알 수 있지만, 벽이 불룩한 원인은 나뉘지 않아요.'],
        ['큰 구멍이 작은 구멍보다 깊은지 봐요', '깊이 차이는 덜 뚫렸을 때 볼 곳이에요. 벽이 불룩한 원인은 알기 어려워요.'],
      ] },
      { q: '단면과 장비 기록을 함께 보세요. 이번에 벽이 불룩해진 가장 그럴듯한 원인은?', answer: 1, options: [
        ['닳은 감광막에서 이온이 튀었어요', '그랬다면 감광막 모서리가 비스듬히 닳아 있어요. 지금은 멀쩡해요.'],
        ['산소가 많아 보호막이 얇았어요', '산소 기록이 높아요. 보호막이 얇으면 이온과 반응 입자가 벽을 깎아요.'],
        ['압력이 높아 이온이 흩어졌어요', '압력 기록은 기준 그대로예요. 이온은 곧게 들어왔어요.'],
      ] },
      { q: '무엇을 먼저 바꿔 볼까요?', answer: 2, options: [
        ['바이어스를 낮춰 이온을 약하게 해요', '감광막은 멀쩡해요. 얇은 보호막이 그대로라 벽은 계속 깎여요.'],
        ['압력을 높여 기체를 늘려요', '이온이 더 흩어져 옆벽에 더 많이 부딪혀요.'],
        ['산소를 줄여 보호막을 되살려요', '옆벽에 보호막이 다시 생겨 가운데가 덜 깎여요.'],
      ] },
    ],
    end: '모양은 지난번과 같은 보잉이지만 원인은 달랐어요. 산소를 줄여 보호막을 되살리니 벽이 곧아졌어요.',
  },
  {
    flaw: 'silicon', title: '새는 전류가 늘었어요', symptom: '전기 검사에서 새는 전류가 커졌어요. 윗폭은 기준과 같아요.',
    knobs: { b: 2 }, fixed: { b: 0 }, cut: true, tool: 'sem', read: 'mask',
    asks: [
      { q: '잘라 보니 아래 실리콘이 많이 파였어요. 원인을 좁히려면 단면에서 어디를 함께 볼까요?', answer: 1, options: [
        ['구멍의 윗폭이 얼마나 넓은지 봐요', '윗폭은 이미 기준과 같았어요. 새로 알 수 있는 것이 없어요.'],
        ['감광막이 얼마나 남았는지 봐요', '이온이 너무 셌다면 감광막도 거의 다 닳아요. 장비 기록과 함께 보면 원인이 좁혀져요.'],
        ['작은 구멍까지 모두 뚫렸는지 봐요', '덜 뚫렸을 때 볼 곳이에요. 지금은 너무 많이 깎였어요.'],
      ] },
      { q: '단면과 장비 기록을 함께 보세요. 실리콘이 많이 파인 가장 그럴듯한 원인은?', answer: 2, options: [
        ['기준보다 시간이 길어 오래 깎았어요', '식각 시간은 기준과 같아요. 오래 깎은 것이 아니에요.'],
        ['산소가 많아 옆벽 보호막이 얇았어요', '산소 기록은 기준 그대로예요. 보호막 탓이라면 벽도 불룩했을 거예요.'],
        ['바이어스가 높아 이온이 너무 셌어요', '감광막이 거의 안 남았고 바이어스도 높아요. 이온이 세면 감광막과 실리콘도 잘 깎여 선택비가 낮아져요.'],
      ] },
      { q: '무엇을 먼저 바꿔 볼까요?', answer: 0, options: [
        ['바이어스를 1,800 W로 내려요', '선택비가 돌아와서 감광막과 실리콘이 덜 깎여요.'],
        ['소스 파워를 높여 빨리 끝내요', '구멍이 더 일찍 뚫려요. 시간을 그대로 두면 실리콘이 더 깎여요.'],
        ['산소를 더 섞어 보호막을 없애요', '실리콘을 지키던 보호막이 사라져 더 많이 깎여요.'],
      ] },
    ],
    end: '바이어스가 세서 감광막과 실리콘이 함께 많이 깎였어요. 바이어스를 낮추니 실리콘이 거의 그대로예요.',
  },
  {
    flaw: 'arde', title: '작은 구멍만 연결되지 않아요', symptom: '새 제품에는 더 작은 구멍이 섞여 있어요. 큰 구멍은 연결되는데 작은 구멍만 안 돼요.',
    knobs: {}, fine: 1.7, fixed: { p: -1 }, tool: 'sem', read: 'small',
    asks: [
      { q: '작은 구멍이 어디까지 깎였는지 보려면?', answer: 2, options: [
        ['OES에서 빛이 떨어진 때를 찾아요', '빛은 웨이퍼 전체를 합친 신호예요. 작은 구멍은 넓이가 아주 좁아서, 남아 있어도 빛에 잘 드러나지 않아요.'],
        ['CD-SEM으로 작은 구멍의 윗폭을 재요', '폭은 알 수 있지만 바닥까지 갔는지는 알기 어려워요.'],
        ['단면 SEM으로 큰 구멍과 나란히 봐요', '두 구멍의 깊이를 한 번에 비교할 수 있어요.'],
      ] },
      { q: '단면과 장비 기록을 함께 보세요. 왜 작은 구멍만 얕을까요?', answer: 1, options: [
        ['압력이 높아서 이온이 흩어졌어요', '압력 기록은 기준 그대로예요. 이온은 곧게 들어왔어요.'],
        ['좁은 바닥까지 입자가 덜 닿았어요', '조건은 모두 기준이에요. 폭에 비해 깊을수록 이온과 반응 입자가 들어가기도, 찌꺼기가 나오기도 어려워요.'],
        ['산소가 적어서 바닥이 먼저 막혔어요', '산소 기록은 기준 그대로예요. 보호막이 평소보다 더 쌓일 이유가 기록에 없어요.'],
      ] },
      { q: '두 구멍의 깊이 차이를 줄이려면 무엇을 먼저 바꿔 볼까요?', answer: 0, options: [
        ['압력을 기준보다 조금 낮춰요', '이온이 곧게 내려와 좁은 바닥까지 더 잘 닿아요. 너무 낮추면 느려지니 조금만 낮춰요.'],
        ['식각 시간만 기준보다 크게 늘려요', '작은 구멍은 뚫려도 차이는 그대로예요. 그동안 큰 구멍 아래 실리콘이 깎여요.'],
        ['압력을 기준보다 조금 높여요', '이온이 더 흩어져 좁은 바닥에 덜 닿아요. 차이가 더 커져요.'],
      ] },
    ],
    end: '좁은 구멍은 바닥까지 입자가 덜 닿아요. 압력을 조금 낮추니 둘 다 뚫렸어요.',
  },
]
/** 풀이 예시. 뒤의 문제와 답이 겹치지 않게 소스 파워가 낮았던 상황으로 했어요. 숫자는 model.ts와 같아요(테스트에서 확인) */
export const example: { knobs: Partial<Knobs>; off: Knob; ask: string; body: string; steps: Fact[] } = {
  knobs: { s: -2 },
  off: 's',
  ask: '엔지니어는 어떤 순서로 좁혀 갈까요?',
  body: '문제를 풀기 전에 순서부터 봐요. 전기 검사에서 구멍이 연결되지 않은 웨이퍼예요.',
  steps: [
    ['증상', '폭은 맞는데 연결이 안 돼요', '윗폭은 기준과 같았어요. 그래서 깊이부터 의심해요'],
    ['볼 기록', '장비 기록을 기준과 견줘요', '소스 파워만 1,400 W로 낮고, 식각 시간을 비롯한 나머지는 기준과 같아요'],
    ['원인', '플라즈마가 약해 느리게 깎였어요', '잘라 보니 벽은 곧은데 깊이만 모자라요. 같은 270초 동안 덜 깎인 거예요'],
    ['바꿀 조건', '소스 파워를 2,200 W로 되돌려요', '달라진 조건 하나만 바꾸고, 다시 재서 확인해요'],
  ],
}
export const wrap = {
  ask: '보잉은 왜 생기고, 무엇부터 확인할까요?',
  answer: '감광막 벽에서 튄 이온, 얇은 옆벽 보호막, 비스듬히 들어온 이온 때문에 생길 수 있어요. 먼저 단면에서 감광막 모서리를 보고, 멀쩡하면 산소와 압력 기록을 확인할게요.',
}
export const sources = [
  ['ICP와 CCP 식각 장비 (디일렉)', 'https://www.thelec.kr/news/articleView.html?idxno=12141'],
  ['감광막으로 뚫을 수 있는 깊이 (US 7,589,024)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7589024'],
  ['폴리실리콘을 깎는 가스 (US 5,242,536)', 'https://patents.justia.com/patent/5242536'],
  ['접촉 구멍의 식각 종점 (US 6,677,246)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6677246'],
  ['깎는 넓이가 좁으면 빛 대신 시간으로 멈추는 이유 (US 6,306,755)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6306755'],
  ['깎는 넓이에 따라 달라지는 OES 신호 (US 6,930,049)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6930049'],
  ['라인에서 쓰는 CD-SEM과 OCD (Semiconductor Engineering)', 'https://semiengineering.com/3d-metrology-meets-its-match-in-3d-chips-and-packages'],
  ['웨이퍼를 잘라서 보는 단면 SEM (US 7,760,360)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7760360'],
  ['실험 계획(DOE)이란 (NIST)', 'https://itl.nist.gov/div898/handbook/pri/section1/pri11.htm'],
  ['접촉 구멍을 포토 뒤보다 좁게 만드는 식각 (US 7,319,067)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7319067'],
  ['감광막을 없앤 뒤에 식각 뒤 폭 재기 (US 6,625,497)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6625497'],
  ['포토 뒤 폭(ADI)과 식각 뒤 폭(AEI)의 차이 (US 7,306,746)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7306746'],
  ['접촉 구멍의 식각 뒤 폭 관리 (US 7,378,341)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7378341'],
  ['애싱 뒤에 약액으로 한 번 더 씻는 이유 (샌디아 연구소, 1997)', 'https://digital.library.unt.edu/ark:/67531/metadc691361/m2/1/high_res_d/563165.pdf'],
  ['애싱이 필요한 감광막과 약액만으로 되는 감광막 (US 9,875,916)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9875916'],
  ['애싱 대신 약액을 쓰는 이유 (US 7,959,820)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7959820'],
  ['구리가 드러난 곳의 산소 플라즈마 (US 8,268,181)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8268181'],
  ['접촉 구멍의 찌꺼기와 저항 (US 6,838,369)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6838369'],
  ['남은 찌꺼기 때문에 비어 버린 구멍 (ECS)', 'https://www.electrochem.org/dl/ma/203/pdfs/0751.pdf'],
  ['텅스텐으로 채우는 접촉 구멍 (US 5,591,672)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5591672'],
  ['양산 라인의 CD-SEM·OCD 측정 (게이트 측정 논문)', 'https://www.researchgate.net/publication/253106226_Enabling_accurate_gate_profile_control_with_inline_3D-AFM'],
  ['넓이가 작은 접촉 구멍의 종점 검출 (MIT, 2002)', 'https://mtlsites.mit.edu/researchgroups/Metrology/PAPERS/ECS02-Endpoint-Goodlin.pdf'],
  ['포커스 링이 닳으면 가장자리가 달라져요 (US 11,404,249)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11404249'],
  ['이상 로트가 함께 지나온 장비 찾기 (IEEE)', 'https://ieeexplore.ieee.org/abstract/document/1001604/'],
  ['관리도 보는 규칙 (NIST)', 'https://itl.nist.gov/div898/handbook/pmc/section3/pmc32.htm'],
  ['불소·탄소 가스와 산소를 쓰는 산화막 식각 논문 (Nanomaterials, 2022)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9658225'],
  ['텍사스대 플라즈마 식각 강의 1일차 (램리서치 강사, 2017)', 'https://willson.cm.utexas.edu/Teaching/LithoClass2017/Files/Introduction%20to%20Plasma%20Etching_Lecture_101917_Day1_Sntzd.pdf'],
  ['텍사스대 플라즈마 식각 강의 2일차 (램리서치 강사, 2017)', 'https://willson.cm.utexas.edu/Teaching/LithoClass2017/Files/Introduction%20to%20Plasma%20Etching_Lecture_102417_Day2_sntzd.pdf'],
  ['MIT 6.152J 17강 (2005)', 'https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/59b9f31d836355a3380aa156925508bc_lecture17.pdf'],
  ['CCP와 ICP 식각 비교 (semirai)', 'https://semirai.com/en/compare/icp-vs-ccp'],
  ['기준 조건으로 쓴 C₄F₆ 산화막 식각 레시피 (도쿄일렉트론·제온, US 7,655,572)', 'https://patents.google.com/patent/US7655572B2/en'],
  ['C₄F₆ 산화막 식각과 실리콘 선택비 (US 6,362,109)', 'https://patents.google.com/patent/US6362109B1/en'],
  ['감광막·SiON·탄소막을 겹친 깊은 구멍 식각 (AVS, 2011)', 'https://www2.avs.org/symposium2011/Papers/Paper_PS-ThP14.html'],
  ['CCP 산화막 식각 (성균관대, 2011)', 'https://spl.skku.ac.kr/_res/pnpl/etc/2011-10.pdf'],
  ['건식·습식 식각 칼럼 (SK하이닉스 뉴스룸)', 'https://news.skhynix.co.kr/post/etching-pattern-down'],
  ['산화막 깊은 구멍 식각과 보잉 (미시간대, JVST A, 2019)', 'https://cpseg.eecs.umich.edu/pub/articles/JVSTA_37_031304_2019.pdf'],
  ['감광막 모양과 보잉 (JJAP, 2009)', 'https://doi.org/10.1143/JJAP.48.08HE01'],
  ['C₄F₆과 C₄F₈ 산화막 식각 비교 (성균관대, 2007)', 'https://pure.skku.edu/en/publications/comparison-of-etching-characteristics-of-siosub2sub-with-arf-phot/'],
  ['C₄F₆ 깊은 구멍 식각 (아주대·하이닉스)', 'https://www.electrochem.org/dl/ma/206/pdfs/0925.pdf'],
  ['HBr·Cl₂·SF₆의 옆방향 식각 속도 (US 6,995,093)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6995093'],
  ['SF₆ 실리콘 식각과 산소 보호막 (US 8,598,037)', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8598037'],
  ['바이어스 전압이 감광막 식각에 미치는 영향 (서울대, 2006)', 'https://koreascience.or.kr/article/JAKO200610103448060.page?lang=ko'],
  ['식각공정 모니터링 기술 연구 (대전대, 2024)', 'https://koreascience.kr/article/JAKO202422057651595.pdf'],
]
