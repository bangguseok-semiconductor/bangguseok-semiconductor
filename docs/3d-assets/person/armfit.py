# MHR(Apache 2.0) 팔·손을 우리 뼈대의 기본 자세에 맞추고, 손금·주름·손톱을 그림으로 굽기
import sys;sys.path.insert(0,'/home/claude/v3');import os;os.chdir('/home/claude/v3')
from skin import *
import skin as SKN
os.chdir('/home/claude/v4')
import pickle
from PIL import Image
from bake import raster,closest
R=pickle.load(open('rb.pkl','rb'));RJ=R['J'];print([b for b in R['bones'] if ' L ' in b][:30])
nz=lambda a:a/np.linalg.norm(a)
B2={'uparm':'UpperArm','lowarm':'Forearm','wrist':'Hand'};FN={'thumb':0,'index':1,'middle':2,'ring':3,'pinky':4}
uvA=l['texcoords'];TF=l['tf'];out={}
for s,S in(('l','L'),('r','R')):
  ids,f=sel[s];mm=np.zeros(len(l['base_shape']),bool);mm[ids]=True;fm=mm[F].all(1);tuv=uvA[TF[fm]]
  d=pose(s,[(.12,.12,.08)]*4,{'1_rz':.1},(0,0,0,0),(0,0),0,.05);v,T=arm(s,d);c=v[ids];g=lambda n:jn(T,s+'_'+n);r=lambda n:RJ[f'Bip01 {S} {n}']
  fr=lambda a,m,i,p:(lambda f_,w_:np.stack([f_,nz(w_-f_*(w_@f_)),np.cross(f_,nz(w_-f_*(w_@f_)))],1))(nz(m-a),i-p)
  Fm=fr(g('wrist'),g('middle1'),g('index1'),g('pinky1'));Fr=fr(r('Hand'),r('Finger2'),r('Finger1'),r('Finger4'))
  if s=='l' or True:print(s,'손 길이비',np.linalg.norm(r('Finger2')-r('Hand'))/np.linalg.norm(g('middle1')-g('wrist')))
  hs=np.mean([np.linalg.norm(r(f'Finger{k}')-r('Hand'))/np.linalg.norm(g(n+'1')-g('wrist')) for n,k in FN.items() if k])
  X={}
  RH=Fr@Fm.T
  def seg(n0,n1,b0,b1,ref):  # 뼈 방향·길이 맞추기, 비틀림은 ref 회전에서
    a0,a1,t0,t1=g(n0),g(n1),r(b0),r(b1);u=nz(a1-a0);w=nz(t1-t0);u2=ref@u;cr=np.cross(u2,w);dt=u2@w;K_=np.array([[0,-cr[2],cr[1]],[cr[2],0,-cr[0]],[-cr[1],cr[0],0]]);Ro=(np.eye(3)+K_+K_@K_/(1+dt))@ref;k=np.linalg.norm(t1-t0)/np.linalg.norm(a1-a0);return Ro@(hs*(np.eye(3)-np.outer(u,u))+k*np.outer(u,u)),a0,t0,Ro
  X['wrist']=(RH*hs,g('wrist'),r('Hand'))
  lo=seg('lowarm','wrist','Forearm','Hand',RH);X['lowarm']=lo[:3];up=seg('uparm','lowarm','UpperArm','Forearm',lo[3]);X['uparm']=up[:3]
  for n,k in FN.items():
    a=[n+'1',n+'2',n+'3',n+'_null'];b=[f'Finger{k}',f'Finger{k}1',f'Finger{k}2']
    Rr=RH
    for q in range(3):
      if q<2:z_=seg(a[q],a[q+1],b[q],b[q+1],Rr);X[a[q]]=z_[:3];Rr=z_[3]
      else:X[a[2]]=(Rr*hs,g(a[2]),r(b[2]))
  # 관절마다 어느 변환을 쓸지
  names=list(X);col_={}
  def key(nm):
    nm=nm[2:]
    for n in FN:
      if nm.startswith(n):
        k=nm[len(n):].strip('_');k=k[0] if k and k[0].isdigit() else '3';return n+k if k in'123' else 'wrist'
    return 'wrist' if 'wrist' in nm else 'lowarm' if 'lowarm' in nm else 'uparm'
  WM=np.zeros((len(ids),len(names)))
  for k in range(8):
    si,sw=l['skin_indices'][ids,k],l['skin_weights'][ids,k]
    for j in np.unique(si):
      if J[j][:2]!=s+'_':kk='uparm'
      else:kk=key(J[j])
      m=si==j;WM[m,names.index(kk)]+=sw[m]
  WM/=WM.sum(1)[:,None]
  P=np.zeros_like(c)
  for j,n in enumerate(names):M_,a,t=X[n];P+=WM[:,j:j+1]*((c-a)@M_.T+t)
  # 그림: 촘촘한 점의 색·높이를 펼친 그림으로
  Sx,DF=dense(f,len(c),2);PD=Sx@c;SKN.normN=normals(PD,DF);h,C,nl=detail(s,d,PD,T)
  out[s]=dict(P=P,f=f,tuv=tuv,W=WM,names=names,h=h,C=C,nail=nl,Sx=Sx,DF=DF,c=c,PD=PD,hs=hs);print(s,'점',len(P),'uv',tuv.reshape(-1,2).min(0),tuv.reshape(-1,2).max(0),P.min(0),P.max(0))
pickle.dump(out,open('arms_fit.pkl','wb'))
print('RB 팔 범위',R['v'][R['w'][:,[i for i,b in enumerate(R['bones']) if 'L Forearm' in b]].sum(1)>.5].min(0))
