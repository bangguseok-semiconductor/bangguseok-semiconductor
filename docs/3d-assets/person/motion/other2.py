import sys;sys.path.insert(0,'/home/claude/suit');sys.path.insert(1,'/home/claude/v5')
from simlib import *
FPS=30
def lerp(a,b,u): return a*(1-u)+b*u
def headT(G,H): i=BI['Head'];return G[i],H[i]-G[i]@HEAD[i]
IDL=IDR=None
UP=lambda k:np.array([k*.9,.25,-.5]);DN=lambda k:np.array([k*.35,1,-.15])
from nat import solve,tick,reset_state,IDLE_L,IDLE_R,RO
import nat
PCH=PC
def path(keys,t):
  T=np.array([k[0] for k in keys],float);f=lambda v:np.asarray(v() if callable(v) else v,float);t=float(np.clip(t,T[0],T[-1]));i=int(np.clip(np.searchsorted(T,t)-1,0,len(T)-2));lo,hi=max(0,i-2),min(len(T),i+4);return PCH(T[lo:hi],np.array([f(k[1]) for k in keys[lo:hi]]),axis=0)(t)
IDL,IDR=IDLE_L,IDLE_R
def finish(name,V,GG,HH,CV,g): np.savez(name,v=np.array(V,np.float32),G=np.array(GG),H=np.array(HH),cv=np.array(CV),F=g['F'],co=g['co'],w=g['w']);print(name,len(V))
def headgear(name,part,T,cen,shelf,front,over,tk,hl,flat,cv,yoke=False,rot0=0):
  g=D[part];c=g['co'];w=g['w'];cen=np.array(cen);V=[];GG=[];HH=[];CV=[];t0,t1,t2,t3,t4=tk
  # t0 집기, t1 앞에서 펼치기, t2 머리 위, t3 다 씀, t4 손 떼기
  pos=K((0,shelf),(t0,shelf),(t1,front),(t1+(t2-t1)*.6,(0,front[1]*.92,over[2]*.6)) if part!='Mask' else (t1+.01,front),(t2,over),(t3,(0,0,0)));P=lambda t:np.array(pos(t)) if t<t3 else np.zeros(3)
  tilt=K((0,rot0),(t0,rot0),(t1,.55 if part!='Mask' else 0),(t2,.12 if part!='Mask' else 0),(t3,0));sq=K((0,flat),(t0,flat),(t1,1),(t3,1))
  tw=K((0,0),(t0,.5),(t1,0),(T,0));yw=K((0,0),(t0*.6,.6),(t1,0),(T,0));hd=K((0,0),(t0,.22),(t1,.22),((t1+t2)/2,.05),(t2,.02 if part=='Mask' else .28),(t3,.10),(t4,0));le=K((0,0),(t0,.34 if yoke else .2),(t1,.03),(T,0))
  reset_state()
  for f in range(int(T*FPS)+1):
    t=f/FPS;tick();p=stand();p['t']=t;bend(p,float(le(t)),float(hd(t)),float(tw(t)),0,float(yw(t)));G,H=solve(p);R,o=headT(G,H);q=P(t);on=ss(t2 if part!='Mask' else t2,t3,t)
    d=c-cen;d=d*np.array([1,1,float(sq(t))])
    if yoke:
      m=ss(1.545,1.47,c[:,2])*(1-ss(t2+.25*(t3-t2),t3,t));r=np.hypot(c[:,0],c[:,1]-.02);k=1-m*.5*ss(.09,.26,r);d[:,0]*=k;d[:,1]=(c[:,1]-.02)*k+.02-cen[1];d[:,2]-=m*np.clip(r-.12,0,None)*.75
    if part!='Mask': d[:,:2]*=1+.10*np.exp(-((q[2]-.10)/.09)**2)*ss(t1,t2,t)*(1-ss(t3-.1,t3,t))
    fr=np.array([d@eul(x=float(tilt(t))).T])[0]+cen
    # 자유 공간 → 머리 기준
    free=fr+q if t<t2 else (fr+q)@R.T+o
    if t<t2:
      u=ss(t1,t2,t);free=free*(1-u)+((fr+q)@R.T+o)*u
    x=free
    if yoke: sk=skin(c,w,G,H);u=ss(t3-.35,t3,t);x=x*(1-u)+sk*u
    def M(k):
      l=np.array(hl)*np.array([k,1,1]);i=np.argsort(((c-cen-l)**2).sum(1))[:8];return lambda:x[i].mean(0)+np.array([k*.02,-.01,0])
    el=lambda k:(lambda:R@np.array([k*.112,.0,1.63])+o+np.array([k*.02,-.02,0]))
    if part=='Mask': kl=[(0,IDL),(t0,M(1)),(t3,M(1)),(t3+.35,el(1)),(t4,el(1)),(t4+(T-t4)*.5,(.34,-.24,1.18)),(T,IDL)];kr=[(0,IDR),(t0,(-.15,-.36,1.15)),(t1,M(-1)),(t3,M(-1)),(t3+.35,el(-1)),(t4,el(-1)),(t4+(T-t4)*.5,(-.34,-.24,1.18)),(T,IDR)]
    else: kl=[(0,IDL),(t0,M(1)),(t4,M(1)),(t4+(T-t4)*.5,(.34,-.24,1.18)),(T,IDL)];kr=[(0,IDR),(t0,(-.12,-.36,1.15)),(t1,M(-1)),(t4,M(-1)),(t4+(T-t4)*.5,(-.34,-.24,1.18)),(T,IDR)]
    p['handL'],p['handR']=path(kl,t),path(kr,t);u=ss(t1-.2,t2,t)*(1-ss(t4,t4+.4,t));p['poleL'],p['poleR']=lerp(DN(1),UP(1),u),lerp(DN(-1),UP(-1),u)
    gl=ss(t0-.2,t0,t)*(1-ss(t4,t4+.25,t));gr=ss(t1-.2,t1,t)*(1-ss(t4,t4+.25,t));p['curlL']=.28+.62*gl;p['curlR']=.28+.62*gr
    for S,k in(('L',1),('R',-1)):
      p['ori'+S]=(nz(np.array([-k*.30,.45,.80])),nz(np.array([-k*.95,.05,.1]))) if part=='Mask' else (nz(np.array([-k*.38,.12,.90])),nz(np.array([-k*.92,.05,-.25])));p['oriw'+S]=.62*float(ss(t1-.1,t1+.5,t)*(1-ss(t4,t4+.5,t)))
    G,H=solve(p);grip(p,G,H,'L',gl,.09);grip(p,G,H,'R',gr,.09);G,H=solve(p);V.append(x);GG.append(G);HH.append(H);CV.append(cv)
  finish(name,V,GG,HH,CV,g)
