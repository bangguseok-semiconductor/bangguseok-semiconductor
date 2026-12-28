// Original equipment markings and simulation diagrams. No vendor artwork or machine screen captures.
import {createRequire} from 'node:module'
import fs from 'node:fs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const sheet=createCanvas(2048,2048), c=sheet.getContext('2d')
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
function txt(text,x,y,size,col,heavy=false,align='left'){
 c.fillStyle=col;c.font=(heavy?'bold ':'')+size+'px "Liberation Sans", "DejaVu Sans", sans-serif'
 c.textAlign=align;c.fillText(text,x,y)
}
const dark='#102531',ink='#24415b',paper='#f5f7f4',blue='#174979',off='#c9d4d8'
const names=['CRYSTAL','OXIDATION','LITHO','DRY ETCH','CVD','Cu CMP','PROBE','ASSEMBLY']
const sub=['SILICON  /  CZ','THERMAL  /  VF','IMMERSION  /  DUV','PLASMA  /  ICP','THIN FILM  /  PECVD','INTERCONNECT','WAFER SORT','DIE ATTACH']
const code=['CZ','VF','LI','ET','CV','CP','WS','DA']
function pick(j,h) {
 c.setTransform(1,0,0,1,((j-1)%4)*512,Math.floor((j-1)/4)*256)
 c.scale(1,256/h);rect(0,0,512,h,paper)
}
const d=Array.from({length:8},(_,i)=>i)
for(let j of d){
 pick(j+1,310)
 rect(0,0,512,310,'#b4c9cf')
 rect(0,0,512,36,'#1d4363')
 txt(code[j]+'-0'+(j+1)+'   /   '+names[j],12,25,18,paper,true)
 txt('AUTO     09:12:47',326,24,15,'#b6e4ff')
 rect(449,6,51,22,'#0e8a64');txt('RDY',457,22,14,'#efffeb',true)
 for(let p=0;p<6;p++) {
  rect(5+p*84,39,82,19,p===0?'#1b7fa8':'#e3e8e5')
  txt(['Monitor','Process','Log','Alarm','Carrier','Setup'][p],44+p*84,53,12,p===0?paper:ink,true,'center')
 }
 rect(5,61,315,218,'#203747')
 for(let k=0;k<13;k++)rect(16+k*24,65,1,208,'#284758')
 for(let k=0;k<10;k++)rect(9,70+k*22,308,1,'#284758')
 for(let k=0;k<5;k++){
  const x=[38,130,222,130,130][k],y=[116,74,116,140,201][k]
  rect(x,y,61,43,'#688399');rect(x+2,y+2,57,39,'#135768');rect(x+2,y+2,57,12,'#45af99')
  txt(['PM 1','PM 2','PM 3','TRANSFER','LL'][k],x+30,y+12,10,'#103543',true,'center')
  c.beginPath();c.arc(x+30,y+27,9,0,6.29);c.strokeStyle='#cbf4ed';c.lineWidth=2;c.stroke()
 }
 rect(99,137,31,4,off);rect(191,137,31,4,off);rect(159,117,4,23,off);rect(159,183,4,18,off)
 for(let k=0;k<3;k++){rect(20+k*99,249,88,21,off);txt('LP0'+(k+1),34+k*99,264,12,ink);rect(87+99*k,253,11,11,'#14a06b')}
 rect(325,61,182,217,'#f1f5f4')
 for(let k=0;k<6;k++){
  rect(330,65+k*21,172,19,k%2?'#dce8eb':'#e7f1f3')
  txt(['Interlock','Chamber','Vacuum','Carrier','Sequence','Control'][k],333,79+k*21,12,ink)
  txt(['NORMAL','STANDBY','OK','IDLE','READY','AUTO'][k],495,79+k*21,11,'#036649',true,'right')
 }
 rect(329,195,174,78,dark)
 for(let k=0;k<3;k++){
  c.strokeStyle=['#38d0d1','#dadd75','#41dd86'][k];c.beginPath()
  for(let i=0;i<166;i++)c.lineTo(333+i,266-15*k-15*(i>33&&i<125)-2*Math.sin(i*.9+k))
  c.stroke()
 }
 rect(5,283,502,22,ink);txt(' SYSTEM READY     •     TOUCH FOR PROCESS VIEW',14,299,13,'#e4ecf1')
 pick(9+j,124)
 rect(0,0,118,124,blue)
 txt('0'+(j+1),57,87,69,paper,true,'center')
 txt(names[j],142,65,49,dark,true)
 txt(sub[j],144,99,21,'#44637b',true)
 rect(476,0,36,124,'#b3c3c8');rect(476,0,36,59,blue)
}
for(let j of [17,18,19,20,21]){
 pick(j,108);rect(0,0,512,108,'#131d22')
 txt(j===21?'AUTO    I/O':'LP – 0'+(j-16),256,81,75,paper,true,'center')
}
pick(22,170);rect(0,0,512,170,'#eceae2');txt('WAFER   TRANSFER',34,72,41,dark,true);txt('LOAD PORT   /   300 mm',34,135,32,ink,true)
function barcode(){
 pick(27,283);rect(0,0,512,283,'#f1efeb')
 let x=22
 for(let j=0;x<484;j++){const w=2+(j*13%7);rect(x,16,w,162,dark);x+=w+3+(j*17%6)}
 txt('F  3  0  0   –   0  2  7  4',256,244,32,'#162834',true,'center')
}
barcode()
pick(23,116);rect(0,0,512,116,'#244769');txt('E F E M   /   300',253,83,64,paper,true,'center')
pick(24,91);txt('FAB  02       /       BAY   A',251,68,43,ink,true,'center')
pick(25,246);rect(0,0,512,79,'#f4ab37')
txt('CAUTION',255,62,61,'#141d21',true,'center')
c.fillStyle='#e8b140';c.beginPath();c.moveTo(79,102);c.lineTo(140,220);c.lineTo(20,220);c.closePath();c.fill();c.strokeStyle=dark;c.lineWidth=9;c.stroke()
txt('!',80,194,65,dark,true,'center')
txt('Moving parts',164,145,39,dark,true);txt('Keep hands clear',164,202,37,dark)
pick(26,174);rect(0,0,512,174,'#ffcc39');txt('EMERGENCY',256,73,64,dark,true,'center');txt('STOP',256,147,66,'#922919',true,'center')
pick(28,139);txt('OHT    107',256,105,85,ink,true,'center')
pick(29,154);rect(0,0,512,154,'#00654b');txt('EXIT     →',256,119,113,paper,true,'center')
fs.writeFileSync('optics/markings.png',sheet.toBuffer('image/png'))
fs.writeFileSync('optics/markings.bin',Buffer.from(c.getImageData(0,0,2048,2048).data.buffer))
