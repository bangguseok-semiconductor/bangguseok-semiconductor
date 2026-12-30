# 장갑 끼기 계산: MHR 왼손 위로 니트릴 장갑이 늘어나며 미끄러져 들어가요. 단위 cm
from arms import *
from scipy.spatial import cKDTree
import scipy.sparse as sp,pickle
rng=np.random.default_rng(4)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
FG=('index','middle','ring','pinky')
def pose(s,curl,thumb,ry=(0,0,0,0),wrist=(0,0),tw=0,el=.3):
  d={f'{s}_elbow_bend':el,f'{s}_wrist_ry':wrist[0],f'{s}_wrist_rz':wrist[1],f'{s}_lowarm_twist':tw}
  for f,c,y in zip(FG,curl,ry):
    for k in range(3):d[f'{s}_{f}{k+1}_rz']=c[k]
    d[f'{s}_{f}1_ry']=y
  for k,v in thumb.items():d[f'{s}_thumb{k}']=v
  return d
jn=lambda T,n:T[J.index(n)]
def frame(T,s):
  o=jn(T,s+'_wrist');a=jn(T,s+'_middle1')-o;a/=np.linalg.norm(a);t=jn(T,s+'_index1')-jn(T,s+'_pinky1');t-=a*(t@a);t/=np.linalg.norm(t);n=np.cross(a,t);return o,np.array([t,n,a])
def normals(c,F):
  n=np.cross(c[F[:,1]]-c[F[:,0]],c[F[:,2]]-c[F[:,0]]);o=np.zeros_like(c)
  for i in range(3):np.add.at(o,F[:,i],n)
  return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
SHAPE=None
def arm(s,d):
  """손목 기준 좌표(엄지쪽, 손등/손바닥, 손끝)로 돌려줘요"""
  v,T,Q=verts(params(d),SHAPE);o,R=frame(T,s);return (v-o)@R.T,(T-o)@R.T
sel={}
for s in 'lr':
  m=np.zeros(len(l['base_shape']));near=[i for i,n in enumerate(J) if n[:2]==s+'_' and any(k in n for k in('arm','wrist','thumb','index','middle','ring','pinky'))]
  m=(l['skin_weights']*np.isin(l['skin_indices'],near)).sum(1)>.5;ids=np.nonzero(m)[0];mp=-np.ones(len(m),int);mp[ids]=np.arange(len(ids));f=F[m[F].all(1)];sel[s]=(ids,mp[f])
if __name__=='__main__':
  IN=pose('l',[(.10,.10,.08),(.05,.08,.06),(.08,.10,.08),(.15,.14,.10)],{'0_ry':0,'0_rz':0,'1_ry':0,'1_rz':.1,'2_rz':.1})
  v,T=arm('l',IN);print({n:jn(T,'l_'+n).round(1).tolist() for n in('lowarm','thumb1','thumb2','thumb3','thumb_null','index1','index2','index_null','middle1','middle_null','ring1','ring_null','pinky1','pinky_null')})
  base=v.copy()
  for k in('0_ry','0_rz','1_rx','1_ry','1_rz'):
    d=dict(IN);d['l_thumb'+k]=d.get('l_thumb'+k,0)+.3;_,U=arm('l',d);print(k,(jn(U,'l_thumb_null')-jn(T,'l_thumb_null')).round(2))
  for f in FG:
    d=dict(IN);d[f'l_{f}1_ry']+=.2;_,U=arm('l',d);print(f,'ry',(jn(U,f'l_{f}_null')-jn(T,f'l_{f}_null')).round(2))
  for k in('wrist_ry','wrist_rz','lowarm_twist'):
    d=dict(IN);d['l_'+k]+=.3;_,U=arm('l',d);print(k,(jn(U,'l_lowarm')-jn(T,'l_lowarm')).round(2))
