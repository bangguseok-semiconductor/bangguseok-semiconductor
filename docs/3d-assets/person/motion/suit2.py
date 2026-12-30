import sys;sys.path.insert(0,'/home/claude/suit');sys.path.insert(1,'/home/claude/v5')
from simlib import *
from nat import solve,tick,reset_state,IDLE_L,IDLE_R,RO
import nat
PCH=PC
def path(keys,t):
  T=np.array([k[0] for k in keys],float);f=lambda v:np.asarray(v() if callable(v) else v,float);t=float(np.clip(t,T[0],T[-1]));i=int(np.clip(np.searchsorted(T,t)-1,0,len(T)-2));lo,hi=max(0,i-2),min(len(T),i+4);return PCH(T[lo:hi],np.array([f(k[1]) for k in keys[lo:hi]]),axis=0)(t)
import sys,time
g=D['Suit'];C0,F0,W0=g['co'].copy(),g['F'].copy(),g['w'].copy();n=len(C0)
_,lab=connected_components(sp.coo_matrix((np.ones(len(F0)*2),(np.r_[F0[:,0],F0[:,1]],np.r_[F0[:,1],F0[:,2]])),shape=(n,n)));main=lab==np.bincount(lab).argmax()
# 앞중심 트기: 앞면에서 x=0 가까운 모서리 줄을 복제
fc=C0[F0].mean(1);side=fc[:,0]>=.0;fm=main[F0[:,0]]
front=lambda c:(c[:,1]<-.02)&(c[:,2]>.90)
Lv=np.zeros(n,bool);Rv=np.zeros(n,bool);np.logical_or.at(Lv,F0[fm&side].ravel(),True);np.logical_or.at(Rv,F0[fm&~side].ravel(),True)
seam=np.nonzero(Lv&Rv&front(C0))[0];mp=np.arange(n);mp[seam]=n+np.arange(len(seam))
F1=F0.copy();sel=fm&~side;F1[sel]=mp[F0[sel]]
# 깃 띠도 앞에서 갈라요
F1=F1[~((~main[F0[:,0]])&(C0[F0][:,:,1].max(1)<0)&(C0[F0][:,:,2].min(1)>1.5)&(C0[F0][:,:,0].min(1)<0)&(C0[F0][:,:,0].max(1)>=0))]
CO=np.vstack([C0,C0[seam]]);WT=np.vstack([W0,W0[seam]]);main=np.r_[main,np.ones(len(seam),bool)];sgn=np.where(CO[:,0]>=0,1.,-1.);sgn[seam]=1;sgn[n:]=-1
N=len(CO);mi=np.nonzero(main)[0];inv=-np.ones(N,int);inv[mi]=np.arange(len(mi));FM=inv[F1[main[F1[:,0]]]];c=CO[mi];wt=WT[mi];sg=sgn[mi];M=len(c)
E=edges(FM);L0=np.linalg.norm(c[E[:,0]]-c[E[:,1]],axis=1);deg=np.bincount(E.ravel(),minlength=M).astype(float);A=lap(FM,M)
# 굽힘: 삼각형 맞은편 꼭짓점 연결
from collections import defaultdict
ed=defaultdict(list)
for f in FM:
  for i in range(3): a,b=sorted((f[i],f[(i+1)%3]));ed[a,b].append(f[(i+2)%3])
B=np.array([v for v in ed.values() if len(v)==2]);LB=np.linalg.norm(c[B[:,0]]-c[B[:,1]],axis=1);degB=np.maximum(np.bincount(B.ravel(),minlength=M),1).astype(float)
# 부속(깃·지퍼) → 가까운 몸판에 묶기
oi=np.nonzero(~main)[0];zipv=(CO[oi][:,1]<-.05)&(np.abs(CO[oi][:,0])<.06)&(CO[oi][:,2]<1.51)
bi=np.zeros((len(oi),4),int);bwt=np.zeros((len(oi),4));lt=np.nonzero(sg>0)[0]
for grp,ids in((zipv,lt),(~zipv&(CO[oi][:,0]>=0),lt),(~zipv&(CO[oi][:,0]<0),np.nonzero(sg<0)[0])):
  if grp.any(): d,i=cKDTree(c[ids]).query(CO[oi][grp],4);q=1/(d+.004);bi[grp]=ids[i];bwt[grp]=q/q.sum(1)[:,None]
