import type { Fact, Versus } from './course.ts'
import { spec, signed, BIAS } from './data.ts'
/* 앞뒤 공정: 포토 → 식각 → 감광막 없애기·세정 → 금속 채우기. 단면 그림 하나가 단계마다 바뀌어요.
   포토 학습과 같은 말(감광막, 노광, 현상)을 써요 */
export type Stage = 'photo' | 'etched' | 'bare' | 'dirty' | 'clean' | 'filled' | 'joined'
/** 그림의 모양. mask 감광막 두께, half 구멍 폭의 절반, deep 뚫린 정도, crumb 찌꺼기, metal 채운 금속, over 위에 남은 금속, wire 위쪽 배선, flaw 빈틈.
    폭의 차이는 눈에 보이게 크게 그려요 */
export type Shape = { mask: number; half: number; deep: number; crumb: number; metal: number; over: number; wire: number; flaw: number }
const open: Shape = { mask: 0, half: 44, deep: 1, crumb: 0, metal: 0, over: 0, wire: 0, flaw: 0 }
export const shapeOf: Record<Stage, Shape> = {
  photo: { ...open, mask: 72, half: 56, deep: 0 },
  etched: { ...open, mask: 34, crumb: 0.3 },
  bare: { ...open, crumb: 1 },
  dirty: { ...open, crumb: 1, metal: 1, flaw: 1 },
  clean: open,
  filled: { ...open, metal: 1, over: 1 },
  joined: { ...open, metal: 1, wire: 1 },
}
/** 이번 웨이퍼에서 잰 폭(nm). AEI는 지금까지 배운 구멍의 윗폭과 같아요 */
export const width = { adi: spec.mid - BIAS, aei: spec.mid, bias: BIAS }
export type Scene = { title: string; from: Stage; tabs: [stage: Stage, name: string, note: string][]; ask: string; mean: string; facts: Fact[]; word: string }
export const scenes: Record<'bias' | 'strip' | 'fill', Scene> = {
  bias: {
    title: '포토에서 식각으로', from: 'photo',
    tabs: [
      ['photo', '포토 뒤', '현상이 끝나고 감광막이 열린 폭을 재요'],
      ['etched', '식각 뒤', '점선이 포토 뒤의 폭이에요. 현장에서는 보통 감광막을 없앤 뒤에 재요'],
    ],
    ask: '식각 전과 후에 왜 폭을 두 번 잴까요?',
    mean: '식각할 때 생긴 보호막이 감광막 옆벽에도 쌓여서, 구멍이 조금 좁아지기 때문이에요.',
    facts: [
      ['ADI', `포토 뒤에 잰 폭, ${width.adi} nm`, '현상한 다음(After Development)에 확인한다는 뜻이에요'],
      ['AEI', `식각 뒤에 잰 폭, ${width.aei} nm`, '식각한 다음(After Etch)에 확인한다는 뜻이에요'],
      ['식각 바이어스', `AEI − ADI = ${signed(width.bias)}`, `넓어지면 +, 좁아지면 −예요. 좁아질 만큼을 더해 포토에서 ${width.adi} nm로 만들어요`],
    ],
    word: '바이어스 파워와는 다른 말이에요. 바이어스 파워는 이온을 끌어당기는 전력(W)이고, 식각 바이어스는 폭의 차이(nm)예요.',
  },
  strip: {
    title: '감광막 제거와 세정', from: 'etched',
    tabs: [
      ['bare', '감광막 없앤 뒤', '감광막은 없어졌지만 벽과 바닥에 찌꺼기가 남았어요'],
      ['dirty', '안 씻고 채우면', '찌꺼기가 금속과 실리콘 사이를 막고, 속이 비기도 해요'],
      ['clean', '씻은 뒤', '벽과 바닥이 깨끗해요. 이제 금속을 채울 수 있어요'],
    ],
    ask: '구멍을 뚫었으니 바로 금속을 채울까요?',
    mean: '아직이에요. 감광막을 없애고, 남은 찌꺼기까지 씻어 내야 해요.',
    facts: [
      ['찌꺼기는', '식각할 때 생긴 막이에요', '옆벽을 지키던 보호막이 벽과 바닥에 그대로 붙어 있어요'],
      ['남기면', '전기가 잘 안 통해요', '금속이 실리콘에 제대로 닿지 못해 저항이 커지거나 끊겨요'],
      ['그래서', '감광막 제거 → 세정 → 금속', '이 순서를 지켜야 깨끗한 바닥에 금속이 닿아요'],
    ],
    word: '전기 검사에서 구멍이 이어지지 않았다면, 덜 뚫린 것인지 찌꺼기가 남은 것인지도 나눠서 봐야 해요.',
  },
  fill: {
    title: '금속 채우기', from: 'clean',
    tabs: [
      ['filled', '금속을 채운 뒤', '구멍을 가득 채우면 산화막 위에도 금속이 남아요'],
      ['joined', '위쪽 배선까지', '남은 금속을 갈아 내고 배선을 만들어 위아래가 이어졌어요'],
    ],
    ask: '이제 위아래 회로가 이어질까요?',
    mean: '금속을 채우고, 위를 평평하게 간 다음 배선을 만들면 이어져요.',
    facts: [
      ['얇은 막 먼저', '금속이 잘 붙게 해요', '타이타늄과 질화타이타늄을 벽과 바닥에 얇게 깔아요'],
      ['금속 채우기', '주로 텅스텐을 써요', '실리콘까지 내려가는 작고 깊은 구멍을 채울 때예요'],
      ['위를 갈기', 'CMP로 평평하게 만들어요', '위에 남은 금속을 없애야 옆 구멍과 붙지 않아요'],
    ],
    word: '벽이 불룩하면 속이 비고, 덜 뚫리면 이어지지 않아요. 식각에서 모양을 맞춘 이유가 여기에 있어요.',
  },
}
/** 둘 다 쓰는 것: 감광막을 태우거나 녹여서 없애기 */
export const strip: Versus = {
  title: '감광막 없애는 방법', ask: '감광막은 태울까요, 녹일까요?', body: '둘 다 써요. 감광막이 사라진 뒤 벽과 바닥에 무엇이 남는지 비교해 보세요.',
  sides: [
    {
      clip: 'ash', name: '애싱', full: '산소 플라즈마로 태워요', alt: '산소가 내려와 감광막이 위에서부터 얇아지고, 벽과 바닥에는 찌꺼기가 남아요', tags: [['산소', 0.5, 0.08], ['찌꺼기', 0.75, 0.66], ['산화막', 0.13, 0.64]],
      rows: [['없애는 방법', '감광막의 탄소가 산소와 만나 기체로 날아가요'], ['잘 맞는 때', '식각이나 이온주입으로 겉이 단단해진 감광막'], ['조심할 점', '찌꺼기가 남아서 약액으로 한 번 더 씻어요']],
    },
    {
      clip: 'soak', name: '습식 제거', full: '약액에 녹여요', alt: '약액 속에서 감광막이 모서리부터 녹고, 벽과 바닥의 찌꺼기도 떨어져 나가요', tags: [['약액', 0.5, 0.08], ['산화막', 0.13, 0.64]],
      rows: [['없애는 방법', '황산과 과산화수소를 섞은 약액 등으로 녹여요'], ['잘 맞는 때', '많이 굳지 않은 감광막, 애싱 뒤에 남은 찌꺼기'], ['조심할 점', '단단하게 굳은 겉은 약액만으로 잘 안 녹아요']],
    },
  ],
  field: '단단해진 감광막은 애싱으로 태우고, 남은 찌꺼기는 약액으로 씻어요. 많이 굳지 않은 감광막은 약액만으로도 없애요.',
  why: '이온을 많이 맞은 감광막은 겉이 딱딱해져서 약액이 스며들기 어려워요. 구리가 드러난 곳에서는 산소가 구리를 상하게 해서, 산소를 뺀 플라즈마를 쓰기도 해요.',
  note: '찌꺼기는 알아보기 쉽게 크게 그렸어요.',
}
/** 확인 문제의 측정 기록. 식각 바이어스는 기준과 같고, 들어올 때부터 넓었어요 */
export const wide = { adi: 163, aei: 158 }
