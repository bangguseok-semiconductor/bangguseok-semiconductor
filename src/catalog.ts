import {fabLessons,fabLessonIds,type FabLessonId} from './fabscope/fabLessons';
/* 학습 홈에 놓는 학습 목록. 라인에서 배우는 내용과 겹치거나 지금 흐름에 맞지 않는 학습(FFU · RIE · 전기 논리 · MOSFET · 옛 포토 · 복장 탐색)은 넣지 않았어요.
   화면 코드는 남겨 두어 워크스페이스의 지난 기록에서 열 수 있어요 */
export type LineCard='tour'|'line'|'sim'|'trouble'|'analysis'|'tools';
export const lineCards:LineCard[]=['tour','line','sim','trouble','tools'];
export type CatalogId=FabLessonId|LineCard;
type Card={title:string;sub:string;copy:string};
const practice:Record<LineCard,Card>={
 tour:{title:'팹 둘러보기',sub:'헤어캡 쓰기부터 라인까지',copy:'방진복을 차례로 입고 에어샤워를 지나 8대 공정 라인으로 들어가요.'},
 line:{title:'8대 공정 라인',sub:'방진복 없이 라인부터 바로',copy:'장비 8대가 늘어선 라인을 직접 걸으며 장비를 열어 보고, 천장 반송(OHT)도 따라가요.'},
 sim:{title:'8대 공정 한눈에',sub:'웨이퍼에서 패키지까지 49초',copy:'단결정 성장부터 패키징까지 전체 흐름을 이어서 재생해요.'},
 trouble:{title:'이상 진단 실습',sub:'태블릿 알림부터 사무실 보고까지',copy:'알림을 받고 장비 앞에서 값을 확인한 다음, 사무실에서 기록을 비교해 원인을 찾아요.'},
 analysis:{title:'데이터 분석 실습',sub:'센서 · 막질 · 웨이퍼 맵',copy:'센서 추이와 가상 레시피, 웨이퍼 맵의 수율을 직접 바꿔 보며 읽어요.'},
 tools:{title:'설비 사전',sub:'설비 75개를 하는 일로 찾기',copy:'공정 장비부터 부대설비까지 이름과 역할을 찾고 3D로 확인해요.'}
};
export const catalog={...practice,...Object.fromEntries(fabLessonIds.map(id=>{const l=fabLessons[id];return [id,{title:l.name,sub:l.sub,copy:l.copy}]}))} as Record<CatalogId,Card>;
/* 검색에 함께 쓰는 낱말(부품·용어) */
const keywords:Record<CatalogId,string>={tour:'방진복 헤어캡 마스크 후드 장갑 부츠 에어샤워 클린룸 갱의실',litho:'포토 리소그래피 노광 DUV PR 감광액 현상 정렬 트랙',etch:'식각 에칭 ICP 플라즈마 바이어스 정전척 로봇 로드 록 ATM VTM CCP 보잉 언더컷 선택비 CD-SEM OCD 관리도 SPC',deposition:'증착 PECVD CVD 이온주입 도핑 샤워헤드 히터 산화막',metal:'금속 배선 구리 도금 CMP 평탄화 슬러리 패드',eds:'EDS 프로버 테스터 탐침 웨이퍼 맵 수율 검사',package:'패키징 다이싱 다이 본딩 와이어 봉지 후공정',line:'라인 1인칭 OHT FOUP 팹 투어 걷기',sim:'8대 공정 전체 흐름 시뮬레이션',trouble:'이상 진단 고장 센서 FDC MFC APC RF 진공',analysis:'데이터 센서 SPC 수율 웨이퍼 맵 레시피',tools:'설비 사전 장비 목록 펌프 칠러',wafer:'잉곳 웨이퍼 절단 연마 다이 노치 스크라이브 실리콘',oxidation:'산화 산화막 SiO2 이산화규소 건식 습식 산소 수증기 퍼니스 산화로 보트'};
/** 이름 · 소개 · 낱말에서 찾아요. 띄어쓰기는 상관없어요 */
export function findLessons(query:string):CatalogId[]{
 const q=query.toLowerCase().replace(/\s+/g,'');if(!q)return [];
 return [...fabLessonIds,...lineCards].filter(id=>[catalog[id].title,catalog[id].sub,catalog[id].copy,keywords[id]].join(' ').toLowerCase().replace(/\s+/g,'').includes(q));
}

/* 라인 실습 가운데 한 번이라도 열어 본 것. 고르는 카드에 '해 봤어요'로 보여 줘요 */
const DID='semilab.line.did';
export const didLine=():string[]=>{try{const v=JSON.parse(localStorage.getItem(DID)||'[]');return Array.isArray(v)?v:[]}catch{return []}};
export const markLine=(id:string)=>{const v=didLine();if(!v.includes(id))try{localStorage.setItem(DID,JSON.stringify([...v,id]))}catch{/* 저장이 막힌 브라우저 */}};
