/* gown.bin / room.bin 읽기: 뼈 움직임, 옷 모양(주성분 계수), 정적 메쉬 */
type Meta={o:number;n:number;t:string;lo?:number[];sc?:number[]};
const TYPES:Record<string,any>={uint16:Uint16Array,int16:Int16Array,int8:Int8Array,uint8:Uint8Array,float32:Float32Array,uint32:Uint32Array};
export type Pack={json:any;raw:(n:string)=>any;vec:(n:string)=>Float32Array;has:(n:string)=>boolean};
export async function loadPack(url:string):Promise<Pack>{
 const [json,buf]=await Promise.all([fetch(url+'.json').then(r=>{if(!r.ok)throw Error(url);return r.json()}),fetch(url+'.bin').then(r=>{if(!r.ok)throw Error(url);return r.arrayBuffer()})]);
 const raw=(n:string)=>{const m:Meta=json.arrays[n];return new TYPES[m.t](buf,m.o,m.n)};
 const vec=(n:string)=>{const m:Meta=json.arrays[n],a=raw(n),k=m.lo!.length,out=new Float32Array(m.n);for(let i=0;i<m.n;i++)out[i]=a[i]*m.sc![i%k]+m.lo![i%k];return out};
 return {json,raw,vec,has:n=>n in json.arrays};
}
