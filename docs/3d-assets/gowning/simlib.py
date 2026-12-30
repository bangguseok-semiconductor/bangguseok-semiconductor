from rig import *
from scipy.interpolate import PchipInterpolator as PC
from scipy.spatial import cKDTree
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def K(*k):
  t=[a for a,_ in k];v=np.array([np.atleast_1d(np.asarray(b,float)) for _,b in k]);f=PC(t,v,axis=0)
  return lambda x:(lambda r:r[0] if len(r)==1 else r)(f(np.clip(x,t[0],t[-1])))
BCO,BW=D['Body']['co'],D['Body']['w'];HAIR=2
bf=[];
for f,m in zip(D['Body']['F'],D['Body']['M']):
  for i in range(1,len(f)-1): bf.append((f[0],f[i],f[i+1],m))
bf=np.array(bf);BMAT=bf[:,3];BF=bf[:,:3]
def normals(c,F):
  n=np.cross(c[F[:,1]]-c[F[:,0]],c[F[:,2]]-c[F[:,0]]);o=np.zeros_like(c)
  for i in range(3): np.add.at(o,F[:,i],n)
  return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
BT=cKDTree(BCO)
def wnear(p,k=8):
  d,i=BT.query(p,k);w=1/(d+.012)**2;w/=w.sum(1)[:,None];return np.einsum('nk,nkb->nb',w,BW[i])
def lap(F,n):
  e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n));A=((A+A.T)>0).astype(float).tocsr();return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def edges(F):
  e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);return np.unique(e,axis=0)
def stand(): 
  return dict(pelvis=np.zeros(3),footL=np.array([.112,.015,.102]),footR=np.array([-.112,.015,.102]),handL=np.array([.31,-.02,.86]),handR=np.array([-.31,-.02,.86]),poleL=np.array([.35,1,-.15]),poleR=np.array([-.35,1,-.15]),curlL=.28,curlR=.28,loc={})
def bend(p,a,h=0,tw=0,side=0,yaw=0):
  """a 앞으로 숙임(라디안 합), h 고개, tw 몸통 비틀기, side 옆 기울기"""
  p['pelR']=eul(x=a*.34,y=side*.4)
  for b in('Spine','Spine1','Spine2'): p['loc'][b]=eul(x=a*.22,y=side*.2,z=tw/3)
  p['loc']['Neck']=eul(x=h*.4,z=yaw*.4);p['loc']['Head']=eul(x=h*.6,z=yaw*.6)
# 옷에 가려진 몸을 살짝 줄이는 부위 (다리L, 다리R, 골반, 몸통, 팔L, 팔R, 손L, 손R, 머리, 발L, 발R)
PN=['legL','legR','pel','torso','armL','armR','handL','handR','head','footL','footR'];_g=[]
for b in BN:
  s=b[0];q=b[2:]
  if q in('Thigh','Calf'):_g.append(0 if s=='L' else 1)
  elif q in('Foot','Toe0'):_g.append(9 if s=='L' else 10)
  elif q in('UpperArm','Forearm'):_g.append(4 if s=='L' else 5)
  elif q=='Hand' or q[:6]=='Finger':_g.append(6 if s=='L' else 7)
  elif b=='Pelvis':_g.append(2)
  elif b in('Spine','Spine1','Spine2') or q=='Clavicle':_g.append(3)
  else:_g.append(8)
BP=np.zeros((len(BCO),11))
for i,p in enumerate(_g): BP[:,p]+=BW[:,i]
BP/=BP.sum(1)[:,None];BN0=normals(BCO,BF)
_t=(BP[:,2]+BP[:,3]>.5)&(BCO[:,2]<1.06);BP[_t]=0;BP[_t,2]=1
HG=np.exp(-((BCO[:,2]-.92)/.085)**2)*_t
def shrink(cv):
  a=BP@np.asarray(cv);r=BCO-BN0*(a*.014*(1-HG))[:,None];r[:,:2]*=(1-.22*HG*a)[:,None];return r
def grip(p,G,H,s,g,l=.085):
  d=nz(H[BI[s+' Hand']]-H[BI[s+' Forearm']]);p['hand'+s]=p['hand'+s]-d*l*g