SA=[np.array([k*.21,.025,1.428]) for k in(1,-1)];SU=[nz(np.array([k*.588,-.081,1.046])-SA[j]) for j,k in enumerate((1,-1))]
ia=[[BI[s+b] for b in(' UpperArm',' Forearm',' Hand')]+[i for b,i in BI.items() if b.startswith(s+' Finger')] for s in'LR']
arm=[np.clip(wt[:,i].sum(1)*1.15,0,1) for i in ia]
for j in(0,1):arm[j]=ss(.25,.85,arm[j])*(sg==(1,-1)[j])
ang=np.arctan2(c[:,1],c[:,0]);zf=1.0
def axis(z,k):
  q=np.interp(z,[.0,.102,.497,.80,.95],[.117,.117,.109,.095,.0])*k;y=np.interp(z,[0,.102,.497,.9],[.0,.015,-.016,0]);return q,y
# ---- 시간표
T=9.2
rL=K((0,1.),(4.5,1.),(5.0,1.10),(5.75,1.62));rR=K((0,1.),(5.75,1.),(6.2,1.10),(6.95,1.62))
dd=K((0,.0),(2.0,.55),(2.3,.53),(3.35,.54),(3.7,.50),(4.45,0))
bL=lambda t:ss(1.35,1.75,t);bR=lambda t:ss(2.75,3.15,t);aL=lambda t:ss(4.45,4.75,t);aR=lambda t:ss(5.7,6.0,t)
ring=K((-1.5,(-.50,-.36,1.12)),(-.75,(-.50,-.36,1.12)),(0,(0,-.40,1.02)),(.6,(0,-.40,.95)),(1.2,(.03,-.33,.46)),(1.7,(.03,-.24,.44)),(2.3,(0,-.24,.46)),(2.7,(-.03,-.30,.46)),(3.2,(0,-.2,.46)))
zipz=K((0,.9),(7.75,.9),(8.65,1.62))
def flap(t):
  """몸에 대고 본 옷의 자리(기본자세 공간)"""
  r=rR(t)+(rL(t)-rR(t))*ss(-.12,.12,c[:,0]+sg*.001);z=c[:,2];up=np.clip(z-r,0,None);z2=np.where(z>r,r-up*.97,z);out=ss(0,.05,up)*.028+ss(0,.02,np.clip(z-r+.02,0,None))*.004
  rad=np.stack([c[:,0]/.2,c[:,1]/.13],1);rad/=np.linalg.norm(rad,axis=1)[:,None]+1e-6
  p=np.stack([c[:,0]+rad[:,0]*out,c[:,1]+rad[:,1]*out,z2],1)
  o=.085*ss(0,.16,z-zipz(t))*np.exp(-(c[:,0]/.085)**2)*(c[:,1]<0);p[:,0]+=sg*o;p[:,1]-=o*.25
  return p,r,up
def squash(p,z,d,k):
  z1=p[:,2]-d;zm=.022+.24*np.clip(p[:,2]-.1,0,None)*min(1,d*2.2);h=.025;z2=np.where(d>1e-4,zm+h*np.logaddexp(0,(z1-zm)/h),p[:,2]);cr=np.clip((z2-z1)/.35,0,1)
  a0,b0=axis(p[:,2],k);a1,b1=axis(z2,k);q=p.copy();q[:,2]=z2;fold=1+cr*(.12+.10*np.sin(p[:,2]*70+2*np.sin(ang*2)))
  q[:,0]=a1+(p[:,0]-a0)*fold;q[:,1]=b1+(p[:,1]-b0)*fold;return q
