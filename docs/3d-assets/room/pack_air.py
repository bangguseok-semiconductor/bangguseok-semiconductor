# 새 에어샤워: 모양은 가볍게, 색은 눈높이에서 계산한 여섯 면 그림으로
import bpy,numpy as np,json,sys
from PIL import Image
sys.path.insert(0,'/home/claude/room2');from exr import load
W='/home/claude/room2/';OUT='/home/claude/bf/public/models/gowning/';bpy.ops.wm.open_mainfile(filepath=W+'room.blend')
J=json.load(open('/tmp/room.bak.json' if 0 else OUT+'room.json'));B=open(OUT+'room.bin','rb').read();old=J['arrays'];J['arrays']={};J['parts']=[p for p in J['parts'] if p['g'] not in('air','pano')];buf=bytearray()
def put(n,a,dt,**k):
  a=np.ascontiguousarray(np.asarray(a).astype(dt))
  while len(buf)%4:buf.append(0)
  J['arrays'][n]=dict(o=len(buf),n=int(a.size),t=np.dtype(dt).name,**k);buf.extend(a.tobytes())
for n,m in old.items():
  if n.startswith('air.'):continue
  put(n,np.frombuffer(B,dtype=m['t'],count=m['n'],offset=m['o']),m['t'],**{k:m[k] for k in('lo','sc') if k in m})
V=[];F=[];S=[];o=0
for ob in bpy.context.scene.objects:
  if not ob.name.startswith('air_') or ob.name in('air_Chrome','air_Black'):continue
  me=ob.data;me.calc_loop_triangles();c=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',c);c=c.reshape(-1,3);t=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('vertices',t);V.append(np.stack([c[:,0],c[:,2],-c[:,1]],1));F.append(t+o);S.append(np.full(len(c),255 if ob.name=='air_SteelA' else 0));o+=len(c)
V=np.concatenate(V);F=np.concatenate(F);S=np.concatenate(S);k,first,inv=np.unique(np.c_[V.round(5),S],axis=0,return_index=True,return_inverse=True);V=V[first];S=S[first];F=inv.reshape(-1)[F]
lo=V.min(0);sc=(V.max(0)-lo)/65535;put('air.pano.pos',np.round((V-lo)/sc),np.uint16,lo=lo.tolist(),sc=sc.tolist());put('air.pano.steel',S,np.uint8);put('air.pano.idx',F,np.uint16);J['parts'].append(dict(k='air.pano',g='pano',m='Pano'));print('점',len(V),'삼각형',len(F)//3)
# 큐브맵: GL 방향 규칙대로 다시 찍기
FA=dict(px=((1,0,0),(0,0,1)),nx=((-1,0,0),(0,0,1)),py=((0,0,1),(0,1,0)),ny=((0,0,-1),(0,-1,0)),pz=((0,-1,0),(0,0,1)),nz=((0,1,0),(0,0,1)))
I={n:load(W+f'pano_{n}.exr') for n in FA};R=int(sys.argv[1]) if len(sys.argv)>1 else 1152;mx=5.0;J['scale']['pano']=mx
g=(np.arange(R)+.5)/R*2-1;s,t=np.meshgrid(g,g);one=np.ones_like(s)
GL=dict(px=(one,-t,-s),nx=(-one,-t,s),py=(s,one,t),ny=(s,-one,-t),pz=(s,-t,one),nz=(-s,-t,-one));import cv2;tot=0
for n,(dx,dy,dz) in GL.items():
  d=np.stack([dx,-dz,dy],-1);f,u=(np.array(q,float) for q in FA[n]);x=np.cross(u,-f);y=np.cross(-f,x);w=d@f;im=I[n];r=im.shape[0];px=((d@x)/w+1)/2*r-.5;py=(1-(d@y)/w)/2*r-.5
  c=cv2.remap(im,px.astype(np.float32),py.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);a=np.clip(np.sqrt(np.clip(c/mx,0,1))*255+np.random.default_rng(3).uniform(-.5,.5,c.shape)*.8+.5,0,255).astype(np.uint8);p=OUT+f'air_{n}.webp';Image.fromarray(a).save(p,quality=95 if n in('nx','pz','nz') else 90,method=6);import os;tot+=os.path.getsize(p)
print('그림 KB',tot//1024);open(OUT+'room.bin','wb').write(buf);json.dump(J,open(OUT+'room.json','w'),separators=(',',':'));print(len(B),'→',len(buf))
