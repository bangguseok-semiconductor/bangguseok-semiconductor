# 촘촘한 피부: 손톱·마디 주름·손금·힘줄·핏줄을 코드로 새겨요
from sim import *
from scipy.optimize import minimize
def mid(F,n):
  e=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);u,inv=np.unique(e,axis=0,return_inverse=True);inv=inv.ravel();m=len(F);A,B,C_=n+inv[:m],n+inv[m:2*m],n+inv[2*m:];a,b,c=F.T
  G=np.vstack([np.c_[a,A,C_],np.c_[A,b,B],np.c_[C_,B,c],np.c_[A,B,C_]]);k=len(u)
  P=sp.vstack([sp.identity(n),sp.coo_matrix((np.full(2*k,.5),(np.r_[np.arange(k),np.arange(k)],u.T.ravel())),shape=(k,n))]).tocsr();return P,G,n+k
def lapm(F,n):
  e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n));A=((A+A.T)>0).astype(float).tocsr();return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def dense(F,n,k=2):
  S=sp.identity(n,format='csr')
  for _ in range(k):
    P,F,n=mid(F,n);L=lapm(F,n);I=sp.identity(n);S=(.5*I+.5*L)@((.5*I+.5*L)@(P@S))
  return S.tocsr(),F
def detail(s,d,P,T):
  """P: 촘촘한 점(손 좌표). 높이 h(cm)와 색을 돌려줘요"""
  PY=np.array([0,1 if s=='l' else -1,0.]);z=P[:,2];h=np.zeros(len(P));n0=noise(P,1.1,1);n1=noise(P,4.5,2);n2=noise(P,14,5)
  C=np.array([.545,.335,.235])*(1+.085*n0+.06*n1+.045*n2)[:,None];C=C+np.array([.035,-.012,-.016])*np.clip(noise(P,2.4,8),0,1)[:,None]
  j=lambda n:jn(T,f'{s}_{n}');nail=np.zeros(len(P));dors=np.zeros(len(P))
  # 손등·손바닥
  back=ss(.15,.7,-(normN@PY));palm=ss(.1,.7,normN@PY)*ss(-.8,1.5,z)
  C+=palm[:,None]*np.array([.075,.0,-.005])
  for i,f in enumerate(('thumb',)+FG):
    k=['thumb1','thumb2','thumb3','thumb_null'] if i==0 else [f+'1',f+'2',f+'3',f+'_null'];Q=np.array([j(q) for q in k]);ax=Q[3]-Q[2];Ln=np.linalg.norm(ax);ax/=Ln
    e=dict(d);e[f'{s}_{f}3_rz']=e.get(f'{s}_{f}3_rz',0)+.2;_,U=arm(s,e);fl=jn(U,f'{s}_{k[3]}')-Q[3];fl-=ax*(fl@ax);fl/=np.linalg.norm(fl);dv=-fl;sd=np.cross(ax,dv)
    tip=Q[3];q=P-Q[2];u=q@ax;w=q@sd;r=q@dv;m=(np.linalg.norm(P-tip,axis=1)<3.2)
    W=(.80 if i==0 else (.60,.62,.58,.50)[i-1]);Ht=u[m&(np.abs(w)<W)&(r>-1)&(r<1.5)].max();c0=Ht-(.80 if i==0 else .66);Lh=(.82 if i==0 else .66)
    uu=(u-c0)/Lh;ww=w/W;shape=np.where(uu<0,(np.abs(uu)**2.6+np.abs(ww)**2.8),(np.abs(uu)**4+np.abs(ww)**2.8));on=m&(normN@dv>.25)&(np.abs(uu)<1.5)
    nn=np.where(on,ss(1.08,.94,shape),0);rim_=np.where(on,np.exp(-((shape-1.12)/.16)**2),0);nail=np.maximum(nail,nn);h+=nn*.016-rim_*.030+np.where(on,np.exp(-((shape-1.5)/.25)**2)*(uu<.5)*.012,0)
    nc=np.array([.70,.46,.39])+np.exp(-((uu+1.0)/.30)**2)[:,None]*np.array([.07,.09,.09])+ss(.80,.93,uu)[:,None]*np.array([.08,.20,.24]);C=C*(1-nn[:,None])+nc*nn[:,None]
    C+=(np.exp(-((np.linalg.norm(P-tip,axis=1)-.2)/1.1)**2)*(1-nn))[:,None]*np.array([.075,-.022,-.018])
    # 마디 주름
    for g_ in ((1,2) if i else (1,2)):
      c=Q[g_];av=Q[g_+1]-Q[g_-1];av/=np.linalg.norm(av);q=P-c;u=q@av;dd_=np.linalg.norm(q-u[:,None]*av,axis=1);mm=(dd_<1.35)&(np.abs(u)<1.3);dn=ss(.15,.75,normN@dv);pn=ss(.2,.8,normN@fl);amp=(1.0 if g_==1 else .55)*(1.25 if i==0 else 1)
      wob=.10*noise(P,2.2,20+i*3+g_)+.05*noise(P,6,31+i);lat=np.exp(-((q@sd)/(.55*W/.6))**4)
      for o_,a_ in((-.42,.35),(-.27,.7),(-.13,1),(.0,.8),(.14,1),(.28,.65),(.43,.3)):h-=np.where(mm,np.exp(-((u-o_*1.05-wob)/.034)**2)*a_*.030*amp*dn*lat,0)
      C+=np.where(mm,np.exp(-(u/.45)**2)*dn*lat,0)[:,None]*np.array([.030,-.035,-.030])*amp
      for o_ in((-.09,.11) if g_==1 else (.0,)):l_=np.where(mm,np.exp(-((u-o_-.4*wob)/.040)**2)*pn,0);h-=l_*.028;C-=l_[:,None]*np.array([.05,.06,.05])
    if i:
      a=j('wrist')*.35-PY*.2;b=Q[0];t=np.clip(((P-a)@(b-a))/((b-a)@(b-a)),0,1);dl=(P-a-t[:,None]*(b-a));x_=np.hypot(dl[:,0],0);h+=back*np.exp(-(x_/.26)**2)*ss(.08,.5,t)*ss(1.0,.9,t)*.045
      kk=P-b;h+=back*np.exp(-((kk[:,0]/.62)**2+(kk[:,2]/.62)**2))*.05;C+=(back*np.exp(-((kk[:,0]/.7)**2+(kk[:,2]/.6)**2)))[:,None]*np.array([.03,-.02,-.018])
      l_=palm*np.exp(-((z-(b[2]+1.75)-.05*n1)/.045)**2)*(np.abs(P[:,0]-b[0]-.1)<1.05);h-=l_*.03;C-=l_[:,None]*.05
  # 핏줄
  q=np.stack([P[:,0]*1.0+.45*noise(P,.8,40),P[:,2]*.42+.3*noise(P,.7,41)],1)
  f1=np.sin(q[:,0]*2.1+1.2*np.sin(q[:,1]*1.4))+.55*np.sin(q[:,1]*2.6+q[:,0]*1.3+.7);vn=np.exp(-(f1/.17)**2)*back*ss(9,6.5,z)*ss(-20,-3,z)*(.55+.45*n0);h+=vn*.036;C+=vn[:,None]*np.array([-.055,-.010,.022])
  # 손금
  pz=np.array([0,0,0])
  for (A_,B_,bow) in(((2.7,6.0),(-3.4,4.9),-.5),((2.6,6.0),(-3.3,2.6),.6),((2.4,5.9),(.2,.6),1.0)):
    A_,B_=np.array(A_),np.array(B_);xz=P[:,[0,2]];t=np.clip(((xz-A_)@(B_-A_))/((B_-A_)@(B_-A_)),0,1);nv=np.array([-(B_-A_)[1],(B_-A_)[0]]);nv=nv/np.linalg.norm(nv);c=A_+t[:,None]*(B_-A_)+(np.sin(t*np.pi)*bow)[:,None]*nv;l_=np.exp(-((np.linalg.norm(xz-c,axis=1)+.02*n2)/.05)**2)*palm*ss(0,.08,t)*ss(1,.85,t);h-=l_*.055;C-=l_[:,None]*np.array([.10,.11,.09])
  for zz in(-.35,.25):l_=np.exp(-((z-zz-.12*n0)/.045)**2)*ss(.3,.8,normN@PY);h-=l_*.03;C-=l_[:,None]*.045
  # 잔결: 살결 그물
  h+=(1-nail)*(.0045*n2+.0035*noise(P,30,50));return h,np.clip(C,.02,1),nail
