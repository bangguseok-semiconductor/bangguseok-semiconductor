/* gown.bin / room.bin 읽기: 뼈 움직임, 옷 모양(주성분 계수), 정적 메쉬 */
type Meta={o:number;n:number;t:string;lo?:number[];sc?:number[]};
const TYPES:Record<string,any>={uint16:Uint16Array,int16:Int16Array,int8:Int8Array,uint8:Uint8Array,float32:Float32Array,uint32:Uint32Array};
export type Pack={json:any;raw:(n:string)=>any;vec:(n:string)=>Float32Array;has:(n:string)=>boolean};
/* on(받은 양, 전체): 진행률 표시용 */
export async function loadPack(url:string,on?:(got:number,all:number)=>void):Promise<Pack>{
 const ok=(r:Response)=>{if(!r.ok)throw Error(url);return r},J=fetch(url+'.json').then(r=>ok(r).json());
 const [json,buf]=await Promise.all([J,fetch(url+'.bin').then(async r=>{ok(r);const j=await J;let all=0;for(const m of Object.values(j.arrays) as Meta[])all=Math.max(all,m.o+m.n*TYPES[m.t].BYTES_PER_ELEMENT);if(!r.body||!on)return r.arrayBuffer();
  const out=new Uint8Array(all+8),rd=r.body.getReader();let n=0;for(;;){const {done,value}=await rd.read();if(done)break;out.set(value,n);n+=value.length;on(n,all)}if(n<all)throw Error(url);return out.buffer})]);
 /* 뼈 방향은 앞 장면과의 차이만 담아 뒀어요 → 다시 더해서 펼치기 */
 if(json.delta)for(const c in json.clips){const m:Meta=json.arrays[c+'.q'],a=new Int16Array(buf as ArrayBuffer,m.o,m.n),F=json.clips[c].frames,b=json.bones.length,q=new Int16Array(m.n);let i=0;for(let j=0;j<4;j++)for(let k=0;k<b;k++){let v=0;for(let f=0;f<F;f++){v+=a[i++];q[(f*b+k)*4+j]=v*4}}a.set(q)}
 const raw=(n:string)=>{const m:Meta=json.arrays[n];return new TYPES[m.t](buf,m.o,m.n)};
 const vec=(n:string)=>{const m:Meta=json.arrays[n],a=raw(n),k=m.lo!.length,out=new Float32Array(m.n);for(let i=0;i<m.n;i++)out[i]=a[i]*m.sc![i%k]+m.lo![i%k];return out};
 return {json,raw,vec,has:n=>n in json.arrays};
}
