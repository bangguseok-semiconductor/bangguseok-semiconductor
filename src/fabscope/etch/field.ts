/* "현업에서는" 한 칸. 그 내용을 배우는 장면의 맨 아래에 늘 같은 모양으로 붙어요.
   문장마다 자료 두 개 이상(src)이 있어야 해요. 테스트에서 확인해요 */
export type FieldId = 'way' | 'tool' | 'mask' | 'ox' | 'gauge' | 'stop' | 'si' | 'strip' | 'order'
const us = (n: string) => `https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/${n}`
export const fields: Record<FieldId, { text: string; why: string; src: string[] }> = {
  way: {
    text: '작은 회로 모양은 건식으로 만들어요. 습식은 세정하거나 한 가지 막만 골라 없앨 때 써요.',
    why: '옆으로 깎이면 촘촘한 회로끼리 붙어 버리기 때문이에요.',
    src: ['https://news.skhynix.co.kr/post/etching-pattern-down', 'https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/59b9f31d836355a3380aa156925508bc_lecture17.pdf'],
  },
  tool: {
    text: '산화막은 주로 CCP, 실리콘과 금속은 주로 ICP로 깎아요. 그래서 둘 다 써요.',
    why: '산화막은 원자끼리 강하게 묶여 있어서, 센 이온으로 때려야 끊어져요. 라인에서 본 장비는 실리콘을 깎는 ICP예요. 여기서는 산화막에 구멍을 뚫으니 CCP로 배워요.',
    src: ['https://semirai.com/en/compare/icp-vs-ccp', 'https://www.thelec.kr/news/articleView.html?idxno=12141'],
  },
  mask: {
    text: '얕은 구멍은 감광막만으로도 깎아요. 깊은 구멍은 감광막 아래에 탄소막을 함께 깔아요.',
    why: '감광막은 두껍게 바르면 작은 모양을 만들기 어려워요. 탄소막은 이온에 더 오래 버텨요.',
    src: ['https://www2.avs.org/symposium2011/Papers/Paper_PS-ThP14.html', us('7589024')],
  },
  ox: {
    text: '산화막을 깎는 가스는 C₄F₈과 C₄F₆을 둘 다 써요. 산소를 함께 섞어 보호막 두께를 맞춰요.',
    why: 'C₄F₆이 보호막을 더 두껍게 쌓는 편이에요. 섞는 가스에 따라 결과가 달라서, 어느 한쪽이 늘 더 좋지는 않아요.',
    src: ['https://pure.skku.edu/en/publications/comparison-of-etching-characteristics-of-siosub2sub-with-arf-phot/', 'https://www.electrochem.org/dl/ma/206/pdfs/0925.pdf'],
  },
  gauge: {
    text: '라인에서는 주로 CD-SEM과 OCD로 재고, 단면 SEM은 원인을 분석할 때 써요.',
    why: 'CD-SEM은 위에서 폭을, OCD는 빛으로 깊이까지 재요. 둘 다 웨이퍼를 자르지 않아서 다음 공정으로 보낼 수 있어요.',
    src: ['https://semiengineering.com/3d-metrology-meets-its-match-in-3d-chips-and-packages', 'https://www.researchgate.net/publication/253106226_Enabling_accurate_gate_profile_control_with_inline_3D-AFM', us('7760360')],
  },
  stop: {
    text: '빛 신호가 뚜렷하면 OES로 멈춰요. 작은 접촉 구멍처럼 신호가 약하면 정한 시간을 함께 써요.',
    why: '접촉 구멍은 깎는 넓이가 웨이퍼의 2%도 안 될 때가 많아요. 그래서 산화막이 다 뚫려도 빛이 조금만 달라져요.',
    src: [us('6306755'), us('6930049'), 'https://mtlsites.mit.edu/researchgroups/Metrology/PAPERS/ECS02-Endpoint-Goodlin.pdf', us('6677246')],
  },
  si: {
    text: '게이트처럼 모양이 중요한 실리콘은 HBr과 Cl₂로 깎아요. SF₆은 빠르지만 옆으로도 깎여서, 옆벽을 지키는 가스를 함께 섞어요.',
    why: '게이트의 폭이 달라지면 트랜지스터 성능도 달라져요. 라인의 식각기는 SF₆에 산소를 섞어 옆벽을 지켜요.',
    src: [us('6995093'), 'https://patents.justia.com/patent/5242536', us('8598037')],
  },
  strip: {
    text: '단단해진 감광막은 애싱(산소 플라즈마로 태우기)으로 없애고, 남은 찌꺼기는 약액으로 씻어요. 많이 굳지 않은 감광막은 약액만으로도 없애요.',
    why: '이온을 많이 맞은 감광막은 겉이 딱딱해져서 약액이 스며들기 어려워요. 구리가 드러난 곳에서는 산소를 뺀 플라즈마를 쓰기도 해요.',
    src: ['https://digital.library.unt.edu/ark:/67531/metadc691361/m2/1/high_res_d/563165.pdf', us('9875916'), us('8268181')],
  },
  order: {
    text: '새 조건을 찾을 때는 실험 계획(DOE)을, 양산 중 이상은 관리도(SPC)와 장비 기록부터 봐요.',
    why: 'DOE는 여러 조건을 계획대로 바꿔 가며 실험해요. 양산 중에는 조건을 함부로 바꿀 수 없어서, 이미 쌓인 기록에서 무엇이 달라졌는지 찾아요.',
    src: ['https://itl.nist.gov/div898/handbook/pri/section1/pri11.htm', 'https://itl.nist.gov/div898/handbook/pmc/section3/pmc32.htm', 'https://ieeexplore.ieee.org/abstract/document/1001604/'],
  },
}
/** 한 장 정리: 언제 무엇을 쓰나. 위의 칸들과 같은 내용이에요 */
export const sheet: { pick: string; rows: [name: string, when: string][] }[] = [
  { pick: '방법', rows: [['건식', '작고 촘촘한 회로 모양'], ['습식', '세정, 한 가지 막만 없애기']] },
  { pick: '장비', rows: [['CCP', '산화막, 질화막'], ['ICP', '실리콘, 금속']] },
  { pick: '가림막', rows: [['감광막', '얕은 구멍'], ['감광막 + 탄소막', '깊은 구멍']] },
  { pick: '산화막 가스', rows: [['C₄F₈', '보호막이 얇게 쌓이는 편'], ['C₄F₆', '보호막이 두껍게 쌓이는 편']] },
  { pick: '실리콘 가스', rows: [['HBr·Cl₂', '게이트처럼 모양이 중요할 때'], ['SF₆', '빠르게 깎을 때. 옆벽을 지키는 가스와 함께']] },
  { pick: '멈추는 때', rows: [['OES', '빛 신호가 뚜렷할 때'], ['정한 시간', '신호가 약한 작은 접촉 구멍']] },
  { pick: '측정', rows: [['CD-SEM, OCD', '식각이 끝난 로트 확인'], ['단면 SEM', '원인 분석']] },
  { pick: '감광막 제거', rows: [['애싱 + 약액', '이온을 맞아 단단해진 감광막'], ['약액', '많이 굳지 않은 감광막']] },
  { pick: '원인 찾기', rows: [['DOE', '새 조건을 찾을 때'], ['SPC, 장비 기록', '양산 중에 이상이 생겼을 때']] },
]
export const sheetNote = '산화막을 깎는 양산용 CCP는 전력을 1,000 W 넘게 걸고, 1분에 수백 nm를 깎아요.'
