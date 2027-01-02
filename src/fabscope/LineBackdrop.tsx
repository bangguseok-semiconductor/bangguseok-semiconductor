import {useEffect,useRef} from 'react';
import {make,type View} from './engine/mesh.ts';
import {gpuWalk} from './engine/gpu.ts';
import {home,type Camera} from './engine/render.ts';
import {dressLine} from './engine/lineDress.ts';
/* 첫 화면 배경: 8대 공정 라인과 같은 모델·조명을 그대로 쓰고, 통로를 아주 천천히 걸어가요.
   준비될 때까지는 같은 시점을 찍어 둔 사진이 보여요. */
const VIEW:View={floor:1,id:'PECVD-300',detail:false,part:'',removed:[],exploded:0,xray:false,cut:false,oht:true,utility:-1,fp:true,access:-1};
const at=(t:number):Camera=>{const u=(1-Math.cos(t*.045))/2;return{...home(),walk:true,at:[-7.55+u*5.2,1.62,1.18-u*.75],yaw:-1.245-u*.24,pitch:-.061+u*.02,zoom:1.27-u*.17}};
export default function LineBackdrop({moving,onReady}:{moving:boolean;onReady:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),run=useRef(moving),done=useRef(onReady);run.current=moving;done.current=onReady;
 useEffect(()=>{const c=canvas.current!;let raf=0,dead=false,gpu:ReturnType<typeof gpuWalk>|undefined,t=0,last=0,shown=0,w0=0,h0=0;
  const car=(s:number)=>make({...VIEW,car:s});
  try{gpu=gpuWalk(c,dressLine(make(VIEW)),VIEW)}catch{return}
  const lost=()=>{dead=true;c.style.visibility='hidden'};c.addEventListener('webglcontextlost',lost);
  const loop=(now:number)=>{if(dead)return;raf=requestAnimationFrame(loop);const gap=now-last;if(gap<30||document.hidden)return;last=now;const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
   const fresh=gpu!.lit(),still=!run.current&&shown>3&&w===w0&&h===h0;if(!fresh||still)return;
   if(run.current)t+=Math.min(.1,gap/1000);w0=w;h0=h;
   try{gpu!.render(at(t),car((14.68+t)%112),w,h,run.current)}catch{lost();return}
   if(++shown===2)done.current()};
  raf=requestAnimationFrame(loop);
  return()=>{dead=true;cancelAnimationFrame(raf);c.removeEventListener('webglcontextlost',lost);gpu?.dispose()}},[]);
 return <canvas ref={canvas} style={{width:'100%',height:'100%',display:'block'}}/>;
}
