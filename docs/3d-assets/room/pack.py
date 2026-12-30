import bpy,numpy as np,json
from PIL import Image
import cv2
W='/home/claude/room2/';OUT='/home/claude/bf/public/models/gowning/';bpy.ops.wm.open_mainfile(filepath=W+'baked.blend')
import ctypes as C
from scipy.ndimage import distance_transform_edt as edt
def fill(c,ok):
  i=edt(~ok,return_distances=False,return_indices=True);return c[i[0],i[1]]
def oidn(c):
  L=C.CDLL('/usr/local/lib/python3.13/dist-packages/bpy/lib/libOpenImageDenoise.so.2');V=C.c_void_p
  for n,r in(('oidnNewDevice',V),('oidnNewFilter',V),('oidnGetDeviceError',C.c_int)): getattr(L,n).restype=r
  d=V(L.oidnNewDevice(1));L.oidnCommitDevice(d);f=V(L.oidnNewFilter(d,b'RT'));h,w,_=c.shape;src=np.ascontiguousarray(c,np.float32);out=np.zeros_like(src);z=C.c_size_t
  for n,a in((b'color',src),(b'output',out)): L.oidnSetSharedFilterImage(f,n,a.ctypes.data_as(V),3,z(w),z(h),z(0),z(0),z(0))
  L.oidnSetFilterBool(f,b'hdr',C.c_bool(True));L.oidnCommitFilter(f);L.oidnExecuteFilter(f);e=C.c_char_p();print('oidn',L.oidnGetDeviceError(d,C.byref(e)),e.value);return out
buf=bytearray();J=dict(arrays={},parts=[],scale={})
def put(name,a,dt,**k):
  a=np.ascontiguousarray(np.asarray(a).astype(dt))
  while len(buf)%4: buf.append(0)
  J['arrays'][name]=dict(o=len(buf),n=int(a.size),t=np.dtype(dt).name,**k);buf.extend(a.tobytes())
