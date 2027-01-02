import { aux } from './line.ts'
import React, { useState, useEffect, useRef } from 'react'
import { ChevronDown,
  Activity,
  ArrowRight,
  BookOpen,
  Box,
  Check,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  Info,
  Play,
  Search,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react'
import { tools, alias, get, families, floors, steps, utilities } from './data.ts'
import { defaults, type View } from './mesh.ts'
import { wafer, film, reading, detect, series, signals, faults, faultTool } from './sim.ts'
import { Graph } from './FabApp.tsx'
import { Preview } from './Stage.tsx'
const reference = [
  ['PVA TePla', 'CGS 1218 계열 · 초크랄스키 결정 성장', '01 웨이퍼 제조'],
  ['KOKUSAI ELECTRIC', 'QUIXACE 계열 · 배치식 열처리', '02 산화·확산'],
  ['ASML', 'TWINSCAN NXT:2000i · 듀얼 스테이지 DUV', '03 포토'],
  ['Lam Research', 'Kiyo 계열 · 도체 식각', '04 식각'],
  ['Applied Materials', 'Producer BLOk · PECVD', '05 증착'],
  ['EBARA', 'F-REX 계열 · CMP', '06 금속배선 중 평탄화'],
  ['Tokyo Electron', 'Precio 계열 · 웨이퍼 프로버', '07 EDS'],
  ['ASMPT AMICRA', 'CoS · 다이 접합', '08 패키징'],
  ['DISCO', '웨이퍼 연삭과 다이싱', '소재·패키징'],
  ['ASML', 'DUV 렌즈와 EUV 반사 광학계', '노광'],
  ['Tokyo Electron', 'LITHIUS 도포·현상 장비', '포토'],
  ['Lam Research', 'VECTOR 플라즈마 화학 기상 증착 장비군', '증착'],
  ['Axcelis', 'Purion 이온주입 장비군', '이온주입'],
  ['Advantest', 'V93000 SoC 테스트 시스템', '테스트'],
  ['KLA', 'Surfscan 웨이퍼 표면 검사 장비군', '검사'],
  ['EBARA', '건식 진공 펌프', '진공'],
  ['HORIBA', 'SEC-E 질량 유량 제어기', '유량 제어'],
  ['Daifuku', 'Cleanway 천장 운송 시스템', '자동 반송'],
]
const notices = [
  '본 소프트웨어는 공개적으로 확인 가능한 반도체 공학 지식과 독립적으로 설계된 가상 모델을 기반으로 제작된 교육용 시뮬레이터입니다.',
  '본 소프트웨어에 포함된 시설, 설비, 부품, 공정조건, 측정 데이터 및 시뮬레이션 결과는 교육을 목적으로 구성된 가상의 개념적 표현입니다.',
  '특정 반도체 제조기업 또는 장비 제조기업의 실제 사업장, 비공개 설계, 생산조건 및 정비 절차를 재현하는 것을 목적으로 하지 않습니다.',
  '표시되는 제3자 기업명 및 제품명은 관련 기술의 이해를 돕기 위한 사실적 참고 정보이며, 별도의 명시가 없는 한 해당 기업과의 제휴, 후원 또는 인증 관계를 의미하지 않습니다.',
  '본 소프트웨어는 실제 반도체 생산설비의 제어, 정비, 안전 판단 및 양산 공정조건 설정을 대신할 수 없습니다.',
  '제3자 자료는 해당 자료별 이용허락 범위와 라이선스 조건을 준수하여 사용합니다.',
]
type Props = {
  answers: Record<number, number>
  answer: (a: Record<number, number>) => void
  sheet: number
  open: (i: number) => void
  select: (id: string, d?: boolean, cut?: boolean, part?: string) => void
  v: View
  patch: (x: Partial<View>) => void
  lesson: number
  learn: (i: number) => void
  tick: number
  metric: number
  monitor: (i: number) => void
  fault: number
  training: (i: number) => void
  stamp: number
  solved: (code: string, name: string) => void
}
const panelNames = [
  '',
  '공정 학습',
  '이상 진단',
  '데이터 분석',
  '설비 사전',
  '이용 안내',
  '별도 교육 구역',
  '유틸리티 배관',
]
export function Sheets(p: Props) {
  const { sheet: s, open, select, v, patch } = p
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dlg.current?.showModal()
  }, [])
  return (
    <dialog
      ref={dlg}
      aria-label={panelNames[s]}
      onCancel={(e) => {
        e.preventDefault()
        open(0)
      }}
      onClick={(e) => {
        if (e.target === dlg.current) open(0)
      }}
    >
      <div className="modal">
        <h2>
          {panelNames[s]}
          <button className="end" title="닫기" onClick={() => open(0)}>
            <X size={21} />
          </button>
        </h2>
        {s === 1 ? (
          <Lessons {...p} />
        ) : s === 2 ? (
          <Training {...p} />
        ) : s === 3 ? (
          <Data {...p} />
        ) : s === 4 ? (
          <Catalog {...p} />
        ) : s === 5 ? (
          <div className="article">
            <h3>클린룸 관찰과 화질</h3>
            <p>
              V로 메뉴를 숨기거나 다시 표시합니다. 이동할 때도 멈췄을 때와 같은 화질로 조명과 반사를 표시합니다.
              기기가 느리면 반사 표현을 한 단계 줄이고, 움직임에 따라 화질을 바꾸지는 않습니다.
            </p>
            <h3>8대 공정 시뮬과 동작음</h3>
            <p>
              화면 가운데 위의 8대 공정 시뮬이나 G를 누르면 단결정 성장부터 웨이퍼 가공·검사·패키징까지 기본
              6배속으로 약 49초간 시연합니다. 공정 번호나 단계 이름을 누르면 해당 구간으로 이동합니다.
            </p>
            <p>
              식각과 증착 베이에서는 로봇 반입·반출을 눌러 ATM RBT와 VTM RBT의 인계 장면을 회전하고 확대할 수
              있습니다. 이송 진행 중 오른쪽 단계 목록으로 위치를 지정할 수 있습니다.
            </p>
            <p>
              브라우저에서 첫 클릭이나 키 입력을 한 뒤 소리가 시작됩니다. M으로 소리를 끄거나 켜세요. 이동 중
              OHT 소리는 위치와 속도에 따라 변합니다. 기계음은 학습용으로 합성했으며 장비의 상태나 이상 여부를
              나타내지 않습니다.
            </p>
            <h3>1인칭으로 공정 돌려보기</h3>
            <p>
              W A S D 또는 방향키로 걷고, 드래그로 시선을 돌리세요. 1~8로 설비 앞에 바로 이동하고 0으로 중앙
              통로에 돌아옵니다. 모니터나 설비 위의 HMI 버튼을 클릭하거나 F를 누르면 선택한 공정이 재생됩니다.
            </p>
            <p>
              예를 들어 5를 누르고 F를 눌러 PECVD를 실행하세요. 일시정지 후 RF 증착을 선택하면 플라즈마와 막
              성장을 볼 수 있습니다. 공정 현황에서 유량이나 히터 상승을 누르면 시간별 그래프가 바뀝니다. 공개
              자료에서 출처와 적용 범위를 확인할 수 있습니다.
            </p>
            <p>
              스페이스바로 재생과 정지, 좌우 화살표로 1초 이동, R로 처음으로 돌아가기, Esc로 닫기가
              가능합니다. 3D 동작에서는 드래그와 휠로 회전하고 확대합니다. 재생 시간과 이동 거리를 압축한 모의
              동작입니다.
            </p>
            <h3>설비 관찰</h3>
            <p>
              설비 관찰은 직접 제작한 3D 모델을 고정 시점에서 렌더링한 화면입니다. E로 내부를 열어 부품을
              클릭하고 3D 부품 보기에서 회전하거나 분리하세요. 실시간으로 그리는 1인칭 화면과 표면 및 조명이
              다르게 보일 수 있습니다.
            </p>
            <p>
              설비 사전의 제조사 공개 정보에서 공정별 대표 제품군을 확인하세요. 장비 형상과 부품 수, 설비 간
              거리와 이동 시간은 기능을 비교하기 위한 예시입니다. 1·8번의 전면 거치대는 반송 시연용이며
              성장로와 본더에 FOUP를 바로 연결하지 않습니다.
            </p>
            <h3>3D 모델 둘러보기</h3>
            <p>
              좌측에서 층을 고르고 설비 또는 라벨을 클릭하세요. 선택된 설비를 다시 누르면 구조를 볼 수
              있습니다. 드래그로 회전하고 휠로 확대합니다. 우클릭 드래그는 화면을 이동합니다. 기본 시점
              버튼으로 복귀하세요.
            </p>
            <p>
              2층 클린룸의 1인칭에서 W A S D 또는 방향키로 이동하고 드래그로 주위를 봅니다. 숫자 1~8로 베이를
              선택하고 E로 장비 내부, O로 FOUP 반송을 관찰하세요. U자 배치는 8대 공정의 순서를 보여 주기 위한
              교육 동선입니다. 실제 제조 중에는 여러 공정이 반복되며 소재·패키징은 별도 구역으로도
              구성했습니다. 공장 전체에서 투시는 주변 설비를 어둡게 하고, 속 보기는 벽을 걷어 냅니다. 장비 배우기에서 속 보기나
              분해를 선택하면 내부를 확인할 수 있습니다. 부품을 골라 분리하고 조립해 보세요.
            </p>
            <p>
              통로에서는 왼쪽 위 버튼으로 반송 속도와 재생을 제어합니다. 공정 시연 중에는 배경의 반송이
              멈춥니다. 새로고침하면 모든 실습 상태가 초기화됩니다.
            </p>
            <h3>안전과 한계</h3>
            <p>
              실제 장비에는 감전, 잔류 에너지, 유해가스 노출 위험이 있습니다. 잠금·표지(LOTO)는 예기치 않은
              에너지 공급을 방지합니다. 인터록을 해제하지 마세요. 실작업에는 해당 사업장의 승인, 교육 및 안전
              절차가 필요합니다.
            </p>
            <h3>교육용 고지</h3>
            {notices.map((n) => (
              <p key={n}>{n}</p>
            ))}
            <details>
              <summary>오픈소스 라이선스</summary>
              <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>
                <a href="fabscope/LICENSES.txt" target="_blank" rel="noreferrer">
                  고지문 전체 보기
                </a>
              </pre>
            </details>
            <small>교육용 시제품 · 실제 설비 연결 없음</small>
          </div>
        ) : s === 6 ? (
          <div className="article">
            <p>웨이퍼 소재 생산과 후공정 패키징은 각각 독립된 공간입니다.</p>
            <div className="cols">
              {[5, 6].map((i) => (
                <button className="choice vertical" key={i} onClick={() => select(defaults[i])}>
                  <div className="preview">
                    <Preview id={defaults[i]} />
                  </div>
                  <b>{floors[i][0]}</b>
                  <span>{floors[i][2]}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="article">
            <p>
              색상은 이 실습용으로 정했습니다. 경로의 점은 전달 방향을 나타내며, 실제 설치 위치와 무관합니다.
            </p>
            <div className="cols">
              {utilities.map(([name, a, b, fn, c], i) => (
                <button
                  key={i}
                  className={'choice ' + (v.utility === i ? 'chosen' : '')}
                  onClick={() => {
                    patch({ utility: i })
                    open(0)
                  }}
                >
                  <span className="swatch" style={{ background: c }} />
                  <div>
                    <b>
                      {name} · {fn}
                    </b>
                    <small>
                      {a} → {b}
                    </small>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}
function Lessons({ lesson: i, learn, select, tick, answers, answer }: Props) {
  const [title, subtitle, body, phases, q, choices, correct] = steps[i]
  const done = answers[i] === correct
  return (
    <div className="split">
      <div className="menu">
        {steps.map((s, j) => (
          <button key={j} className={j === i ? 'chosen' : ''} onClick={() => learn(j)}>
            <span>{j === 8 ? '+' : '0' + (j + 1)}</span>
            {s[0]}
            {answers[j] === s[6] && <Check className="end" size={14} />}
          </button>
        ))}
        <p>이해도 확인 {steps.filter((s, j) => answers[j] === s[6]).length} / 9</p>
      </div>
      <div className="article" key={i}>
        <small>{i === 8 ? '추가 공정' : '8대 공정 · ' + title}</small>
        <h3>{subtitle}</h3>
        <p>{body}</p>
        <div className="phases">
          {phases.split('|').map((n, j) => (
            <span className={Math.floor(tick / 3) % 4 === j ? 'active' : ''} key={n}>
              {n}
            </span>
          ))}
        </div>
        <h4>3D 설비로 확인하기</h4>
        <div className="chips">
          {tools
            .filter((t) => t.step === i)
            .map((t) => (
              <button key={t.id} onClick={() => select(t.id, true)}>
                <Box size={14} />
                {t.id}
              </button>
            ))}
        </div>
        <div className="exercise">
          <h4>{q}</h4>
          <div className="chips">
            {choices.split('|').map((n, j) => (
              <button
                key={n}
                onClick={() => answer({ ...answers, [i]: j })}
                className={answers[i] === j ? (done ? 'chosen' : 'bad') : ''}
              >
                {n}
              </button>
            ))}
          </div>
          {answers[i] !== undefined &&
            (done ? (
              <div className="row">
                <strong>정답입니다.</strong>
                <button className="primary" onClick={() => learn((i + 1) % 9)}>
                  {i === 8 ? '처음으로' : '다음 공정'}
                </button>
              </div>
            ) : (
              <p className="warn">다시 골라보세요. 위 설명에서 설비와 공정의 역할을 비교해 보세요.</p>
            ))}
        </div>
      </div>
    </div>
  )
}
function Trend({ i, tick, f, stamp }: { i: number; tick: number; f: number; stamp: number }) {
  const [name, unit, base, sd, d] = signals[i],
    samples = series(i, tick, f, stamp, 60),
    last = samples[59],
    alert = detect(i, last)
  const norm = series(i, tick, -1, -1, 60)
  return (
    <div className="trend">
      <div className="row">
        <b>
          {name} · {last.toFixed(d)} {unit}
        </b>
        <span className={'badge ' + (alert ? 'bad' : '')}>{alert ? '관리선 이탈' : '기준 범위'}</span>
      </div>
      <Graph big data={samples} baseline={norm} color={alert ? '#fc8a74' : '#f2862b'} />
      <div className="row">
        <small>59초 전 · 점선은 정상 대조군</small>
        <small>현재</small>
      </div>
      <div className="stats">
        <span>
          하한<b>{(base - 3 * sd).toFixed(d + 1)}</b>
        </span>
        <span>
          기준값<b>{base}</b>
        </span>
        <span>
          상한<b>{(base + 3 * sd).toFixed(d + 1)}</b>
        </span>
        <span>
          이탈 횟수<b>{samples.filter((x) => detect(i, x)).length}회</b>
        </span>
      </div>
    </div>
  )
}
function Training({ fault, training, stamp, tick, open, select, v, solved }: Props) {
  const [index, set] = useState(fault >= 0 ? fault : 0),
    [guess, choose] = useState(''),
    [checked, inspect] = useState(false),
    [restored, reset] = useState<number | null>(null)
  const [code, name, i, , cause, hint, action] = faults[index]
  const live = fault === index,
    ok = guess === cause
  const ids = faults.map((_, j) => faultTool(j))
  const options = [cause, faults[(index + 3) % 15][4], faults[(index + 7) % 15][4]].sort()
  const seen = v.id === ids[index] && v.detail && v.part === cause
  return (
    <div className="split">
      <div className="menu">
        {faults.map((s, j) => (
          <button
            key={j}
            className={index === j ? 'chosen' : ''}
            onClick={() => {
              set(j)
              choose('')
              inspect(false)
              reset(null)
            }}
          >
            {s[1]}
            {aux(ids[j]) && <small>예정</small>}
            {fault === j && <i className="end" />}
          </button>
        ))}
      </div>
      <div className="article">
        <small>
          SIM-{code}-001 · {ids[index]}
        </small>
        <h3>{name}</h3>
        {aux(ids[index]) ? (
          <p>부대설비 세부 진단은 업데이트 예정입니다. 현재는 1층 CSF와 FSF의 배치만 확인할 수 있습니다.</p>
        ) : restored !== null ? (
          <>
            <p>
              <strong>가상 조치를 완료했습니다.</strong> 기준 신호와 다시 비교해 보세요.
            </p>
            <div className="stats">
              <span>
                조치 전
                <b>
                  {restored.toFixed(signals[i][4])} {signals[i][1]}
                </b>
              </span>
              <span>
                조치 후
                <b>
                  {reading(i, tick).toFixed(signals[i][4])} {signals[i][1]}
                </b>
              </span>
            </div>
            <Trend i={i} tick={tick} f={-1} stamp={0} />
            <button
              className="secondary"
              onClick={() => {
                reset(null)
                choose('')
                inspect(false)
              }}
            >
              다시 실습
            </button>
          </>
        ) : !live ? (
          <>
            <p>
              가상 설비에 이상 상태를 적용해 센서 변화를 확인하세요. 원인 후보를 선택하고 부품을 확인한 뒤
              가상 조치를 진행합니다.
            </p>
            <button
              className="primary"
              onClick={() => {
                training(index)
                open(2)
              }}
            >
              <Play size={16} />
              시나리오 시작
            </button>
            <p>시작하면 진행 중인 다른 시나리오가 종료됩니다.</p>
          </>
        ) : (
          <>
            <Trend i={i} tick={tick} f={index} stamp={stamp} />
            <p>
              {hint}
              {index === 1 ? ' MFC 설정은 125 sccm입니다.' : ''}
            </p>
            <h4>이 상황에 가장 잘 맞는 원인은 무엇인가요?</h4>
            <div className="chips">
              {options.map((n) => (
                <button
                  key={n}
                  className={guess === n ? (ok ? 'chosen' : 'bad') : ''}
                  onClick={() => {
                    choose(n)
                    inspect(false)
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            {guess && !ok && (
              <p className="warn">이 시나리오의 신호와 맞지 않습니다. 센서 종류를 다시 확인하세요.</p>
            )}
            {(ok || seen) && (
              <>
                <p>
                  <strong>{cause}</strong> · 가정한 원인과 일치합니다. 실제 진단에는 추가 검증이 필요합니다.
                </p>
                {!checked && !seen ? (
                  <div className="chips">
                    <button onClick={() => select(ids[index], true, index !== 10, cause)}>
                      <Box size={16} />
                      3D로 부품 확인
                    </button>
                    <button onClick={() => inspect(true)}>모의 점검 결과 보기</button>
                  </div>
                ) : (
                  <>
                    <p>모의 점검 결과 · {cause} 신호 편차 확인</p>
                    <button
                      className="primary"
                      onClick={() => {
                        reset(reading(i, tick, fault, stamp))
                        training(-1)
                        solved(code, name)
                      }}
                    >
                      <Wrench size={17} />
                      {action}
                    </button>
                  </>
                )}
              </>
            )}
            <button
              className="cancel"
              onClick={() => {
                training(-1)
                choose('')
                inspect(false)
              }}
            >
              이상 상태 해제
            </button>
          </>
        )}
        <p className="safety">
          <ShieldCheck size={17} />
          실제 작업은 전기·가스 위험과 잔류 에너지를 고려해야 합니다. 잠금·표지(LOTO)와 인터록을 준수하세요.
        </p>
      </div>
    </div>
  )
}
function Slider({
  label,
  val,
  fn,
  min = 0,
  max = 100,
}: {
  label: string
  val: number
  fn: (v: number) => void
  min?: number
  max?: number
}) {
  return (
    <label className="range">
      <span>{label}</span>
      <input type="range" min={min} max={max} value={val} onChange={(e) => fn(+e.target.value)} />
      <b>{val}</b>
    </label>
  )
}
function Data({ metric: i, monitor, tick, fault, stamp, open }: Props) {
  const [tab, go] = useState(0),
    [energy, E] = useState(50),
    [ratio, R] = useState(50),
    [duration, D] = useState(200),
    [sev, S] = useState(10)
  const filmResult = film(energy, ratio, duration),
    map = wafer(sev),
    good = map.filter((x) => !x.bad).length
  return (
    <div className="article">
      <div className="chips tabs">
        {['센서 추이', 'SiON 가상 레시피', '예지보전 · 예정', '웨이퍼 맵'].map((t, j) => (
          <button key={t} className={tab === j ? 'chosen' : ''} onClick={() => go(j)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <>
          <div className="row">
            <select aria-label="센서 채널" value={i} onChange={(e) => monitor(+e.target.value)}>
              {signals.map(([n, u], j) => (
                <option value={j} key={n}>
                  {n} ({u})
                </option>
              ))}
            </select>
            <button className="secondary" onClick={() => open(2)}>
              {fault >= 0 ? '진단 재개' : '이상 진단'}
            </button>
          </div>
          <Trend i={i} tick={tick} f={fault} stamp={stamp} />
          <p>
            FDC 실습에서는 합성 신호가 지정한 기준값에서 기준 표준편차의 3배를 넘으면 경보를 표시합니다. SPC
            관리선은 이 연습에서 정한 값입니다. 시작 직후에는 이전 모의 표본을 포함합니다.
          </p>
        </>
      ) : tab === 1 ? (
        <>
          <h3>PECVD · SiON 막질 비교</h3>
          <p>
            세 변수를 바꾸면서 가상의 막 두께와 굴절률이 어떻게 변하는지 살펴보세요. 지수는 임의의 무단위
            값입니다.
          </p>
          <Slider label="에너지 지수" val={energy} fn={E} />
          <Slider label="막 조성 지수" val={ratio} fn={R} />
          <Slider label="가상 시간 (초)" val={duration} fn={D} min={30} max={300} />
          <div className="film">
            <div
              style={{
                height: Math.min(100, filmResult.thickness * 0.6) + 'px',
                background: 'hsl(' + (172 + ratio) + ',70%,62%)',
              }}
            />
            Si 기판
          </div>
          <div className="stats">
            {[
              filmResult.thickness.toFixed(1) + ' nm',
              filmResult.ri.toFixed(3),
              filmResult.uniform.toFixed(1) + '%',
              filmResult.rate.toFixed(1) + ' nm/min',
            ].map((x, j) => (
              <span key={j}>
                {signals[j + 7][0]}
                <b>{x}</b>
              </span>
            ))}
          </div>
          <button
            className="secondary"
            onClick={() => {
              E(50)
              R(50)
              D(200)
            }}
          >
            기준값 복원
          </button>
          <p>가상의 독립 변수 실험입니다. 실제 가스 조합, 공정 설정 또는 RI 보정에 사용할 수 없습니다.</p>
        </>
      ) : tab === 2 ? (
        <>
          <h3>펌프 예지보전 · 업데이트 예정</h3>
        </>
      ) : (
        <>
          <h3>EDS · 칩 판정 분포</h3>
          <div className="mapArea">
            <svg width="255" height="255" viewBox="-82 -82 164 164">
              <circle r="81" fill="#0b1827" stroke="#4b6985" />
              {map.map(({ x, y, bad }, i) => (
                <rect
                  key={i}
                  x={10 * x - 4.3}
                  y={10 * y - 4.3}
                  width="8.6"
                  height="8.6"
                  rx="1.1"
                  fill={bad ? '#ff8479' : '#3fd7c1'}
                >
                  <title>
                    {x}, {y} · {bad ? '불량' : '양품'}
                  </title>
                </rect>
              ))}
            </svg>
            <div>
              <b>가상 수율 {((100 * good) / map.length).toFixed(1)}%</b>
              <p>판정 {map.length}개</p>
              <strong>양품 {good}개</strong>
              <p className="warn">불량 {map.length - good}개</p>
            </div>
          </div>
          <Slider label="가장자리 결함 지수" val={sev} fn={S} />
          <p>
            합성 결함을 늘리면서 중심부와 가장자리의 불량 분포를 비교하세요. 수율은 판정한 칩 중 양품
            비율입니다.
          </p>
        </>
      )}
    </div>
  )
}
function Catalog({ select, v }: Props) {
  const [text, search] = useState(''),
    [focus, choose] = useState(v.id),
    [real, toggle] = useState(false)
  const word = text.trim().toLowerCase(),
    hit = (t: (typeof tools)[number], group: string) => !word || (t.id + t.name + (alias[t.id] ?? '') + t.desc + group).toLowerCase().includes(word),
    groups = families.map((f) => ({ ...f, list: f.list.map((g) => ({ ...g, items: g.ids.map(get).filter((t) => hit(t, g.name)) })).filter((g) => g.items.length) })).filter((f) => f.list.length),
    shown = groups.flatMap((f) => f.list.flatMap((g) => g.items)),
    item = shown.find((t) => t.id === focus) || shown[0],
    home = item && families.flatMap((f) => f.list).find((g) => g.ids.includes(item.id))!
  const [open, setOpen] = useState<string[]>(() => [families.flatMap((f) => f.list).find((g) => g.ids.includes(v.id))?.name ?? '웨이퍼 제조'])
  return (
    <div className="article">
      <div className="chips tabs">
        <button className={!real ? 'chosen' : ''} onClick={() => toggle(false)}>
          설비 {tools.length}개
        </button>
        <button className={real ? 'chosen' : ''} onClick={() => toggle(true)}>
          제조사 공개 정보
        </button>
      </div>
      {real ? (
        <>
          <p>
            기술 이해를 위한 공개 제품군 예시입니다. 각 제조사와의 제휴·인증 관계가 없으며 3D 형상은
            독자적으로 설계했습니다.
          </p>
          {reference.map(([name, t, step]) => (
            <div className="ref" key={name + t}>
              <b>{name}</b>
              {t}
              <small>{step}</small>
            </div>
          ))}
        </>
      ) : (
        <>
          <div className="finder">
            <label>
              <Search size={17} />
              <input
                type="search"
                value={text}
                maxLength={48}
                placeholder="이름이나 공정으로 찾기"
                onChange={(e) => search(e.target.value)}
              />
            </label>
          </div>
          {item ? (
            <div className="catalog">
              <div className="results">
                {groups.map((f) => (
                  <section key={f.part}>
                    <h4>{f.part}</h4>
                    {f.list.map((g) => {
                      const on = !!word || open.includes(g.name)
                      return (
                        <div key={g.name} className="family" data-open={on || undefined}>
                          <button className="familyHead" aria-expanded={on} onClick={() => setOpen(open.includes(g.name) ? open.filter((n) => n !== g.name) : [...open, g.name])}>
                            <span>
                              <b>{g.name}</b>
                              <small>{g.text}</small>
                            </span>
                            <em>{g.items.length}</em>
                            <ChevronDown size={18} />
                          </button>
                          {on && (
                            <ul>
                              {g.items.map((t) => (
                                <li key={t.id}>
                                  <button aria-pressed={item === t} onClick={() => choose(t.id)}>{t.name}</button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )
                    })}
                  </section>
                ))}
              </div>
              <div key={item.id}>
                <div className="preview">
                  <Preview id={item.id} />
                </div>
                <h3>{item.name}</h3>
                {alias[item.id] && <small>{alias[item.id]}</small>}
                <small>
                  {home.name} · {item.id}
                </small>
                <p>{aux(item.id) ? '상세 정보는 업데이트 예정입니다.' : item.desc}</p>
                <div className="chips">
                  <button onClick={() => select(item.id)}>구역에서 보기</button>
                  {!aux(item.id) && (
                    <button className="chosen" onClick={() => select(item.id, true)}>
                      3D 상세 보기
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p>일치하는 설비가 없습니다. 다른 이름으로 찾아보세요.</p>
          )}
        </>
      )}
    </div>
  )
}
