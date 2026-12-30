# 새 사람 한 벌: 얼굴·눈·머리카락·팔·손 → 그림(webp)과 메쉬(person.pkl)
import numpy as np,pickle,bpy
from PIL import Image,ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,binary_dilation,distance_transform_edt,label
from bake import raster,closest
R=pickle.load(open('rb.pkl','rb'));K=pickle.load(open('fit.pkl','rb'));Z=np.load('/home/claude/gnm/gnm_head.npz',allow_pickle=False);Y=K['Y'];tri=Z['triangles'];tuv=Z['triangle_uvs'].astype(float);gn=[str(x) for x in Z['vertex_group_names']];G=lambda n:Z['vertex_groups'][gn.index(n)]>.5
rng=np.random.default_rng(7)
def decim(v,F,uv,ratio,extra=None):
  bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('m');me.from_pydata(v.tolist(),[],F.tolist());u=me.uv_layers.new();u.data.foreach_set('uv',uv.ravel());o=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o
  g=o.vertex_groups.new(name='k')
  if extra is not None:
    for i,w in enumerate(extra):g.add([i],float(1-w),'REPLACE')
  m=o.modifiers.new('d','DECIMATE');m.ratio=ratio
  if extra is not None:m.vertex_group='k';m.vertex_group_factor=1.0
  bpy.ops.object.modifier_apply(modifier='d');me=o.data;me.calc_loop_triangles();n=len(me.vertices);c=np.empty(n*3);me.vertices.foreach_get('co',c);F2=np.array([t.vertices for t in me.loop_triangles]);L=np.array([t.loops for t in me.loop_triangles]);q=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',q);return c.reshape(-1,3),F2,q.reshape(-1,2)[L]
# ---------- 얼굴 그림 다듬기
im=np.asarray(Image.open('t_color.png').convert('RGB')).astype(np.float32);nr=np.asarray(Image.open('t_normal.png').convert('RGB')).astype(np.float32);sp=np.asarray(Image.open('t_spec.png').convert('RGB')).astype(np.float32)
B=np.load('bake.npz');cov=B['T']>=0;N=2048
vu=B['vu'];ls=np.array([l.split() for l in open('/home/claude/gnm/src/gnm/shape/data/landmarks/head_sparse_68.txt') if l.strip()],float).reshape(-1,3,2);LU=np.einsum('kj,kjd->kd',ls[:,:,1],vu[ls[:,:,0].astype(int)]);px=lambda k:np.array([LU[k][0]*N,(1-LU[k][1])*N])
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);lum=im@np.array([.3,.59,.11],np.float32)
# 콧구멍의 검은 얼룩은 살색으로 메우고, 깊이는 형태가 만들게
c=px(33);box=(np.abs(xx-c[0])<120)&(np.abs(yy-c[1])<75);dark=box&(lum<gaussian_filter(lum,40)*.62);dark=binary_dilation(dark,iterations=7)
idx=distance_transform_edt(dark,return_distances=False,return_indices=True);fill=im[idx[0],idx[1]];fill=np.stack([gaussian_filter(fill[...,i],9) for i in range(3)],-1)*np.array([.80,.66,.62]);w=gaussian_filter(dark.astype(np.float32),4)[...,None];im=im*(1-w)+fill*w;nr=nr*(1-w)+np.array([128,128,255.])*w
# 그림 밖 여백 채우기
idx=distance_transform_edt(~cov,return_distances=False,return_indices=True)
im=im[idx[0],idx[1]];nr=nr[idx[0],idx[1]];sp=sp[idx[0],idx[1]]
# 정수리 가르마·빛 반사를 눌러 짧은 머리 바탕색으로
hair=(lum<95);hy=np.zeros((N,N),bool)
# ---------- 얼굴 메쉬
ext=G('skin_exterior');nos=G('skin')&(np.linalg.norm((Y-np.array([0,Y[ext&(np.abs(Y[:,0])<.004)&(Y[:,2]>1.64)&(Y[:,2]<1.67)][:,1].min()+.014,1.652]))/np.array([.022,.024,.016]),axis=1)<1);use=ext|nos;inn_=G('skin')&~ext&nos;YY=Y.copy()
for sg in(-1,1):
  m=inn_&(np.sign(Y[:,0])==sg);c_=Y[m][np.argsort(Y[m][:,2])[:40]].mean(0);print('콧구멍',m.sum(),c_.round(4),np.ptp(Y[m],axis=0).round(4));d_=(Y-c_)/np.array([.0075,.009,.007]);w_=np.exp(-(d_**2).sum(1));YY[:,0]+=w_*((Y[:,0]-c_[0])*.85+sg*.0012);YY[:,1]+=w_*(Y[:,1]-c_[1])*.25
