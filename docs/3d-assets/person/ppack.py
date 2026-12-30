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
def group(name,tex,v,F,uv,n=None,W=None,OPx=None,shr=.014):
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
  s=-n*shr if np.isscalar(shr) else shr;put(name+'.shr',np.round(np.clip(s[vi]/.08,-1,1)*127),np.int8);put(name+'.idx',ix,np.uint16);groups.append([name,tex,len(F)]);print(name,'점',len(vi),'삼각형',len(F));assert len(vi)<65536
# 옷·신발만 남기기
bt=Image.open('/home/claude/rb/Assets/Avatars/Adults/Male_Adult_09/Textures/m017_body_color.tga').convert('RGB');bi=np.asarray(bt).astype(np.float32);S=bi.shape[0]
g0=J['bodyGroups'][0];F=idx[g0[0]:g0[0]+g0[1]].reshape(-1,3);c=ouv[F].mean(1);px=bi[((1-c[:,1])*S).astype(int).clip(0,S-1),(c[:,0]*S).astype(int).clip(0,S-1)]
corner=np.stack([bi[((1-ouv[F[:,k],1])*S).astype(int).clip(0,S-1),(ouv[F[:,k],0]*S).astype(int).clip(0,S-1)] for k in range(3)]+[px]);gb=np.array([(i/10,j/10,1-i/10-j/10) for i in range(11) for j in range(11-i)]);uq=np.einsum('gk,fkd->gfd',gb,ouv[F]);sm=bi[((1-uq[...,1])*S).astype(int).clip(0,S-1),(uq[...,0]*S).astype(int).clip(0,S-1)];isk=((sm[...,0]>88)&(sm[...,0]>sm[...,2]*1.18)).mean(0)>.985;isk|=(1-ouv[F][...,1].max(1)>.585)&(np.abs(op[F][:,:,0]).mean(1)>.25)&(op[F][:,:,1].mean(1)>.7)
far=np.abs(op[F][:,:,0]).mean(1)>.2;skin=isk&far;print('살 삼각형',skin.sum(),'/',len(F),np.abs(op[F[skin]][:,:,0]).min())
F=F[~skin];use=np.unique(F);mp=-np.ones(len(op),int);mp[use]=np.arange(len(use))
ax=np.abs(op[:,0]);hem=np.clip((ax-.20)/.05,0,1)*(ouv[:,1]<.60)*(ouv[:,1]>.36)*((ouv[:,0]<.31)|(ouv[:,0]>.68));op=op+on*(hem*.0075)[:,None];print('소매',(hem>.5).sum(),ax[hem>.5].min(),ax[hem>.5].max())
q16('body.pos',op[use]);put('body.nor',raw('body.nor').reshape(-1,3)[use],np.int8);q16('body.uv',ouv[use]);put('body.si',osi[use],np.uint8);put('body.sw',raw('body.sw').reshape(-1,4)[use],np.uint8);put('body.part',opart[use],np.uint8);put('body.shr',oshr[use],np.int8);put('body.idx',mp[F],np.uint16);groups.append(['body','body',len(F)])
H=bones.index('Head');Nk=bones.index('Neck')
hv,hF,hU=P['head']
rh=np.array([m==1 for m in R['M']]);RV=R['v'][np.unique(R['F'][rh])];lowz=RV[:,2]<1.56;print('원래 목 끝',RV[:,2].min(),np.abs(RV[lowz][:,0]).max())
sv=op[use];col=sv[(sv[:,1]>1.44)&(np.abs(sv[:,0])<.14)]
from bake import closest
low=np.nonzero(hv[:,2]<1.60)[0];HFR=R['F'][rh];q_=hv[low].copy();d_,bi_,bw_=closest(q_,R['v'],HFR);tg=(R['v'][HFR[bi_]]*bw_[...,None]).sum(1);bl=np.maximum(np.clip((1.575-q_[:,2])/.035,0,1),np.clip((d_-.004)/.006,0,1)*np.clip((1.60-q_[:,2])/.015,0,1))[:,None];hv=hv.copy();hv[low]=q_*(1-bl)+tg*bl
# 옷깃 아래로 들어간 목은 옷 안쪽으로
FB=F;SV=np.stack([op[:,0],-op[:,2],op[:,1]],1);pk=np.round(SV,5);_,wl=np.unique(pk,axis=0,return_inverse=True);wl=wl.reshape(-1);ed=np.sort(np.vstack([wl[FB[:,[0,1]]],wl[FB[:,[1,2]]],wl[FB[:,[2,0]]]]),1);ue,ct=np.unique(ed,axis=0,return_counts=True);be=np.unique(ue[ct==1]);first=np.zeros(wl.max()+1,int);first[wl]=np.arange(len(wl));rim=SV[first[be]];rim=rim[(rim[:,2]>1.42)&(np.abs(rim[:,0])<.13)];ctr=np.array([0,.0]);th=np.arctan2(rim[:,1]-ctr[1],rim[:,0]);print('옷깃 점',len(rim),rim[:,2].min(),rim[:,2].max());o_=np.argsort(th);th=th[o_];rz=rim[o_,2]
hz=np.interp(np.arctan2(hv[:,1]-ctr[1],hv[:,0]),th,rz,period=2*np.pi);un=hv[:,2]<hz+.002
nf=FB[(SV[FB][:,:,2].mean(1)>1.36)];SN=np.cross(SV[nf[:,1]]-SV[nf[:,0]],SV[nf[:,2]]-SV[nf[:,0]]);SN/=np.linalg.norm(SN,axis=1)[:,None]+1e-12
m_=np.nonzero(un)[0];d_,bi_,bw_=closest(hv[m_],SV,nf);cp=(SV[nf[bi_]]*bw_[...,None]).sum(1);sd=((hv[m_]-cp)*SN[bi_]).sum(1);dep=np.clip((hz[m_]-hv[m_][:,2])/.02,0,1);print('목이 옷 밖으로 mm',sd.max()*1000);hv[m_]-=SN[bi_]*(np.maximum(sd+.009+.014*dep,0)*np.clip(dep*4+.45,0,1))[:,None]
v=YUP(hv);group('head','head',v,hF,hU)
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
for a in P['arms']:
  Sd=a['s'].upper();W=np.zeros((len(a['P']),nb))
  for j,nm in enumerate(a['names']):
    if nm in names:b=names[nm]
    else:
      q=int(nm[-1]);b='Finger'+fg[nm[:-1]]+(str(q-1) if q>1 else '')
    W[:,bones.index(f'{Sd} {b}')]+=a['W'][:,j]
  d,i=cKDTree(a['P']).query(a['v'],3);w=1/(d+1e-4);w/=w.sum(1)[:,None];W=(W[i]*w[...,None]).sum(1)
  # 위팔: 기존 옷과 같은 무게로 이어지게
  y=YUP(a['v']);OWn,_=near(y);up=np.clip((.40-np.abs(y[:,0]))/.10,0,1)[:,None];W=W*(1-up)+OWn*up
  a_=R['J'][f'Bip01 {Sd} UpperArm'];b_=R['J'][f'Bip01 {Sd} Forearm'];L_=np.linalg.norm(b_-a_);u_=(b_-a_)/L_;av=a['v'].copy();tt=(av-a_)@u_/L_
  hf=F[(hem[F]>.02).any(1)];SV=np.stack([op[:,0],-op[:,2],op[:,1]],1);SN=np.cross(SV[hf[:,1]]-SV[hf[:,0]],SV[hf[:,2]]-SV[hf[:,0]]);SN/=np.linalg.norm(SN,axis=1)[:,None]+1e-12
  m_=np.nonzero(tt<HEM+.09)[0];d_,bi_,bw_=closest(av[m_],SV,hf);cp=(SV[hf[bi_]]*bw_[...,None]).sum(1);sd=((av[m_]-cp)*SN[bi_]).sum(1);print('팔이 소매 밖으로 mm',sd.max()*1000);push=np.maximum(sd+.011,0)*np.clip((HEM+.09-tt[m_])/.07,0,1);av[m_]-=SN[bi_]*push[:,None];y=YUP(av);kp=(tt[a['F']]>HEM-.22).any(1);a['F']=a['F'][kp];a['uv']=a['uv'][kp]
  vs.append(y);fs.append(a['F']+o);us.append(a['uv']);ws.append(W);o+=len(y)
v=np.concatenate(vs);W=np.concatenate(ws)
group('arm','arm',v,np.concatenate(fs),np.concatenate(us),W=W)
# 소매 안쪽은 살짝 줄여 옷을 뚫지 않게 (형태 단계에서 처리)
# 머리카락: 가닥 중심선만 저장하고 화면에서 띠로 펼침
h=P['hair'];n=len(h['v'])//10;V=h['v'].reshape(n,5,2,3);mid=V.mean(2);wd=np.linalg.norm(V[:,0,1]-V[:,0,0],axis=1);nrm=h['n'].reshape(n,5,2,3).mean(2);nrm/=np.linalg.norm(nrm,axis=2)[...,None];side=V[:,0,1]-V[:,0,0];side/=np.linalg.norm(side,axis=1)[:,None]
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