Y=lambda v:np.stack([v[...,0],v[...,2],-v[...,1]],-1)
for g in('room','air'):
  me=bpy.data.objects[g].data;me.calc_loop_triangles();n=len(me.loops);vi=np.empty(n,int);me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
  nor=np.array([c.vector[:] for c in me.corner_normals]);U=[]
  for nm in('UVMap','LM'): u=np.empty(n*2);me.uv_layers[nm].data.foreach_get('uv',u);U.append(u.reshape(-1,2))
  a=np.load(W+f'lm_{g}.npy');R=a.shape[0];cov=(a[...,3]>0).astype(np.float32)
  # 섬(UV 조각) 안에서만 잡음 줄이기
  cv=np.zeros((R,R),np.int32);pts=np.round(U[1]*np.array([1,-1])*R+np.array([0,R])).astype(np.int32)
  par=np.arange(len(me.polygons))
  c=np.clip(a[...,:3],0,None);lum=c.max(2);med=cv2.medianBlur(np.clip(c,0,20).astype(np.float32),3);hot=lum>3*np.maximum(med.max(2),.02);c[hot]=med[hot]
  c=oidn(fill(c.astype(np.float32),lum>1e-5))
  nl=len(me.polygons);ls=np.empty(nl,int);lt=np.empty(nl,int);me.polygons.foreach_get('loop_start',ls);me.polygons.foreach_get('loop_total',lt);pn=np.empty(nl*3);me.polygons.foreach_get('normal',pn);pn=pn.reshape(-1,3);pm=np.empty(nl,int);me.polygons.foreach_get('material_index',pm);LMu=U[1].copy()
  mw=np.zeros(nl);cen=np.zeros((nl,3));big=np.zeros(nl,bool);uvc=np.zeros((nl,2))
  for i in range(nl):
    q=LMu[ls[i]:ls[i]+lt[i]]*R;uvc[i]=q.mean(0);d=q-uvc[i];w_=np.linalg.eigvalsh(d.T@d/len(d));mw[i]=2*np.sqrt(max(w_[0],0));cen[i]=co[vi[ls[i]:ls[i]+lt[i]]].mean(0)
  big=mw>4.5
  # 큰 면은 섬 가장자리에서 한 칸 안쪽을 읽기
  for i in np.nonzero(big)[0]:
    sl=slice(ls[i],ls[i]+lt[i]);d=LMu[sl]*R-uvc[i];n_=np.linalg.norm(d,axis=1)[:,None]+1e-9;LMu[sl]=(uvc[i]+d*np.maximum(0,1-1.6/n_))/R
  from scipy.spatial import cKDTree
  bi=np.nonzero(big)[0];bl=np.concatenate([np.arange(ls[i],ls[i]+lt[i]) for i in bi]);bp=np.concatenate([np.full(lt[i],i) for i in bi]);tr=cKDTree(co[vi[bl]]);fix=0
  for i in np.nonzero(~big)[0]:
    if me.materials[pm[i]].name=='Cloth':continue
    lp=np.arange(ls[i],ls[i]+lt[i]);c0=co[vi[lp]];near=set()
    for p in c0:near|=set(bp[k] for k in tr.query_ball_point(p,.0135))
    if not near:continue
    near=np.array(list(near));k=near[np.argmax(pn[near]@pn[i])]
    if pn[k]@pn[i]<.05:continue
    kl=np.arange(ls[k],ls[k]+lt[k]);kc=co[vi[kl]]
    for l_,p in zip(lp,c0):LMu[l_]=LMu[kl[np.argmin(np.linalg.norm(kc-p,axis=1))]]
    fix+=1
  print(g,'작은 면',(~big).sum(),'옆 면 빛으로',fix);U[1]=LMu
  T=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',T);T=T.reshape(-1,3);mi=np.empty(len(me.loop_triangles),int);me.loop_triangles.foreach_get('material_index',mi)
  for k,m in enumerate(me.materials):
    t=T[mi==k]
    if not len(t): continue
    l=t.ravel();key=np.concatenate([co[vi[l]].round(5),nor[l].round(2),U[1][l].round(5),U[0][l].round(4)],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);L=l[first];K=f'{g}.{m.name}'
    p=Y(co[vi[L]])
    if m.name=='Light' and g=='room': q=(np.abs(np.abs(p[:,0])-.715)<.02)&(p[:,2]>1.9);p[q,0]=np.sign(p[q,0])*(.715+(np.abs(p[q,0])-.715)*1.75)
    lo=p.min(0);sc=np.maximum((p.max(0)-lo)/65535,1e-9);put(K+'.pos',np.round((p-lo)/sc),np.uint16,lo=lo.tolist(),sc=sc.tolist());put(K+'.nor',np.round(Y(nor[L])*127),np.int8);put(K+'.lm',np.round(np.clip(U[1][L],0,1)*65535),np.uint16)
    if m.name=='Sign': put(K+'.uv',np.round(np.clip(U[0][L],0,1)*65535),np.uint16)
    if m.name=='Cloth':
      px=np.clip((LMu[l]*np.array([1,-1])*R+np.array([0,R])).astype(int),0,R-1);ir=c[px[:,1],px[:,0]];vv=vi[l];acc=np.zeros((len(co),3));cn=np.zeros(len(co));np.add.at(acc,vv,ir);np.add.at(cn,vv,1);acc/=np.maximum(cn,1)[:,None]
      e=np.vstack([vi[t[:,[0,1]]],vi[t[:,[1,2]]],vi[t[:,[2,0]]]])
      for _ in range(14):
        z=np.zeros_like(acc);zn=np.zeros(len(co));np.add.at(z,e[:,0],acc[e[:,1]]);np.add.at(z,e[:,1],acc[e[:,0]]);np.add.at(zn,e[:,0],1);np.add.at(zn,e[:,1],1);acc=np.where(zn[:,None]>0,.4*acc+.6*z/np.maximum(zn,1)[:,None],acc)
      put(K+'.irr',np.round(np.clip(np.sqrt(np.clip(acc[vi[L]]/dict(room=2.2,air=1.6)[g],0,1))*255,0,255)),np.uint8)
    elif m.name in(('White2','Silver','Steel','Dark','Black','Navy','Blue','Yellow') if g=='room' else ('Silver','Black','Navy','Dark')):
      # 가는 테·손잡이: 면마다 고르게 읽어서 얼룩을 없애기
      lpoly=np.repeat(np.arange(nl),lt)[l];uu=LMu[l];ce=np.zeros((nl,2));np.add.at(ce,np.repeat(np.arange(nl),lt),LMu);ce/=lt[:,None];ac=np.zeros((len(l),3))
      for t_ in(.12,.25,.4,.55,.7):
        q_=uu*(1-t_)+ce[lpoly]*t_;px=np.clip((q_*np.array([1,-1])*R+np.array([0,R])).astype(int),0,R-1);ac+=c[px[:,1],px[:,0]]/5
      put(K+'.irr',np.round(np.clip(np.sqrt(np.clip(ac[first]/dict(room=2.2,air=1.6)[g],0,1))*255,0,255)),np.uint8)
    put(K+'.idx',inv.ravel(),np.uint32 if len(L)>65535 else np.uint16);J['parts'].append(dict(k=K,g=g,m=m.name))
  # 빈 곳은 가까운 값으로
  hole=(lum<=1e-6)&(cov==0);mx=dict(room=2.2,air=1.6)[g];J['scale'][g]=mx;im=np.clip(np.sqrt(np.clip(c/mx,0,1))*255+.5,0,255).astype(np.uint8);im=cv2.inpaint(im,hole.astype(np.uint8),2,cv2.INPAINT_TELEA) if 0<hole.sum()<R*R*.0 else im
  Image.fromarray(im).save(OUT+f'lm_{g}.webp',quality=90);print(g,R,mx,float(c[lum>0].mean()),len(me.polygons))
open(OUT+'room.bin','wb').write(buf);json.dump(J,open(OUT+'room.json','w'),separators=(',',':'));print(len(buf))