Z=[0]*11;S=[1,1,1,1,1,1,0,0,0,0,0];SG=[1,1,1,1,1,1,1,1,0,0,0]
def gloves():
  g=D['Glove'];c=g['co'];w=g['w'];sd=[c[:,0]>0,c[:,0]<0];T=6.4;V=[];GG=[];HH=[];CV=[]
  f0={s:nz(HEAD[BI[s+' Finger2']]-HEAD[BI[s+' Hand']]) for s in'LR'};a0={s:nz(HEAD[BI[s+' Finger1']]-HEAD[BI[s+' Finger4']]) for s in'LR'};nm={s:nz(np.cross(f0[s],a0[s])) for s in'LR'}
  # 왼손: .6 집기 1.3 대기 2.3 끼움 2.7 당김 / 오른손 +2.6
  base={'L':dict(t=(.6,1.35,2.35,2.75)),'R':dict(t=(3.15,3.8,4.8,5.2))}
  shelf={'L':np.array([.55,-.34,1.03]),'R':np.array([.65,-.34,1.03])}
  tw=K((0,0),(.6,.5),(1.3,0),(2.75,0),(3.2,.5),(3.8,0),(T,0));yw=K((0,0),(.4,.6),(1.2,.1),(2.7,.1),(3.05,.6),(3.8,-.1),(5.2,-.1),(T,0));hd=K((0,0),(.5,.3),(5.3,.3),(T,0))
  out0={}
  reset_state()
  for f in range(int(T*FPS)+1):
    t=f/FPS;tick();p=stand();p['t']=t;bend(p,.03+.2*(np.exp(-((t-.6)/.4)**2)+np.exp(-((t-3.2)/.4)**2)),float(hd(t)),float(tw(t)),0,float(yw(t)));G,H=solve(p)
    x=np.zeros_like(c);kk={}
    pose={'L':[(0,IDL),(1.2,(.10,-.36,1.17)),(2.3,(.10,-.33,1.17)),(2.9,(.12,-.34,1.15)),(3.15,'gR'),(3.6,'gR'),(5.05,'gR'),(5.4,(.14,-.34,1.12)),(T,IDL)],'R':[(0,IDR),(.62,'gL'),(2.6,'gL'),(3.0,(-.14,-.34,1.10)),(3.7,(-.10,-.36,1.17)),(4.75,(-.10,-.33,1.17)),(5.4,(-.12,-.34,1.12)),(T,IDR)]}
    ins={'L':ss(.75,1.2,t)*(1-ss(2.75,3.1,t)),'R':ss(3.3,3.7,t)*(1-ss(5.3,5.8,t))}
    for s,k in(('L',1),('R',-1)):
      p['ori'+s]=None
      p['oriw'+s]=.8*float(ins[s])
      if ins[s]>.02: p['ori'+s]=(nz(np.array([-k*.45,-.35,.8])),nz(np.array([-k*.35,.9,.2])))
    def setp(x):
      for s,k in(('L',1),('R',-1)):
        ks=[]
        for a,v in pose[s]:
          if isinstance(v,str):
            o=v[1];ii=np.nonzero(sd['LR'.index(o)])[0];pr=(c[ii]-HEAD[BI[o+' Hand']])@f0[o];j=ii[np.argsort(pr)[:60]];m=x[j].mean(0)+np.array([0,-.03,-.02]);ks.append((a,m))
          else: ks.append((a,np.array(v,float)))
        p['hand'+s]=path(ks,t)
        gr=dict(L=ss(3.0,3.15,t)*(1-ss(5.1,5.3,t)),R=ss(.5,.62,t)*(1-ss(2.65,2.85,t)))[s];kk[s]=gr;p['curl'+s]=.25+.8*gr-.2*ins[s]*(1-gr)
      G,H=solve(p)
      for s in'LR':
        if kk[s]>0: grip(p,G,H,s,kk[s],.08)
      return solve(p)
    if f==0: x=c.copy()
    else: x=V[-1]
    ro=p['oriL'],p['oriR']
    for it in range(3):
      G,H=setp(x);x=np.zeros_like(c)
      for s,k in(('L',1),('R',-1)):
        m=sd['LR'.index(s)];a,b,e,z=base[s]['t'];off=.27*(1-ss(b,e,t))+0.0;emp=1-ss(b+.2,e,t)
        q=c[m];dn=(q-HEAD[BI[s+' Hand']])@nm[s];q=q-np.outer(dn*emp*.55,nm[s])+f0[s]*off;at=skin(q,w[m],G,H)
        h=HEAD[BI[s+' Finger2']];q=c[m]-h;loc=np.stack([q@nm[s]*.35,q@a0[s],q@f0[s]],1);sh=np.stack([loc[:,1]*k,loc[:,2]*-1,loc[:,0]*k],1);sh=sh@eul(z=.25*k).T+shelf[s]
        u=ss(a,b-.05,t);x[m]=sh*(1-u)+at*u+np.array([0,0,.10])*np.sin(np.pi*u)*0
    V.append(x);GG.append(G);HH.append(H);cv=list(S);cv[6]=.35*ss(1.9,2.4,t);cv[7]=.35*ss(4.3,4.8,t);CV.append(cv)
  finish('c_glove.npz',V,GG,HH,CV,g)
