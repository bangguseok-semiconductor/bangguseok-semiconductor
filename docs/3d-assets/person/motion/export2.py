# 웹용 묶음: 뼈 움직임 + 옷 모양(주성분 압축) + 정적 메쉬 → gown.bin / gown.json
import sys;sys.path.insert(0,'/home/claude/suit')
from simlib import *
import json,bpy
from scipy.spatial.transform import Rotation as RO
OUT='/home/claude/v5/pk/';import os;os.makedirs(OUT,exist_ok=True)
buf=bytearray();J=dict(arrays={},clips={},garments={},bones=[])
def put(name,a,dt,**k):
  a=np.ascontiguousarray(a.astype(dt))
  while len(buf)%4: buf.append(0)
  J['arrays'][name]=dict(o=len(buf),n=int(a.size),t=np.dtype(dt).name,**k);buf.extend(a.tobytes())
def q16(name,a,lo=None):
  lo=a.reshape(-1,a.shape[-1]).min(0);hi=a.reshape(-1,a.shape[-1]).max(0);sc=(hi-lo)/65535;sc[sc==0]=1;put(name,np.round((a-lo)/sc),np.uint16,lo=[float(x) for x in lo],sc=[float(x) for x in sc])
YUP=lambda v:np.stack([v[...,0],v[...,2],-v[...,1]],-1)   # three.js 축
PM=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
# 얼굴 뼈는 머리에 합치기
used=[i for i in range(len(BN)) if not(BN[i] not in('Head',) and PAR[i]>=0 and BP.shape and (lambda j:(lambda f:f(f,j))(lambda f,k:k>=0 and (BN[k]=='Head' or f(f,PAR[k]))))(PAR[i]))]
mapb={i:(used.index(i) if i in used else used.index(BI['Head'])) for i in range(len(BN))}
def rew(w):
  o=np.zeros((len(w),len(used)))
  for i in range(w.shape[1]): o[:,mapb[i]]+=w[:,i]
  idx=np.argsort(-o,1)[:,:4];v=np.take_along_axis(o,idx,1);v/=np.maximum(v.sum(1),1e-9)[:,None];return idx,v
J['bones']=[BN[i] for i in used];J['rest']=[[round(float(x),5) for x in YUP(HEAD[i])] for i in used]
# 몸: UV 모서리로 쪼개기
bpy.ops.wm.open_mainfile(filepath='/home/claude/suit/s4.blend');me=bpy.data.objects['Body'].data;me.calc_loop_triangles()
uv=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
nm=np.empty(len(me.vertices)*3);me.vertices.foreach_get('normal',nm);nm=nm.reshape(-1,3)
key={};pi=[];pu=[];tri={0:[],1:[],2:[]};names=[m.name for m in me.materials]
for t in me.loop_triangles:
  for l in t.loops:
    v=me.loops[l].vertex_index;k=(v,round(uv[l,0],4),round(uv[l,1],4))
    if k not in key: key[k]=len(pi);pi.append(v);pu.append(uv[l])
    tri[t.material_index].append(key[k])
pi=np.array(pi);pu=np.array(pu);print(names,len(pi),[len(v)//3 for v in tri.values()],pu.min(0),pu.max(0))
q16('body.pos',YUP(BCO[pi]));put('body.nor',np.round(YUP(nm[pi])*127),np.int8);q16('body.uv',pu);ix,wv=rew(BW);put('body.si',ix[pi],np.uint8);put('body.sw',np.round(wv[pi]*255),np.uint8)
o=[];J['bodyGroups']=[]
for m in range(len(names)): J['bodyGroups'].append([len(o),len(tri[m]),names[m]]);o+=tri[m]
put('body.idx',np.array(o),np.uint16)
# 가려질 때 줄어드는 방향·부위
full=np.ones(11);dv=shrink(full)-BCO;put('body.shr',np.round(np.clip(YUP(dv)[pi]/.08,-1,1)*127),np.int8)
top=np.argsort(-BP,1)[:,:2];put('body.part',np.concatenate([top[pi],np.round(np.take_along_axis(BP,top,1)[pi]*255).astype(int)],1),np.uint8)
def bones(name,G,H,step=1):
  G,H=G[::step][:,used],H[::step][:,used];f=len(G);M=PM@G@PM.T;q=RO.from_matrix(M.reshape(-1,3,3)).as_quat().reshape(f,-1,4)
  for i in range(1,f): s=np.sign((q[i]*q[i-1]).sum(1));q[i]*=np.where(s==0,1,s)[:,None]
  put(name+'.q',np.round(q*32767),np.int16);put(name+'.r',YUP(H[:,0]).astype(np.float32),np.float32);J['clips'][name]=dict(frames=f,fps=30/step)
J['parent']=[-1 if PAR[i]<0 else used.index(mapb[PAR[i]] if False else [u for u in used if u==PAR[i]][0]) for i in used]
for n in('idle','shower','walk','run'): z=np.load(f'c_{n}.npz');bones(n,z['G'],z['H'])
for n,K_ in(('cap',26),('mask',20),('suit',72),('hood',30),('glove',48),('boot',38)):
  z=np.load(f'c_{n}.npz');bones(n,z['G'],z['H']);v=YUP(z['v']).astype(np.float64);f,N,_=v.shape;X=v.reshape(f,-1);mu=X.mean(0);U,S,Vt=np.linalg.svd(X-mu,full_matrices=False);k=min(K_,f);C=U[:,:k]*S[:k];P=Vt[:k];sc=np.abs(P).max(1);P8=np.round(P/sc[:,None]*127);P8b=P8/127*sc[:,None]
  C=(X-mu)@np.linalg.pinv(P8b);err=np.linalg.norm((C@P8b+mu-X).reshape(f,N,3),axis=2);print(n,f,N,'오차 mm 평균 %.2f 최대 %.1f'%(err.mean()*1000,np.percentile(err,99.9)*1000))
  co=z['co'];w=z['w'];F=z['F'];q16(n+'.mu',mu.reshape(N,3));put(n+'.P',P8,np.int8);put(n+'.C',C*sc,np.float32);q16(n+'.rest',YUP(co));put(n+'.idx',F,np.uint16);ix,wv=rew(w);put(n+'.si',ix,np.uint8);put(n+'.sw',np.round(wv*255),np.uint8)
  part=dict(cap='Cap',mask='Mask',suit='Suit',hood='Hood',glove='Glove',boot='Boot')[n]
  if part in('Hood','Boot'):
    g=D[part];tv=np.zeros(N,int)
    for f_,m_ in zip(g['F'],g['M']):
      nmn=g['mats'][m_]
      if nmn!=g['mats'][0]: tv[f_]=1
    put(n+'.tint',tv,np.uint8);print(n,g['mats'],tv.sum())
  J['garments'][n]=dict(n=N,tris=len(F),k=k,frames=f)
  if n not in('idle','shower'): put(n+'.cv',np.round(z['cv']*255),np.uint8)
J['stride']={k:float(np.load(f'c_{k}.npz')['stride']) for k in('walk','run')}
open(OUT+'gown.bin','wb').write(buf);json.dump(J,open(OUT+'gown.json','w'),separators=(',',':'));import gzip;print(len(buf),len(gzip.compress(bytes(buf))),len(used))
