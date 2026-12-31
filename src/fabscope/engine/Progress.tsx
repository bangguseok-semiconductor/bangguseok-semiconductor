import React from 'react'
import type { Moment } from './sequence.ts'
import { extra, transferLabels } from './sequence.ts'
import { ease, profiles } from './process.ts'
export const lessons = [
  [
    '다결정 실리콘을 석영 도가니에 담습니다. 히터 주변에 열이 모이면서 원료가 액체로 바뀝니다.',
    '결정 방향의 기준이 되는 씨앗이 융액과 만납니다. 접촉한 부분부터 같은 방향의 결정이 자랍니다.',
    '가는 목을 만든 후 인상과 온도를 조절해 지름을 점차 키웁니다. 이 부분을 어깨라고 부릅니다.',
    '직선부의 지름이 일정해야 잘라 낸 웨이퍼의 크기도 일정해집니다. 인상과 회전이 동시에 보입니다.',
    '끝을 가늘게 만들어 분리한 잉곳은 원기둥 형태입니다. 절단과 표면 가공을 거쳐야 회로를 만들 수 있습니다.',
  ],
  [
    '슬롯 사이의 간격은 여러 장의 웨이퍼를 분리하고 기체가 지나갈 공간을 만듭니다.',
    '관을 둘러싼 히터가 반응 공간을 가열합니다. 이 단계와 산소를 넣는 단계를 구별해 보세요.',
    '노출된 실리콘이 산소와 반응합니다. 막의 재료 중 일부가 기판에서 오므로 증착과 성장 방식이 다릅니다.',
    '산화막이 두꺼워질수록 산소가 반응 계면에 도달하는 길이가 늘어납니다. 그림에서는 두께 변화를 확대했습니다.',
    '산소를 치환하고 냉각한 뒤 보트를 내립니다. 산화막은 절연막이나 후속 공정의 보호막으로 사용됩니다.',
  ],
  [
    '감광액을 얇고 균일하게 펴고 용매를 줄입니다. 도포는 노광기와 연결된 트랙에서 담당합니다.',
    '이미 만들어진 층의 기준 마크를 읽습니다. 여러 층의 위치가 어긋나면 접점이 맞지 않을 수 있습니다.',
    '노광된 영역의 화학적 성질이 달라집니다. 감광막이 실제로 제거되는 시점은 현상 단계입니다.',
    '한 번에 투영할 수 있는 면적이 한정돼 있어 다음 필드로 웨이퍼를 이동합니다.',
    '여기서는 양성 감광막을 가정합니다. 남은 부분은 아래층의 일부만 선택적으로 식각하는 마스크가 됩니다.',
  ],
  [
    '진공 로봇이 넘긴 웨이퍼를 리프트 핀에서 정전척으로 옮깁니다. 척은 웨이퍼를 잡고 열을 전달합니다.',
    '각 유로의 질량 유량 제어기와 배기 측 압력 제어 밸브의 역할을 비교하세요.',
    '유도 코일에 연결된 소스 전원이 플라즈마를 유지합니다. 반응성 입자가 생성되는 구간입니다.',
    '기판 측 바이어스는 이온 충돌 에너지에 영향을 줍니다. 마스크 개구부를 통해 아래층에 형상이 전사됩니다.',
    '잔류 기체를 배출하고 척 고정을 해제합니다. 이송실과 압력을 맞춘 후에만 진공 로봇이 회수합니다.',
  ],
  [
    '포크가 물러난 후 리프트 핀이 기판을 받칩니다. 인계 높이와 공정 높이는 서로 다릅니다.',
    '가열 지지대가 기판에 접근합니다. 화면의 %는 모의 이동량이고 전극 간격은 문헌의 단일 조건입니다.',
    '샤워헤드가 반응 기체를 분산합니다. 운반 기체의 유량과 액상 원료의 증기 유량은 구별해야 합니다.',
    '플라즈마가 반응을 돕고 표면에 고체막이 쌓입니다. 색으로 표현한 막 두께는 정량 예측값이 아닙니다.',
    '반응 종료 후 지지대를 낮춥니다. 리프트 핀이 웨이퍼 아래에 포크가 들어갈 공간을 만듭니다.',
  ],
  [
    '과잉 구리막이 있는 웨이퍼를 캐리어에 장착합니다. 연마할 면을 패드에 향하게 합니다.',
    '슬러리는 화학적 반응과 기계적 제거에 관여합니다. 노즐에서 패드로 공급되는 경로를 따라가세요.',
    '정반과 헤드의 상대 운동으로 표면이 패드와 마찰합니다. 하중과 회전은 서로 다른 신호입니다.',
    '홈 위를 덮은 구리는 제거하고 홈 안의 구리는 남깁니다. 배선 사이의 불필요한 연결을 끊습니다.',
    '잔류 입자를 제거하고 건조합니다. 다음 패턴을 형성하려면 평탄한 표면이 필요합니다.',
  ],
  [
    '회로와 배선이 완성된 상태에서 웨이퍼 단위로 검사합니다. 각 칩의 위치를 좌표로 관리합니다.',
    '카메라로 기준점을 읽고 패드와 탐침의 수평 위치를 맞춥니다.',
    '척을 수직 이동해 전기 접점을 만듭니다. 수평 이동 시에는 탐침을 분리합니다.',
    '프로버는 접촉을 담당하고 테스터는 신호를 인가해 응답을 판단합니다. 여기서는 아홉 지점만 시연합니다.',
    '합격과 불량 위치를 기록한 맵은 절단 뒤 선별에 사용됩니다. 검사만으로 웨이퍼의 회로가 바뀌지는 않습니다.',
  ],
  [
    '절단된 웨이퍼를 프레임에 고정합니다. 비전 장치가 양품 다이와 기판의 기준점을 찾습니다.',
    '하부 이젝터와 상부 픽업 툴이 동시에 움직여 얇은 다이를 테이프에서 분리합니다.',
    '기판으로 이동하는 동안 흡착 상태를 유지합니다. 다이가 이동하는 경로를 확인하세요.',
    '정렬 후 기판에 고정합니다. 이 예시는 다이 부착이며 전기 연결은 다음 단계에서 진행합니다.',
    '헤드가 다이를 놓고 다음 위치로 복귀합니다. 이어지는 배선 연결과 봉지를 통해 패키지 형태를 만듭니다.',
  ],
]
const result = [
  '연마 웨이퍼',
  '산화막 형성',
  '감광막 패턴',
  '식각 구조',
  '절연막 증착',
  '배선 완성 웨이퍼',
  '검사 완료 웨이퍼',
  '패키지',
]
const recipe = [
  '성장 → 절단 → 연마',
  '보트 → 열산화 → 냉각',
  '도포 → 노광 → 현상',
  '대기 이송 → 감압 → 식각 → 복압',
  '이온 주입 예시 → 이송 → 증착 → 회수',
  '배선 홈 → 구리 도금 → CMP',
  '정렬 → 접촉 → 판정 맵',
  '절단 → 다이 접합 → 와이어 연결 → 봉지',
]
export const currentTitle = (m: Moment) =>
  m.robot
    ? transferLabels[m.robot.step][0]
    : m.kind === 'process'
      ? profiles[m.k].stages[m.f.step]
      : m.clip.title
