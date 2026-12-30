import bpy,numpy as np,json
from PIL import Image
import cv2
W='/home/claude/room/';OUT='/home/claude/bf/public/models/gowning/';bpy.ops.wm.open_mainfile(filepath=W+'baked.blend')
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
  T=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',T);T=T.reshape(-1,3);mi=np.empty(len(me.loop_triangles),int);me.loop_triangles.foreach_get('material_index',mi)
  for k,m in enumerate(me.materials):
    t=T[mi==k]
    if not len(t): continue
    l=t.ravel();key=np.concatenate([co[vi[l]].round(5),nor[l].round(2),U[1][l].round(5),U[0][l].round(4)],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);L=l[first];K=f'{g}.{m.name}'
    p=Y(co[vi[L]])
    if m.name=='Light' and g=='room': q=(np.abs(np.abs(p[:,0])-.715)<.02)&(p[:,2]>1.9);p[q,0]=np.sign(p[q,0])*(.715+(np.abs(p[q,0])-.715)*1.75)
    lo=p.min(0);sc=np.maximum((p.max(0)-lo)/65535,1e-9);put(K+'.pos',np.round((p-lo)/sc),np.uint16,lo=lo.tolist(),sc=sc.tolist());put(K+'.nor',np.round(Y(nor[L])*127),np.int8);put(K+'.lm',np.round(np.clip(U[1][L],0,1)*65535),np.uint16)
    if m.name=='Sign': put(K+'.uv',np.round(np.clip(U[0][L],0,1)*65535),np.uint16)
    put(K+'.idx',inv.ravel(),np.uint32 if len(L)>65535 else np.uint16);J['parts'].append(dict(k=K,g=g,m=m.name))
  a=np.load(W+f'lm_{g}.npy');R=a.shape[0];cov=(a[...,3]>0).astype(np.float32)
  # 섬(UV 조각) 안에서만 잡음 줄이기
  cv=np.zeros((R,R),np.int32);pts=np.round(U[1]*np.array([1,-1])*R+np.array([0,R])).astype(np.int32)
  par=np.arange(len(me.polygons))
  c=np.clip(a[...,:3],0,None);lum=c.max(2);med=cv2.medianBlur(np.clip(c,0,20).astype(np.float32),3);hot=lum>3*np.maximum(med.max(2),.02);c[hot]=med[hot]
  c=oidn(fill(c.astype(np.float32),lum>1e-5))
  # 빈 곳은 가까운 값으로
  hole=(lum<=1e-6)&(cov==0);mx=dict(room=2.2,air=1.6)[g];J['scale'][g]=mx;im=np.clip(np.sqrt(np.clip(c/mx,0,1))*255+.5,0,255).astype(np.uint8);im=cv2.inpaint(im,hole.astype(np.uint8),2,cv2.INPAINT_TELEA) if 0<hole.sum()<R*R*.0 else im
  Image.fromarray(im).save(OUT+f'lm_{g}.webp',quality=90);print(g,R,mx,float(c[lum>0].mean()),len(me.polygons))
open(OUT+'room.bin','wb').write(buf);json.dump(J,open(OUT+'room.json','w'),separators=(',',':'));print(len(buf))
