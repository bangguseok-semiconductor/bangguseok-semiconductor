import {Icon,type IconName} from './Icon';
import {uiZoom} from './uiZoom';
import type React from 'react';
import {useEffect,useRef,useState} from 'react';
import type {KeyboardEvent,PointerEvent} from 'react';
import {Scene} from './EquipmentScene';
import './selection-catalog.css';
import {fabLessons,fabLessonIds,type FabLessonId} from './fabscope/fabLessons';
export type LineCard='line'|'sim'|'trouble'|'analysis'|'tools';
export const lineCards:LineCard[]=['line','sim','trouble','analysis','tools'];
export type CatalogModule=FabLessonId|LineCard|'gown'|'ffu'|'wafer'|'mosfet'|'photo'|'oxidation'|'rie'|'circuit';
export type CatalogTab='all'|'practice'|'process'|'equipment'|'design';
const fabModules=Object.fromEntries(fabLessonIds.map(id=>{const l=fabLessons[id];return [id,{title:l.title,sub:l.sub,copy:l.copy,symbol:'◎',label:l.name+' 선택'}]})) as Record<FabLessonId,{title:string;sub:string;copy:string;symbol:string;label:string}>;
const modules={
 ...fabModules,
 line:{title:'8대 공정 라인',sub:'1인칭으로 걸어 보기',copy:'장비 8대가 늘어선 라인을 직접 걸으며 장비를 열어 보고, 천장 반송(OHT)도 따라가요.',symbol:'▦',label:'8대 공정 라인 선택'},
 sim:{title:'8대 공정 한눈에',sub:'웨이퍼에서 패키지까지 49초',copy:'단결정 성장부터 패키징까지 전체 흐름을 이어서 재생해요.',symbol:'▶',label:'8대 공정 시뮬 선택'},
 trouble:{title:'이상 진단 실습',sub:'신호를 보고 원인 찾기',copy:'가상 설비에 생긴 이상을 센서 그래프로 확인하고 원인 부품을 찾아요.',symbol:'!',label:'이상 진단 선택'},
 analysis:{title:'데이터 분석 실습',sub:'센서 · 막질 · 웨이퍼 맵',copy:'센서 추이와 가상 레시피, 웨이퍼 맵의 수율을 직접 바꿔 보며 읽어요.',symbol:'~',label:'데이터 분석 선택'},
 tools:{title:'설비 사전',sub:'가상 설비 75종',copy:'공정 장비부터 부대설비까지 이름과 역할을 찾고 3D로 확인해요.',symbol:'▤',label:'설비 사전 선택'},
 photo:{title:'제3공정 · 포토',sub:'도포부터 현상까지',copy:'양성 PR의 도포·노광·현상을 연결하고 빛으로 만든 패턴을 확인해요.',symbol:'▥',label:'포토공정 선택'},
 gown:{title:'클린룸 복장 탐색',copy:'착용품을 한 번 눌러 입고, 예시 순서와 역할을 확인해요.',symbol:'♧',label:'클린룸 선택'},
 ffu:{title:'FFU 장비 탐색',sub:'천장에서 내려오는 깨끗한 공기',copy:'팬과 필터가 공기를 움직이고 거르는 과정을 6개 장면으로 확인해요.',symbol:'▧',label:'FFU 선택'},
 wafer:{title:'제1공정 · 웨이퍼 제조',sub:'잉곳부터 웨이퍼까지',copy:'결정 성장부터 절단 · 연마까지, 웨이퍼가 만들어지는 과정을 3D로 따라가요.',symbol:'◎',label:'웨이퍼 선택'},
 oxidation:{title:'제2공정 · 산화',sub:'건식 · 습식 산화',copy:'산소와 수증기로 웨이퍼 위에 산화막을 키우는 과정을 비교해요.',symbol:'◎',label:'산화공정 선택'},
 rie:{title:'식각 장비 · RIE',sub:'플라즈마로 깎아내기',copy:'마스크가 열린 곳만 깎아 패턴을 옮기는 반응성 이온 식각기를 살펴봐요.',symbol:'▧',label:'식각 장비 선택'},
 circuit:{title:'전기 · 논리 기초',sub:'스위치에서 AND까지',copy:'스위치를 직접 눌러 전류와 0 · 1 신호, AND 규칙을 확인해요.',symbol:'▤',label:'전기 논리 선택'},
 mosfet:{title:'MOSFET 설계 기초',sub:'게이트로 조절하는 전류의 길',copy:'NMOS의 구조와 채널 형성, W · L에 따른 전류 경향을 3D로 살펴봐요.',symbol:'▤',label:'MOSFET 선택'}
};
/* 검색에 함께 쓰는 낱말(부품·용어) */
const keywords:Record<CatalogModule,string>={litho:'포토 리소그래피 노광 DUV PR 감광액 현상 정렬 트랙',etch:'식각 에칭 ICP 플라즈마 바이어스 정전척 로봇 로드 록 ATM VTM',deposition:'증착 PECVD CVD 이온주입 도핑 샤워헤드 히터 산화막',metal:'금속 배선 구리 도금 CMP 평탄화 슬러리 패드',eds:'EDS 프로버 테스터 탐침 웨이퍼 맵 수율 검사',package:'패키징 다이싱 다이 본딩 와이어 봉지 후공정',line:'라인 1인칭 OHT FOUP 팹 투어 걷기',sim:'8대 공정 전체 흐름 시뮬레이션',trouble:'이상 진단 고장 센서 FDC MFC APC RF 진공',analysis:'데이터 센서 SPC 수율 웨이퍼 맵 레시피',tools:'설비 사전 장비 목록 펌프 칠러',wafer:'잉곳 웨이퍼 절단 연마 다이 노치 스크라이브 실리콘',photo:'포토 리소그래피 PR 감광액 노광 현상 도포 마스크 소프트베이크',gown:'클린룸 방진복 착의 장갑 마스크 후드 부츠 오염',ffu:'FFU 팬 필터 여재 헤파 HEPA 모터 하우징 공기 흐름 클린룸',mosfet:'MOSFET NMOS 트랜지스터 게이트 소스 드레인 채널 전압 전류 설계',oxidation:'산화 산화막 SiO2 이산화규소 건식 습식 산소 수증기 퍼니스 산화로 보트',rie:'식각 에칭 RIE 플라즈마 이온 마스크 챔버 RF 배기 선택비',circuit:'전기 회로 전압 전류 스위치 저항 램프 디지털 0 1 LOW HIGH AND 논리 진리표'};
const glyph:Record<CatalogModule,IconName>={litho:'sun',etch:'box',deposition:'layers',metal:'grid-3x3-gap',eds:'bullseye',package:'boxes',line:'compass',sim:'play-fill',trouble:'search',analysis:'sliders',tools:'book-open',photo:'grid-3x3-gap',gown:'person-standing',ffu:'fan',wafer:'record-circle',mosfet:'boxes',oxidation:'layers',rie:'box',circuit:'sliders'};
/* 포토(제3공정)와 클린룸 복장 탐색은 카탈로그에서 뺐어요 — 화면 코드는 남겨 두었어요 */
const tabs:{id:CatalogTab;name:string;items:CatalogModule[]}[]=[{id:'process',name:'8대 공정',items:['wafer','oxidation',...fabLessonIds]},{id:'practice',name:'라인 실습',items:lineCards},{id:'equipment',name:'장비',items:['ffu','rie']},{id:'design',name:'설계',items:['circuit','mosfet']},{id:'all',name:'전체',items:['wafer','oxidation',...fabLessonIds,...lineCards,'ffu','rie','circuit','mosfet']}];

