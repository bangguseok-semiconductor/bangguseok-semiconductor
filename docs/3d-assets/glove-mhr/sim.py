from glove import *
ID,FC=sel['l'];FPS=24
TH={'1_rz':.42,'1_ry':-.34,'2_rz':.12,'3_rz':.10,'0_rz':.05}
CU=[(.10,.12,.08),(.06,.10,.07),(.08,.12,.08),(.14,.16,.10)];RY=(.10,.13,.20,.20)
IN=pose('l',CU,TH,RY)
v,T0=arm('l',IN);H=v[ID];N=normals(H,FC);z=H[:,2]
# 소매: 손목 바로 위까지 오는 방진복 소매. 장갑은 소매 끝을 덮어요
def noise(p,f,s=0):
  r=np.random.default_rng(s);o=0
  for k in range(7):
    w=r.normal(size=3);w*=f*(.7+.5*r.random())/np.linalg.norm(w);o=o+np.sin(p@w+r.random()*6.28)
  return o/3.2
def smooth(x,F,n,it):
  e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n));A=((A+A.T)>0).astype(float).tocsr();L=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
  for _ in range(it):x=.5*x+.5*(L@x)
  return x
nb=smooth(N,FC,len(H),6);nb/=np.linalg.norm(nb,axis=1)[:,None]
CUF=-2.6
def SLV(c,z,an,sd):
  a=z*2.3+1.9*np.sin(an+sd)+1.0*np.sin(2*an+z*.35+sd)+.8*noise(c,.35,sd+20);r=1-np.abs(np.sin(a*.5))**.7   # 뾰족한 골과 둥근 등
  b=z*1.5-1.4*np.sin(an*1+2+sd)+1.2*noise(c,.5,sd+21);return .62+.70*(1-r)+.46*np.abs(np.sin(b*.6+1))+.22*noise(c,.9,sd+22)
ang=np.arctan2(H[:,1]-H[z<-3][:,1].mean(),H[:,0]-H[z<-3][:,0].mean())
puff=.22+.05*np.abs(np.sin(11*ang))*ss(-3.0,-3.4,z)*ss(-7.5,-6,z)+ss(-5.2,-8.5,z)*SLV(H,z,ang,3)
puff=np.where(z<-9.5,np.maximum(puff,.5),puff)
SL=H+nb*puff[:,None];SLM=z<CUF
# 장갑 제자리 모양
GM=z>-8.2;th=.045;over=ss(CUF+.9,CUF-.2,z)
G0=H+N*(th+over*((puff+.07)*(z>-6.4)+.42*(z<=-6.4)))[:,None]
gi=np.nonzero(GM)[0];mp=-np.ones(len(H),int);mp[gi]=np.arange(len(gi));GF=mp[FC[GM[FC].all(1)]];used=np.unique(GF);gi=gi[used];m2=-np.ones(len(mp),int);m2[used]=np.arange(len(used));GF=m2[GF]
R0=smooth(G0[gi],GF,len(gi),2);n=len(gi)
E=np.vstack([GF[:,[0,1]],GF[:,[1,2]],GF[:,[2,0]]]);E=np.unique(np.sort(E,1),axis=0);a,b=E.T;L0=np.linalg.norm(R0[a]-R0[b],axis=1)
# 마주 보는 꼭짓점(굽힘) 유지
e2={};
for t in GF:
  for i in range(3):
    k=tuple(sorted((t[i],t[(i+1)%3])));e2.setdefault(k,[]).append(t[(i+2)%3])
Bd=np.array([q for q in e2.values() if len(q)==2]);LB=np.linalg.norm(R0[Bd[:,0]]-R0[Bd[:,1]],axis=1)
C=np.vstack([E,Bd]);LL=np.concatenate([L0,LB]);ST=np.concatenate([np.full(len(E),.85),np.full(len(Bd),.45)])
val=np.bincount(C.ravel(),minlength=n)+1e-9;M=sp.coo_matrix((np.ones(2*len(C)),(np.r_[C[:,0],C[:,1]],np.r_[np.arange(len(C)),np.arange(len(C))])),shape=(n,len(C))).tocsr();Sg=sp.coo_matrix((np.r_[np.ones(len(C)),-np.ones(len(C))],(np.r_[C[:,0],C[:,1]],np.r_[np.arange(len(C)),np.arange(len(C))])),shape=(n,len(C))).tocsr()
bnd={k for k,q in e2.items() if len(q)==1};rim=np.unique(np.array(list(bnd)));rim=rim[R0[rim,2]<0];print('장갑 점',n,'테두리',len(rim))
# 부딪힘 상대: 손 + 소매 끝
col=np.where(SLM[:,None],SL,H);cn=normals(col,FC);tree=cKDTree(col)
def push(x,eps):
  d,i=tree.query(x,3,distance_upper_bound=3.);ok=np.isfinite(d[:,0]);i=np.where(np.isfinite(d),i,i[:,:1]);i=np.where(i>=len(col),0,i)
  w=1/(np.where(np.isfinite(d),d,9)+.02)**2;w/=w.sum(1)[:,None];p=(col[i]*w[...,None]).sum(1);q=(cn[i]*w[...,None]).sum(1);q/=np.linalg.norm(q,axis=1)[:,None]+1e-9
  h=((x-p)*q).sum(1);near=np.linalg.norm(x-p,axis=1);k=ok&(h<eps)&((h>-1.3)|(near<1.3));x=x.copy();x[k]+=q[k]*((eps[k] if np.ndim(eps) else eps)-h[k])[:,None];return x,k
