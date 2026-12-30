/* 단독 페이지: 로그인 없이 방진복 → 에어샤워 → 8대 공정만. 부품은 본 사이트와 같은 파일을 써요. */
import {createRoot} from 'react-dom/client';
import '../tokens.css';
import '../style.css';
import '../buttons.css';
import '../radius.css';
import {FabTour} from '../gowning/FabTour';
createRoot(document.getElementById('root')!).render(<FabTour solo/>);
