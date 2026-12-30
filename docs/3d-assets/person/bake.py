# 피부 사진(Rocketbox, MIT)을 새 얼굴 형태의 펼친 그림으로 옮기기
import numpy as np,pickle
from PIL import Image
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
import importlib.util,io,contextlib
R=pickle.load(open('rb.pkl','rb'));Z=np.load('/home/claude/gnm/gnm_head.npz',allow_pickle=False);K=pickle.load(open('fit.pkl','rb'));Y=K['Y'];tri=Z['triangles'];tuv=Z['triangle_uvs'];gn=[str(x) for x in Z['vertex_group_names']];VG=Z['vertex_groups']
def raster(uv,N):
  """uv 삼각형 → 픽셀별 (삼각형 번호, 무게중심)"""
  T=-np.ones((N,N),int);W=np.zeros((N,N,3),np.float32);p=np.stack([uv[...,0]*N-.5,(1-uv[...,1])*N-.5],-1)
  for i,(a,b,c) in enumerate(p):
    lo=np.maximum(np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int),0);hi=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int),N-1)
    if (hi<lo).any():continue
    xs,ys=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    if abs(d)<1e-9:continue
    u=((xs-a[0])*(c[1]-a[1])-(ys-a[1])*(c[0]-a[0]))/d;v=((b[0]-a[0])*(ys-a[1])-(b[1]-a[1])*(xs-a[0]))/d;m=(u>=-.02)&(v>=-.02)&(u+v<=1.02)
    T[ys[m],xs[m]]=i;W[ys[m],xs[m]]=np.stack([1-u-v,u,v],-1)[m]
  return T,W
def closest(q,V,F,k=12):
  """점 → 가장 가까운 삼각형 위의 점"""
  c=V[F].mean(1);t=cKDTree(c);best=np.full(len(q),1e9);bi=np.zeros(len(q),int);bw=np.zeros((len(q),3));_,cand=t.query(q,k)
  for j in range(k):
    f=F[cand[:,j]];a,b,c_=V[f[:,0]],V[f[:,1]],V[f[:,2]];ab,ac,ap=b-a,c_-a,q-a;d00=(ab*ab).sum(1);d01=(ab*ac).sum(1);d11=(ac*ac).sum(1);d20=(ap*ab).sum(1);d21=(ap*ac).sum(1);de=d00*d11-d01**2+1e-18;v=(d11*d20-d01*d21)/de;w=(d00*d21-d01*d20)/de;W=np.clip(np.stack([1-v-w,v,w],1),0,1);W/=W.sum(1)[:,None];p=W[:,:1]*a+W[:,1:2]*b+W[:,2:]*c_;d=np.linalg.norm(p-q,axis=1);m=d<best;best[m]=d[m];bi[m]=cand[m,j];bw[m]=W[m]
  return best,bi,bw
def sample(img,uv):
  N=img.shape[0];M=img.shape[1];x=np.clip(uv[:,0]*M-.5,0,M-1.001);y=np.clip((1-uv[:,1])*N-.5,0,N-1.001);x0=x.astype(int);y0=y.astype(int);fx=(x-x0)[:,None];fy=(y-y0)[:,None];return (img[y0,x0]*(1-fx)+img[y0,x0+1]*fx)*(1-fy)+(img[y0+1,x0]*(1-fx)+img[y0+1,x0+1]*fx)*fy