v=YY.copy()

F=tri[use[tri].all(1)];U=tuv[use[tri].all(1)]
cz=v[F].mean(1);keepf=cz[:,2]>1.462;F=F[keepf];U=U[keepf];ids=np.unique(F);mp=-np.ones(len(v),int);mp[ids]=np.arange(len(ids));F=mp[F];v=v[ids]
e_=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);ue,ct=np.unique(e_,axis=0,return_counts=True);bd=np.unique(ue[ct==1]);front=np.exp(-((np.linalg.norm((v-np.array([0,-.105,1.66]))/np.array([.055,.06,.07]),axis=1))**2));front=np.clip(front*1.6,0,1);front[bd]=1;front=np.maximum(front,np.clip(1.5-cKDTree(v[G('ears')[ids]]).query(v)[0]/.01,0,1)*.96);hv,hF,hU=decim(v,F,U,.5,front)
bd_all=ids[bd];print('얼굴 삼각형',len(F),'→',len(hF))
# 목 아래는 옷깃 안으로 조금 넣기
t=np.clip((1.53-hv[:,2])/.05,0,1)[:,None];ax=np.array([0,.015,0]);
# ---------- 눈: 홍채는 시선 축에서 잰 각도로 그림
eyes=[]
for s in('left_eye','right_eye'):
  m=G(s)&G('eye_exteriors');f=tri[m[tri].all(1)];i=np.unique(f);q=-np.ones(len(Y),int);q[i]=np.arange(len(i));p=Y[i];ce=p.mean(0)
  # 공 중심: 최소제곱
  A_=np.c_[2*p,np.ones(len(p))];so=np.linalg.lstsq(A_,(p**2).sum(1),rcond=None)[0];ce=so[:3];rad=np.sqrt(so[3]+ce@ce);ir=Y[G(s)&(G('irises')|G('pupils'))].mean(0);ax=ir-ce;ax/=np.linalg.norm(ax);d=(p-ce);d/=np.linalg.norm(d,axis=1)[:,None];an=np.arccos(np.clip(d@ax,-1,1));ux=np.cross([0,0,1],ax);ux/=np.linalg.norm(ux);uz=np.cross(ax,ux);ph=np.arctan2(d@uz,d@ux);rr=an/(np.pi*.5)*.5
  eyes.append(dict(v=p,F=q[f],uv=np.stack([.5+rr*np.cos(ph),.5+rr*np.sin(ph)],1),c=ce,r=rad));print(s,'반지름 mm',rad*1000,'홍채각',np.degrees(np.arccos(np.clip(((Y[G(s)&G('irises')]-ce)/np.linalg.norm(Y[G(s)&G('irises')]-ce,axis=1)[:,None])@ax,-1,1))).max(),ir.round(4),ce.round(4))
M=512;ey,ex=np.mgrid[0:M,0:M]/M-.5;er=np.hypot(ex,ey)/.5*90;ea=np.arctan2(ey,ex);IR=24.5  # 홍채 반각(도)
from numpy import sin,exp
fib=sum(np.sin(ea*k+rng.uniform(0,6.28)+er*rng.uniform(-.12,.12))*rng.uniform(.3,1) for k in rng.integers(18,130,26))/9
scl=np.array([196,184,176.])*(1-.10*np.clip((er-30)/50,0,1))[...,None]+np.array([0,-26,-26.])*(np.clip((er-44)/40,0,1)**1.5)[...,None];ve=np.zeros((M,M))
for _ in range(26):
  a0=rng.uniform(0,6.28);wv=rng.uniform(.02,.06);ph=rng.uniform(0,6);ln=rng.uniform(34,52);ve=np.maximum(ve,np.exp(-(((np.angle(np.exp(1j*(ea-a0-wv*np.sin(er*.35+ph))))*er)/.55)**2))*np.clip((er-ln)/22,0,1))
