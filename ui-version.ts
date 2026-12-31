/* public/fabscope/ui.css는 파일 이름이 늘 같아서, 내용이 바뀌면 주소 뒤 번호도 바뀌게 해요(브라우저에 남은 예전 모양 방지) */
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
export const uiVersion={__UI_VERSION__:JSON.stringify(createHash('sha1').update(readFileSync('public/fabscope/ui.css')).digest('hex').slice(0,8))};
