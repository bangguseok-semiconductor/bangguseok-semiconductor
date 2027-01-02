import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Box, ChevronRight, MapPin, Search, X } from 'lucide-react'
import { alias, english, families, get, tools, type Tool } from './data.ts'
import { aux } from './line.ts'
import { Preview } from './Stage.tsx'
import type { View } from './mesh.ts'
/* 설비 사전. 큰 묶음 → 작은 묶음 칩 → 이름 목록 → 오른쪽에 설명. 이름은 늘 한글이 먼저, 영어는 그 아래예요 */
const places: [name: string, text: string][] = [
  ['클린룸 위층', '클린룸 천장 위예요. 공기를 걸러 아래로 내려보내요.'],
  ['클린룸', '칩을 만드는 방이에요. 웨이퍼가 장비 사이를 오가요.'],
  ['보조 설비층', '클린룸 바로 아래예요. 장비에 붙는 펌프와 냉각기가 있어요.'],
  ['시설층', '물과 공기, 전기를 공장 전체에 나눠 보내는 층이에요.'],
  ['건물 바깥', '물을 식히고 전기와 가스를 받는 시설이 모여 있어요.'],
  ['웨이퍼 공장', '칩 공장과 떨어진 곳이에요. 실리콘을 키우고 잘라 웨이퍼를 만들어요.'],
  ['패키징 공장', '검사를 마친 웨이퍼를 받아 칩으로 자르고 포장하는 곳이에요.'],
]
/** 제조사가 공개한 비슷한 제품군. 모양은 따로 그렸고 제휴 관계는 없어요 */
const makers: Record<string, [string, string][]> = {
  'CRYSTAL-PULLER-01': [['PVA TePla', 'CGS 1218 계열']],
  'WIRE-SAW-01': [['DISCO', '웨이퍼 연삭과 다이싱 장비']],
  'WAFER-GRINDER-01': [['DISCO', '웨이퍼 연삭 장비']],
  'FURNACE-300': [['KOKUSAI ELECTRIC', 'QUIXACE 계열']],
  'TRACK-300': [['Tokyo Electron', 'LITHIUS']],
  'DUV-LITHO-300': [['ASML', 'TWINSCAN NXT:2000i']],
  'EUV-LITHO-300': [['ASML', 'EUV 반사 광학계']],
  'ICP-ETCH-300': [['Lam Research', 'Kiyo 계열']],
  'PECVD-300': [['Applied Materials', 'Producer BLOk'], ['Lam Research', 'VECTOR']],
  'ION-IMPLANT-300': [['Axcelis', 'Purion']],
  'CMP-300': [['EBARA', 'F-REX 계열']],
  'WAFER-PROBER-300': [['Tokyo Electron', 'Precio 계열']],
  'LOGIC-TESTER-01': [['Advantest', 'V93000']],
  'DEFECT-INSPECTOR': [['KLA', 'Surfscan']],
  'DIE-BONDER-01': [['ASMPT AMICRA', 'CoS']],
  'BACK-GRINDER-300': [['DISCO', '웨이퍼 연삭 장비']],
  'DICING-300': [['DISCO', '다이싱 장비']],
  'DRY-PUMP-01': [['EBARA', '건식 진공 펌프']],
  'GAS-BOX-01': [['HORIBA', 'SEC-E 질량 유량 제어기']],
  'OHT-01': [['Daifuku', 'Cleanway']],
}
/** 공장을 옆에서 본 그림. 이 장비가 있는 곳만 채워요 */
const Where = ({ at }: { at: number }) => (
  <svg viewBox="0 0 264 116" role="img" aria-label={`${places[at][0]} 위치`}>
    <path d="M0 108H264" className="dcGround" />
    {[
      [5, 4, 56, 48, 52],
      [0, 64, 12, 104, 20],
      [1, 64, 34, 104, 28],
      [2, 64, 64, 104, 20],
      [3, 64, 86, 104, 22],
      [6, 180, 56, 40, 52],
      [4, 228, 76, 32, 32],
    ].map(([i, x, y, w, h]) => (
      <rect key={i} x={x} y={y} width={w} height={h} rx="4" data-on={i === at || undefined} />
    ))}
  </svg>
)
const groupOf = (id: string) => families.flatMap((f, part) => f.list.map((g) => ({ ...g, part }))).find((g) => g.ids.includes(id))!
const Name = ({ t }: { t: Tool }) => (
  <>
    <b>{t.name}</b>
    <small>{english[t.id]}</small>
  </>
)
export function Dictionary({ select, v, open, alone }: { select: (id: string, detail?: boolean) => void; v: View; open: (i: number) => void; /** 학습하기에서 바로 열었을 때: 닫으면 학습하기로 */ alone?: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null),
    first = groupOf(v.id),
    [text, search] = useState(''),
    [part, setPart] = useState(first.part),
    [name, setName] = useState(first.name),
    [id, choose] = useState(v.id),
    /* 휴대폰: 목록과 설명을 한 화면씩 */
    [page, setPage] = useState<'list' | 'item'>('list'),
    [src, setSrc] = useState(false)
  useEffect(() => {
    dlg.current?.showModal()
    dlg.current?.querySelector<HTMLElement>('.dc')?.focus()
  }, [])
  const word = text.trim().toLowerCase(),
    found = useMemo(() => (word ? tools.filter((t) => (t.name + english[t.id] + (alias[t.id] ?? '') + t.desc + groupOf(t.id).name).toLowerCase().includes(word)) : null), [word]),
    group = families[part].list.find((g) => g.name === name) ?? families[part].list[0],
    list = found ?? group.ids.map(get),
    item = list.find((t) => t.id === id) ?? list[0],
    close = () => (alone ? alone() : open(0)),
    pick = (t: Tool) => {
      choose(t.id)
      setSrc(false)
      setPage('item')
    },
    into = (p: number, g: string) => {
      setPart(p)
      setName(g)
      search('')
      setSrc(false)
      choose(families[p].list.find((x) => x.name === g)!.ids[0])
      setPage('list')
    }
  const made = item && makers[item.id]
  return (
    <dialog ref={dlg} className="dcDialog" data-alone={alone ? '' : undefined} aria-label="설비 사전" onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => !alone && e.target === dlg.current && close()}>
      <div className="dc" tabIndex={-1} data-page={page}>
        <div className="dcTop">
          {alone && <button className="dcIcon" aria-label="학습하기로 돌아가기" onClick={close}><ArrowLeft size={20} /></button>}
          <h2>설비 사전</h2>
          <label>
            <Search size={18} aria-hidden="true" />
            <input type="search" value={text} maxLength={48} placeholder="이름으로 찾기" aria-label="설비 이름으로 찾기" onChange={(e) => { search(e.target.value); setPage('list') }} />
          </label>
          {!alone && <button className="dcIcon" aria-label="닫기" onClick={close}><X size={20} /></button>}
        </div>
        {!found && (
          <div className="dcNav" role="navigation" aria-label="설비 묶음">
            <div className="dcSeg">{families.map((f, i) => <button key={f.part} aria-pressed={i === part} onClick={() => into(i, f.list[0].name)}>{f.part}</button>)}</div>
            <div className="dcChips">{families[part].list.map((g) => <button key={g.name} aria-pressed={g.name === group.name} onClick={() => into(part, g.name)}>{g.name}<i>{g.ids.length}</i></button>)}</div>
          </div>
        )}
        {item ? (
          <div className="dcBody">
            <section className="dcList" aria-label={found ? '찾은 설비' : group.name}>
              <p>{found ? `${found.length}개를 찾았어요` : group.text}</p>
              <ul>{list.map((t) => <li key={t.id}><button aria-pressed={t === item} onClick={() => pick(t)}><span><Name t={t} /></span><ChevronRight size={18} /></button></li>)}</ul>
            </section>
            <article key={item.id}>
              <button className="dcToList" onClick={() => setPage('list')}><ArrowLeft size={18} />목록</button>
              <div className="dcPic"><Preview id={item.id} /></div>
              <div className="dcName">
                <div><h3>{item.name}</h3><small>{english[item.id]}{alias[item.id] && ` · ${alias[item.id]}`}</small></div>
                {made && (
                  <div className="dcSrc">
                    <button aria-expanded={src} onClick={() => setSrc(!src)}>비슷한 실제 제품</button>
                    {src && <div role="note">{made.map(([m, p]) => <p key={m}><b>{m}</b>{p}</p>)}<small>제조사가 공개한 제품군 이름이에요. 모형은 따로 그렸고 제휴 관계는 없어요.</small></div>}
                  </div>
                )}
              </div>
              <p className="dcSay">{item.desc}</p>
              <div className="dcWhere"><Where at={item.floor} /><p><b>{places[item.floor][0]}</b>{places[item.floor][1]}</p></div>
              <div className="dcGo">
                <button onClick={() => select(item.id)}><MapPin size={20} /><span><b>공장에서 위치 보기</b><small>공장 3D에서 이 설비를 짚어 줘요</small></span></button>
                {!aux(item.id) && <button onClick={() => select(item.id, true)}><Box size={20} /><span><b>3D로 자세히 보기</b><small>돌려 보고 부품을 분해해요</small></span></button>}
              </div>
            </article>
          </div>
        ) : (
          <p className="dcNone">찾는 설비가 없어요. 다른 이름으로 찾아보세요.</p>
        )}
      </div>
    </dialog>
  )
}
