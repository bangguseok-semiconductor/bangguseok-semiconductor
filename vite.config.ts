import {defineConfig} from 'vite';
import {uiVersion} from './ui-version';
/* 어느 경로에 올려도 열리도록 상대 경로로 빌드해요 (GitHub Pages 하위 폴더) */
export default defineConfig({base:'./',define:uiVersion,worker:{format:'es'},build:{target:'es2022',chunkSizeWarningLimit:1500}});
