# 새 사람을 갱의실 묶음에 넣기: 몸(티셔츠·바지·신발) + 새 얼굴·눈·속눈썹·머리카락·팔
import numpy as np,json,pickle,gzip
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
OUT='/home/claude/bf/public/models/gowning/';J=json.load(open('gown0.json'));B=open('gown0.bin','rb').read();R=pickle.load(open('rb.pkl','rb'));P=pickle.load(open('person.pkl','rb'));AF=pickle.load(open('arms_fit.pkl','rb'))
T=dict(uint16=np.uint16,int8=np.int8,uint8=np.uint8,int16=np.int16,float32=np.float32,uint32=np.uint32)
def raw(n):a=J['arrays'][n];return np.frombuffer(B,T[a['t']],a['n'],a['o'])
def vec(n):a=J['arrays'][n];return raw(n).reshape(-1,len(a['lo']))*np.array(a['sc'])+np.array(a['lo'])
YUP=lambda v:np.stack([v[...,0],v[...,2],-v[...,1]],-1)
bones=J['bones'];nb=len(bones)
op=vec('body.pos');on=raw('body.nor').reshape(-1,3)/127;ouv=vec('body.uv');osi=raw('body.si').reshape(-1,4);osw=raw('body.sw').reshape(-1,4)/255;oshr=raw('body.shr').reshape(-1,3);opart=raw('body.part').reshape(-1,4);idx=raw('body.idx').astype(int)
OW=np.zeros((len(op),nb));[np.add.at(OW,(np.arange(len(op)),osi[:,k]),osw[:,k]) for k in range(4)]
OP=np.zeros((len(op),11));[np.add.at(OP,(np.arange(len(op)),opart[:,k]),opart[:,k+2]/255) for k in range(2)]
kt=cKDTree(op)
buf=bytearray();N=dict(J);N['arrays']={}
def put(name,a,dt,**k):
  a=np.ascontiguousarray(np.asarray(a).astype(dt))
  while len(buf)%4:buf.append(0)
  N['arrays'][name]=dict(o=len(buf),n=int(a.size),t=np.dtype(dt).name,**k);buf.extend(a.tobytes())
def q16(name,a):
  a=np.asarray(a,float);lo=a.reshape(-1,a.shape[-1]).min(0);hi=a.reshape(-1,a.shape[-1]).max(0);sc=(hi-lo)/65535;sc[sc==0]=1;put(name,np.round((a-lo)/sc),np.uint16,lo=[float(x) for x in lo],sc=[float(x) for x in sc])
for n,a in J['arrays'].items():
  if n.startswith('body'):continue
  put(n,raw(n),T[a['t']],**{k:a[k] for k in('lo','sc') if k in a})
groups=[]
def near(pos,W=None,k=6):
  d,i=kt.query(pos,k);w=1/(d+.002)**2;w/=w.sum(1)[:,None];return (OW[i]*w[...,None]).sum(1) if W is None else W,(OP[i]*w[...,None]).sum(1)
def group(name,tex,v,F,uv,n=None,W=None,OPx=None,shr=.014,shk=None):
  """v: three 좌표, uv: 모서리별 → 점 쪼개기"""
  v=np.asarray(v,float);F=np.asarray(F);uv=np.asarray(uv,float);uv=uv if uv.ndim==3 else uv[F]
  if n is None:
    n=np.zeros_like(v);c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);[np.add.at(n,F[:,i],c) for i in range(3)];n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
  key=np.concatenate([F.reshape(-1,1),np.round(uv.reshape(-1,2)*8192)],1).astype(np.int64);_,fi,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=F.reshape(-1)[fi];u=uv.reshape(-1,2)[fi];ix=inv.reshape(-1)
  if W is None:W,part=near(v)
  else:_,part=near(v)
  if OPx is not None:part=OPx
  q16(name+'.pos',v[vi]);put(name+'.nor',np.round(n[vi]*127),np.int8);q16(name+'.uv',u)
  t=np.argsort(-W,1)[:,:4];tw=np.take_along_axis(W,t,1);tw/=tw.sum(1)[:,None];put(name+'.si',t[vi],np.uint8);put(name+'.sw',np.round(tw[vi]*255),np.uint8)
  p2=np.argsort(-part,1)[:,:2];pw=np.take_along_axis(part,p2,1);put(name+'.part',np.concatenate([p2[vi],np.round(pw[vi]*255).clip(0,255).astype(int)],1),np.uint8)
  s=-n*shr if np.isscalar(shr) else shr;s=s if shk is None else s*shk[:,None];put(name+'.shr',np.round(np.clip(s[vi]/.08,-1,1)*127),np.int8);put(name+'.idx',ix,np.uint16);groups.append([name,tex,len(F)]);print(name,'점',len(vi),'삼각형',len(F));assert len(vi)<65536