if __name__=='__main__':
  with contextlib.redirect_stdout(io.StringIO()):
    src=open('fit.py').read().split("hv=np.unique")[0];g={};exec(src,g)
  A,P=g['lw'](Y),g['P'];rb=RBFInterpolator(A,P-A,kernel='thin_plate_spline',smoothing=1e-7);RT='/home/claude/rb/Assets/Avatars/Adults/Male_Adult_09/Textures/'
  comp=VG[gn.index('skin_exterior')]>.5;st=np.nonzero(comp[tri].all(1))[0]
  # 점마다 하나의 그림 좌표
  vu=np.zeros((len(Y),2));vu[tri[st].ravel()]=tuv[st].reshape(-1,2);sv=np.unique(tri[st])
  n=g['np'].zeros_like(Y);c=np.cross(Y[tri[:,1]]-Y[tri[:,0]],Y[tri[:,2]]-Y[tri[:,0]]);[np.add.at(n,tri[:,i],c) for i in range(3)];n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
  q=Y[sv]+rb(Y[sv])*(1-np.clip((np.linalg.norm((Y[sv]-A.mean(0))/np.array([.075,.09,.10]),axis=1)-.75)/.5,0,1))[:,None]
  hm=np.nonzero(R['M']==1)[0];HF=R['F'][hm];hu=R['uv'][hm];cen=hu.mean(1);skin=(hu[:,:,1].min(1)>.27)|((hu[:,:,1].min(1)>.23)&(np.abs(cen[:,0]-.5)<.2));HF=HF[skin];HU=hu[skin]
  d,bi,bw=closest(q,R['v'],HF);ruv=(HU[bi]*bw[...,None]).sum(1);fn=np.cross(R['v'][HF[:,1]]-R['v'][HF[:,0]],R['v'][HF[:,2]]-R['v'][HF[:,0]]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12;dot=(fn[bi]*n[sv]).sum(1)
  lmuv=np.einsum('kj,kjd->kd',g['ls'][g['I']][:,:,1],vu[g['ls'][g['I']][:,:,0].astype(int)]);lmr=np.array([[g['LMK'][k][0]/1200,1-g['LMK'][k][1]/1200] for k in g['I']])
  far=cKDTree(lmuv).query(vu[sv])[0]
  ear=VG[gn.index('ears')][sv]>.5
  ok=(dot>.8)&(d<.03)&(far>.045)&~ear&(ruv[:,1]>.26);ok|=ear&(dot>.55)&(d<.008)
  rng=np.random.default_rng(1);k=np.nonzero(ok)[0];k=k[rng.permutation(len(k))[:2600]]
  U=np.vstack([lmuv,vu[sv][k]]);V_=np.vstack([lmr,ruv[k]]);sm=np.r_[np.full(len(lmuv),1e-9),np.where(ear[k],2e-5,2e-4)]
  # 이상한 짝 걸러 내기
  f0=RBFInterpolator(U,V_,neighbors=60,kernel='thin_plate_spline',smoothing=sm*0+3e-3);e=np.linalg.norm(f0(U)-V_,axis=1);keep=(e<np.percentile(e,93))|(np.arange(len(U))<len(lmuv));U,V_,sm=U[keep],V_[keep],sm[keep]
  f0=RBFInterpolator(U,V_,neighbors=70,kernel='thin_plate_spline',smoothing=sm)
  N=2048;G=np.stack(np.meshgrid((np.arange(0,N+1,8))/N,1-(np.arange(0,N+1,8))/N),-1);gv=f0(G.reshape(-1,2)).reshape(G.shape);
  T,W=raster(tuv[st],N);ys,xs=np.nonzero(T>=0);gx=(xs+.5)/8;gy=(ys+.5)/8;x0=gx.astype(int);y0=gy.astype(int);fx=(gx-x0)[:,None];fy=(gy-y0)[:,None]
  uv=(gv[y0,x0]*(1-fx)+gv[y0,x0+1]*fx)*(1-fy)+(gv[y0+1,x0]*(1-fx)+gv[y0+1,x0+1]*fx)*fy
  for nme,s_ in(('color','m017_head_color.tga'),('normal','m017_head_normal.tga'),('spec','m017_head_specular.tga')):
    im=np.asarray(Image.open(RT+s_).convert('RGB')).astype(np.float32);out=np.zeros((N,N,3),np.float32);out[ys,xs]=sample(im,uv);Image.fromarray(out.clip(0,255).astype(np.uint8)).save(f't_{nme}.png')
  np.savez('bake.npz',T=T,W=W,st=st,vu=vu);print('짝',len(U))