const area:Record<CatalogModule,string>={litho:'8대 공정',etch:'8대 공정',deposition:'8대 공정',metal:'8대 공정',eds:'8대 공정',package:'8대 공정',line:'라인 실습',sim:'라인 실습',trouble:'라인 실습',analysis:'라인 실습',tools:'라인 실습',wafer:'8대 공정',oxidation:'8대 공정',photo:'8대 공정',gown:'장비',ffu:'장비',rie:'장비',mosfet:'설계',circuit:'설계'};
/* 블렌더 모형으로 만든 학습은 렌더 이미지를 카드에 써요 (public/thumbs/) */
const thumbs:Partial<Record<CatalogModule,string>>={...Object.fromEntries([...fabLessonIds,...lineCards].map(id=>[id,`thumbs/${id}.jpg`])),wafer:'thumbs/wafer.jpg',oxidation:'thumbs/oxidation.jpg',ffu:'thumbs/ffu.jpg',rie:'thumbs/rie.jpg',mosfet:'thumbs/mosfet.jpg',circuit:'thumbs/circuit.jpg'};
/** 카드 앞면 그림. 3D 장면은 정면 카드에서 멈춰 있을 때만 그려요(WebGL 개수 절약) */
export function Preview({id,live,gid}:{id:CatalogModule;live:boolean;gid:string}){
 return <div className="selected-model catalog-preview" aria-hidden="true">{
  thumbs[id]?<img className="catalog-thumb" src={thumbs[id]} alt="" draggable={false}/>:
  id==='photo'?<svg viewBox="0 0 400 280"><rect x="40" y="180" width="320" height="55" rx="5" fill="#819eb5"/>{[40,170,300].map(x=><rect key={x} x={x} y="150" width="60" height="30" fill="#ec9a44"/>)}<path d="M130 65v65m-8-10 8 10 8-10M260 65v65m-8-10 8 10 8-10" fill="none" stroke="#bd903e" strokeWidth="4"/><text x="200" y="260" textAnchor="middle" fill="#526a7c" fontSize="14">빛 → PR 패턴 · 양성 PR 예시</text></svg>:
  id==='wafer'?<svg viewBox="0 0 400 280"><defs><linearGradient id={gid} x1="0" x2="1"><stop stopColor="#9ab7c9"/><stop offset=".5" stopColor="#f2f8fb"/><stop offset="1" stopColor="#617e96"/></linearGradient></defs><ellipse cx="200" cy="154" rx="143" ry="82" fill={`url(#${gid})`} stroke="#577791" strokeWidth="5"/><ellipse cx="200" cy="145" rx="143" ry="82" fill="none" stroke="#b4ccd9" strokeWidth="3"/><path d="M84 133h232M76 155h248M92 178h216M118 199h164M118 112h164M145 82v126M180 67v151M215 65v153M250 72v139M285 87v111" stroke="#7895ab" strokeWidth="1"/><text x="200" y="253" textAnchor="middle" fill="#526a7c" fontSize="14">웨이퍼 구조 · 개념 이미지</text></svg>:
  live&&(id==='ffu'||id==='gown')?<Scene kind={id} step={id==='gown'?4:0} playing={false} exploded={true} flow={true} selected={-1} onSelect={()=>{}} reset={0}/>:
  <span className="catalog-glyph"><Icon name={glyph[id]} size={48}/></span>}</div>;
}