# 옷·신발만 남기기
bt=Image.open('/home/claude/rb/Assets/Avatars/Adults/Male_Adult_09/Textures/m017_body_color.tga').convert('RGB');bi=np.asarray(bt).astype(np.float32);S=bi.shape[0]
g0=J['bodyGroups'][0];F=idx[g0[0]:g0[0]+g0[1]].reshape(-1,3);c=ouv[F].mean(1);px=bi[((1-c[:,1])*S).astype(int).clip(0,S-1),(c[:,0]*S).astype(int).clip(0,S-1)]
corner=np.stack([bi[((1-ouv[F[:,k],1])*S).astype(int).clip(0,S-1),(ouv[F[:,k],0]*S).astype(int).clip(0,S-1)] for k in range(3)]+[px]);gb=np.array([(i/10,j/10,1-i/10-j/10) for i in range(11) for j in range(11-i)]);uq=np.einsum('gk,fkd->gfd',gb,ouv[F]);sm=bi[((1-uq[...,1])*S).astype(int).clip(0,S-1),(uq[...,0]*S).astype(int).clip(0,S-1)];isk=((sm[...,0]>88)&(sm[...,0]>sm[...,2]*1.18)).mean(0)>.985;isk|=(1-ouv[F][...,1].max(1)>.585)&(np.abs(op[F][:,:,0]).mean(1)>.25)&(op[F][:,:,1].mean(1)>.7)
far=np.abs(op[F][:,:,0]).mean(1)>.2;skin=isk&far;print('살 삼각형',skin.sum(),'/',len(F),np.abs(op[F[skin]][:,:,0]).min())
F=F[~skin];use=np.unique(F);mp=-np.ones(len(op),int);mp[use]=np.arange(len(use))
ax=np.abs(op[:,0]);hem=np.clip((ax-.20)/.05,0,1)*(ouv[:,1]<.60)*(ouv[:,1]>.36)*((ouv[:,0]<.31)|(ouv[:,0]>.68));op=op+on*(hem*.0075)[:,None];print('소매',(hem>.5).sum(),ax[hem>.5].min(),ax[hem>.5].max())

def refine(v,uvf,F,W,P,times=1):
  # 같은 자리 점을 묶어서 매끈한 곡면으로 나누기(루프 방식)
  for _ in range(times):
    key=np.round(v,5);_,w1,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);X=v[w1];WX=W[w1];PX=P[w1];Fi=inv[F];ok=(Fi[:,0]!=Fi[:,1])&(Fi[:,1]!=Fi[:,2])&(Fi[:,0]!=Fi[:,2]);Fi=Fi[ok];uvf=uvf[ok]
    e=np.sort(np.concatenate([Fi[:,[0,1]],Fi[:,[1,2]],Fi[:,[2,0]]]),1);opp=np.concatenate([Fi[:,2],Fi[:,0],Fi[:,1]]);ue,ie,ct=np.unique(e,axis=0,return_inverse=True,return_counts=True);ie=ie.reshape(-1);sm=np.zeros((len(ue),3));np.add.at(sm,ie,X[opp]);inn=ct==2
    mid=(X[ue[:,0]]+X[ue[:,1]])/2;en=np.where(inn[:,None],mid*.75+sm*.125,mid);n=len(X);deg=np.bincount(ue.ravel(),minlength=n);nb=np.zeros((n,3));np.add.at(nb,ue[:,0],X[ue[:,1]]);np.add.at(nb,ue[:,1],X[ue[:,0]]);be=ue[~inn];isb=np.zeros(n,bool);isb[be.ravel()]=True;bn=np.zeros((n,3));np.add.at(bn,be[:,0],X[be[:,1]]);np.add.at(bn,be[:,1],X[be[:,0]]);bc=np.bincount(be.ravel(),minlength=n)
    beta=np.where(deg==3,3/16,3/(8*np.maximum(deg,1)));xn=X*(1-deg*beta)[:,None]+nb*beta[:,None];xb=X*.75+bn/np.maximum(bc,1)[:,None]*.25;xn=np.where(isb[:,None],np.where((bc==2)[:,None],xb,X),xn)
    m=len(Fi);E0,E1,E2=n+ie[:m],n+ie[m:2*m],n+ie[2*m:];A_,B_,C_=Fi.T;v=np.vstack([xn,en]);W=np.vstack([WX,(WX[ue[:,0]]+WX[ue[:,1]])/2]);P=np.vstack([PX,(PX[ue[:,0]]+PX[ue[:,1]])/2]);u0,u1,u2=uvf[:,0],uvf[:,1],uvf[:,2];a01,a12,a20=(u0+u1)/2,(u1+u2)/2,(u2+u0)/2
    F=np.concatenate([np.stack([A_,E0,E2],1),np.stack([E0,B_,E1],1),np.stack([E2,E1,C_],1),np.stack([E0,E1,E2],1)]);uvf=np.concatenate([np.stack([u0,a01,a20],1),np.stack([a01,u1,a12],1),np.stack([a20,a12,u2],1),np.stack([a01,a12,a20],1)])
  return v,uvf,F,W,P
