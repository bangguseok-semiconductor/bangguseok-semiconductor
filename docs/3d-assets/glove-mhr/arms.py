# MHR(Apache 2.0) 계산기: 관절 값 → 피부 위치 (굽힘 보정 포함). numpy만 사용
import numpy as np
A='/home/claude/mhr/dl/assets/';r=dict(np.load(A+'rig.npz'));l=dict(np.load('/home/claude/v3/arms.npz'))
J=[str(x) for x in r['joint_names']];PN=[str(x) for x in r['parameter_names']];PA=r['joint_parents'];F=l['faces']
def qm(a,b):
  x1,y1,z1,w1=np.moveaxis(a,-1,0);x2,y2,z2,w2=np.moveaxis(b,-1,0)
  return np.stack([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2],-1)
def qr(q,v): q=q/np.linalg.norm(q,axis=-1,keepdims=True);a=q[...,:3];c=np.cross(a,v);return v+2*(q[...,3:]*c+np.cross(a,c))
def eq(e):
  x,y,z=np.moveaxis(e*.5,-1,0);cr,sr,cp,sp,cy,sy=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
  return np.stack([sr*cp*cy-cr*sp*sy,cr*sp*cy+sr*cp*sy,cr*cp*sy-sr*sp*cy,cr*cp*cy+sr*sp*sy],-1)
def params(d): 
  p=np.zeros(321);
  for k,v in d.items(): p[PN.index(k)]=v
  return p
def fk(p):
  jp=(r['parameter_transform']@p).reshape(-1,7);T=np.zeros((127,3));Q=np.zeros((127,4));S=np.zeros(127)
  lt=jp[:,:3]+r['joint_offsets'];lq=qm(r['joint_prerotations'],eq(jp[:,3:6]));ls=2**jp[:,6]
  for i in range(127):
    a=PA[i]
    if a<0:T[i],Q[i],S[i]=lt[i],lq[i],ls[i]
    else:T[i]=T[a]+S[a]*qr(Q[a],lt[i]);Q[i]=qm(Q[a],lq[i]);S[i]=S[a]*ls[i]
  return jp,T,Q,S
W1=np.zeros((3000,750),np.float32);W1[tuple(r['0.sparse_indices'])]=r['0.sparse_weight'];CB=l['corr'].reshape(len(l['cid']),-1)
def feat(jp):
  e=jp[2:,3:6];cx,cy,cz=np.cos(e).T;sx,sy,sz=np.sin(e).T
  return np.stack([cy*cz-1,cy*sz,-sy,-cx*sz+sx*sy*cz,cx*cz+sx*sy*sz-1,sx*cy],-1).ravel()
def rest(shape=None):
  v=l['base_shape'].astype(float)
  if shape is not None:v=v+np.tensordot(shape,l['shape_vectors'][:len(shape)],1)
  return v
def verts(p,shape=None,corr=True):
  jp,T,Q,S=fk(p);v=rest(shape)
  if corr:h=np.maximum(W1@feat(jp),0)[l['cid']];v=v+(h@CB).reshape(-1,3)
  ib=r['inverse_bind_pose'].astype(float);jt=T+S[:,None]*qr(Q,ib[:,:3]);jq=qm(Q,ib[:,3:7]);js=S*ib[:,7];o=np.zeros_like(v)
  for k in range(8):i=l['skin_indices'][:,k];o+=l['skin_weights'][:,k:k+1]*(jt[i]+js[i,None]*qr(jq[i],v))
  return o,T,Q