lab=np.zeros(len(H),int);sw_=l['skin_weights'][ID];si_=l['skin_indices'][ID]
for q_,fn in enumerate(('thumb','index','middle','ring','pinky')):
  js=[i for i,n in enumerate(J) if n.startswith('l_'+fn) and not n.endswith('0') and not (fn=='thumb' and n.endswith('1'))];lab[(sw_*np.isin(si_,js)).sum(1)>.55]=q_+1
gl_=lab[gi];trees=[None]+[(cKDTree(col[lab==q_]),np.nonzero(lab==q_)[0]) for q_ in range(1,6)]
from scipy.spatial import ConvexHull
ZB=np.arange(-9,19,.25);TB=np.linspace(-np.pi,np.pi,97)[:-1];cen=np.array([.2,1.3]);HR=np.zeros((len(ZB),96))
for i_,zb in enumerate(ZB):
  m_=np.abs(col[:,2]-zb)<.3
  if m_.sum()<8:continue
  p_=col[m_][:,:2];h_=p_[ConvexHull(p_).vertices]-cen;h2=np.roll(h_,-1,0)
  for k_,t_ in enumerate(TB):
    u_=np.array([np.cos(t_),np.sin(t_)]);dv=h2-h_;den=u_[0]*dv[:,1]-u_[1]*dv[:,0];r_=(h_[:,0]*dv[:,1]-h_[:,1]*dv[:,0])/np.where(np.abs(den)<1e-9,1e-9,den);w_=(h_[:,0]*u_[1]-h_[:,1]*u_[0])/np.where(np.abs(den)<1e-9,1e-9,den);ok_=(r_>0)&(w_>=-1e-6)&(w_<=1+1e-6)
    if ok_.any():HR[i_,k_]=r_[ok_].max()
from scipy.ndimage import gaussian_filter1d as g1,maximum_filter1d as mx1
HR=g1(mx1(HR,5,axis=0),1.2,axis=0)
_tb=cKDTree(R0[gl_==1]);SW=1-ss(4.3,6.6,R0[:,2]);NTB=ss(.5,2.2,_tb.query(R0)[0])
def shell(x,eps,amt,D):
  m=gl_==0;amt=(amt*SW*(NTB+(1-NTB)*ss(3.5,8,D)))[m];q=x[m][:,:2]-cen;r=np.linalg.norm(q,axis=1)+1e-9;ti=((np.arctan2(q[:,1],q[:,0])+np.pi)/(2*np.pi)*96);t0=np.floor(ti).astype(int);ft=ti-t0;zi=np.clip((x[m][:,2]-ZB[0])/.25,0,len(ZB)-1.001);z0=zi.astype(int);fz=zi-z0
  R_=sum(HR[z0+a,(t0+b)%96]*np.abs(1-a-fz)*np.abs(1-b-ft) for a in(0,1) for b in(0,1));g=np.maximum(0,R_+eps-r)*(R_>0)*amt;x=x.copy();y=x[m];y[:,:2]+=q/r[:,None]*g[:,None];x[m]=y;return x
GX=np.arange(-7,7,.15);GZ=np.arange(-9,19,.2);YH=np.full((len(GX),len(GZ)),-99.);YL=np.full((len(GX),len(GZ)),99.);nt=lab!=1
_ix=((col[nt][:,0]-GX[0])/.15).round().astype(int).clip(0,len(GX)-1);_iz=((col[nt][:,2]-GZ[0])/.2).round().astype(int).clip(0,len(GZ)-1);np.maximum.at(YH,(_ix,_iz),col[nt][:,1]);np.minimum.at(YL,(_ix,_iz),col[nt][:,1])
NY=smooth(N,FC,len(H),4)[gi][:,1];RG=(gl_!=1)&(R0[:,2]>3.5)
# 손바닥 쪽 고무는 손가락 앞, 손등 쪽 고무는 손가락 뒤에 있게
def sides(x,eps):
  i=((x[:,0]-GX[0])/.15).round().astype(int).clip(0,len(GX)-1);k=((x[:,2]-GZ[0])/.2).round().astype(int).clip(0,len(GZ)-1);a,b=YH[i,k],YL[i,k];x=x.copy()
  u=RG&(NY>.25)&(a>-50)&(x[:,1]<a+eps)&((NTB>.3)|(R0[:,2]>5.6));x[u,1]+=(a[u]+eps-x[u,1])*.8;u=RG&(NY<-.25)&(b<50)&(x[:,1]>b-eps);x[u,1]+=(b[u]-eps-x[u,1])*.8;return x
