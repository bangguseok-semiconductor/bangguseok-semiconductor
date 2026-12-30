# GNM 얼굴(Apache 2.0)을 지금 사람의 이목구비 위치·머리 모양에 맞추기
import numpy as np,pickle
from scipy.spatial import cKDTree
R=pickle.load(open('rb.pkl','rb'));Z=np.load('/home/claude/gnm/gnm_head.npz',allow_pickle=False)
tv=Z['template_vertex_positions'].astype(float);B=Z['vertex_identity_basis'].astype(float);E=Z['expression_basis'];tri=Z['triangles'];gn=[str(x) for x in Z['vertex_group_names']];VG=Z['vertex_groups'];print(gn)
# GNM은 y가 위, z가 앞 → 우리 축(z 위, -y 앞)
A=np.array([[1,0,0],[0,0,-1],[0,1,0]],float);print('범위',tv.min(0),tv.max(0))
tv=tv@A.T;B=B@A.T
hm=np.nonzero(R['M']==[i for i,m in enumerate(R['mats']) if 'head' in m][0])[0]
def at(px,py,pick=None):  # 피부 그림의 위치(1200px 기준) → 3D
  p=np.array([px/1200,1-py/1200]);t=R['uv'][hm];a,b,c=t[:,0],t[:,1],t[:,2];d=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]);d=np.where(np.abs(d)<1e-12,1e-12,d);u=((p[0]-a[:,0])*(c[:,1]-a[:,1])-(p[1]-a[:,1])*(c[:,0]-a[:,0]))/d;v=((b[:,0]-a[:,0])*(p[1]-a[:,1])-(b[:,1]-a[:,1])*(p[0]-a[:,0]))/d;m=np.maximum(np.maximum(-u,-v),u+v-1);i=np.argmin(m);f=R['F'][hm[i]];w=np.array([1-u[i]-v[i],u[i],v[i]]);return w@R['v'][f],m[i]
LMK=dict([(36,(484,343)),(39,(556,346)),(42,(647,346)),(45,(717,342)),(37,(503,331)),(38,(533,331)),(40,(533,353)),(41,(503,353)),(43,(666,331)),(44,(698,331)),(46,(698,353)),(47,(666,353)),(48,(538,488)),(54,(658,487)),(51,(600,471)),(57,(600,511)),(62,(600,488)),(33,(600,429)),(31,(577,425)),(35,(625,425)),(30,(600,402)),(27,(600,330)),(8,(600,592))])
ls=[l.split() for l in open('/home/claude/gnm/src/gnm/shape/data/landmarks/head_sparse_68.txt') if l.strip()];ls=np.array(ls,float).reshape(-1,3,2);print(len(ls))
P=[];I=[];wt=[]
for k,(x,y) in LMK.items():
  p,m=at(x,y);P.append(p);I.append(k);wt.append(1.0 if m<.01 else .3);print(k,p.round(4),round(m,3)) if m>.01 else None
P=np.array(P);wt=np.array(wt);lw=lambda X:np.einsum('kj,kjd->kd',ls[I][:,:,1],X[ls[I][:,:,0].astype(int)])
def sim(a,b,w):
  w=w/w.sum();ma,mb=w@a,w@b;H=((a-ma)*w[:,None]).T@(b-mb);U,S,Vt=np.linalg.svd(H);D=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]);Ro=Vt.T@D@U.T;s=(S*np.diag(D)).sum()/((w[:,None]*(a-ma)**2).sum());return s,Ro,mb-s*Ro@ma
s,Ro,t=sim(lw(tv),P,wt);print('배율',s,'오차 mm',np.linalg.norm(s*lw(tv)@Ro.T+t-P,axis=1).mean()*1000)
hv=np.unique(R['F'][hm]);hp=R['v'][hv];hn=R['n'][hv]
sk=VG[gn.index('skin_exterior')]>.5
nh=253;x=np.zeros(nh);reg=np.ones(nh)
use=[i for i in range(nh) if str(Z['identity_names'][i]).startswith('head')];Bh=B[use]
def nrm(X):
  n=np.cross(X[tri[:,1]]-X[tri[:,0]],X[tri[:,2]]-X[tri[:,0]]);o=np.zeros_like(X)
  for i in range(3):np.add.at(o,tri[:,i],n)
  return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
# 머리카락 부분은 원본 겉면이 두꺼워서 얼굴·귀·목만 겉면을 맞춰요
face=np.nonzero(sk)[0];xh=np.zeros(len(use));T_=cKDTree(hp)
for it in range(14):
  X=tv+np.tensordot(xh,Bh,1);s,Ro,t=sim(lw(X),P,wt) if it<3 else (s,Ro,t);Y=s*X@Ro.T+t;n=nrm(Y)
  d,j=T_.query(Y[face]);ok=(d<.012)&((n[face]*hn[j]).sum(1)>.75)&(Y[face][:,2]<P[I.index(36)][2]+.06)&(Y[face][:,1]<.02+P[I.index(36)][1]+.09);v=face[ok];q=hp[j[ok]];nn=hn[j[ok]]
  # 최소제곱: 점-면 + 표식
  G=s*np.einsum('kvd,ed->kve',Bh[:,v],Ro);A1=np.einsum('kve,ve->vk',G,nn);b1=((q-Y[v])*nn).sum(1)+A1@xh
  LB=np.stack([lw(Bh[k]) for k in range(len(use))]);G2=s*np.einsum('kvd,ed->kve',LB,Ro);A2=G2.transpose(1,2,0).reshape(-1,len(use));b2=(P-lw(Y)).ravel()+A2@xh;w2=np.repeat(wt,3)*14
  lam=(.0006 if it>8 else .0022) if it>4 else .006;AA=np.vstack([A1*.25,A2*w2[:,None],np.eye(len(use))*lam*np.sqrt(len(v))*.12]);bb=np.r_[b1*.25,b2*w2,np.zeros(len(use))];xh=np.linalg.lstsq(AA,bb,rcond=None)[0]
  if it%4==1 or it==13:print(it,len(v),'겉면 mm',(np.abs(((q-Y[v])*nn).sum(1)).mean()*1000).round(2),'표식 mm',(np.linalg.norm(lw(Y)-P,axis=1).mean()*1000).round(2),'계수 크기',np.abs(xh).max().round(2))
X=tv+np.tensordot(xh,Bh,1);Y=s*X@Ro.T+t
jr=Z['joint_regressor'];pickle.dump(dict(Y=Y,X=X,xh=xh,use=use,s=s,Ro=Ro,t=t,J=(s*(jr@X)@Ro.T+t),A=A),open('fit.pkl','wb'));print('관절',dict(zip(['neck','head','le','re'],(s*(jr@X)@Ro.T+t).round(3).tolist())))