def boots():
  g=D['Boot'];c=g['co'];w=g['w'];T=8.4;V=[];GG=[];HH=[];CV=[];Y=-.30;sd=np.where(c[:,0]>0,1,-1)
  fL=K((.3,(.112,.015,.102)),(.85,(.125,-.24,.50)),(1.1,(.135,Y+.015,.42)),(1.6,(.135,Y+.015,.102)),(6.7,(.135,Y+.015,.102)),(6.95,(.125,-.14,.15)),(7.2,(.112,.015,.102)))
  fR=K((3.3,(-.112,.015,.102)),(3.85,(-.125,-.24,.50)),(4.1,(-.135,Y+.015,.42)),(4.6,(-.135,Y+.015,.102)),(7.2,(-.135,Y+.015,.102)),(7.45,(-.125,-.14,.15)),(7.7,(-.112,.015,.102)))
  px=K((0,0),(.35,0),(.8,-.085),(1.4,-.05),(1.9,.03),(2.9,.04),(3.3,.08),(3.8,.10),(4.4,.06),(4.9,-.02),(6.3,0),(6.7,-.07),(7.15,.0),(7.45,.07),(7.8,0));py=K((0,0),(.8,.04),(1.6,-.10),(3.2,-.10),(3.8,-.12),(4.6,-.24),(6.6,-.24),(7.3,-.12),(7.9,0));pz=K((0,-.004),(.8,-.03),(1.6,-.07),(2.4,-.13),(3.1,-.05),(3.8,-.05),(4.6,-.07),(5.4,-.13),(6.3,-.03),(7,-.03),(8,-.004))
  le=K((0,0),(.8,.35),(1.6,.95),(2.0,1.35),(2.8,1.2),(3.3,.45),(4.5,.95),(5.0,1.35),(5.8,1.2),(6.4,.15),(8,0));hd=K((0,0),(.5,.35),(1.8,-.1),(3.2,.2),(4.8,-.1),(6.3,.3),(7.6,.1),(8.2,0))
  sL=K((0,.30),(1.95,.30),(2.75,1));sR=K((0,.30),(4.95,.30),(5.75,1))
  reset_state()
  for f in range(int(T*FPS)+1):
    t=f/FPS;tick();p=stand();p['t']=t;bend(p,float(le(t)),float(hd(t)));p['pelvis']=np.array([float(px(t)),float(py(t)),float(pz(t))]);p['footL'],p['footR']=fL(t),fR(t);p['kneeL']=np.array([.2,-1,.2]);p['kneeR']=np.array([-.2,-1,.2])
    for s,a in(('L',.85),('R',3.85)): p['ftR'+s]=eul(x=.45*np.exp(-((t-a)/.25)**2))
    G,H=solve(p);x=np.zeros_like(c)
    for k,S_,a in((1,sL,1.35),(-1,sR,4.35)):
      m=sd==k;q=c[m].copy();s=float(S_(t));z=q[:,2];cr=(1-s);cx=.115*k;up=ss(.10,.16,z);fold=1+up*cr*(.16+.10*np.sin(z*95));q[:,0]=cx+(q[:,0]-cx)*fold;q[:,1]=q[:,1]*fold;q[:,2]=np.where(z>.12,.12+(z-.12)*s,z)
      st=q+np.array([.020*k,Y,0]);b=ss(a,a+.25,t);sk=skin(q,w[m],G,H);x[m]=st*(1-b)+sk*b
    def M(k,s):
      m=np.nonzero(sd==k)[0];z=c[m,2];j=m[(z>.375)&((c[m,0]-.12*k)*s>.05)];return x[j].mean(0)+np.array([s*.01,-.02,.0])
    kn=lambda k:(lambda:H[BI[('L' if k>0 else 'R')+' Calf']]+np.array([k*.03,-.05,.16]))
    kl=[(0,IDL),(.8,(.36,-.18,.95)),(1.35,(.36,-.36,.70)),(1.85,lambda:M(1,1)),(2.8,lambda:M(1,1)),(3.4,(.36,-.20,.92)),(4.3,(.30,-.40,.72)),(4.85,lambda:M(-1,1)),(5.8,lambda:M(-1,1)),(6.6,(.33,-.18,.90)),(T,IDL)]
    kr=[(0,IDR),(.8,(-.36,-.18,.95)),(1.35,(-.30,-.40,.72)),(1.85,lambda:M(1,-1)),(2.8,lambda:M(1,-1)),(3.4,(-.36,-.20,.92)),(4.3,(-.36,-.38,.70)),(4.85,lambda:M(-1,-1)),(5.8,lambda:M(-1,-1)),(6.6,(-.33,-.18,.90)),(T,IDR)]
    p['handL'],p['handR']=path(kl,t),path(kr,t);gr=ss(1.7,1.9,t)*(1-ss(2.8,3.0,t))+ss(4.7,4.9,t)*(1-ss(5.8,6.0,t));p['curlL']=p['curlR']=.25+.9*gr;G,H=solve(p);grip(p,G,H,'L',gr,.08);grip(p,G,H,'R',gr,.08);G,H=solve(p)
    V.append(x);GG.append(G);HH.append(H);cv=list(SG);cv[9]=ss(1.3,1.6,t);cv[10]=ss(4.3,4.6,t);CV.append(cv)
  finish('c_boot.npz',V,GG,HH,CV,g)
