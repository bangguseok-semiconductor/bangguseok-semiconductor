from other2 import *
# 에어샤워: 두 팔을 벌려 들고 제자리걸음으로 돌아요 (몸이 도는 각도는 화면에서)
GG=[];HH=[];T=9.6
u=K((0,0),(1.1,1),(8.3,1),(9.5,0),(9.6,0));reset_state()
for f in range(int(T*FPS)+1):
  t=f/FPS;tick();a=float(u(t));p=stand();p['t']=t;s=np.sin
  bend(p,.02*a+.015*s(t*1.9)*a,.06*a*s(t*.9),.05*a*s(t*3.93),.03*a*s(t*3.93+.6))
  l=np.array([.40+.02*s(t*1.7),-.13+.03*s(t*1.3),1.70+.025*s(t*2.1)]);r=np.array([-.40+.02*s(t*1.5+.6),-.13+.03*s(t*1.4+1),1.70+.025*s(t*1.9+1)])
  p['handL'],p['handR']=IDL*(1-a)+l*a+np.array([.10,-.10,0])*np.sin(np.pi*a),IDR*(1-a)+r*a+np.array([-.10,-.10,0])*np.sin(np.pi*a);p['curlL']=p['curlR']=.28-.10*a
  for S,k in(('L',1),('R',-1)):p['ori'+S]=(nz(np.array([k*.12,.10,1.])),nz(np.array([-k*.15,-1,.1])));p['oriw'+S]=.8*a
  w=a*(1-ss(7.9,8.6,t));ph=t*3.93
  for S,k,o in(('L',1,0),('R',-1,np.pi)):
    q=max(0,np.sin(ph+o))**1.3*w;p['foot'+S]=np.array([k*.112,.015-.03*q,.102+.075*q]);p['ftR'+S]=eul(x=.28*q)
  p['pelvis']=np.array([-.022*np.sin(ph)*w,0,-.004+.008*abs(np.cos(ph))*w]);G,H=solve(p);GG.append(G);HH.append(H)
np.savez('c_shower.npz',G=np.array(GG),H=np.array(HH))