bv,buv,bF,bW,bP=refine(op,ouv[F],F,OW,OP,1);print('옷 삼각형',len(F),'→',len(bF))
import collar
bz=np.stack([bv[:,0],-bv[:,2],bv[:,1]],1);ch,cr,cl=collar.build(bz,bF);aa,rr=collar.pol(bz);hh=collar.at(aa,ch);rc=collar.at(aa,cr);tk=(bz[:,2]>hh-.010)&(rr<.16)&(rr<rc+.02)
q=np.clip((bz[:,2]-(hh-.010))/.01,0,1)*tk;nr=rr*(1-q)+(rc-.002)*q;nz_=bz[:,2]*(1-q)+(hh-.008)*q;ds=(bz[:,:2]-collar.C)/np.maximum(rr,1e-6)[:,None];bz=np.where(tk[:,None],np.c_[collar.C+ds*nr[:,None],nz_],bz);bv=YUP(bz)
rv,rf=collar.ring(ch,cr,cl);print('옷깃 띠',len(rv),'반지름',cr.min(),cr.max());kb=cKDTree(bz);_,ni=kb.query(np.c_[np.full(len(rv),.05),np.full(len(rv),-.10),np.full(len(rv),1.30)]);_,nw=kb.query(rv,6);wt=np.ones(6)/6
def four(W):  # 목둘레는 네 뼈로만
  W=W.copy();ix=[bones.index(k) for k in('Spine2','Neck','L Clavicle','R Clavicle')]
  for j,b_n in enumerate(bones):
    if j in ix:continue
    t_=ix[2] if b_n.startswith('L ') and 'Thigh' not in b_n else ix[3] if b_n.startswith('R ') and 'Thigh' not in b_n else ix[1] if b_n=='Head' else ix[0]
    W[:,t_]+=W[:,j];W[:,j]=0
  return W
