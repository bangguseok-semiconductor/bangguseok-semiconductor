import {useEffect,useRef,useState} from 'react';
import './gown.css';
/* 에어샤워에서 라인으로 넘어갈 때, 라인이 그려질 때까지 입구 장면을 덮어 두었다가 걷어요 */
export function LineVeil({onDone}:{onDone:()=>void}){
 const[out,setOut]=useState(false),done=useRef(onDone);done.current=onDone;
 useEffect(()=>{let t=0,n=0;const id=setInterval(()=>{n++;const c=document.querySelector('.fab-line>div')?.shadowRoot?.querySelector<HTMLCanvasElement>('.walkbase');if(c&&c.width>300)t++;if(t>9||n>100){clearInterval(id);setOut(true);setTimeout(()=>done.current(),900)}},100);return()=>clearInterval(id)},[]);
 const tall=typeof window!=='undefined'&&window.innerHeight>window.innerWidth;
 return <div className="gown-veil" data-out={out||undefined} aria-hidden="true" style={{backgroundImage:`url(models/gowning/line_${tall?'tall':'wide'}.webp)`}}/>;
}
