# 웹용으로 가볍게 + 피부 가중치 + 데이터 저장
from common import *
import pickle
from scipy.spatial import cKDTree
bpy.ops.wm.open_mainfile(filepath=W+'s3.blend')
arm=bpy.data.objects['Rig'];body=bpy.data.objects['Body']
act(bpy.data.objects['SuitD']);bpy.data.objects['Zip'].select_set(True);bpy.ops.object.join();bpy.data.objects['SuitD'].name='Suit'
names,w=weights(body);co=V(body);mi=[m.name for m in body.data.materials].index('m017_opacity')
b0=dup(body,'b0');b0.modifiers.clear();b0.parent=None;keep_faces(b0,lambda f:f.material_index!=mi)
bvt=BVHTree.FromPolygons([tuple(x) for x in co],[tuple(p.vertices) for p in body.data.polygons if p.material_index!=mi])
polys=[tuple(p.vertices) for p in body.data.polygons if p.material_index!=mi]
from mathutils.geometry import barycentric_transform
def wat(pts):
  out=np.zeros((len(pts),len(names)))
  for i,p in enumerate(pts):
    l,n,fi,d=bvt.find_nearest(Vector(p));vs=polys[fi];P=co[list(vs)][:3];a=np.linalg.lstsq(np.vstack([P.T,np.ones(3)]),np.append(np.array(l),1),rcond=None)[0];a=np.clip(a,0,1);a/=a.sum();out[i]=a@w[list(vs[:3])]
  return out
tgt=dict(Suit=8200,Hood=4200,Cap=1800,Mask=1500,Glove=3600,Boot=4600)
data={}
for n,k in tgt.items():
  o=bpy.data.objects[n];mod(o,'TRIANGULATE');r=k*2/len(o.data.polygons)
  if r<1: mod(o,'DECIMATE',ratio=r)
  mod(o,'TRIANGULATE')
  c=V(o);F=np.array([p.vertices[:] for p in o.data.polygons]);M=np.array([p.material_index for p in o.data.polygons]);wt=wat(c)
  if n=='Glove':
    pass
  else:
    # 이웃 평균으로 가중치 부드럽게
    import scipy.sparse as sp
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(c),)*2);A=((A+A.T)>0).astype(float);D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1));A=D@A
    for _ in range(dict(Suit=22,Hood=16,Boot=10,Cap=20,Mask=10)[n]): wt=.5*wt+.5*(A@wt)
  if n in('Cap','Mask'): wt[:]=0;wt[:,names.index('Bip01 Head')]=1
  if n=='Hood':
    # 머리 부분은 머리뼈, 어깨 자락은 가슴
    f=np.clip((c[:,2]-1.50)/.07,0,1)[:,None];h=np.zeros_like(wt);h[:,names.index('Bip01 Head')]=1;ch=np.zeros_like(wt);ch[:,names.index('Bip01 Spine2')]=.62;wt=wt*.38+ch;wt/=wt.sum(1)[:,None];wt=wt*(1-f)+h*f
  data[n]=dict(co=c,F=F,M=M,w=wt,mats=[m.name for m in o.data.materials]);print(n,len(c),len(F))
bones=[b.name for b in arm.data.bones];data['rig']=dict(bones=bones,parent=[bones.index(b.parent.name) if b.parent else -1 for b in arm.data.bones],rest=np.array([np.array(b.matrix_local) for b in arm.data.bones]))
bw=np.zeros((len(co),len(bones)));
for i,n in enumerate(names):
  if n in bones: bw[:,bones.index(n)]=w[:,i]
for n in tgt:
  q=np.zeros((len(data[n]['co']),len(bones)))
  for i,nn in enumerate(names):
    if nn in bones: q[:,bones.index(nn)]=data[n]['w'][:,i]
  q/=np.maximum(q.sum(1),1e-9)[:,None];data[n]['w']=q
data['Body']=dict(co=co,w=bw/np.maximum(bw.sum(1),1e-9)[:,None],F=[tuple(p.vertices) for p in body.data.polygons],M=np.array([p.material_index for p in body.data.polygons]))
pickle.dump(data,open('data.pkl','wb'));bpy.ops.wm.save_as_mainfile(filepath=W+'s4.blend')