def goal(t,G,H):
  p,r,up=flap(t);d=float(dd(t));q=squash(p,c[:,2],d,sg)
  w=wnear(q) if (d>1e-3 or (up>0).any()) else wt
  if d<=1e-3: w=np.where((up>0)[:,None],w,wt)
  for _ in range(6): w=.5*w+.5*(A@w)
  worn=skin(q,w,G,H)
  # 손에 들린 옷
  if t<3.3:
    R=ring(t);h=squash(p,c[:,2],max(0,1.0-R[2]),sg);hang=np.stack([h[:,0]+R[0],h[:,1]*(.55+.45*ss(.4,1.2,t))+R[1],h[:,2]],1)
    b=np.where(sg>0,bL(t),bR(t));mid=.5*(bL(t)+bR(t));f=ss(.0,.10,np.abs(c[:,0]));b=mid*(1-f)+b*f;b=np.where(c[:,2]>.85,mid*ss(.80,1.0,c[:,2])+b*(1-ss(.80,1.0,c[:,2])),b)[:,None]
    out=hang*(1-b)+worn*b
  else: b=np.ones((M,1));out=worn
  alpha=np.where(up>0.04,.10,.30);col=(b[:,0]>.98)
  for j,(k,af,rf) in enumerate(((1,aL,rL),(-1,aR,rR))):
    m=arm[j];a=float(af(t));s=np.clip((c-SA[j])@SU[j],0,None);perp=c-SA[j]-np.outer((c-SA[j])@SU[j],SU[j]);arr=float(rf(t))
    e=np.clip((2.86-2*arr)/.6,0,1.35)*.6
    c2=c+SU[j]*e;w2=wt if e<1e-3 else wnear(c2-np.outer(np.clip((c2-SA[j])@SU[j]-.62,0,None),SU[j]))
    onarm=skin(c2,w2,G,H)
    # 빈 소매는 어깨 구멍에서 아래로
    hole=(m>.02)&(m<.35);hc=out[hole].mean(0);dn=np.stack([hc[0]+perp[:,0]*.5+k*.02,hc[1]+perp[:,1]*.8,hc[2]-s*.93+perp[:,2]*.1],1);fl=.03+.10*np.clip(s/.6,0,1);dn[:,2]=fl+.03*np.logaddexp(0,(dn[:,2]-fl)/.03)
    sl=dn*(1-a)+onarm*a;out=out*(1-m[:,None])+sl*m[:,None]
    beyond=np.clip((s+e-.60)/.1,0,1)*a;alpha=alpha*(1-m)+m*((1-a)*.05+a*(.30*(1-beyond)+.035*beyond));col&=~((m>.05)&(a<.98))
  fin=ss(8.3,9.1,t);alpha=alpha+(1-alpha)*fin
  return out,alpha,col
def near(p): return np.argmin(((c-p)**2).sum(1)+(np.sign(p[0])!=sg)*9)
mk=dict(wL=[near(np.array([.15,-.10,1.0]))],wR=[near(np.array([-.15,-.10,1.0]))])
def mark(o,name,t):
  if name in mk: return o[mk[name][0]]+np.array([0,-.02,.0])
  k=1 if name=='eL' else -1;r=float((rL if k>0 else rR)(t));z=min(max(r-.02,1.0),1.44);x=.085+.03*ss(1.2,1.45,z);i=np.argsort(((c-np.array([k*x,-.13,z]))**2).sum(1)+(sg!=k)*9)[:6];return o[i].mean(0)+np.array([0,-.035,-.02])
HK={'L':[(-1.5,tuple(IDLE_L)),(-.55,'wL'),(4.45,'wL'),(4.8,(.33,.10,.84)),(5.15,(.36,.04,.88)),(5.5,(.47,-.20,1.02)),(5.85,(.33,-.36,1.12)),(6.15,'eR'),(6.95,'eR'),(7.2,'eL'),(7.45,'eL'),(7.7,(.05,-.20,.90)),(8.0,(.05,-.20,.90)),(8.5,(.05,-.21,1.0)),(9.1,tuple(IDLE_L))],
    'R':[(-1.5,tuple(IDLE_R)),(-.8,'wR'),(4.45,'wR'),(4.75,'eL'),(5.75,'eL'),(6.05,(-.33,.10,.84)),(6.35,(-.36,.04,.88)),(6.7,(-.47,-.20,1.02)),(7.0,(-.33,-.36,1.12)),(7.2,'eR'),(7.45,'eR'),(7.72,'zip'),(8.68,'zip'),(9.2,tuple(IDLE_R))]}
