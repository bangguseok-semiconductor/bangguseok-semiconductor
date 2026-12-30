# 자연스러운 자세: 실제 사람 동작에서 비슷한 손 위치를 찾아 어깨·팔꿈치·손목·손가락을 가져오고, 남은 차이만 관절 계산으로 맞춰요
import sys;sys.path.insert(0,'/home/claude/suit')
from rig import *
import rig as _r
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as RO
import os
S_=np.diag([-1.,1,1]);mir=lambda G:S_@G@S_
ARM=lambda s:[BI[s+' Clavicle'],BI[s+' UpperArm'],BI[s+' Forearm'],BI[s+' Hand']]+[BI[b] for b in BN if b.startswith(s+' Finger')]
AL,AR=ARM('L'),ARM('R');SP=BI['Spine2'];CH='/home/claude/v5/db.npz'
if not os.path.exists(CH):
  M=pickle.load(open('/home/claude/v5/mocap.pkl','rb'));X=[];Q=[];src=[]
  for n,a in M.items():
    if 'sit_' in n or 'drunk' in n or 'umbrella' in n or 'phone' in n:continue
    G,P=a['G'][1:].astype(float),a['P'][1:].astype(float);C=G[:,SP]
    for A,mm in((AL,0),(AR,1)):
      S0=P[:,SP]+np.einsum('fij,j->fi',C,HEAD[A[1]]-HEAD[SP]);x=np.einsum('fji,fj->fi',C,P[:,A[3]]-S0);rel=np.einsum('fji,fbjk->fbik',C,G[:,A])
      if mm:x=x*[-1,1,1];rel=mir(rel)
      X.append(x);Q.append(rel);src+=[n]*len(x)
  X=np.concatenate(X);Q=np.concatenate(Q);src=np.array(src)
  # 비슷한 자리 겹침 줄이기 (1.5cm·팔꿈치 방향 기준)
  E=np.einsum('fij,j->fi',Q[:,1],HEAD[AL[2]]-HEAD[AL[1]]);key=np.round(np.c_[X/.018,E/.05]).astype(int);_,i=np.unique(key,axis=0,return_index=True);X,Q=X[i],Q[i];q=RO.from_matrix(Q.reshape(-1,3,3)).as_quat().reshape(len(X),-1,4).astype(np.float32);np.savez(CH,X=X.astype(np.float32),q=q);print('동작 표본',len(X))
_d=np.load(CH);DX,DQ=_d['X'].astype(float),_d['q'].astype(float);
# 손이 내려가 있는데 팔꿈치만 옆으로 뻗은 자세(허리에 손)는 빼기
_e=np.einsum('fij,j->fi',RO.from_quat(DQ[:,1]).as_matrix(),HEAD[AL[2]]-HEAD[AL[1]]);_ok=~((DX[:,2]<-.30)&(_e[:,0]>.115)&(DX[:,0]<.16));DX,DQ=DX[_ok],DQ[_ok];DT=cKDTree(DX)
def look(x,K=48,bw=.035):
  d,i=DT.query(x,K);w=np.exp(-((d-d[0])/bw)**2/2);w=w*np.exp(-((d)/.25)**2);w/=w.sum()+1e-12;q=DQ[i];ref=q[0:1];s=np.sign((q*ref).sum(2));s[s==0]=1;q=(q*s[...,None]*w[:,None,None]).sum(0);q/=np.linalg.norm(q,axis=1)[:,None];return q
class State:
  prev={};cur={};a=.32
ST=State()
def tick():ST.prev=dict(ST.cur)
def reset_state():ST.prev={};ST.cur={}
def swing(a,b):
  a,b=nz(a),nz(b);c=np.cross(a,b);s=np.linalg.norm(c);d=np.clip(a@b,-1,1)
  return np.eye(3) if s<1e-8 else rot(c/s,np.arctan2(s,d))