def idle():
  np.savez('c_idle.npz',G=nat.IG,H=nat.IP)
def cycle(name,clip):
  a=nat._i[clip];G=a['G'][1:].astype(float);P=a['P'][1:].astype(float);n=len(G)-1;d=P[n,0]-P[0,0];d[2]=0;yaw=np.arctan2(d[0],-d[1]);stride=np.linalg.norm(d);u=np.arange(n)/n
  P=P[:n]-(P[0,0]*np.array([1,1,0])+u[:,None]*d)[:,None];R=rot((0,0,1),-yaw);G=R@G[:n];P=P@R.T;P[...,1]-=P[:,0,1].mean()-HEAD[0,1];P[...,0]-=P[:,0,0].mean()
  # 처음과 끝 잇기
  np.savez(name,G=G,H=P,stride=stride);print(name,n,'걸음 두 번 m',stride)
if __name__=="__main__":
  headgear('c_cap.npz','Cap',4.4,(0,.02,1.70),(.40,-.39,-.635),(0,-.42,-.56),(0,-.05,.20),(.8,1.6,2.35,3.2,3.6),(.115,0,-.06),.35,Z)
  headgear('c_mask.npz','Mask',4.4,(0,-.09,1.62),(.36,-.50,-.585),(0,-.28,-.20),(0,-.12,.0),(.8,1.6,2.3,2.8,3.6),(.085,.03,.01),1,Z,rot0=-1.35)
  headgear('c_hood.npz','Hood',5.0,(0,.02,1.62),(.67,-.59,-.45),(0,-.44,-.50),(0,-.03,.36),(.8,1.7,2.6,3.8,4.2),(.17,-.02,-.17),.55,S,yoke=True)
  gloves();boots();idle();cycle('c_walk.npz','m_walk_neutral_01');cycle('c_run.npz','m_run_slow_01')