def push2(x,eps,D):
  x=x.copy()
  if D>.15:x=sides(x,eps)
  for q_ in range(1,6):
    m=gl_==q_;tr,ix=trees[q_];d,i=tr.query(x[m],3);i=ix[i];w=1/(d+.02)**2;w/=w.sum(1)[:,None];p=(col[i]*w[...,None]).sum(1);n_=(cn[i]*w[...,None]).sum(1);n_/=np.linalg.norm(n_,axis=1)[:,None]+1e-9;h=((x[m]-p)*n_).sum(1);k=(h<eps)&(np.linalg.norm(x[m]-p,axis=1)<1.3);y=x[m];y[k]+=n_[k]*(eps-h[k])[:,None];x[m]=y
  a=float(ss(.2,3.2,D));
  if a>0:x=shell(x,eps,a,D)
  m=gl_==0;y,k=push(x,eps+.13*ss(-3.5,-5.5,x[:,2]));x[m]=y[m];return x,k
from scipy.interpolate import PchipInterpolator as PC
KD=[(0,25.5),(.5,23.5),(1.05,14.5),(1.35,12.6),(1.75,11.9),(2.25,7.2),(2.55,6.2),(2.85,5.9),(3.3,2.6),(3.55,2.0),(3.8,1.8),(4.25,0),(6.8,0)]
dd=PC(*zip(*KD));KP=PC([0,.9,1.2,1.75,2.2,2.5,2.9,3.25,3.5,3.8,4.2,4.45,4.53,6.8],[0,.3,.5,.2,1.0,.4,.2,1.1,.5,.4,1.5,1.7,0,0])
rc=R0[rim].mean(0);dirp=np.array([-.95,.31,0]);pin=rim[np.argmax((R0[rim]-rc)@dirp)];gw=np.exp(-(np.linalg.norm(R0-R0[pin],axis=1)/1.5)**2)
if __name__=='__main__':
  T=4.55;fr=int(T*FPS)+1;x=R0+np.array([0,0,dd(0)]);X=[];PP=[];vel=0;import time;t0=time.time()
  for f in range(fr):
    sub=4
    for s in range(sub):
      t0_=(f+s/sub)/FPS;t1=(f+(s+1)/sub)/FPS;dz=float(dd(t1)-dd(t0_));e=float(KP(t1));D=float(dd(t1))
      _,c=push2(x,th+.03,D);x=x+np.array([0,0,dz])*(1-.35*c)[:,None]
      goal=R0+np.array([0,0,D]);ex=np.array([.55*dirp[0],.55*dirp[1],-.95])*e
      for it in range(16):
        d_=x[C[:,0]]-x[C[:,1]];ln=np.linalg.norm(d_,axis=1);r=ln/LL;w=np.where(r>1.0,ST,ST*.35);dl=(d_/(ln[:,None]+1e-9))*((LL-ln)*w*.5)[:,None];x=x+(Sg@dl)/val[:,None]*1.9
        x+=(goal-x)*(.012+.05*ss(6,0,D))            # 전체 위치를 당기는 손의 힘
        x+=((goal+ex)-x)*(gw*.8)[:,None]            # 집은 곳
        if it%4==3:x,_=push2(x,th,D)
      if D<1.2:x+=(goal+ex*gw[:,None]-x)*.12*ss(1.2,0,D)
      x,_=push2(x,th,D)
    X.append(x.astype(np.float32));PP.append(x[pin].copy())
    if f%20==0:print(f,round(D,1),'늘어남',np.percentile(ln[:len(E)]/L0,[1,50,99]).round(2),round(time.time()-t0,1),flush=True)
  # 놓은 뒤 살짝 출렁이며 자리 잡기
  for f in range(8):
    x=x+(R0-x)*.45;x,_=push2(x,th,0);X.append(x.astype(np.float32));PP.append(PP[-1])
  pickle.dump(dict(X=np.array(X),P=np.array(PP),GF=GF,gi=gi,R0=R0,H=H,FC=FC,SL=SL,SLM=SLM,IN=IN,pin=pin,rim=rim,T0=T0),open('sim.pkl','wb'));print('끝',len(X))
