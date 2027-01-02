import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BatteryMedium, BookOpen, ChartLine, Check, ChevronLeft, ChevronRight, ClipboardCheck, MonitorCog, Siren, Tablet as TabletIcon, Wifi, X } from 'lucide-react'
import { cases, loadDone, out, saveDone, type DutyCase, type Option } from './duty.ts'
import { fabHost } from './host.ts'

type View = 'hello' | 'home' | 'alarms' | 'reports' | 'free'
/** 태블릿에 든 앱. 이름 아래 한 줄은 처음 켰을 때 안내로도 써요 */
const apps = [
  { id: 'alarms', name: '이상 진단', text: '멈춘 장비의 알림을 받고 원인을 찾아요', icon: Siren },
  { id: 'free', name: '데이터 분석', text: '사무실 모니터로 장비 기록을 비교해요', icon: ChartLine },
  { id: 'screen', name: '조작 화면', text: '장비 옆 화면의 숫자를 읽어요', icon: MonitorCog },
  { id: 'tools', name: '설비 사전', text: '장비 이름과 하는 일을 찾아봐요', icon: BookOpen },
  { id: 'reports', name: '보고서', text: '처리한 일을 다시 봐요', icon: ClipboardCheck },
] as const
const MET = 'semilab.fab.tablet'
const met = () => {
  try {
    return localStorage.getItem(MET) === '1'
  } catch {
    return false
  }
}
const tips = [
  '점선은 기준이에요. 기준을 벗어난 값은 주황 점으로 보여요. 갑자기 뛰었는지, 서서히 밀렸는지부터 봐요.',
  '한 대만 이상하면 그 장비를, 모두 이상하면 함께 쓰는 공급 쪽을 봐요.',
  '같은 시간에 함께 움직인 값이 원인을 알려 주는 단서예요.',
  '이상이 시작된 시간과 겹치는 일이 있는지 봐요.',
]

/* 작업 태블릿. 라인을 걷다가 꺼내서 알림을 확인하고, 장비 앞에서 값을 본 뒤, 사무실 모니터에서 기록을 비교해요.
   태블릿은 알림과 현장 확인에, 사무실 모니터는 분석과 보고에 써요 */
