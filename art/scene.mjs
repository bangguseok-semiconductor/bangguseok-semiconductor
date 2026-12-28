import {make} from '../src/mesh.ts'
import {order,station} from '../src/line.ts'
import fs from 'node:fs'
const v={id:order[4],detail:false,fp:true,cut:false,xray:false,exploded:0,oht:true,utility:-1,part:'',removed:[],floor:1}
const data=m=>m.pieces.map(p=>[p.geo.type[0],p.color,p.key,p.mat.elements.map(x=>+x.toFixed(6))])
const room=data(make(v)),truck=t=>data(make({...v,car:t}))
const scene={order,room:room.concat(truck(16.21),truck(47.55),truck(84.6)),inside:order.map(id=>data(make({...v,id,detail:true,cut:true})))}
console.log(room.length,scene.inside.map(g=>g.length))
fs.writeFileSync('art/layout.tmp',JSON.stringify(scene))