scl=scl-ve[...,None]*np.array([18,70,66.])
irc=np.array([40,24,15.])*(1+.30*fib)[...,None]+np.array([26,15,7.])*np.exp(-((er-15)/5)**2)[...,None];irc=irc*(1-.72*np.clip((er-IR+5)/5,0,1))[...,None]
wI=1/(1+np.exp((er-IR)*1.3));eye=scl*(1-wI[...,None])+irc*wI[...,None];wP=1/(1+np.exp((er-10)*2.2));eye=eye*(1-wP[...,None])+np.array([7,5,5.])*wP[...,None]
Image.fromarray(eye.clip(0,255).astype(np.uint8)).save('eye.png')
# ---------- 팔·손
AF=pickle.load(open('arms_fit.pkl','rb'));AT=1024;atlC=np.zeros((AT,AT,3),np.float32);atlH=np.zeros((AT,AT),np.float32);atlM=np.zeros((AT,AT),bool);atlN=np.zeros((AT,AT),np.float32);arms=[]
neck=im[(np.abs(xx-N/2)<260)&(np.abs(yy-.66*N)<60)].mean(0);print('목 색',neck)
for si,s in enumerate('lr'):
  D=AF[s];P=D['P'];f=D['f'];uv=D['tuv'].astype(float).copy()
  # 펼친 조각을 찾아 한쪽 절반(512×1024)에 다시 담기
  key={};par=list(range(len(f)));
  def fd(a):
    while par[a]!=a:par[a]=par[par[a]];a=par[a]
    return a
  for i in range(len(f)):
    for e in range(3):
      a=(f[i,e],*np.round(uv[i,e],5));b=(f[i,(e+1)%3],*np.round(uv[i,(e+1)%3],5));k=tuple(sorted((a,b)))
      if k in key:par[fd(i)]=fd(key[k])
      else:key[k]=i
  lab=np.array([fd(i) for i in range(len(f))]);isl=[np.nonzero(lab==u)[0] for u in np.unique(lab)];isl=sorted(isl,key=lambda i:-np.prod(np.ptp(uv[i].reshape(-1,2),axis=0)));print(s,'조각',len(isl),[len(i) for i in isl[:6]],[np.ptp(uv[i].reshape(-1,2),axis=0).round(3).tolist() for i in isl[:6]])
  # 세로로 세워서 위에서부터 쌓기
  boxes=[]
  for i in isl:
    w,h=np.ptp(uv[i].reshape(-1,2),axis=0)
    if w>h:uv[i]=np.stack([uv[i][...,1],-uv[i][...,0]],-1);w,h=h,w
    boxes.append((w,h))
  best=None
  for sc in np.linspace(4.5,.4,160):
    x=y=0;rowh=0;pl=[];ok=True
    for w,h in boxes:
      w2,h2=w*sc+.008,h*sc+.008
      if x+w2>.5:x=0;y+=rowh;rowh=0
      if w2>.5 or y+h2>1:ok=False;break
      pl.append((x,y));x+=w2;rowh=max(rowh,h2)
    if ok:best=(sc,pl);break
  sc,pl=best
  for i,(x,y) in zip(isl,pl):uv[i]=(uv[i]-uv[i].reshape(-1,2).min(0))*sc+np.array([x+.004+.5*si,y+.004])
  print(s,'배율',sc)
  T,W=raster(uv,AT);ys,xs=np.nonzero(T>=0);q=(D['c'][f[T[ys,xs]]]*W[ys,xs][...,None]).sum(1);d,j=cKDTree(D['PD']).query(q,3);w=1/(d+1e-3);w/=w.sum(1)[:,None]
  atlC[ys,xs]=(D['C'][j]*w[...,None]).sum(1);atlH[ys,xs]=(D['h'][j]*w).sum(1);atlN[ys,xs]=(D['nail'][j]*w).sum(1);atlM[ys,xs]=True
  imp=np.clip((1.10-P[:,2])/.1,0,1)*0+D['W'][:,[n!='uparm' and n!='lowarm' for n in D['names']]].sum(1)
  av,aF,aU=decim(P,f,uv,.22,np.clip(imp,0,1)*.8);arms.append(dict(v=av,F=aF,uv=aU,W=D['W'],names=D['names'],P=P,s=s));print(s,'삼각형',len(f),'→',len(aF))