def arm(s,G,H,T,p):
  k=1 if s=='L' else -1;A=AL if s=='L' else AR;C=G[SP];ro=A[1];S0=H[SP]+C@(HEAD[ro]-HEAD[SP]);x=C.T@(T-S0);x=x*[k,1,1];r=np.linalg.norm(x);x=x*min(1,.60/max(r,1e-6));q=look(x)
  if s in ST.prev:
    pq=ST.prev[s];sg=np.sign((q*pq).sum(1));sg[sg==0]=1;q=pq*(1-ST.a)+q*sg[:,None]*ST.a;q/=np.linalg.norm(q,axis=1)[:,None]
  ST.cur[s]=q;R=RO.from_quat(q).as_matrix();R=mir(R) if k<0 else R;R=C@R
  cl,ua,fa,ha=A[:4];G[cl]=R[0];H[cl]=H[SP]+C@(HEAD[cl]-HEAD[SP]);H[ua]=H[cl]+R[0]@(HEAD[ua]-HEAD[cl]);u0,l0=HEAD[fa]-HEAD[ua],HEAD[ha]-HEAD[fa];eb=H[ua]+R[1]@u0
  pole=eb-H[ua];ex=p.get('elb'+s)
  if ex is not None:pole=nz(pole)*(1-ex[1])+nz(np.asarray(ex[0],float))*ex[1]
  E,W=ik(H[ua],T,np.linalg.norm(u0),np.linalg.norm(l0),pole)
  G[ua]=swing(R[1]@u0,E-H[ua])@R[1];H[fa]=E;G[fa]=swing(R[2]@l0,W-E)@R[2];H[ha]=W;hd=p.get('ori'+s);loc=R[2].T@R[3];wt=p.get('oriw'+s,1.)
  gh=G[fa]@loc
  if hd is not None:
    f0=nz(HEAD[BI[s+' Finger2']]-HEAD[ha]);a0=HEAD[BI[s+' Finger1']]-HEAD[BI[s+' Finger4']];m0=nz(np.cross(f0,a0))*k;g2=basis(hd[0],hd[1])@basis(f0,m0).T;gh=slerp(gh,g2,wt)
    rel=G[fa].T@gh;ax=nz(l0);qv=np.array([rel[2,1]-rel[1,2],rel[0,2]-rel[2,0],rel[1,0]-rel[0,1]]);tw=2*np.arctan2(qv@ax,1+np.trace(rel));G[fa]=G[fa]@rot(ax,np.clip(tw,-1.9,1.9)*.6)
    rel=G[fa].T@gh;an=np.arccos(np.clip((np.trace(rel)-1)/2,-1,1));gh=slerp(G[fa],gh,min(1,.95/max(an,1e-6)))
  G[ha]=gh;cu=float(p.get('curl'+s,.28));f0=nz(HEAD[BI[s+' Finger2']]-HEAD[ha]);a0=nz(HEAD[BI[s+' Finger1']]-HEAD[BI[s+' Finger4']]);gr=np.clip((cu-.28)/.8,0,1)
  names=[b for b in BN if b.startswith(s+' Finger')];m_t=nz(np.cross(a0,f0))  # 엄지를 검지 쪽으로 모으는 축
  for j,b in enumerate(names):
    i=BI[b];pa=PAR[i];li=(R[3].T if len(b)==9 else R[4+names.index(BN[pa])].T)@R[4+j]
    # 손바닥 쪽으로 굽히기: 뿌리·가운데·끝 마디가 서로 다르게, 새끼 쪽일수록 조금 더
    n_=int(b[8]);jn=0 if len(b)==9 else int(b[9])
    if n_==0:gl=rot(f0*k,cu*(.50,.62,.70)[jn])@rot(m_t,cu*(.42,.10,0)[jn])
    else:gl=rot(a0*k*-1,cu*(.66,1.04,.58)[jn]*(1+.07*(n_-1)))
    G[i]=G[pa]@slerp(li,gl,gr);H[i]=H[pa]+G[pa]@(HEAD[i]-HEAD[pa])
_i=pickle.load(open('/home/claude/v5/mocap.pkl','rb'));IG=_i['m_idle_neutral_01']['G'][1:].astype(float);IP=_i['m_idle_neutral_01']['P'][1:].astype(float)
# 앞뒤가 이어지게 끝 25프레임을 앞과 섞기
_n=len(IG)-25;_w=np.linspace(0,1,25)[:,None];_q=RO.from_matrix(IG.reshape(-1,3,3)).as_quat().reshape(len(IG),-1,4)
def _mix(a,b,w):
  sg=np.sign((a*b).sum(-1,keepdims=True));sg[sg==0]=1;q=a*(1-w)+b*sg*w;return q/np.linalg.norm(q,axis=-1,keepdims=True)
_q2=_q[:_n].copy();_q2[:25]=_mix(_q[_n:_n+25],_q[:25],_w[:,None]);IG=RO.from_quat(_q2.reshape(-1,4)).as_matrix().reshape(_n,-1,3,3);_p=IP[:_n].copy();_p[:25]=IP[_n:_n+25]*(1-_w[:,None])+IP[:25]*_w[:,None];IP=_p
STAND={b:IP[:,BI[b]].mean(0) for b in('L Hand','R Hand','L Foot','R Foot','L Calf','R Calf','L Thigh','R Thigh')}
IDLE_L,IDLE_R=STAND['L Hand'],STAND['R Hand']
def idle_at(t):
  f=(t*30)%_n;i=int(f);j=(i+1)%_n;u=f-i;q=_mix(_q2[i],_q2[j],u);return RO.from_quat(q).as_matrix(),IP[i]*(1-u)+IP[j]*u
SPN=('Spine','Spine1','Spine2','Neck','Head')
def solve(p):
  g,h=idle_at(p.get('t',0)+p.get('off',0));loc=dict(p.get('loc',{}))
  for b in SPN:loc[b]=g[PAR[BI[b]]].T@g[BI[b]]@loc.get(b,np.eye(3))
  q={**p,'oriL':None,'oriR':None,'loc':loc,'pelR':p.get('pelR',np.eye(3))@g[0],'pelvis':np.asarray(p['pelvis'],float)+(h[0]-HEAD[0])}
  for s,k in(('L',1),('R',-1)):
    d=np.array([k*.112,.015,.102]);f=np.asarray(p['foot'+s],float);w=1-np.clip(np.linalg.norm(f-d)/.10,0,1);w=w*w*(3-2*w);q['foot'+s]=f+(STAND[s+' Foot']-d)*w;fr=g[BI[s+' Foot']];q['ftR'+s]=p.get('ftR'+s,np.eye(3))@slerp(np.eye(3),fr,.35+.65*w)
    hip=h[BI[s+' Thigh']];mid=(hip+h[BI[s+' Foot']])/2;kn=nz(h[BI[s+' Calf']]-mid+np.array([0,-.02,0]));kp=nz(np.asarray(p.get('knee'+s,np.array([k*.12,-1,.1])),float));q['knee'+s]=kn*w+kp*(1-w)
  G,H=_r.solve(q)
  for s in'LR':arm(s,G,H,np.asarray(p['hand'+s],float),p)
  return G,H