/* 학습 카드 캐러셀
   카드 3장 이상: 원기둥 캐러셀 — 카드를 원기둥 둘레에 세우고 마우스로 돌려 봐요.
   카드 2장 이하: 평평한 카드 넘기기 — 두 장만 나란히 두고 좌우로 넘겨요(끝에서 살짝 버팀, 되풀이 없음).
   - 원기둥에서는 둘레를 채우려고 같은 카드를 되풀이해요(최소 10칸)
   - 정면과 바로 옆 두 장, 모두 3장만 또렷하게 보이고 나머지는 흐려져요
   - 끌면 손을 따라 돌고, 놓으면 속도만큼 더 돌다가 가장 가까운 카드에서 멈춰요
   - 옆 카드를 누르면 그 카드가 정면으로 와요 */
export function SelectionCatalog({selected,tab,onSelect,onTab,onOpen}:{selected:CatalogModule;tab:CatalogTab;onSelect:(id:CatalogModule)=>void;onTab:(id:CatalogTab)=>void;onOpen:(id:CatalogModule,concepts?:boolean)=>void}){
 /* 검색: 모든 학습에서 이름·부제·설명으로 찾아요. 검색 중에는 탭 대신 결과만 보여요. */
 const[query,setQuery]=useState(''),[searching,setSearching]=useState(false),searchInput=useRef<HTMLInputElement>(null);
 const q=query.trim().toLowerCase().replace(/\s+/g,'');
 const found=q?(tabs.find(t=>t.id==='all')!.items).filter(id=>{const m=modules[id];return [m.title,'sub' in m?m.sub:'',m.copy,area[id],keywords[id]].join(' ').toLowerCase().replace(/\s+/g,'').includes(q)}):null;
 const items=found&&found.length?found:found?[selected]:tabs.find(t=>t.id===tab)!.items,noResult=!!found&&found.length===0,n=items.length,index=Math.max(0,items.indexOf(selected)),current=items[index],info=modules[current];
 const flat=true,GAP=24;/* 모든 탭: 커버플로(정면 카드 + 양옆으로 비스듬히 기운 카드) */
 const slots=flat?n:n*Math.ceil(10/n),step=flat?1:360/slots;
 useEffect(()=>{if(found&&found.length&&!found.includes(selected))onSelect(found[0])},[q]);
 const surface=useRef<HTMLDivElement>(null),tabRefs=useRef<(HTMLButtonElement|null)[]>([]);
 const[vh,setVh]=useState(()=>typeof window==='undefined'?900:window.innerHeight/uiZoom()),[width,setWidth]=useState(1000),[rot,setRot]=useState(-index*step),[dragging,setDragging]=useState(false);
 const rotRef=useRef(rot);rotRef.current=rot;
 const justDragged=useRef(false),gesture=useRef<{id:number;x:number;y:number;start:number;moved:boolean;samples:{t:number;r:number}[]}|null>(null);
 useEffect(()=>{const el=surface.current;if(!el||typeof ResizeObserver==='undefined')return;const ro=new ResizeObserver(()=>setWidth(el.clientWidth||1000));ro.observe(el);setWidth(el.clientWidth||1000);return()=>ro.disconnect()},[]);
 useEffect(()=>{const on=()=>setVh(window.innerHeight/uiZoom());window.addEventListener('resize',on);return()=>window.removeEventListener('resize',on)},[]);
 /* 카드 크기는 화면 높이에 맞춰요: 제목·탭·설명·버튼이 차지하는 높이(약 450px)를 빼고 남는 만큼, 200~330px */
 /* 카드 = 안쪽 정사각 그림(art) + 위아래 여백 + 아래 이름 줄 */
 const art=Math.round(Math.max(180,Math.min(300,vh-500,width*.23))),CARD_PAD=10,TEXT_H=56,cardW=art+CARD_PAD*2,cardH=art+CARD_PAD*2+TEXT_H;
 const radius=slots<2?0:Math.round(cardW/2/Math.tan(Math.PI/slots)*1.12);
 const clampF=(v:number)=>Math.min(0,Math.max(-(n-1),v));
 const frontSlot=(r:number)=>flat?-clampF(Math.round(r)):((Math.round(-r/step)%slots)+slots)%slots;
 /* 바깥에서 고른 카드(점·화살표·탭)로 가장 짧게 돌아가기 */
 const turnTo=(k:number,from=rotRef.current)=>{if(flat)return -k;const now=frontSlot(from);let best=now,dist=Infinity;for(let s=0;s<slots;s++){if(s%n!==k)continue;let d=s-now;d=((d%slots)+slots)%slots;if(d>slots/2)d-=slots;if(Math.abs(d)<Math.abs(dist)){dist=d;best=s}}void best;return Math.round(from/step)*step-dist*step};
 useEffect(()=>{if(gesture.current)return;if(n<2){setRot(0);return}if(flat){setRot(-index);return}if(frontSlot(rotRef.current)%n!==index)setRot(turnTo(index))},[index,tab]);
 useEffect(()=>{setRot(n<2?0:-index*step)},[tab]);
 const settle=(r:number)=>{const snapped=flat?clampF(Math.round(r)):Math.round(r/step)*step;setRot(snapped);const k=frontSlot(snapped)%n;if(k!==index)onSelect(items[k])};
 const cancel=()=>{const g=gesture.current;gesture.current=null;setDragging(false);if(g){if(surface.current?.hasPointerCapture?.(g.id))surface.current.releasePointerCapture(g.id);settle(rotRef.current)}};
 useEffect(()=>{const hidden=()=>{if(document.visibilityState==='hidden')cancel()};window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',hidden);return()=>{window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',hidden)}},[]);
 const chooseTab=(next:CatalogTab)=>{const nextItems=tabs.find(t=>t.id===next)!.items;onTab(next);if(!nextItems.includes(current))onSelect(nextItems[0])};
 const move=(amount:number)=>{if(n<2)return;const r=Math.round(rotRef.current/step)*step-amount*step;settle(r)};
 const rubber=(r:number)=>!flat?r:r>0?r*.3:r<-(n-1)?-(n-1)+(r+(n-1))*.3:r;
 const pick=(id:CatalogModule)=>{const k=items.indexOf(id);if(k<0)return;setRot(turnTo(k));onSelect(id)};
 const tabKey=(event:KeyboardEvent<HTMLButtonElement>,i:number)=>{let next=i;if(event.key==='ArrowRight')next=(i+1)%tabs.length;else if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();chooseTab(tabs[next].id);tabRefs.current[next]?.focus()};
 const degPerPx=flat?1/(cardW*.62):step/(cardW*.9);
 const down=(e:PointerEvent<HTMLDivElement>)=>{if(n<2||e.button!==0||e.isPrimary===false||gesture.current||(e.target as Element).closest('.catalog-cta,a,input'))return;gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:rotRef.current,moved:false,samples:[{t:performance.now(),r:rotRef.current}]};};
 const dragMove=(e:PointerEvent<HTMLDivElement>)=>{const g=gesture.current;if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x;if(!g.moved){if(Math.abs(dx)<6)return;g.moved=true;setDragging(true);e.currentTarget.setPointerCapture?.(e.pointerId)}const r=rubber(g.start+dx*degPerPx);setRot(r);rotRef.current=r;g.samples.push({t:performance.now(),r});if(g.samples.length>6)g.samples.shift()};
 const up=(e:PointerEvent<HTMLDivElement>)=>{const g=gesture.current;if(!g||e.pointerId!==g.id)return;gesture.current=null;setDragging(false);if(!g.moved)return;justDragged.current=true;setTimeout(()=>{justDragged.current=false},0);
  const a=g.samples[0],b=g.samples[g.samples.length-1],v=(b.r-a.r)/Math.max(16,b.t-a.t);/* 도/ms */
  const projected=rotRef.current+Math.max(-step*2.5,Math.min(step*2.5,v*260));settle(projected)};
 /* 트랙패드·휠로 좌우 돌리기 — 멈추면 가까운 카드에 붙어요 */
 const wheelTimer=useRef<number|undefined>(undefined);
 const wheel=(e:React.WheelEvent<HTMLDivElement>)=>{if(n<2)return;const dx=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:0;if(!dx)return;setDragging(true);const r=rubber(rotRef.current-dx*degPerPx*.6);rotRef.current=r;setRot(r);window.clearTimeout(wheelTimer.current);wheelTimer.current=window.setTimeout(()=>{setDragging(false);settle(rotRef.current)},140)};
 const norm=(d:number)=>{d=((d+180)%360+360)%360-180;return d};
 const front=frontSlot(rot);
 return <div className="selection-catalog"><div className="catalog-bar"><div className="catalog-tabs" role="tablist" aria-label="학습 분야">{tabs.map((t,i)=><button key={t.id} ref={el=>{tabRefs.current[i]=el}} id={`catalog-tab-${t.id}`} type="button" role="tab" aria-selected={!q&&tab===t.id} aria-controls="catalog-panel" tabIndex={tab===t.id?0:-1} onClick={()=>{setQuery('');setSearching(false);chooseTab(t.id)}} onKeyDown={event=>tabKey(event,i)}>{t.name}<span>{t.items.length}</span></button>)}</div>
 <div className={'catalog-search'+(searching||query?' is-open':'')}>{searching||query?<><Icon name="search"/><input ref={searchInput} type="search" aria-label="학습 검색" placeholder="학습 검색" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){setQuery('');setSearching(false)}}} onBlur={()=>{if(!query)setSearching(false)}}/>{query&&<button type="button" className="catalog-search-clear" aria-label="검색어 지우기" onMouseDown={e=>e.preventDefault()} onClick={()=>{setQuery('');searchInput.current?.focus()}}><Icon name="x-lg"/></button>}</>
  :<button type="button" className="catalog-search-open" aria-label="학습 검색" data-tip="검색" data-tip-pos="bottom" onClick={()=>{setSearching(true);requestAnimationFrame(()=>searchInput.current?.focus())}}><Icon name="search"/></button>}</div></div>
 <section id="catalog-panel" role="tabpanel" aria-labelledby={`catalog-tab-${tab}`}><span className="sr-only" role="status" aria-live="polite">{index+1} / {items.length} · {info.title}</span>
 {noResult?<p className="catalog-empty" role="status">‘{query.trim()}’와 맞는 학습이 없어요</p>:<>
 <div className={'catalog-ring-stage catalog-track'+(n<2?' is-single':'')+(flat?' is-flat':'')} data-dragging={dragging||undefined} ref={surface} role="region" aria-roledescription="캐러셀" aria-label="학습 카드 둘러보기 · 끌어서 돌리기" tabIndex={0} style={{'--card-w':cardW+'px','--card-h':cardH+'px'} as React.CSSProperties}
  onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(event.key==='ArrowRight'){event.preventDefault();move(1)}else if(event.key==='ArrowLeft'){event.preventDefault();move(-1)}}}
  onPointerDown={down} onPointerMove={dragMove} onPointerUp={up} onPointerCancel={cancel} onWheel={wheel}>
  <div key={tab} className="catalog-deck catalog-coverflow">
   {items.map((id,k)=>{const m=modules[id],d=k+rot,ad=Math.abs(d),sg=Math.sign(d),near=Math.min(1,ad),isFront=k===front&&!dragging;
    /* 정면에서 멀어질수록: 옆으로 겹쳐 밀리고 · 안쪽을 보도록 기울고 · 조금 작아지고 · 2.5칸 너머는 사라져요 */
    const x=sg*(ad<=1?ad*cardW*.66:cardW*.66+(ad-1)*cardW*.3),ang=sg*-Math.min(1,ad)*42,sc=1-Math.min(ad,3)*.07,fade=ad<=2?1:Math.max(0,1-(ad-2)*1.6);
    return <div key={id} className="ring-slot deck-slot" data-front={k===front||undefined} aria-hidden={k!==front} style={{transform:`perspective(1500px) translateX(${x}px) translateZ(${-Math.min(ad,3)*60}px) rotateY(${ang}deg) scale(${sc})`,opacity:fade,filter:`brightness(${1-near*.22})`,visibility:fade<=0.01?'hidden':undefined,zIndex:Math.round(100-ad*10)} as React.CSSProperties}>
     <article className="ring-card cover-card" onClick={()=>{if(!justDragged.current&&k!==front)pick(id)}}>
      <div className="cover-art"><Preview id={id} live={isFront} gid={'catalog-wafer-'+k}/></div>
      <div className="cover-text"><b>{m.title}</b><span>{'sub' in m?m.sub:area[id]}</span></div>
     </article></div>})}
  </div>
 </div>
 <div className="catalog-paging" data-single={items.length<2||undefined}><div className="selector-switch catalog-dots" aria-label="학습 카드 선택">{items.map(id=><button key={id} className={current===id?'selected':''} aria-label={modules[id].label} aria-pressed={current===id} onClick={()=>pick(id)}/>)}</div></div><p className="catalog-hint">{items.length>1?'좌우로 넘기거나 옆 카드를 눌러 선택해요. 키보드 방향키로도 이동할 수 있어요.':'현재 설계 학습은 MOSFET 1개예요. 전체 탭에서 다른 학습도 함께 볼 수 있어요.'}</p>
 <div className="selector-actions catalog-actions"><button type="button" className="catalog-cta is-primary" onClick={()=>onOpen(current)}>{(lineCards as string[]).includes(current)?'시작하기':'공부하기'}</button>{(current==='ffu'||current==='gown')&&<button type="button" className="catalog-cta is-secondary" onClick={()=>onOpen(current,true)}>{current==='ffu'?'퀴즈 풀기':'클린룸 개념 보기'}</button>}</div></>}</section></div>
}
