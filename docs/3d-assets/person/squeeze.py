# gown.bin 줄이기: 옷 모양의 작은 성분은 덜 촘촘하게, 뼈 방향은 앞 장면과의 차이만
import json,numpy as np,gzip,sys
O='/home/claude/bf/public/models/gowning/';J=json.load(open(O+'gown.json'));B=open(O+'gown.bin','rb').read();A=J['arrays']
if J.get('delta'):sys.exit('이미 줄인 파일이에요')
raw=lambda n:np.frombuffer(B,dtype=A[n]['t'],count=A[n]['n'],offset=A[n]['o']).copy()
ch={};tol=float(sys.argv[1]) if len(sys.argv)>1 else .00035
for it,g in J['garments'].items():
  k,n=g['k'],g['n'];P=raw(it+'.P').reshape(k,-1).astype(np.float64);C=raw(it+'.C').reshape(-1,k).astype(np.float64);amp=np.sqrt((C**2).mean(0))/127  # 1눈금이 움직이는 거리
  st=np.maximum(1,np.minimum(tol*3.46/np.maximum(amp,1e-12)/np.sqrt(k)*1.0,24));Q=np.round(P/st[:,None]);E=(C@(Q*st[:,None]-P))/127
  ch[it+'.P']=Q.astype(np.int8);ch[it+'.C']=(C*st).astype(np.float32);print(it,k,'더해진 오차 mm',round(np.sqrt((E**2).mean())*1000,3),'최대',round(np.abs(E).max()*1000,2))
nb=len(J['bones'])
for c in J['clips']:
  q=np.round(raw(c+'.q').reshape(-1,nb,4)/32767*8191).astype(np.int32);s=np.ones((len(q),nb,1),int)
  for f in range(1,len(q)):
    m=(q[f]*q[f-1]).sum(-1)<0;q[f][m]*=-1
  d=q.copy();d[1:]-=q[:-1];ch[c+'.q']=np.concatenate([d[...,j].T.ravel() for j in range(4)]).astype(np.int16)
J['delta']=1;buf=bytearray();N={}
for n,a in A.items():
  v=ch.get(n);v=raw(n) if v is None else v
  while len(buf)%4:buf.append(0)
  b={k:x for k,x in a.items() if k not in('o','n','t')};N[n]=dict(o=len(buf),n=int(v.size),t=v.dtype.name,**b);buf+=v.tobytes()
rep=sorted(((len(gzip.compress(raw(n).tobytes() if n not in ch else ch[n].tobytes())),n) for n in A),reverse=True)[:14];print(rep)
J['arrays']=N;open(O+'gown.bin','wb').write(buf);json.dump(J,open(O+'gown.json','w'),separators=(',',':'));print(len(B),len(gzip.compress(B)),'→',len(buf),len(gzip.compress(bytes(buf))))