const INK = '#2d333b', SOFT = '#68717d', GRID = '#dfe3e8', HOT = '#e87817'
function Plot({ c, values, small = false, flat = false, label, cut }: { flat?: boolean; c: DutyCase; values: number[]; small?: boolean; label: string; cut?: boolean }) {
  const W = 640, H = small ? 148 : flat ? 190 : 300, L = 60, R = 16, T = 16, B = small ? 12 : 36,
    { min, max, low, high, unit, ticks } = c.axis,
    X = (i: number) => L + (i / (values.length - 1)) * (W - L - R),
    Y = (v: number) => T + (1 - (Math.min(max, Math.max(min, v)) - min) / (max - min)) * (H - T - B),
    limits = [high, low].filter((v): v is number => v !== undefined)
  return (
    <svg className="dtPlot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {[min, (min + max) / 2, max].map((v) => <path key={v} d={`M${L} ${Y(v)}H${W - R}`} stroke={GRID} />)}
      {limits.map((v) => (
        <g key={v}>
          <path d={`M${L} ${Y(v)}H${W - R}`} stroke={SOFT} strokeWidth="1.5" strokeDasharray="6 5" />
          <text x={L - 8} y={Y(v) + 5} textAnchor="end" fontSize="15" fontWeight="600" fill={INK}>{v}</text>
        </g>
      ))}
      <path d={'M' + values.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')} fill="none" stroke={INK} strokeWidth="2.25" strokeLinejoin="round" />
      {values.map((v, i) => out(c, v) && <circle key={i} cx={X(i)} cy={Y(v)} r={small ? 3.5 : 4.5} fill={HOT} stroke="#fff" strokeWidth="1.25" />)}
      {!small && !cut && (
        <g fontSize="15" fill={SOFT}>
          <text x={L} y={H - 8}>{ticks[0]}</text>
          <text x={W - R} y={H - 8} textAnchor="end">{ticks[1]}</text>
          <text x="0" y={T + 4}>{unit}</text>
        </g>
      )}
    </svg>
  )
}
const Mini = ({ values, min, max }: { values: number[]; min: number; max: number }) => (
  <svg className="dtMini" viewBox="0 0 240 72" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 71H240" stroke={GRID} />
    <path d={'M' + values.map((v, i) => `${((i / (values.length - 1)) * 240).toFixed(1)} ${(68 - ((v - min) / (max - min)) * 64).toFixed(1)}`).join('L')} fill="none" stroke={INK} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
  </svg>
)
const records = ['신호 기록', '장비 비교', '다른 신호', '작업 기록'] as const
function Record({ c, at }: { c: DutyCase; at: number }) {
  if (at === 0) return <figure><figcaption>{c.unit} {c.signal}<small>점선은 기준, 주황 점은 기준을 벗어난 값</small></figcaption><Plot c={c} values={c.trend} label={`${c.unit} ${c.signal} 그래프`} /></figure>
  if (at === 1) return (
    <figure>
      <figcaption>{c.signal} 비교<small>같은 시간, 같은 눈금</small></figcaption>
      {c.peers.map((p) => <div className="dtPeer" key={p.name}><b>{p.name}</b><Plot c={c} values={p.values} small label={`${p.name} ${c.signal} 그래프`} /></div>)}
    </figure>
  )
  if (at === 2) return (
    <figure>
      <figcaption>{c.unit}의 다른 신호<small>같은 시간에 함께 잰 값</small></figcaption>
      <div className="dtOthers">{c.others.map((o) => <div key={o.name}><span>{o.name}<b>{o.now}<small>{o.unit}</small></b></span><Mini {...o} /></div>)}</div>
    </figure>
  )
  return (
    <figure>
      <figcaption>작업 기록<small>정비, 점검, 레시피 변경</small></figcaption>
      <ol className="dtLog">{c.log.map(([when, what]) => <li key={when}><span>{when}</span>{what}</li>)}</ol>
    </figure>
  )
}
/** 고르고, 까닭을 읽고, 맞으면 다음으로 */
function Choose({ options, answer, picked, pick, disabled }: { options: Option[]; answer: number; picked: number; pick: (i: number) => void; disabled?: boolean }) {
  return (
    <>
      <div className="dtChoices" role="group" aria-label="보기">
        {options.map(([text], i) => (
          <button key={text} aria-pressed={picked === i} data-right={(picked === answer && i === answer) || undefined} disabled={disabled || (picked === answer && i !== answer)} onClick={() => pick(i)}>
            {text}
            {picked === answer && i === answer && <Check size={18} />}
          </button>
        ))}
      </div>
      <div className="dtWhy" aria-live="polite">{picked >= 0 && <><b>{picked === answer ? '맞아요' : '다시 골라 보세요'}</b><p>{options[picked][1]}</p></>}</div>
    </>
  )
}
const way = ['알림', '장비 확인', '기록 비교', '조치', '보고']
const Way = ({ at }: { at: number }) => (
  <ol className="dtWay" aria-label="대응 순서">{way.map((n, i) => <li key={n} aria-current={i === at ? 'step' : undefined} data-done={i < at || undefined}>{n}</li>)}</ol>
)
/** 태블릿: 고무 케이스 · 금속 테두리 · 유리 */
const Tablet = ({ children, clock, wall }: { children: ReactNode; clock: string; wall?: boolean }) => (
  <div className="dtTablet">
    <span className="dtKey" /><span className="dtKey" data-b="" />
    <div className="dtGlass">
      <span className="dtCam" />
      <div className="dtScreen" data-wall={wall || undefined}>
        <div className="dtStatus" aria-hidden="true"><b>{clock}</b><span>팹 작업망<Wifi size={15} /><BatteryMedium size={19} /></span></div>
        {children}
      </div>
    </div>
  </div>
)
/** 사무실: 책상 위 모니터 */
const Monitor = ({ children }: { children: ReactNode }) => (
  <div className="dtOffice">
    <div className="dtDesk" aria-hidden="true"><span className="dtStand" /><span className="dtFoot" /><span className="dtKeys" /><span className="dtMouse" /><span className="dtMug" /></div>
    <div className="dtMonitor"><div className="dtPane">{children}</div><span className="dtLed" /></div>
  </div>
)
export function Duty({ at = 'home', close, tools, solved }: { at?: 'home' | 'alarms' | 'free'; close: () => void; /** 설비 사전 */ tools: () => void; solved: (code: string, name: string) => void }) {
  const dlg = useRef<HTMLDialogElement>(null), body = useRef<HTMLDivElement>(null), timer = useRef(0)
  const [view, setView] = useState<View>(() => (at === 'home' && !met() ? 'hello' : at)), [pick, setPick] = useState(0)
  const [id, setId] = useState(-1), [step, setStep] = useState(0), [going, setGoing] = useState(false)
  const [row, setRow] = useState(-1), [rec, setRec] = useState(0), [seen, setSeen] = useState<number[]>([0]), [cause, setCause] = useState(-1), [act, setAct] = useState(-1)
  const [done, setDone] = useState(loadDone)
  const c = cases[id] as DutyCase | undefined
  useEffect(() => {
    const d = dlg.current
    d?.showModal()
    return () => {
      clearTimeout(timer.current)
      d?.close()
    }
  }, [])
  useEffect(() => {
    body.current?.scrollTo({ top: 0 })
    body.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }, [id, step, view])
  /* 장비 앞에서 볼 때는 장비가 태블릿에 가리지 않게 장면을 비켜요 */
  useEffect(() => {
    fabHost.aside = step === 1 && id >= 0
    return () => void (fabHost.aside = false)
  }, [step, id])
  const start = (i: number) => {
    setId(i); setStep(0); setRow(-1); setRec(0); setSeen([0]); setCause(-1); setAct(-1)
  }
  /* 태블릿을 내리고 그 장비 앞까지 걸어간 다음 다시 꺼내요 */
  const visit = () => {
    setGoing(true)
    fabHost.goBay?.(c!.bay)
    timer.current = window.setTimeout(() => { setGoing(false); setStep(1) }, fabHost.goBay ? 2100 : 250)
  }
  const finish = () => {
    setDone(saveDone(c!.code))
    solved(c!.code, `${c!.tool} ${c!.unit} ${c!.signal}`)
    setId(-1); setStep(0); setView('alarms')
  }
  const open = (i: number) => { setRec(i); setSeen((s) => (s.includes(i) ? s : [...s, i])) }
  const left = records.length - seen.length, desk = c ? step >= 2 : view === 'free', fresh = cases.filter((x) => !done.includes(x.code)).length
  const hello = () => {
    try {
      localStorage.setItem(MET, '1')
    } catch {
      /* 저장이 막힌 브라우저: 다음에도 안내가 나와요 */
    }
    setView('home')
  }
  const launch = (app: (typeof apps)[number]['id']) => {
    if (app === 'screen') { close(); fabHost.readScreen?.() }
    else if (app === 'tools') { close(); tools() }
    else { setRec(0); setView(app) }
  }
  const home = () => setView('home')
  const head = (title: string, back?: () => void) => (
    <div className="dtHead">
      {back && <button className="dtIcon" aria-label={c ? '알림 목록으로' : '홈 화면으로'} onClick={back}><ChevronLeft size={22} /></button>}
      <h2 tabIndex={-1}>{title}</h2>
      <button className="dtIcon" aria-label={desk ? '라인으로 돌아가기' : '태블릿 넣기'} onClick={close}><X size={22} /></button>
    </div>
  )
  return (
    <dialog ref={dlg} className="dtDialog" data-desk={desk || undefined} data-at={step === 1 && c ? 'tool' : undefined} data-going={going || undefined} aria-label={desk ? '사무실에서 기록 보기' : '작업 태블릿'}
      onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => e.target === dlg.current && close()}>
      {!c && view === 'hello' ? (
        <Tablet clock="14:20" wall>
          <div className="dtHello" ref={body}>
            <span className="dtMark"><TabletIcon size={34} strokeWidth={1.7} /></span>
            <h2 tabIndex={-1}>작업 태블릿</h2>
            <p>라인에서 일어나는 일을 여기서 확인해요.</p>
            <ul>{apps.slice(0, 3).map(({ id, name, text, icon: I }) => <li key={id}><span className="dtTile"><I size={24} strokeWidth={1.8} /></span><div><b>{name}</b>{text}</div></li>)}</ul>
            <button className="dtMain" onClick={hello}>시작하기</button>
          </div>
        </Tablet>
      ) : !c && view === 'home' ? (
        <Tablet clock="14:20" wall>
          <div className="dtHome" ref={body}>
            <h2 tabIndex={-1}>{fresh ? `확인하지 않은 알림이 ${fresh}개 있어요` : '모든 알림을 처리했어요'}</h2>
            <ul>{apps.map(({ id, name, text, icon: I }) => <li key={id}><button onClick={() => launch(id)}><span className="dtTile"><I size={34} strokeWidth={1.6} />{id === 'alarms' && fresh > 0 && <em aria-hidden="true">{fresh}</em>}</span><b>{name}</b><small>{text}</small></button></li>)}</ul>
            <button className="dtIcon dtOff" aria-label="태블릿 넣기" onClick={close}><X size={22} /></button>
          </div>
        </Tablet>
      ) : !c && view === 'reports' ? (
        <Tablet clock="14:20">
          {head('보고서', home)}
          <div className="dtBody" ref={body}>
            {cases.some((x) => done.includes(x.code)) ? cases.filter((x) => done.includes(x.code)).map((x) => (
              <section className="dtFile" key={x.code}><h3>{x.tool} {x.unit} · {x.signal}</h3><dl className="dtReport"><div><dt>있었던 일</dt><dd>{x.report.what}</dd></div><div><dt>원인</dt><dd>{x.report.why}</dd></div><div><dt>조치</dt><dd>{x.report.did}</dd></div><div><dt>확인</dt><dd>{x.report.check}</dd></div></dl></section>
            )) : <div className="dtEmpty"><p>아직 보고서가 없어요. 이상 진단에서 알림을 처리하면 여기에 모여요.</p><button className="dtMain" onClick={() => setView('alarms')}>이상 진단 열기</button></div>}
          </div>
        </Tablet>
      ) : !c && view === 'free' ? (
        <Monitor>
          {head('데이터 분석', home)}
          <div className="dtSplit" ref={body}>
            <section className="dtData">
              <div className="dtTabs" role="tablist" aria-label="기록">{records.map((n, i) => <button key={n} role="tab" aria-selected={rec === i} onClick={() => setRec(i)}>{n}</button>)}</div>
              <p className="dtHint">{tips[rec]}</p>
              <Record c={cases[pick]} at={rec} />
            </section>
            <section className="dtAsk">
              <h3>어느 장비의 기록을 볼까요?</h3>
              <div className="dtChoices" role="group" aria-label="장비">{cases.map((x, i) => <button key={x.code} aria-pressed={pick === i} onClick={() => setPick(i)}>{x.tool} {x.unit} · {x.signal}</button>)}</div>
              <p className="dtNext">기록을 읽는 데 익숙해지면 원인까지 찾아보세요.</p>
              <button className="dtMain" onClick={() => start(pick)}>이 알림 진단하기</button>
            </section>
          </div>
        </Monitor>
      ) : !c ? (
        <Tablet clock="14:20">
          {head('이상 진단', home)}
          <div className="dtBody" ref={body}>
            <p className="dtLead">장비의 값이 기준을 벗어나면 장비가 스스로 멈추고 담당자에게 알림을 보내요.</p>
            <ul className="dtList">{cases.map((x, i) => {
              const ok = done.includes(x.code)
              return <li key={x.code}><button onClick={() => start(i)}><time>{x.time}</time><span><b>{x.tool} {x.unit}</b>{x.signal} 기준 벗어남</span><em data-new={!ok || undefined}>{ok ? '처리함' : '확인 전'}</em><ChevronRight size={18} /></button></li>
            })}</ul>
          </div>
        </Tablet>
      ) : step === 0 ? (
        <Tablet clock={c.time}>
          {head(`${c.tool} ${c.unit}`, () => { setId(-1); setView('alarms') })}
          <div className="dtBody" ref={body}>
            <Way at={0} />
            <h3>{c.signal}이 기준을 벗어났어요</h3>
            <p>{c.symptom}</p>
            <div className="dtNow"><span>{c.signal}<small>{c.sense}</small></span><b>{c.panel[c.odd][3]}<small>{c.panel[c.odd][1]}</small></b><em>기준 {c.panel[c.odd][2]}</em></div>
            <Plot c={c} values={c.trend} flat label={`${c.signal} 그래프`} />
          </div>
          <div className="dtFootbar"><button className="dtMain" onClick={visit}>장비 앞으로 가기</button></div>
        </Tablet>
      ) : step === 1 ? (
        <Tablet clock={c.time}>
          {head(`${c.tool} ${c.unit}`, () => { setId(-1); setView('alarms') })}
          <div className="dtBody" ref={body}>
            <Way at={1} />
            <h3>조작 화면의 값을 비교해 보세요</h3>
            <p>기준과 다른 줄을 눌러 주세요.</p>
            <div className="dtTable" role="group" aria-label="장비 조작 화면의 값">
              <div className="dtTh" aria-hidden="true"><span>항목</span><span>기준</span><span>지금</span></div>
              {c.panel.map(([n, u, set, now], i) => <button key={n} aria-pressed={row === i} data-hot={(row === c.odd && i === c.odd) || undefined} onClick={() => { setRow(i); requestAnimationFrame(() => body.current?.querySelector('.dtWhy')?.scrollIntoView({ block: 'nearest' })) }}><span>{n}</span><span>{set}<small>{u}</small></span><b>{now}<small>{u}</small></b></button>)}
            </div>
            <div className="dtWhy" aria-live="polite">{row >= 0 && <p>{row === c.odd ? c.oddWhy : c.panelWrong}</p>}</div>
          </div>
          <div className="dtFootbar"><button className="dtMain" disabled={row !== c.odd} onClick={() => setStep(2)}>사무실에서 기록 비교하기</button></div>
        </Tablet>
      ) : (
        <Monitor>
          {head(`${c.tool} ${c.unit} · ${c.signal}`, () => { setId(-1); setView('alarms') })}
          <Way at={step} />
          {step < 4 ? (
            <div className="dtSplit" ref={body}>
              <section className="dtData">
                <div className="dtTabs" role="tablist" aria-label="기록">{records.map((n, i) => <button key={n} role="tab" aria-selected={rec === i} onClick={() => open(i)}>{n}{seen.includes(i) && rec !== i && <Check size={14} aria-label="봤어요" />}</button>)}</div>
                <p className="dtHint">{c.hints[rec]}</p>
                <Record c={c} at={rec} />
              </section>
              <section className="dtAsk">
                {step === 2 ? (
                  <>
                    <h3>{c.cause.ask}</h3>
                    {left > 0 && <p>기록 네 가지를 모두 보면 고를 수 있어요. {left}개 남았어요.</p>}
                    <Choose options={c.cause.options} answer={c.cause.answer} picked={cause} pick={setCause} disabled={left > 0} />
                    {cause === c.cause.answer && <button className="dtMain" onClick={() => setStep(3)}>조치 정하기</button>}
                  </>
                ) : (
                  <>
                    <h3>무엇부터 할까요?</h3>
                    <Choose options={c.act.options} answer={c.act.answer} picked={act} pick={setAct} />
                    {act === c.act.answer && <button className="dtMain" onClick={() => setStep(4)}>조치하고 다시 확인하기</button>}
                  </>
                )}
              </section>
            </div>
          ) : (
            <div className="dtSplit" ref={body}>
              <section className="dtData">
                <figure><figcaption>조치한 뒤의 {c.signal}<small>점선은 기준</small></figcaption><Plot c={c} values={c.after} label={`조치한 뒤 ${c.signal} 그래프`} cut /></figure>
                <p className="dtKeep">{c.keep}</p>
              </section>
              <section className="dtAsk">
                <h3>보고서</h3>
                <dl className="dtReport"><div><dt>있었던 일</dt><dd>{c.report.what}</dd></div><div><dt>원인</dt><dd>{c.report.why}</dd></div><div><dt>조치</dt><dd>{c.report.did}</dd></div><div><dt>확인</dt><dd>{c.report.check}</dd></div></dl>
                <p>결과를 확인했으니 묶어 둔 로트를 다시 보낼 수 있어요.</p>
                <button className="dtMain" onClick={finish}>보고하고 로트 보내기</button>
              </section>
            </div>
          )}
        </Monitor>
      )}
    </dialog>
  )
}
/** 아래 줄의 소리 단추 옆에 놓인 태블릿 앱 아이콘 */
export function DutyIcon({ open }: { open: () => void }) {
  const n = cases.length - loadDone().length
  return (
    <button className="dtLaunch" data-tip="작업 태블릿" aria-label={n ? `작업 태블릿, 확인 전 알림 ${n}개` : '작업 태블릿'} onClick={open}>
      <TabletIcon size={22} strokeWidth={1.9} />
      {n > 0 && <em aria-hidden="true">{n}</em>}
    </button>
  )
}
