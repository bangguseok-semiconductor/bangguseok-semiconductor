from other_anim import *
# 에어샤워: 두 팔을 들고 바람을 맞다가 내려요 (9초)
GG=[];HH=[];T=9.0
u=K((0,0),(.9,1),(7.8,1),(8.8,0),(9,0))
for f in range(int(T*FPS)+1):
  t=f/FPS;a=float(u(t));p=stand();sw=np.sin(t*2.1);bend(p,.03*a,.10*a)
  l=np.array([.30+.02*sw,-.40,1.34+.02*np.sin(t*1.7)]);r=np.array([-.30+.02*np.sin(t*2.1+.6),-.40,1.34+.02*np.sin(t*1.7+1)])
  p['handL'],p['handR']=lerp(IDL,l,a),lerp(IDR,r,a);p['poleL']=lerp(DN(1),np.array([.8,.4,-.7]),a);p['poleR']=lerp(DN(-1),np.array([-.8,.4,-.7]),a);p['curlL']=p['curlR']=.25-.12*a
  G,H=solve(p);GG.append(G);HH.append(H)
np.savez('c_shower.npz',G=np.array(GG),H=np.array(HH))