def hand(s,t,o):
  k=HK[s];i=max(0,min(len(k)-2,np.searchsorted([x[0] for x in k],t)-1))
  def ev(v):
    if v=='zip':
      z=np.clip(zipz(t),.93,1.47);j=np.argsort(((c-np.array([.01,-.13,z]))**2).sum(1)+(sg<0)*9)[:5];return o[j].mean(0)+np.array([-.03,-.075,-.045])
    return mark(o,v,t) if isinstance(v,str) else np.array(v,float)
  lo,hi=max(0,i-1),min(len(k),i+3);return PCH([q[0] for q in k[lo:hi]],np.array([ev(q[1]) for q in k[lo:hi]]),axis=0)(np.clip(t,k[0][0],k[-1][0]))
lean=K((-1.5,0),(-.7,.14),(0,.12),(.6,.30),(1.15,1.25),(1.7,1.30),(2.3,1.15),(2.65,1.28),(3.2,1.28),(3.6,1.15),(4.45,.10),(5.3,.02),(7.4,.04),(7.8,.16),(8.7,.0))
hd=K((-1.5,0),(-.9,.2),(0,.35),(1.2,-.15),(3.4,-.15),(4.4,.25),(5.2,.30),(6.8,.25),(7.8,.42),(8.4,.1),(9,0))
tw=K((-1.5,0),(-.7,-.55),(0,0),(4.5,0),(5.2,-.22),(5.8,.05),(6.4,.22),(7,0));yaw=K((-1.5,0),(-1,-.6),(-.5,-.4),(0,0),(4.5,0),(5,.45),(5.7,.1),(6.2,-.45),(6.95,0))
px=K((0,0),(.5,0),(1.0,-.085),(1.75,-.07),(2.1,.0),(2.45,.085),(3.15,.07),(3.6,0));pz=K((0,-.005),(.6,-.02),(1.2,-.09),(1.8,-.07),(2.6,-.09),(3.3,-.07),(4.4,-.004));py=K((0,0),(1.2,.10),(3.4,.10),(4.4,0))
fL=K((.65,(.112,.015,.102)),(1.1,(.10,-.22,.50)),(1.32,(.09,-.27,.52)),(1.75,(.105,-.14,.17)),(2.0,(.112,-.03,.102)),(2.2,(.112,.0,.102)));fR=K((2.05,(-.112,.015,.102)),(2.5,(-.10,-.22,.50)),(2.72,(-.09,-.27,.52)),(3.15,(-.105,-.14,.17)),(3.4,(-.112,-.03,.102)),(3.6,(-.112,.0,.102)))
tL=K((.65,0),(1.1,.35),(1.4,.65),(1.8,.2),(2.0,0));tR=K((2.05,0),(2.5,.35),(2.8,.65),(3.2,.2),(3.4,0));cu=K((0,.95),(9,.95),(9.2,.28))
gL=K((-1.5,0),(-.75,0),(-.5,1),(4.4,1),(4.65,.1),(6.0,.1),(6.15,1),(7.5,1),(7.6,.3),(7.75,1),(8.4,1),(8.7,0));gR=K((-1.5,0),(-.95,0),(-.75,1),(4.4,1),(4.6,.3),(4.75,1),(5.75,1),(5.95,.1),(7.1,.1),(7.22,1),(7.45,1),(7.58,.3),(7.72,1),(8.68,1),(8.9,0))
def cover(t):
  return [ss(1.7,2.3,t),ss(3.1,3.6,t),ss(4.1,4.5,t),.35*ss(5,6.9,t)+.65*ss(7.9,8.6,t),ss(4.6,5.0,t),ss(5.85,6.25,t),.7*ss(4.6,4.8,t)*(1-ss(5.45,5.7,t)),.7*ss(5.85,6.05,t)*(1-ss(6.65,6.9,t)),0,0,0]
