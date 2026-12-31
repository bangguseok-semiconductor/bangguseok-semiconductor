/* 팹 둘러보기 단독 페이지만 빌드: npx vite build -c vite.fab.config.ts → dist-fab/ */
import {defineConfig} from 'vite';
import {uiVersion} from './ui-version';
import {cpSync,renameSync} from 'node:fs';
export default defineConfig({base:'./',define:uiVersion,publicDir:false,worker:{format:'es'},build:{outDir:'dist-fab',emptyOutDir:true,target:'es2022',chunkSizeWarningLimit:1500,rollupOptions:{input:'fab.html'}},
 plugins:[{name:'fab-files',closeBundle(){renameSync('dist-fab/fab.html','dist-fab/index.html');cpSync('public/models/gowning','dist-fab/models/gowning',{recursive:true});for(const d of ['fabscope',...['wafer','oxidation','litho','etch','deposition','metal','eds','package'].map(n=>'thumbs/'+n+'.jpg')])cpSync('public/'+d,'dist-fab/'+d,{recursive:true})}}]});