export const currentNote = (m: Moment) =>
  m.robot
    ? transferLabels[m.robot.step][1]
    : m.kind === 'process'
      ? profiles[m.k].notes[m.f.step]
      : extra[m.kind as keyof typeof extra][1]
const cells = Array.from({ length: 225 }, (_, i) => [(i % 15) - 7, Math.floor(i / 15) - 7]).filter(
  ([x, y]) => x * x + y * y < 51,
)
function Wafer({
  k = 6,
  split = 0,
  turn = 0,
  done = 0,
  id = 'base',
}: {
  k?: number
  split?: number
  turn?: number
  done?: number
  id?: string
}) {
  const grid = k > 1
  const gap = 12.7 + split * 1.55
  return (
    <g transform={'rotate(' + turn + ')'}>
      <defs>
        <linearGradient id={'si' + id} x2="1" y2=".72">
          {['#9aaff0', '#436795', '#7adaea', '#ba99dc', '#3563a3', '#80c1dd'].map((c, i) => (
            <stop
              key={i}
              offset={i / 5}
              stopColor={k === 0 ? ['#879eae', '#3b5870', '#e0eafb', '#6b869b', '#3f5364', '#b9cbde'][i] : c}
            />
          ))}
        </linearGradient>
      </defs>
      <circle
        r={99}
        fill={'url(#si' + id + ')'}
        stroke="#c8e9ff"
        strokeWidth={2}
        opacity={1 - split * 0.84}
      />
      {grid &&
        cells.map(([x, y], j) => {
          const target = x % 4 === 0 && y % 4 === 0 ? (y / 4 + 1) * 3 + x / 4 + 1 : 0
          const tint =
            target && target <= done
              ? target === 6
                ? '#f47a6d'
                : '#4ae6bb'
              : k === 5
                ? '#dc9f6b'
                : k >= 6
                  ? '#447baa'
                  : k === 4
                    ? '#ab88d2'
                    : k === 3
                      ? '#365576'
                      : '#588cc1'
          return (
            <g key={j} transform={'translate(' + x * gap + ' ' + y * gap + ')'}>
              <rect
                x="-5.85"
                y="-5.85"
                width="11.7"
                height="11.7"
                rx=".5"
                fill={tint}
                opacity={target && target <= done ? 1 : 0.76}
                stroke="#cce9ff"
                strokeWidth=".45"
              />
              {k >= 4 && (
                <path
                  d="M-4 3V-4H1V0H4M-2 4V2H4"
                  stroke={k >= 5 ? '#f5cf8f' : '#c2d6eb'}
                  fill="none"
                  strokeWidth=".8"
                />
              )}
            </g>
          )
        })}
      <path d="M-5 100L0 94L5 100" fill="#162a40" />
    </g>
  )
}
function Package({ u = 1 }: { u?: number }) {
  return (
    <g>
      <rect
        x="-116"
        y="-77"
        width="232"
        height="160"
        rx="9"
        fill="#15574f"
        stroke="#49b99c"
        strokeWidth="3"
      />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i}>
          {[-1, 1].map((d) => (
            <g key={d}>
              <rect x={-96 + i * 17} y={d * 59 - 6} width="7" height="12" rx="2" fill="#f5bd6f" />
              <path
                d={
                  'M' +
                  (-92.5 + i * 17) +
                  ' ' +
                  d * 56 +
                  ' Q' +
                  (-80 + i * 14) +
                  ' ' +
                  d * 19 +
                  ' ' +
                  (-54 + i * 9.8) +
                  ' ' +
                  d * 32
                }
                pathLength={1}
                strokeDasharray={ease(u, 0, 0.55) + ' 1'}
                stroke="#ffcd72"
                strokeWidth="2"
                fill="none"
              />
            </g>
          ))}
        </g>
      ))}
      <rect x="-55" y="-32" width="110" height="64" fill="#3b669d" stroke="#98cff4" strokeWidth="2" />
      <g opacity={ease(u, 0.45, 0.91)}>
        <rect
          x="-109"
          y="-71"
          width="218"
          height="148"
          rx="6"
          fill="#18242e"
          stroke="#6b7c88"
          strokeWidth="3"
        />
        <rect x="-103" y="-65" width="206" height="135" rx="4" fill="#303d4a" />
        <circle cx="-88" cy="-49" r="5" fill="#0f1d2c" />
        <text x="0" y="0" fontSize="22" fill="#e3eaf2">
          FabScope
        </text>
        <text x="0" y="23" fontSize="13" fill="#94b3ce">
          LOT 001
        </text>
      </g>
    </g>
  )
}
export function Supplement({ m, end }: { m: Moment; end: boolean }) {
  const { kind, p } = m
  const l = ease(p, 0.1, 0.81)
  return (
    <div className="phCanvas supplement">
      <svg
        viewBox="0 0 760 360"
        role="img"
        aria-label={end ? '검사 완료 웨이퍼와 패키지' : m.clip.title}
        textAnchor="middle"
        fill="#cbe3f5"
        fontWeight="600"
        fontSize="17"
      >
        {end ? (
          <>
            <g transform="translate(205 162) scale(1.28)">
              <Wafer done={9} id="summary" />
            </g>
            <text x="205" y="327">
              검사 완료 웨이퍼
            </text>
            <path d="M361 162H405L390 150M405 162L390 174" stroke="#65cdff" fill="none" strokeWidth="3" />
            <g transform="translate(562 160) scale(1.24)">
              <Package />
            </g>
            <text x="562" y="327">
              양품 다이로 만든 패키지
            </text>
          </>
        ) : kind === 'slice' ? (
          <>
            <defs>
              <linearGradient id="rod" x2="0" y2="1">
                <stop stopColor="#28465e" />
                <stop offset=".32" stopColor="#c8dbe8" />
                <stop offset=".69" stopColor="#4f6780" />
                <stop offset="1" stopColor="#17293a" />
              </linearGradient>
            </defs>
            <rect x="72" y="84" width="200" height="150" fill="url(#rod)" />
            <ellipse cx="72" cy="159" rx="35" ry="75" fill="#57738e" />
            {Array.from({ length: 7 }, (_, i) => (
              <ellipse
                key={i}
                cx={272 + i * (2 + l * 9)}
                cy="159"
                rx="34"
                ry="75"
                fill="#59738c"
                stroke="#d6e9f7"
                strokeWidth="2"
              />
            ))}
            <path d={'M289 ' + (41 + 220 * ease(p, 0, 0.52)) + 'h70'} stroke="#f1bc75" strokeWidth="4" />
            <g opacity={ease(p, 0.25, 0.6)} transform="translate(551 160) scale(1.22)">
              <Wafer k={0} turn={p * 155} />
              <g opacity={1 - ease(p, 0.69, 0.99)}>
                <rect
                  x="-37"
                  y={-122 + 85 * ease(p, 0.36, 0.69)}
                  width="74"
                  height="62"
                  rx="12"
                  fill="#859cab"
                />
                <rect
                  x="-68"
                  y={-66 + 85 * ease(p, 0.36, 0.69)}
                  width="136"
                  height="18"
                  fill="#d0e4f3"
                  rx="8"
                />
              </g>
            </g>
            <text className="tech" x="198" y="308">
              잉곳 절단
            </text>
            <text className="tech" x="552" y="308">
              평탄화 · 경면 연마
            </text>
          </>
        ) : kind === 'dice' ? (
          <>
            <g transform="translate(380 166) scale(1.36)">
              <Wafer done={9} split={l} id="dice" />
            </g>
            <path
              d={'M206 ' + (23 + 286 * l) + 'h348'}
              stroke="#71f2ff"
              strokeWidth="2"
              opacity={1 - ease(p, 0.78, 0.91)}
            />
            <text className="tech" x="380" y="345">
              양품과 불량 위치를 보존하며 다이 분리
            </text>
          </>
        ) : kind === 'seal' ? (
          <>
            <g transform="translate(380 160) scale(1.65)">
              <Package u={p} />
            </g>
            <text className="tech" x="380" y="333">
              {p < 0.52 ? '본딩 와이어 연결' : '몰딩 · 외부 연결부 보호'}
            </text>
          </>
        ) : (
          <>
            <rect x="95" y="195" width="570" height="93" fill="#697f97" />
            <text x="380" y="268" fill="white">
              {kind === 'implant' ? '실리콘 기판' : '절연막'}
            </text>
            {kind === 'implant' ? (
              <>
                <text className="tech" x="380" y="37">
                  선택적 이온 주입
                </text>
                {[95, 285, 475].map((x) => (
                  <g key={x}>
                    <rect x={x} y="156" width="97" height="39" fill="#c4a3d5" />
                    <rect x={x + 97} y="195" width="93" height="36" fill="#50cef3" opacity={l * 0.6} />
                    {Array.from({ length: 21 }, (_, i) => (
                      <circle
                        key={i}
                        cx={x + 103 + (i % 7) * 12}
                        cy={55 + ((i * 0.37 + p * 3) % 1) * 166}
                        r="3.6"
                        fill="#86f0fa"
                      />
                    ))}
                  </g>
                ))}
                <text x="145" y="139">
                  마스크
                </text>
                <text className="tech" x="385" y="321">
                  열처리로 결정 손상 복구 · 불순물 활성화
                </text>
              </>
            ) : (
              <>
                {Array.from({ length: 5 }, (_, i) => (
                  <g key={i}>
                    <rect x={95 + 114 * i} y="105" width="70" height="93" fill="#8199af" />
                    <path
                      d={'M' + (95 + 114 * i) + ' 105h70v90h44v-90'}
                      fill="none"
                      stroke="#ffc486"
                      strokeWidth={2 + l * 4}
                    />
                    <rect x={166 + 114 * i} y={195 - 92 * l} width="43" height={92 * l} fill="#da8b50" />
                  </g>
                ))}
                <rect
                  x="95"
                  y={104 - 32 * ease(p, 0.64, 1)}
                  width="570"
                  height={32 * ease(p, 0.64, 1)}
                  fill="#ed9d55"
                />
                <text className="tech" x="380" y="47">
                  구리 도금 · 홈을 채운 뒤 표면에 과잉막 형성
                </text>
                <text className="tech" x="380" y="328">
                  다음 단계에서 CMP로 상부 구리 제거
                </text>
              </>
            )}
          </>
        )}
      </svg>
    </div>
  )
}
const more = {
  slice:
    '절단 직후 표면에는 톱 자국과 가공 손상이 남습니다. 연마한 면이 평탄해야 뒤에서 감광막의 두께와 노광 초점을 일정하게 맞추기 쉽습니다.',
  implant:
    '주입할 영역은 마스크가 결정합니다. 이온의 에너지는 침투 깊이에, 단위 면적당 주입량은 들어가는 불순물의 양에 영향을 줍니다. 이 그림은 주입 위치를 강조한 단면입니다.',
  plate:
    '비아는 위아래 배선을 연결하고, 홈은 같은 층의 신호 경로를 만듭니다. 파인 부분을 채운 구리와 표면을 덮은 구리를 구분해 보세요.',
  dice: '다이를 분리해도 점착 테이프가 위치를 유지합니다. 검사 맵의 좌표와 실제 다이의 방향을 맞춰야 양품만 골라 옮길 수 있습니다.',
  seal: '이 예에서는 가느다란 와이어가 전극과 기판을 잇습니다. 봉지재는 다이와 와이어를 감싸 습기와 충격으로부터 보호합니다. 패키지의 전기적 동작은 별도로 검사합니다.',
}
export function Detail({ m, end }: { m: Moment; end: boolean }) {
  const { k, kind, robot: r, f } = m
  return (
    <div className="waferGuide">
      {r ? (
        <>
          <b>웨이퍼 위치　{r.holder}</b>
          <div className="gauge">
            <span>로드 록</span>
            <strong>
              {r.pressure >= 1 ? '대기압' : r.pressure <= 0 ? '진공' : r.out ? '복압 중' : '감압 중'}
            </strong>
          </div>
          <div className="pressure">
            <i style={{ width: r.pressure * 100 + '%' }} />
          </div>
          {['대기 측 도어', '진공 측 게이트', '공정실 밸브'].map((x, i) => {
            const n = [r.atmosphere, r.vacuum, r.chamber][i]
            return (
              <div className="gauge" key={i}>
                <span>{x}</span>
                <strong style={{ color: n > 0 ? '#008270' : '' }}>
                  {n === 0 ? '닫힘' : n === 1 ? '열림' : '이동 중'}
                </strong>
              </div>
            )
          })}
          <p>
            ATM RBT는 대기 측, VTM RBT는 진공 측에서 일합니다. 압력을 바꾸는 동안 로드 록 양쪽 문은 모두
            닫힙니다.
          </p>
        </>
      ) : (
        <>
          <b>{end ? '8개 공정 시연 완료' : currentTitle(m)}</b>
          <div className="chipView">
            <svg viewBox="-135 -104 270 208" textAnchor="middle">
              {end || kind === 'seal' ? (
                <Package u={end ? 1 : m.p} />
              ) : (
                <Wafer
                  k={k}
                  done={k === 6 ? f.done : k === 7 ? 9 : 0}
                  split={kind === 'dice' ? m.p : 0}
                  id="sidebar"
                />
              )}
            </svg>
            <div>
              <small>{end ? '최종 상태' : '공정 목표'}</small>
              <strong>{result[k]}</strong>
              <p>{recipe[k]}</p>
            </div>
          </div>
          <p>
            {end
              ? '전기 검사로 선별한 양품 다이를 분리해 기판에 붙이고, 외부와 연결한 뒤 보호재로 감쌌습니다. 왼쪽은 절단 전 웨이퍼, 오른쪽은 패키징 결과입니다.'
              : kind === 'process'
                ? lessons[k][f.step]
                : more[kind as keyof typeof more]}
          </p>
        </>
      )}
      <div className="gNote">
        {r
          ? '단일 로드 록과 두 로봇으로 단순화한 학습 모델입니다. 막대는 상대 압력을 나타냅니다.'
          : '전체 흐름을 압축한 예입니다. 실제로는 포토·식각·증착 등을 여러 차례 반복합니다.'}
      </div>
    </div>
  )
}
