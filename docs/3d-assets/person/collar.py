import numpy as np
C=np.array([0,.02])
def pol(v):d=v[:,:2]-C;return np.degrees(np.arctan2(d[:,1],d[:,0])),np.linalg.norm(d,axis=1)
def rad(V,F,z,deg):
    T=V[F];T=T[(T[:,:,2].min(1)<=z)&(T[:,:,2].max(1)>=z)];th=np.radians(deg);d=np.array([np.cos(th),np.sin(th)]);best=0
    for t in T:
        p=[]
        for a,b in((0,1),(1,2),(2,0)):
            za,zb=t[a,2]-z,t[b,2]-z
            if za*zb<0:u=za/(za-zb);p.append(t[a,:2]+(t[b,:2]-t[a,:2])*u-C)
        if len(p)==2:
            c0,c1=[d[0]*q[1]-d[1]*q[0] for q in p]
            if c0*c1<=0 and c0!=c1:best=max(best,(p[0]+(p[1]-p[0])*c0/(c0-c1))@d)
    return best
A=np.arange(-90,270,5.);Hc=np.interp(np.where(A>90,180-A,A),[-90,-60,-30,0,30,60,90],[1.466,1.474,1.499,1.521,1.525,1.516,1.511])
def per(a):  # 부드럽게
    k=np.array([1,2,3,2,1.])/9;return sum(w*np.roll(a,i-2) for i,w in enumerate(k))
def build(V,F):
    """옷깃 띠: 각도마다 목선 높이·반지름"""
    sm=(V[F][:,:,2].max(1)>1.38)&(np.abs(V[F][:,:,0]).min(1)<.26);SF=F[sm];h=per(Hc);r=per(per(np.array([rad(V,SF,z,a) for z,a in zip(h,A)])));lo=per(per(np.array([rad(V,SF,z-.013,a) for z,a in zip(h,A)])))
    return h,r,np.minimum(lo,r+.026)
def at(a,arr):return np.interp((a+90)%360-90,np.append(A,270),np.append(arr,arr[0]))
def ring(h,r,lo):
    th=np.radians(A);n=len(A);dr=lo-r
    prof=[(r-.0065,h-.020),(r-.0055,h+.0005),(r-.0025,h+.0035),(r+.0008,h+.0032),(r+dr*.25+.0030,h-.0015),(r+dr*.75+.0034,h-.0085),(r+dr+.0026,h-.0125),(r+dr+.0005,h-.0140)]
    v=np.concatenate([np.stack([C[0]+R*np.cos(th),C[1]+R*np.sin(th),Z],1) for R,Z in prof]);f=[]
    for k in range(len(prof)-1):
        for i in range(n):
            a,b=k*n+i,k*n+(i+1)%n;c,d=a+n,b+n;f+=[(a,c,b),(b,c,d)]
    return v,np.array(f)
