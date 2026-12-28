import fs from 'node:fs'
import {seed,stream,packLights} from '../src/surfaces.ts'
import {make} from '../src/mesh.ts'
import {order} from '../src/line.ts'
const a = (await WebAssembly.instantiate(fs.readFileSync('optics/lens.wasm'))).instance.exports
const mem=new Uint8Array(a.memory.buffer)
mem.set(fs.readFileSync('optics/irradiance.raw'),a.lights())
mem.set(fs.readFileSync('optics/markings.bin'),a.lettering())
let scene=seed(),layout=packLights(scene)
const [width,mode='start',samples='1',car='no']=process.argv.slice(2)
const w=Number(width),h=Math.round(w*.565)
if(mode==='cut'||mode==='oht')scene=make({id:order[4],floor:1,fp:true,cut:false,detail:false,exploded:0,xray:false,oht:true,part:'',removed:[],utility:-1,access:mode==='cut'?4:-1})
if(car!=='no')scene.pieces.push(...make({id:order[4],floor:1,fp:true,car:Number(car),exploded:0,removed:[]}).pieces)
const data=stream(scene,layout)
mem.set(new Uint8Array(data.buffer),a.storage())
if(a.setup(data.length/44)<1)throw Error('too many geometry instances')
const [x,y,z,angle,pitch,zoom]=({start:[-6.17,1.6,1.205,-1.199,-.08,1.18],main:[-7.55,1.62,1.18,-1.245,-.061,1.27],cvd:[8.25,1.63,-1.07,Math.PI,.025,1.04],near:[6.631,1.61,1.43,Math.PI+.13,.153,1.029],cut:[8.25,1.63,.98,Math.PI,.087,.946],oht:[9.37,1.61,-1.45,Math.PI-.282,-.22,.965]})[mode]
a.camera(w,h,x,y,z,Math.sin(angle),Math.cos(angle),Math.sin(pitch),Math.cos(pitch),zoom)
const out=Buffer.alloc(w*h*4),start=Date.now()
for(let j=0;j<h;j+=128)for(let i=0;i<w;i+=128){
 const u=Math.min(w-i,128),v=Math.min(h-j,128)
 a.render(i,j,u,v,+samples)
 for(let l=0;l<v;l++){
  const k=a.rgbOut()+l*u*4;out.set(mem.subarray(k,k+u*4),((l+j)*w+i)*4)
 }
}
console.log(mode,Date.now()-start,'ms')
fs.writeFileSync('/tmp/'+mode+'.rgba',out)