def prep(s,d):
  global normN
  ids,f=sel[s];v,T=arm(s,d);c=v[ids];keep=c[:,2]>-14;ff=f[keep[f].all(1)];S,DF=dense(ff,len(c),2);P=S@c
  used=np.unique(DF);mp=-np.ones(len(P),int);mp[used]=np.arange(len(used));DF=mp[DF];S=S[used];P=P[used];normN=normals(P,DF)
  h,C,nl=detail(s,d,P,T);return dict(S=S,F=DF,h=h,C=C,nail=nl,ids=ids)
def sleeve(s,d,seed):
  ids,f=sel[s];v,T=arm(s,d);c=v[ids];N_=normals(c,f);nb_=smooth(N_,f,len(c),8);nb_/=np.linalg.norm(nb_,axis=1)[:,None];z=c[:,2];an=np.arctan2(c[:,1]-c[z<-3][:,1].mean(),c[:,0]-c[z<-3][:,0].mean());p=.22+.05*np.abs(np.sin(11*an))*ss(-3.0,-3.4,z)*ss(-7.5,-6,z)+ss(-5.2,-8.5,z)*SLV(c,z,an,seed);S=c+nb_*np.maximum(p,.2)[:,None];m=z<CUF;return S,f[m[f].all(1)]
if __name__=='__main__':
  L=prep('l',IN)
  def rp(x):
    return pose('r',[(x[0],x[1],x[2]),(x[0]+.10,x[1]+.12,x[2]+.05),(x[0]+.22,x[1]+.22,.35),(x[0]+.32,x[1]+.26,.35)],{'0_ry':x[3],'0_rz':x[4],'1_ry':x[5],'1_rz':x[6],'2_rz':x[7],'3_rz':x[8]},(.06,.02,-.06,-.10),(0.1,.25))
  def cost(x):
    _,T=arm('r',rp(x));a=jn(T,'r_thumb_null')*.75+jn(T,'r_thumb3')*.25;b=jn(T,'r_index_null')*.75+jn(T,'r_index3')*.25;ta=jn(T,'r_thumb_null')-jn(T,'r_thumb3');ia=jn(T,'r_index_null')-jn(T,'r_index3');ta/=np.linalg.norm(ta);ia/=np.linalg.norm(ia)
    return (np.linalg.norm(a-b)-1.05)**2*5+(ta@ia-.72)**2*2+.12*((x-x0)**2).sum()
  import arms
  x0=np.array([.72,.72,.30,.15,.1,.0,.25,.35,.30]);arms_c=arms.CB;arms.CB=arms_c*0
  o=minimize(cost,x0,method='Powell',options=dict(maxiter=6,maxfev=700));arms.CB=arms_c;print(o.fun,o.x.round(2));RP=rp(o.x);Rr=prep('r',RP);v,T=arm('r',RP);print('집는 점',(jn(T,'r_thumb_null')+jn(T,'r_index_null'))/2,jn(T,'r_lowarm'))
  pickle.dump(dict(L=L,R=Rr,RP=RP,rv=v[sel['r'][0]],rT=T,rs=sleeve('r',RP,9)),open('skin.pkl','wb'))
