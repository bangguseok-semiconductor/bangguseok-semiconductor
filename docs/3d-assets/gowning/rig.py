import numpy as np,pickle
D=pickle.load(open('/home/claude/suit/data.pkl','rb'));RG=D['rig'];BN=[b.replace('Bip01 ','') for b in RG['bones']];BI={b:i for i,b in enumerate(BN)};PAR=RG['parent'];REST=RG['rest'];HEAD=REST[:,:3,3]
nz=lambda v:v/(np.linalg.norm(v)+1e-12)
def rot(ax,a):
  ax=nz(np.asarray(ax,float));c,s=np.cos(a),np.sin(a);x,y,z=ax;K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)*c+s*K+(1-c)*np.outer(ax,ax)
def eul(x=0,y=0,z=0): return rot((0,0,1),z)@rot((1,0,0),x)@rot((0,1,0),y)
def basis(d,n):  # d 방향, n 기준면
  d=nz(d);n=nz(n-d*(n@d));return np.stack([d,n,np.cross(d,n)],1)
def slerp(A,B,t):
  R=A.T@B;an=np.arccos(np.clip((np.trace(R)-1)/2,-1,1))
  if an<1e-6: return A
  ax=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]])/(2*np.sin(an)+1e-12);return A@rot(ax,an*t)
LEN={}
def ik(P,T,a,b,pole):
  d=T-P;L=np.linalg.norm(d);L2=np.clip(L,abs(a-b)+1e-3,(a+b)*.999);u=d/(L+1e-9);x=(a*a-b*b+L2*L2)/(2*L2);h=np.sqrt(max(a*a-x*x,0));p=nz(pole-u*(pole@u));return P+u*x+p*h,P+u*L2
def solve(p):
  """p: 포즈 사전 → 뼈별 (회전 G, 머리 위치)"""
  G=[None]*len(BN);H=np.zeros((len(BN),3));loc=p.get('loc',{})
  for i,b in enumerate(BN):
    q=PAR[i];pg=G[q] if q>=0 else np.eye(3)
    H[i]=(H[q]+pg@(HEAD[i]-HEAD[q])) if q>=0 else HEAD[i]+np.asarray(p.get('pelvis',(0,0,0)))
    if q<0: G[i]=p.get('pelR',np.eye(3))
    else: G[i]=pg@loc.get(b,np.eye(3))
    if b in('L UpperArm','R UpperArm'):
      s=b[0];k=1 if s=='L' else -1;fi,hi=BI[s+' Forearm'],BI[s+' Hand'];T=p['hand'+s];pole=p.get('pole'+s,np.array([k*.5,.6,-.7]))
      A,Bn,Cn=HEAD[i],HEAD[fi],HEAD[hi];la,lb=np.linalg.norm(Bn-A),np.linalg.norm(Cn-Bn)
      E,W2=ik(H[i],T,la,lb,pole);n0=np.cross(Bn-A,Cn-Bn);n1=np.cross(E-H[i],W2-E)
      if np.linalg.norm(n1)<1e-5:n1=np.cross(E-H[i],pole)
      G[i]=basis(E-H[i],n1)@basis(Bn-A,n0).T;gf=basis(W2-E,n1)@basis(Cn-Bn,n0).T
      # 손 방향: 손가락 방향 f, 손바닥 방향 m
      f0=nz(HEAD[BI[s+' Finger2']]-Cn);a0=HEAD[BI[s+' Finger1']]-HEAD[BI[s+' Finger4']];m0=nz(np.cross(f0,a0))*k
      hd=p.get('ori'+s)
      if hd is None: gh=gf@loc.get(s+' Hand',np.eye(3))
      else:
        gh=basis(hd[0],hd[1])@basis(f0,m0).T
        # 손목 비틀림의 절반을 아래팔로 나눠요
        rel=gf.T@gh;ax=nz(Cn-Bn);qv=np.array([rel[2,1]-rel[1,2],rel[0,2]-rel[2,0],rel[1,0]-rel[0,1]]);w=1+np.trace(rel);tw=2*np.arctan2((qv@ax),w);gf=gf@rot(ax,np.clip(tw,-2,2)*.55)
        rel=gf.T@gh;an=np.arccos(np.clip((np.trace(rel)-1)/2,-1,1))
        if an>1.25: gh=slerp(gf,gh,1.25/an)
      LEN[s]=(gf,gh)
    elif b in('L Forearm','R Forearm'): G[i]=LEN[b[0]][0]
    elif b in('L Hand','R Hand'): G[i]=LEN[b[0]][1]
    elif b[2:8]=='Finger':
      s=b[0];k=1 if s=='L' else -1;cu=p.get('curl'+s,.25);hi=BI[s+' Hand'];f0=nz(HEAD[BI[s+' Finger2']]-HEAD[hi]);a0=nz(HEAD[BI[s+' Finger1']]-HEAD[BI[s+' Finger4']])
      if b[8]=='0': G[i]=pg@rot(a0*k,cu*.25)@rot(f0*k,cu*.3)
      else: G[i]=pg@rot(a0*k*-1,-cu*(.95 if len(b)>9 else .8)*(1+.06*int(b[8])))
    elif b in('L Thigh','R Thigh'):
      s=b[0];k=1 if s=='L' else -1;ci,fi=BI[s+' Calf'],BI[s+' Foot'];ft=p['foot'+s];pole=p.get('knee'+s,np.array([k*.12,-1,.1]));A,Bn,Cn=HEAD[i],HEAD[ci],HEAD[fi]
      E,W2=ik(H[i],ft,np.linalg.norm(Bn-A),np.linalg.norm(Cn-Bn),pole);side=np.array([1.,0,0]);n1=np.cross(E-H[i],W2-E);n1=nz(n1) if np.linalg.norm(n1)>1e-4 else side
      if n1@side<0:n1=-n1
      n0=nz(np.cross(Bn-A,Cn-Bn));n0=n0 if n0@side>0 else -n0
      G[i]=basis(E-H[i],n1)@basis(Bn-A,n0).T;LEN['k'+s]=basis(W2-E,n1)@basis(Cn-Bn,n0).T;LEN['f'+s]=p.get('ftR'+s,np.eye(3))
    elif b in('L Calf','R Calf'): G[i]=LEN['k'+b[0]]
    elif b in('L Foot','R Foot'): G[i]=LEN['f'+b[0]]
  return np.array(G),H
def skin(co,w,G,H):
  out=np.zeros_like(co)
  for i in np.nonzero(w.sum(0)>1e-6)[0]:
    out+=w[:,i:i+1]*((co-HEAD[i])@G[i].T+H[i])
  return out
