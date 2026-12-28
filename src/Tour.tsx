import React, { useEffect, useRef, useState, useMemo } from 'react'
import { names, order } from './line.ts'
import { surface } from './optics.ts'
import {
  ArrowLeft,
  ArrowRight,
  Box,
  ChevronLeft,
  ChevronRight,
  Eye,
  Footprints,
  Layers,
  Maximize,
  Minimize,
  Minus,
  Plus,
  RotateCcw,
  Play,
  ScanLine,
  CircleHelp,
  Tags,
  X,
  PanelRight,
  BookOpen,
} from 'lucide-react'
const cards = [
  [
    'CZ 단결정 성장로',
    '용융 실리콘에서 종결정을 천천히 끌어올려 단결정 잉곳을 성장시킵니다. 전면 포트는 후속 웨이퍼 물류를 보여 주는 별도 예시입니다.',
    '인상축|단결정 잉곳|저항 히터|전원 캐비닛',
  ],
  [
    '배치식 수직 산화로',
    '전면 로드 포트에서 받은 웨이퍼 여러 장을 보트에 쌓습니다. 승강축이 보트를 수직 반응관 안으로 올립니다.',
    '석영관|웨이퍼 보트|웨이퍼 이송 로봇|보트 승강축',
  ],
  [
    'DUV 노광기와 트랙',
    '전면 트랙에서 감광액을 바른 후 노광기로 이송합니다. 투영 렌즈 아래에서 웨이퍼를 정렬하고 노광한 다음 트랙으로 돌려보냅니다.',
    '코팅·현상 트랙|조명 광학계|투영 렌즈|듀얼 웨이퍼 스테이지',
  ],
  [
    'ICP 플라즈마 식각기',
    '웨이퍼가 로드 록을 지나 중앙 진공 이송실에 들어갑니다. 로봇이 각 식각 챔버로 웨이퍼를 옮기고 상부 코일이 플라즈마를 형성합니다.',
    '로드 록|진공 로봇|유도 코일|정전척 ESC',
  ],
  [
    'PECVD 증착기',
    '중앙의 이송실을 둘러싼 세 쌍의 처리부를 살펴보세요. 샤워헤드에서 나온 기체가 플라즈마 반응을 거쳐 웨이퍼 위에 박막을 형성합니다.',
    '진공 이송실|히터|샤워헤드|MFC',
  ],
  [
    '구리 배선용 CMP 장비',
    '구리 도금 뒤 표면에 남은 금속을 연마해 평탄하게 만듭니다. 이 장면은 금속배선 공정 중 연마와 후세정 구간입니다.',
    '연마 정반 1|캐리어 헤드|브러시 세정기|스핀 건조기',
  ],
  [
    '웨이퍼 프로버',
    '웨이퍼를 척에 고정하고 프로브 카드의 탐침을 칩 패드에 맞춥니다. 상부 테스트 헤드를 통해 전기 신호를 주고받습니다.',
    '테스터 케이블|테스트 헤드|프로브 카드|XYθ 스테이지',
  ],
  [
    '다이 본더',
    '절단된 칩을 테이프에서 하나씩 들어 올려 기판 위에 배치합니다. 전면의 FOUP 거치대는 웨이퍼 반송 시연용으로 분리했습니다.',
    '다이싱 프레임|픽업 헤드|정렬 카메라|기판 이송 레일',
  ],
]
const partInfo: Record<string, string> = {
  인상축: '종결정을 매달아 위로 끌어올리는 축입니다.',
  '단결정 잉곳': '실리콘 융액에서 성장한 원통형 단결정입니다.',
  '저항 히터': '도가니 주변에서 열을 공급합니다.',
  '전원 캐비닛': '성장로에 전력을 공급하는 전장부입니다.',
  석영관: '웨이퍼를 가열할 때 반응 공간을 둘러싸는 내열 부품입니다.',
  '웨이퍼 보트': '웨이퍼 여러 장을 일정한 간격으로 고정합니다.',
  '웨이퍼 이송 로봇': '반입부와 보트 사이에서 웨이퍼를 옮깁니다.',
  '보트 승강축': '보트를 수직 반응관 안으로 올리고 내립니다.',
  '코팅·현상 트랙': '감광액 도포와 노광 후 현상을 담당합니다.',
  '조명 광학계': '레티클에 도달하는 광 분포를 조절합니다.',
  '투영 렌즈': '레티클 패턴을 웨이퍼 위에 축소 투영합니다.',
  '듀얼 웨이퍼 스테이지': '한쪽에서 계측하는 동안 다른 쪽에서 노광할 수 있는 구조입니다.',
  '로드 록': '대기와 진공 사이를 연결하는 압력 전환 공간입니다.',
  '진공 로봇': '진공을 유지하면서 처리 모듈 사이로 웨이퍼를 옮깁니다.',
  '유도 코일': '고주파 전류로 유도 전기장을 만들어 플라즈마 형성을 돕습니다.',
  '정전척 ESC': '정전기력으로 웨이퍼를 붙잡습니다.',
  '진공 이송실': '로드 록과 공정 챔버를 연결하는 중앙 공간입니다.',
  히터: '웨이퍼 지지대에 열을 전달합니다.',
  샤워헤드: '여러 분사구를 통해 웨이퍼 위에 반응 기체를 분산합니다.',
  MFC: '가스 공급 경로에서 기체의 질량 유량을 제어합니다.',
  '연마 정반 1': '연마 패드가 놓이는 회전판입니다.',
  '캐리어 헤드': '웨이퍼를 지지하고 연마 패드에 눌러 줍니다.',
  '브러시 세정기': '연마 후 웨이퍼에 남은 입자를 제거합니다.',
  '스핀 건조기': '웨이퍼를 회전시켜 표면의 물기를 없앱니다.',
  '테스터 케이블': '테스터와 헤드 사이에서 신호를 전달합니다.',
  '테스트 헤드': '프로브 카드와 테스트 전자부를 연결합니다.',
  '프로브 카드': '아래쪽의 미세 탐침이 칩의 전극 패드에 접촉합니다.',
  'XYθ 스테이지': '위치와 회전각을 조정해 칩 패드와 탐침을 맞춥니다.',
  '다이싱 프레임': '잘린 칩을 지지하는 테이프의 테두리를 잡아 줍니다.',
  '픽업 헤드': '다이를 들어 기판 위로 옮깁니다.',
  '정렬 카메라': '칩과 기판의 기준점을 인식합니다.',
  '기판 이송 레일': '접합 위치로 기판을 순서대로 이동시킵니다.',
  '대기 이송부 EFEM': '로드 포트에서 받은 웨이퍼를 장비 안으로 전달합니다.',
  '게이트 밸브': '챔버의 이송 통로를 개폐합니다.',
  '매칭 네트워크': '고주파 전원과 부하 사이의 임피던스를 맞춥니다.',
  '압력 센서': '공정 공간의 압력을 전기 신호로 변환합니다.',
  'APC 밸브': '배기 유량을 바꾸어 챔버 압력을 조절합니다.',
  OHT: '천장 레일을 주행하다가 로드 포트 위에서 정지합니다. 벨트로 그리퍼를 내려 FOUP를 옮깁니다.',
  FOUP: '웨이퍼 여러 장을 넣어 운반하는 밀폐 용기입니다. 그리퍼가 상단 플랜지를 잡습니다.',
  'Load Port': 'FOUP가 놓이는 도킹 장치입니다. 용기의 문과 장비의 반입구가 맞물립니다.',
}
export const views: Record<string, string> = JSON.parse(
  document.getElementById('stills')?.textContent || '{}',
)
type Props = {
  bay: number
  setBay: (i: number) => void
  open: (i: number) => void
  run: (op: string, i: number, part?: string) => void
  modal: boolean
}
export function Tour({ bay, setBay, run, open, modal }: Props) {
  const [cut, expose] = useState(false),
    [picked, point] = useState(''),
    [pins, toggle] = useState(true),
    [zoom, setZoom] = useState(1),
    [offset, pan] = useState([0, 0]),
    [dim, resize] = useState([0, 0]),
    [full, expand] = useState(!!document.fullscreenElement)
  const frame = useRef<HTMLDivElement>(null),
    photo = useRef<HTMLDivElement>(null),
    thumbs = useRef<(HTMLButtonElement | null)[]>([])
  const drag = useRef<number[] | null>(null)
  const general = bay < 0,
    card = cards[bay],
    idx = general ? 1 : bay,
    internal = cut && !general
  const path = general ? 'main' : (cut ? 'cut' : 'bay') + bay
  const map = useMemo(() => {
    if (!internal) return null
    const c = document.createElement('canvas')
    c.width = 800
    c.height = 500
    return surface(bay, c.getContext('2d')!)
  }, [bay, internal])
  const namesHere = general ? ['OHT', 'FOUP', 'Load Port'] : internal ? card[2].split('|') : []
  const anchors: Record<string, number[]> = general
    ? { OHT: [0.225, 0.149], FOUP: [0.233, 0.46], 'Load Port': [0.255, 0.704] }
    : map?.targetsByKey || {}
  function reset() {
    setZoom(1)
    pan([0, 0])
  }
  function go(i: number, show = cut) {
    setBay(i)
    expose(i >= 0 && show)
    point('')
    reset()
  }
  function next(d: number) {
    go(((bay + 1 + d + 9) % 9) - 1)
  }
  const [w, h] = dim
  const width = general ? Math.max(w, h * 1.6) : Math.min(w, h * 1.6),
    height = width / 1.6
  function bound(o: number[], z: number) {
    return o.map((x, i) => {
      const lim = Math.max(0, ((i ? height : width) * z - (i ? h : w)) / 2)
      return Math.min(lim, Math.max(-lim, x))
    })
  }
  function magnify(n: number) {
    const z = Math.max(1, Math.min(3, zoom * n))
    setZoom(z)
    pan(
      z === 1
        ? [0, 0]
        : bound(
            offset.map((v) => (v * z) / zoom),
            z,
          ),
    )
  }
  function pick(s: string) {
    point(s === picked ? '' : s)
    if (zoom > 1 && s && anchors[s])
      pan(bound([(0.5 - anchors[s][0]) * width * zoom, (0.5 - anchors[s][1]) * height * zoom], zoom))
  }
  useEffect(() => {
    const el = frame.current!,
      obs = new ResizeObserver(() => {
        resize([el.clientWidth, el.clientHeight])
        reset()
      })
    obs.observe(el)
    function fs() {
      expand(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', fs)
    return () => {
      obs.disconnect()
      document.removeEventListener('fullscreenchange', fs)
    }
  }, [])
  useEffect(() => {
    thumbs.current[bay + 1]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [bay])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (modal || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
      const k = e.key.toLowerCase()
      if (/^[0-8]$/.test(k)) go(+k - 1)
      else if (k === 'arrowleft' || k === 'arrowright') next(k === 'arrowleft' ? -1 : 1)
      else if (k === 'escape') {
        if (zoom > 1) reset()
        else if (picked) point('')
        else if (internal) go(bay, false)
        else go(-1)
      } else if (k === 'e') go(idx, !internal)
      else if (k === 'o') run('oht', idx)
      else if ('wasd'.includes(k)) run(general ? 'enter' : 'station', idx)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const label = picked
    ? partInfo[picked] || '3D 부품 보기에서 회전하거나 분리해 주변 구조를 확인하세요.'
    : null
  return (
    <div className="tour">
      <div className="tHead">
        <button className="tLogo" onClick={() => run('enter', 0)} aria-label="FabScope 첫 화면">
          <svg viewBox="0 0 36 36" width="34" height="34">
            <path d="M2 10 18 1l16 9-16 9z" fill="#1c72ff" />
            <path d="m2 15 16 9 16-9v6l-16 9-16-9z" fill="#0753cf" />
            <path d="m2 25 16 9 16-9" fill="none" strokeWidth="2.7" stroke="#073d99" />
          </svg>
          FabScope
        </button>
        <div className="tLinks">
          <button onClick={() => run(general ? 'enter' : 'station', idx)}>1인칭 투어</button>
          <button className="isOn" onClick={() => go(-1)}>
            설비 관찰
          </button>
          <button onClick={() => run('map', idx)}>3D 전경</button>
          <button onClick={() => open(1)}>공정 학습</button>
          <button onClick={() => open(4)}>설비 사전</button>
        </div>
        <div className="tTools">
          <span>교육용 모델</span>
          <button title="도움말과 출처 안내" onClick={() => open(5)}>
            <CircleHelp size={20} />
          </button>
          {document.fullscreenEnabled && (
            <button
              title="전체 화면 전환"
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen().catch(() => {})
              }
            >
              {full ? <Minimize size={19} /> : <Maximize size={19} />}
            </button>
          )}
        </div>
      </div>
      <div className={'tBody' + (general ? ' general' : '')}>
        <div className="tFrame" ref={frame} onWheel={(e) => magnify(e.deltaY > 0 ? 0.86 : 1.18)}>
          <div
            ref={photo}
            className="tPhoto"
            style={{
              width: width * zoom,
              height: height * zoom,
              transform:
                'translate(calc(-50% + ' +
                (offset[0] + (general && zoom === 1 ? Math.max(0, (width - w) * 0.343) : 0)) +
                'px),calc(-50% + ' +
                (offset[1] + (general && zoom === 1 ? Math.max(0, (height - h) * 0.175) : 0)) +
                'px))',
              cursor: zoom > 1 ? 'grab' : internal ? 'crosshair' : 'default',
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = [e.clientX, e.clientY, ...offset]
            }}
            onPointerMove={(e) => {
              const o = drag.current
              if (o && (zoom > 1 || general))
                pan(bound([e.clientX - o[0] + o[2], e.clientY - o[1] + o[3]], zoom))
            }}
            onPointerCancel={() => (drag.current = null)}
            onPointerUp={(e) => {
              const o = drag.current
              drag.current = null
              if (!o || Math.hypot(e.clientX - o[0], e.clientY - o[1]) > 5) return
              const r = e.currentTarget.getBoundingClientRect()
              if (map) pick(map.pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) || '')
              else if (picked) point('')
            }}
            onDoubleClick={() => (zoom === 1 ? magnify(1.78) : reset())}
          >
            <img
              src={views[path]}
              alt={general ? '클린룸 중앙 통로와 OHT' : card[0] + (internal ? ' 내부 구조' : ' 외관')}
              draggable={false}
            />
            {Array.from(new Set([...namesHere, picked])).map((name, j) => {
              const a = anchors[name]
              if (!name || !a || (!pins && name !== picked)) return null
              return (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  className={'tPin ' + (general ? 'transportPin ' : '') + (name === picked ? 'marked' : '')}
                  style={{ left: a[0] * 100 + '%', top: a[1] * 100 + '%' }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => pick(name)}
                >
                  <b>{general ? '' : j < 4 ? j + 1 : '·'}</b>
                  {(general || name === picked) && <span>{name}</span>}
                </button>
              )
            })}
          </div>
          <div className="tZoom">
            {(internal || general) && (
              <button
                title={pins ? '명칭 숨기기' : '명칭 표시'}
                aria-pressed={pins}
                onClick={() => {
                  toggle(!pins)
                  point('')
                }}
              >
                <Tags size={18} />
              </button>
            )}
            <button title="확대" onClick={() => magnify(1.25)} disabled={zoom >= 3}>
              <Plus size={19} />
            </button>
            <button title="축소" onClick={() => magnify(0.8)} disabled={zoom <= 1}>
              <Minus size={19} />
            </button>
            <button title="시점 초기화" onClick={reset}>
              <RotateCcw size={16} />
            </button>
          </div>
          {general ? (
            <div className="tBar">
              <div>
                <div className="tOver">
                  2F <em /> CLEANROOM
                </div>
                <h1>{picked || '클린룸 중앙 통로'}</h1>
                {label && <p>{label}</p>}
              </div>
              <div className="tActions">
                <button onClick={() => run('oht', 1)}>
                  <Play size={16} fill="currentColor" />
                  FOUP 반송
                </button>
                <button className="tBlue" onClick={() => run('enter', 0)}>
                  <Footprints size={19} />
                  1인칭 이동
                </button>
              </div>
            </div>
          ) : (
            <>
              <button className="tourBack" onClick={() => go(-1)}>
                <ArrowLeft size={16} />
                중앙 통로
              </button>
              <div className="tLens">
                {internal ? '내부 구조' : '설비 외관'}
                <i /> 3D 렌더링
              </div>
            </>
          )}
        </div>
        {!general && (
          <div className="tPanel">
            <div className="tCount">
              <b>
                0{idx + 1}　{names[idx]}
              </b>
              <button title="이전" onClick={() => next(-1)}>
                <ChevronLeft size={19} />
              </button>
              <button title="다음" onClick={() => next(1)}>
                <ChevronRight size={19} />
              </button>
            </div>
            <h2>{card[0]}</h2>
            <div className="tSwitch">
              <button className={!cut ? 'on' : ''} onClick={() => go(bay, false)}>
                <Eye size={17} />
                외관
              </button>
              <button className={cut ? 'on' : ''} onClick={() => go(bay, true)}>
                <ScanLine size={17} />
                내부 구조
              </button>
            </div>
            {cut ? (
              <>
                <div className="tPartbar">
                  {namesHere.map((q, j) => (
                    <button className={picked === q ? 'mark' : ''} key={q} onClick={() => pick(q)}>
                      <b>{j + 1}</b>
                      {q}
                    </button>
                  ))}
                </div>
                <div className="tNotes">
                  {picked ? (
                    <>
                      <strong>{picked}</strong>
                      <p>{label}</p>
                    </>
                  ) : (
                    <p>그림에서 부품을 선택하면 이름과 기능을 확인할 수 있습니다.</p>
                  )}
                </div>
              </>
            ) : (
              <>
                <p className="tIntro">{card[1]}</p>
                <button className="tGuide" onClick={() => open(1)}>
                  <BookOpen size={17} />
                  공정 학습
                  <ArrowRight size={16} />
                </button>
              </>
            )}
            <div className="tCommands">
              <button className="tBlue" onClick={() => run(cut ? 'detail' : 'station', bay, picked)}>
                {cut ? (
                  <>
                    <Box size={18} />
                    3D 부품 보기
                  </>
                ) : (
                  <>
                    <Footprints size={18} />
                    1인칭 이동
                  </>
                )}
              </button>
              <button onClick={() => run(cut ? 'explode' : 'oht', bay)}>
                {cut ? (
                  <>
                    <Layers size={17} />
                    분해도
                  </>
                ) : (
                  <>
                    <Play size={15} />
                    FOUP 반송
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="tStrip" aria-label="공정별 설비 바로가기">
        {['중앙 통로', ...names].map((n, j) => (
          <button
            key={j}
            ref={(el) => {
              thumbs.current[j] = el
            }}
            aria-current={bay === j - 1 ? 'location' : undefined}
            onClick={() => go(j - 1)}
          >
            <div>
              <img src={views[j ? 'cut' + (j - 1) : 'main']} alt="" draggable={false} />
            </div>
            <span>
              {j > 0 ? <b>0{j}</b> : <PanelRight size={14} />}
              {n}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