idx=distance_transform_edt(~atlM,return_distances=False,return_indices=True);atlC=atlC[idx[0],idx[1]];atlH=atlH[idx[0],idx[1]]
srgb=lambda x:np.where(x<.0031308,x*12.92,1.055*np.maximum(x,1e-6)**(1/2.4)-.055)*255
aC=srgb(np.clip(atlC,0,1));base=aC[atlM].mean(0);aC=base+(aC-base)*.8;aC=aC*(neck/base*np.array([1.0,.985,.98]))
gy,gx=np.gradient(gaussian_filter(atlH,.6));k_=16.;nn=np.stack([-gx*k_,gy*k_,np.ones_like(gx)],-1);nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
Image.fromarray(aC.clip(0,255).astype(np.uint8)).save('arm_color.png');Image.fromarray(((nn*.5+.5)*255).clip(0,255).astype(np.uint8)).save('arm_normal.png')
# ---------- 머리카락: 짧은 앞머리 내린 머리. 얇은 띠에 가닥 무늬
allv=Y;ex=np.nonzero(G('skin_exterior'))[0];nn_=np.zeros_like(Y);cr=np.cross(Y[tri[:,1]]-Y[tri[:,0]],Y[tri[:,2]]-Y[tri[:,0]]);[np.add.at(nn_,tri[:,i],cr) for i in range(3)];nn_/=np.linalg.norm(nn_,axis=1)[:,None]+1e-12
kt=cKDTree(Y[ex]);top=Y[ex][:,2].max();print('정수리',top)
C0=np.array([0,.0,1.70]);crown=Y[ex][np.argmin(np.linalg.norm(Y[ex]-np.array([.012,.055,top-.012]),axis=1))]
hx=np.clip(vu[ex][:,0]*N,0,N-1).astype(int);hy_=np.clip((1-vu[ex][:,1])*N,0,N-1).astype(int);lumb=gaussian_filter(im@np.array([.3,.59,.11],np.float32),6)
isH=(lumb[hy_,hx]<92)&(Y[ex][:,2]>1.625)&~G('ears')[ex]&((Y[ex][:,2]>top-.085)|(Y[ex][:,1]>-.045));isH|=(Y[ex][:,2]>top-.052-.012*np.clip((np.abs(Y[ex][:,0])-.03)/.03,0,1))
HR=dict(v=Y[ex][isH],n=nn_[ex][isH]);print('머리카락 자리',isH.sum())
fa=tri[ext[tri].all(1)];fh=fa[np.isin(fa,ex[isH]).all(1)];ar=np.linalg.norm(np.cross(Y[fh[:,1]]-Y[fh[:,0]],Y[fh[:,2]]-Y[fh[:,0]]),axis=1);pr=ar/ar.sum()
n_=4600;fi=rng.choice(len(fh),n_,p=pr);b=rng.dirichlet([1,1,1],n_);ro=(Y[fh[fi]]*b[...,None]).sum(1);rn=(nn_[fh[fi]]*b[...,None]).sum(1);rn/=np.linalg.norm(rn,axis=1)[:,None]
SEG=5;hvv=[];hff=[];huu=[];hnn=[];hcc=[]
for i in range(n_):
  p=ro[i];n=rn[i];d=p-crown;d-=n*(d@n);L_=np.linalg.norm(d);d=d/(L_+1e-6);side=abs(p[0])>.055;back=p[1]>.04;low=p[2]<top-.085
  # 정수리에서 바깥으로, 앞은 아래로 살짝 내려오게
  fr_=np.clip((-p[1]-.01)/.07,0,1)*np.clip((p[2]-top+.07)/.05,0,1)
  ln=(.011+.016*np.clip((p[2]-1.63)/.07,0,1) if low and (side or back) else .034 if side or back else .046)+.010*fr_;ln*=rng.uniform(.75,1.2)
  d=d+np.array([rng.normal(0,.16)+.20*fr_*np.sign(p[0]+.028),rng.normal(0,.12),rng.normal(0,.10)])+np.array([.42 if p[0]>-.028 else -.30,0,-.30])*fr_;d-=n*(d@n);d/=np.linalg.norm(d)+1e-9
  wd=np.cross(d,n);wd/=np.linalg.norm(wd)+1e-9;wid=rng.uniform(.0030,.0052);lift=(.24 if low else .74)+rng.uniform(-.1,.15);pt=p-n*.0015;dr=d*np.cos(lift)+n*np.sin(lift);o_=len(hvv);col=rng.uniform(.75,1.25)
  for k in range(SEG):
    u=k/(SEG-1);wk=wid*(1-.75*u**2)
    for sg in(-1,1):hvv.append(pt+wd*wk*sg*.5);huu.append((((i*37)%8+(sg*.5+.5))/8,u));q_=n*.75+(pt-C0)/np.linalg.norm(pt-C0)*.5+wd*sg*.35;hnn.append(q_/np.linalg.norm(q_));hcc.append(col*(.55+.45*u))
    if k<SEG-1:
      hff+=[(o_+2*k,o_+2*k+1,o_+2*k+3),(o_+2*k,o_+2*k+3,o_+2*k+2)]
    st=ln/(SEG-1);dr=dr-n*.20*(1.55 if not low else .9)+np.array([0,0,-.10-.10*fr_]);dr/=np.linalg.norm(dr);pt=pt+dr*st
    dd,jj=kt.query(pt);m=nn_[ex[jj]];g=(pt-Y[ex[jj]])@m
    if g<.0022:pt=pt+m*(.0022-g)