def pose(t):
  tick();p=stand();p['t']=t+1.5;bend(p,float(lean(t)),float(hd(t)),float(tw(t)),0,float(yaw(t)));p['pelvis']=np.array([float(px(t)),float(py(t)),float(pz(t))]);p['footL'],p['footR']=fL(t),fR(t);p['ftRL'],p['ftRR']=eul(x=float(tL(t))),eul(x=float(tR(t)));p['kneeL']=np.array([.25,-1,.2]);p['kneeR']=np.array([-.25,-1,.2])
  G,H=solve(p);o,al,co=goal(t,G,H)
  p['handL'],p['handR']=hand('L',t,o),hand('R',t,o)
  gl,gr=float(gL(t)),float(gR(t));p['curlL']=.25+1.1*gl;p['curlR']=.25+1.1*gr;G,H=solve(p);grip(p,G,H,'L',gl);grip(p,G,H,'R',gr);G,H=solve(p);o,al,co=goal(t,G,H);return G,H,o,al,co
def run(fps=30,sub=2,it=10,t1=T):
  x=None;v=None;out=[];GG=[];HH=[];n=int((t1+1.5)*fps)+1;dt=1/(fps*sub);prev=None;cl=.28
  for f in range(n):
    tt=f/fps-1.5;cur=pose(tt)
    if prev is None: prev=cur
    if x is None: x=cur[2].copy();v=np.zeros_like(x)
    for s in range(sub):
      u=(s+1)/sub;gt=prev[2]*(1-u)+cur[2]*u;al=cur[3][:,None];y=x+v*dt*.94+np.array([0,0,-9.8])*dt*dt
      if s==0: bc=skin(BCO,BW,cur[0],cur[1]);bn=normals(bc,BF);tr=cKDTree(bc)
      for k in range(it):
        y+=(gt-y)*al*.5
        for EE,LL,dg,st in((E,L0,deg,.9),(B,LB,degB,.25)):
          dl=y[EE[:,0]]-y[EE[:,1]];l=np.linalg.norm(dl,axis=1)+1e-9;q=(l-LL)/l*.5;q=np.where(l<LL,q*.6,q);dl*=q[:,None]*st*2.2
          for a in range(3): y[:,a]+=(np.bincount(EE[:,1],dl[:,a],M)-np.bincount(EE[:,0],dl[:,a],M))/dg
        if k in(it//2,it-1):
          ds,i=tr.query(y);i0=i;off=y-bc[i];dep=(off*bn[i]).sum(1)-.011;h=cur[4]&(dep<0)&(ds<.07);y[h]-=dep[h,None]*bn[i[h]];y[:,2]=np.maximum(y[:,2],.008)
      v=(y-x)/dt;sp_=np.linalg.norm(v,axis=1)[:,None];v*=np.minimum(1,3.0/(sp_+1e-9));x=y
    fin=ss(8.4,9.15,tt);xo=x*(1-fin)+cur[2]*fin
    xs=xo.copy()
    for _ in range(3): xs=.5*xs+.5*(A@xs)
    xo=xo+(xs-xo)*(1-fin);prev=cur;full=np.zeros((N,3));full[mi]=xo;full[oi]=CO[oi]+((xo-c)[bi]*bwt[:,:,None]).sum(1)
    # 부속 자세 보정: 붙은 자리의 법선 방향으로만 살짝
    out.append(full.astype(np.float32));GG.append(cur[0]);HH.append(cur[1])
  return np.array(out),np.array(GG),np.array(HH)
if __name__=='__main__':
  t0=time.time();reset_state();o,G,H=run();cv=np.array([cover(i/30-1.5) for i in range(len(o))]);print(o.shape,time.time()-t0);np.savez('c_suit.npz',v=o,G=G,H=H,F=F1,co=CO,w=WT,cv=cv)