nA=len(collar.A);WA=bW[kb.query(rv[4*nA:5*nA],10)[1]].mean(1)
for _ in range(14):WA=(np.roll(WA,1,0)+2*WA+np.roll(WA,-1,0))/4
WA=(WA+WA[(nA//2-1-np.arange(nA)+0)%nA]*0)
def ringW(a_deg):  # 각도에 맞는 띠 무게
    x=((a_deg+90)%360)/5.;i=np.floor(x).astype(int)%nA;f=(x-np.floor(x))[:,None];return WA[i]*(1-f)+WA[(i+1)%nA]*f
_a,_r=collar.pol(bz);_d=np.hypot(_r-collar.at(_a,cr),bz[:,2]-collar.at(_a,ch));_k=np.where(_r<.17,np.clip(1-(_d-.012)/.05,0,1),0)[:,None];_k=_k*_k*(3-2*_k);WA=four(WA);bW=np.where(_k>0,four(bW)*(1-_k)+ringW(_a)*_k,bW)
FW=ringW(np.tile(collar.A,len(rv)//nA));FP=np.repeat(bP[nw[:,0]].mean(0)[None],len(rv),0);shf=buv[np.isin(bF,ni[:1]).any(1)][0].mean(0)
n0=len(bv);bv=np.vstack([bv,YUP(rv)]);bF=np.vstack([bF,rf+n0]);buv=np.concatenate([buv,np.repeat(shf[None,None],len(rf),0).repeat(3,1)]);bW=np.vstack([bW,FW]);bP=np.vstack([bP,FP]);bz=np.stack([bv[:,0],-bv[:,2],bv[:,1]],1)
_a,_r=collar.pol(bz);group('body','body',bv,bF,buv,W=bW,OPx=bP,shk=np.where(np.arange(len(bv))>=n0,.15,np.clip((collar.at(_a,ch)-.012-bz[:,2])/.05,.15,1)))
# 이후 계산(옷깃·소매)도 매끈해진 옷 기준
H=bones.index('Head');Nk=bones.index('Neck')
hv,hF,hU=P['head']
rh=np.array([m==1 for m in R['M']]);RV=R['v'][np.unique(R['F'][rh])];lowz=RV[:,2]<1.56;print('원래 목 끝',RV[:,2].min(),np.abs(RV[lowz][:,0]).max())
sv=op[use];col=sv[(sv[:,1]>1.44)&(np.abs(sv[:,0])<.14)]
from bake import closest
low=np.nonzero(hv[:,2]<1.60)[0];HFR=R['F'][rh];q_=hv[low].copy();d_,bi_,bw_=closest(q_,R['v'],HFR);tg=(R['v'][HFR[bi_]]*bw_[...,None]).sum(1);bl=np.maximum(np.clip((1.575-q_[:,2])/.035,0,1),np.clip((d_-.004)/.006,0,1)*np.clip((1.60-q_[:,2])/.015,0,1))[:,None];qa,qr=collar.pol(q_);bl=bl*np.where(qa<0,np.clip((.070-qr)/.010,0,1),1)[:,None];hv=hv.copy();hv[low]=q_*(1-bl)+tg*bl
# 옷깃 안으로 들어가는 목
aa,rr=collar.pol(hv);hh=collar.at(aa,ch);rc=collar.at(aa,cr);dz=hv[:,2]-hh;lim=np.where(dz>0,rc-.0075+dz*np.where(aa>10,.34,1.25)*np.where((aa<=10)|(dz<.055),1,3),rc-.0075+dz*.9);lim=np.maximum(lim,.03);m_=(hv[:,2]<1.60)&(rr>lim)&(dz<.07)&((aa>0)|(dz<.05));kk=np.where(m_,lim/np.maximum(rr,1e-6),1)[:,None];hv[:,:2]=collar.C+(hv[:,:2]-collar.C)*kk;hv[:,2]=np.where(dz<-.03,hh-.03,hv[:,2]);_,wl=np.unique(np.round(hv,5),axis=0,return_inverse=True);wl=wl.reshape(-1);ed=np.sort(np.vstack([wl[hF[:,[0,1]]],wl[hF[:,[1,2]]],wl[hF[:,[2,0]]]]),1);ue,ct=np.unique(ed,axis=0,return_counts=True);bb=np.isin(wl,np.unique(ue[ct==1]))&(hv[:,2]<1.57);aa,rr=collar.pol(hv);hh=collar.at(aa,ch);rc=collar.at(aa,cr);print('목 안으로',m_.sum(),'끝',bb.sum(),hv[bb][:,2].min(),hv[bb][:,2].max());hv[bb,2]=hh[bb]-.022;hv[bb,:2]=collar.C+(hv[bb,:2]-collar.C)*((rc[bb]-.012)/np.maximum(rr[bb],1e-6))[:,None]
v=YUP(hv);aa,rr=collar.pol(hv);dz=hv[:,2]-collar.at(aa,ch);HWt,_=near(v);kk=np.clip(1-(dz-.002)/.035,0,1)*(hv[:,2]<1.60);kk=(kk*kk*(3-2*kk))[:,None];HWt=np.where(kk>.35,four(HWt),HWt);HWt=HWt*(1-kk)+ringW(aa)*kk;group('head','head',v,hF,hU,W=HWt)
ones=np.zeros((1,nb));ones[0,H]=1
ev=np.concatenate([e['v'] for e in P['eyes']]);o=0;ef=[];
for e in P['eyes']:ef.append(e['F']+o);o+=len(e['v'])
ef=np.concatenate(ef);eu=np.concatenate([e['uv'] for e in P['eyes']]);en=np.concatenate([(e['v']-e['c'])/np.linalg.norm(e['v']-e['c'],axis=1)[:,None] for e in P['eyes']]);group('eye','eye',YUP(ev),ef,eu,YUP(en),np.repeat(ones,len(ev),0))
l=P['lash'];group('lash','lash',YUP(l['v']),l['F'],l['uv'],YUP(l['n']),np.repeat(ones,len(l['v']),0))
# 팔
hm=[]
for sg,Sd in((1,'L'),(-1,'R')):
  a_=R['J'][f'Bip01 {Sd} UpperArm'];b_=R['J'][f'Bip01 {Sd} Forearm'];u_=(b_-a_);sv=op[use][(hem[use]>.5)&(op[use][:,0]*sg>0)];p3=np.stack([sv[:,0],-sv[:,2],sv[:,1]],1);hm.append(np.percentile((p3-a_)@u_/(u_@u_),97))
HEM=np.mean(hm);print('소매 끝 위치',hm)
names=dict(uparm='UpperArm',lowarm='Forearm',wrist='Hand');fg=dict(thumb='0',index='1',middle='2',ring='3',pinky='4')
vs=[];fs=[];us=[];ws=[];o=0
def dense(v,F,uv,reg,Lm,rounds=4):
  # 긴 모서리만 둥글게 나누기 (PN 삼각형의 가운데 점). 나눈 모서리는 양쪽 면이 같이 써서 틈이 안 생겨요
  uv=uv if uv.ndim==3 else uv[F]
  for _ in range(rounds):
    _k,fi_,inv=np.unique(np.round(v,6),axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);X=v[fi_];G_=inv[F];n=np.zeros_like(X);c=np.cross(X[G_[:,1]]-X[G_[:,0]],X[G_[:,2]]-X[G_[:,0]]);[np.add.at(n,G_[:,i],c) for i in range(3)];n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
    e=np.sort(np.stack([G_[:,[0,1]],G_[:,[1,2]],G_[:,[2,0]]],1),2);ue,ie=np.unique(e.reshape(-1,2),axis=0,return_inverse=True);ie=ie.reshape(-1,3);A_,B_=X[ue[:,0]],X[ue[:,1]];mk=(np.linalg.norm(A_-B_,axis=1)>Lm)&reg((A_+B_)/2);print('나눌 모서리',mk.sum())
    if not mk.any():break
    na,nb_=n[ue[:,0]],n[ue[:,1]];D=B_-A_;M_=(A_+B_)/2-((D*na).sum(1)[:,None]*na-(D*nb_).sum(1)[:,None]*nb_)/8;id_=np.full(len(ue),-1);id_[mk]=len(X)+np.arange(mk.sum());v=np.vstack([X,M_[mk]]);nF=[];nU=[]
    for t in range(len(G_)):
      g=G_[t];m=id_[ie[t]];u=uv[t];um=[(u[0]+u[1])/2,(u[1]+u[2])/2,(u[2]+u[0])/2];k=(m>=0).sum()
      if k==0:nF.append(g);nU.append(u);continue
      if k==3:T=[((g[0],m[0],m[2]),(u[0],um[0],um[2])),((m[0],g[1],m[1]),(um[0],u[1],um[1])),((m[2],m[1],g[2]),(um[2],um[1],u[2])),((m[0],m[1],m[2]),(um[0],um[1],um[2]))]
      else:
        j=[i for i in range(3) if m[i]>=0];r0=j[0] if k==1 else [i for i in range(3) if m[i]<0][0]  # k=1: 나눌 모서리 / k=2: 안 나눌 모서리
        a0,b0,c0=r0,(r0+1)%3,(r0+2)%3
        if k==1:T=[((g[a0],m[r0],g[c0]),(u[a0],um[r0],u[c0])),((m[r0],g[b0],g[c0]),(um[r0],u[b0],u[c0]))]
        else:p1,p2=m[b0],m[c0];q1,q2=um[b0],um[c0];T=[((p1,g[c0],p2),(q1,u[c0],q2)),((g[a0],g[b0],p1),(u[a0],u[b0],q1)),((g[a0],p1,p2),(u[a0],q1,q2))]
      for f_,w_ in T:nF.append(f_);nU.append(w_)
    F=np.array(nF);uv=np.array(nU)
  return v,F,uv
for a in P['arms']:
  _S=a['s'].upper();_A=R['J'][f'Bip01 {_S} UpperArm'];_B=R['J'][f'Bip01 {_S} Forearm'];_C=R['J'][f'Bip01 {_S} Hand'];_l1=np.linalg.norm(_B-_A);_l2=np.linalg.norm(_C-_B)
  a['v'],a['F'],a['uv']=dense(a['v'],a['F'],a['uv'],lambda m:((m-_A)@(_B-_A)/_l1>.35*_l1)&((m-_B)@(_C-_B)/_l2<.55*_l2),.0135)
  Sd=a['s'].upper();W=np.zeros((len(a['P']),nb))
  for j,nm in enumerate(a['names']):
    if nm in names:b=names[nm]
    else:
      q=int(nm[-1]);b='Finger'+fg[nm[:-1]]+(str(q-1) if q>1 else '')
    W[:,bones.index(f'{Sd} {b}')]+=a['W'][:,j]
  d,i=cKDTree(a['P']).query(a['v'],3);w=1/(d+1e-4);w/=w.sum(1)[:,None];W=(W[i]*w[...,None]).sum(1)
  # 위팔: 기존 옷과 같은 무게로 이어지게
  y=YUP(a['v']);OWn,_=near(y);_A=R['J'][f'Bip01 {Sd} UpperArm'];_B=R['J'][f'Bip01 {Sd} Forearm'];_C=R['J'][f'Bip01 {Sd} Hand'];_u=_B-_A;_t=(a['v']-_A)@_u/(_u@_u);up=np.clip((.66-_t)/.18,0,1)[:,None]
  iu,il=bones.index(f'{Sd} UpperArm'),bones.index(f'{Sd} Forearm');_d=(_C-_B)/np.linalg.norm(_C-_B);_e=_u/np.linalg.norm(_u);_m=_d+_e;_m/=np.linalg.norm(_m);qe=(a['v']-_B)@_m;wz=np.clip((qe+.06)/.12,0,1);wz=wz*wz*(3-2*wz);tot=W[:,iu]+W[:,il];W[:,iu]=tot*(1-wz);W[:,il]=tot*wz;W=W*(1-up)+OWn*up
  a_=R['J'][f'Bip01 {Sd} UpperArm'];b_=R['J'][f'Bip01 {Sd} Forearm'];L_=np.linalg.norm(b_-a_);u_=(b_-a_)/L_;av=a['v'].copy();c_=R['J'][f'Bip01 {Sd} Hand'];
  def slim(p0,p1,k0,k1,end):
    d=p1-p0;l_=np.linalg.norm(d);d/=l_;q=(av-p0)@d;f=np.clip(q/l_,0,1);kk=k0+(k1-k0)*f
    if end:kk=kk+(1-kk)*np.clip((q-(l_-.05))/.05,0,1)
    ax_=p0+q[:,None]*d;return ax_+(av-ax_)*kk[:,None],q
  U_,_=slim(a_,b_,.86,.88,0);Lw,ql=slim(b_,c_,.88,.93,1);wl_=np.clip((ql+.045)/.09,0,1);wl_=(wl_*wl_*(3-2*wl_))[:,None];av=U_*(1-wl_)+Lw*wl_
  tt=(av-a_)@u_/L_
  hf=F[(hem[F]>.02).any(1)];SV=np.stack([op[:,0],-op[:,2],op[:,1]],1);SN=np.cross(SV[hf[:,1]]-SV[hf[:,0]],SV[hf[:,2]]-SV[hf[:,0]]);SN/=np.linalg.norm(SN,axis=1)[:,None]+1e-12
  m_=np.nonzero(tt<HEM+.09)[0];d_,bi_,bw_=closest(av[m_],SV,hf);cp=(SV[hf[bi_]]*bw_[...,None]).sum(1);sd=((av[m_]-cp)*SN[bi_]).sum(1);print('팔이 소매 밖으로 mm',sd.max()*1000);push=np.maximum(sd+.011,0)*np.clip((HEM+.09-tt[m_])/.07,0,1);av[m_]-=SN[bi_]*push[:,None];y=YUP(av);kp=(tt[a['F']]>HEM-.22).any(1);a['F']=a['F'][kp];a['uv']=a['uv'][kp]
  vs.append(y);fs.append(a['F']+o);us.append(a['uv']);ws.append(W);o+=len(y)
v=np.concatenate(vs);W=np.concatenate(ws)
group('arm','arm',v,np.concatenate(fs),np.concatenate(us),W=W)
# 소매 안쪽은 살짝 줄여 옷을 뚫지 않게 (형태 단계에서 처리)
# 머리카락: 가닥 중심선만 저장하고 화면에서 띠로 펼침
h=P['hair'];_V=h['v'].reshape(-1,10,3);_t=_V[:,-2:].mean(1);_r=_V[:,:2].mean(1);print('머리카락 끝',np.percentile(_t[:,2],[0,2,5,10]),'뒤',(_t[:,1]>.0).mean());kp=~((_t[:,2]<1.612)&(_t[:,1]>-.02));h={k_:v_[np.repeat(kp,10)] for k_,v_ in h.items() if len(v_)==len(kp)*10};n=len(h['v'])//10;V=h['v'].reshape(n,5,2,3);mid=V.mean(2);wd=np.linalg.norm(V[:,0,1]-V[:,0,0],axis=1);nrm=h['n'].reshape(n,5,2,3).mean(2);nrm/=np.linalg.norm(nrm,axis=2)[...,None];side=V[:,0,1]-V[:,0,0];side/=np.linalg.norm(side,axis=1)[:,None]
q16('hair.mid',YUP(mid));put('hair.nor',np.round(YUP(nrm)*127),np.int8);put('hair.side',np.round(YUP(side)*127),np.int8);put('hair.w',np.round(wd*20000),np.uint8);put('hair.c',np.round(h['c'].reshape(n,5,2)[:,0,0]/.55*100),np.uint8);N['hair']=n
del N['bodyGroups'];N['groups']=groups
open(OUT+'gown.bin','wb').write(buf);json.dump(N,open(OUT+'gown.json','w'),separators=(',',':'));print(len(buf),len(gzip.compress(bytes(buf))),'머리카락',n)
# 그림
sh=bi.copy();yy,xx=np.mgrid[0:S,0:S]
m=((xx>S*.44)&(xx<S*.60)&(yy>S*.53)&(yy<S*.68))|((xx>S*.53)&(xx<S*.63)&(yy>S*.77)&(yy<S*.835));m=gaussian_filter(m.astype(np.float32),5)[...,None]
src=np.roll(bi,int(S*.17),0);low=np.stack([gaussian_filter(np.where(gaussian_filter(m[...,0],1)>.01,30,bi[...,i]),50) for i in range(3)],-1);fillc=np.array([38,37,43.])+ (gaussian_filter(np.random.default_rng(1).standard_normal((S,S)),1.0)*5)[...,None];sh=sh*(1-m)+fillc*m
arm_=(yy>S*.55)&((xx<S*.315)|(xx>S*.68));sk=(gaussian_filter(bi[...,0],2)>92)&(gaussian_filter(bi[...,0],2)>gaussian_filter(bi[...,2],2)*1.18)&arm_&(yy<S*.62);al=255*(1-gaussian_filter(sk.astype(np.float32),2.5));al[(yy>=S*.62)&(xx<0)]=0
RGBA=np.dstack([sh,al]);Image.fromarray(RGBA.clip(0,255).astype(np.uint8),'RGBA').resize((1024,1024),Image.LANCZOS).save(OUT+'body.webp',quality=84,alpha_quality=90)
Image.fromarray(sh.clip(0,255).astype(np.uint8)).resize((700,700)).save('b2.png')
bn=Image.open('/home/claude/rb/Assets/Avatars/Adults/Male_Adult_09/Textures/m017_body_normal.tga').convert('RGB');bn.resize((1024,1024),Image.LANCZOS).save(OUT+'body_n.webp',quality=84)
for s,d,z,q in(('face.png','head.webp',1536,86),('face_n.png','head_n.webp',1024,82),('arm_color.png','arm.webp',1024,84),('arm_normal.png','arm_n.webp',1024,82),('eye.png','eye.webp',256,88)):Image.open(s).resize((z,z),Image.LANCZOS).save(OUT+d,quality=q)
Image.open('strand.png').save(OUT+'hair.webp',quality=80,alpha_quality=90)
import os;print({f:os.path.getsize(OUT+f)//1024 for f in sorted(os.listdir(OUT))})