hvv=np.array(hvv);hff=np.array(hff);print('머리카락 삼각형',len(hff))
# 가닥 무늬: 8칸
S=np.zeros((256,512,4),np.float32);X=np.arange(512)
for c8 in range(8):
  for _ in range(26):
    x0=c8*64+rng.uniform(5,59);wv=rng.normal(0,3);wd=rng.uniform(1.8,3.6);en=rng.uniform(.62,1.0);br=rng.uniform(.55,1.3);sp_=rng.uniform(-6,6)
    for y in range(256):
      u=y/255
      if u>en:break
      x=x0+wv*np.sin(u*2.4)+sp_*u*u;x=np.clip(x,c8*64+3,c8*64+60);w_=wd*(1-(u/en)**4*.85);a=np.clip(1.4-np.abs(X-x)/w_,0,1)[:,None];S[y]=S[y]*(1-a)+np.r_[np.array([27,22,20.])*br,255.]*a
idx=distance_transform_edt(S[...,3]<20,return_distances=False,return_indices=True);S[...,:3]=S[idx[0],idx[1],:3];Image.fromarray(S.clip(0,255).astype(np.uint8),'RGBA').save('strand.png')
pos=np.zeros((N,N,3),np.float32);T_,W_=B['T'],B['W'];ys,xs=np.nonzero(cov);pos[ys,xs]=(Y[tri[B['st'][T_[ys,xs]]]]*W_[ys,xs][...,None]).sum(1)
vw=np.zeros(len(Y));vw[ex[isH]]=1;hm=np.zeros((N,N),np.float32);hm[ys,xs]=(vw[tri[B['st'][T_[ys,xs]]]]*W_[ys,xs]).sum(1);hm=np.clip(gaussian_filter(hm,9)*1.35-.2,0,1)*(.80+.2*np.clip(gaussian_filter(rng.standard_normal((N,N)),1.2)*3,-1,1));sc_=np.array([24,20,18.]);im=im*(1-hm[...,None]*.93)+sc_*hm[...,None]*.93
low_=np.clip((1.612-pos[...,2])/.012,0,1)*(pos[...,1]>-.02)*cov;dk=np.clip((140-gaussian_filter(im@np.array([.3,.59,.11]),4))/30,0,1)*low_;dk=gaussian_filter(dk,3)[...,None];sk_=(pos[...,2]>1.50)&(pos[...,2]<1.60)&cov&(im.mean(-1)>110);nk=np.median(im[sk_],0);print('뒷목 색',nk);nb_=gaussian_filter(((pos[...,2]<1.60)&(pos[...,1]>.03)&cov).astype(np.float32),10)[...,None]*.8;dk=np.maximum(dk,nb_);im=im*(1-dk)+nk*dk;nr=nr*(1-dk)+np.array([128,128,255.])*dk
idx=distance_transform_edt(~cov,return_distances=False,return_indices=True);im=im[idx[0],idx[1]]
Image.fromarray(im.clip(0,255).astype(np.uint8)).save('face.png');Image.fromarray(nr.clip(0,255).astype(np.uint8)).save('face_n.png');Image.fromarray(sp.clip(0,255).astype(np.uint8)).save('face_s.png')
from mathutils.bvhtree import BVHTree
bvh=BVHTree.FromPolygons(Y.tolist(),tri[ext[tri].all(1)].tolist())
lv=[];lf=[];lu=[];ln_=[]
for s_ in('left_eye','right_eye'):
  e=eyes[0 if s_=='left_eye' else 1];ce,rad=e['c'],e['r']
  for up in(1,0):
    cur=[]
    for x in np.linspace(ce[0]-.0155,ce[0]+.0155,60):
      z=ce[2]-.001;hit=None
      for k in range(60):
        zz=z+(1 if up else -1)*k*.00025;r=bvh.ray_cast((x,-.3,zz),(0,1,0));rr2=rad**2-(x-ce[0])**2-(zz-ce[2])**2;ye=ce[1]-np.sqrt(max(rr2,0))
        if r[0] is not None and r[0].y<ye-.0001:hit=np.array(r[0]) if k else None;break
      if hit is not None:cur.append(hit)
    cur=np.array(cur);cur=np.stack([np.convolve(np.pad(cur[:,k],2,'edge'),np.ones(5)/5,'valid') for k in range(3)],1);print(s_,up,len(cur))
    for j,p in enumerate(cur):
      if not up and j%2:continue
      t_=(j/(len(cur)-1)-.5)*2;out_=t_ if s_=='left_eye' else t_;L_=(.0062 if up else .0030)*rng.uniform(.75,1.1)*(1-.35*abs(t_)**3);d=np.array([.45*out_+rng.normal(0,.10),-1,(-.10 if up else -.35)]);d/=np.linalg.norm(d);pt=p+np.array([0,.0002,0]);o_=len(lv);w_=.00042
      for k in range(4):
        u=k/3
        for sg in(-1,1):lv.append(pt+np.array([sg*w_*(1-u*.92),0,0]));lu.append((.5,.1));ln_.append((0,-.8,.6))
        if k<3:lf+=[(o_+2*k,o_+2*k+1,o_+2*k+3),(o_+2*k,o_+2*k+3,o_+2*k+2)]
        d=d+np.array([0,0,.34 if up else -.10]);d/=np.linalg.norm(d);pt=pt+d*L_/3
print('속눈썹 삼각형',len(lf))
pickle.dump(dict(lash=dict(v=np.array(lv),F=np.array(lf),uv=np.array(lu),n=np.array(ln_)),head=(hv,hF,hU),eyes=eyes,arms=arms,hair=dict(v=hvv,F=hff,uv=np.array(huu),n=np.array(hnn),c=np.array(hcc))),open('person.pkl','wb'))
