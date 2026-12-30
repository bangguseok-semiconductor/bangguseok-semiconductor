from common import *
import time
reset();arm,body=load_body()
names,w=weights(body);co=V(body)
gi={n:i for i,n in enumerate(names)}
idx=[names.index(n) for n in names]
dom=w.argmax(1);dn=np.array(names)[dom]
print('body',len(co))
# 헤어·속눈썹 제외한 기본 몸
base=dup(body,'base');base.modifiers.clear()
mi=[m.name for m in base.data.materials].index('m017_opacity');keep_faces(base,lambda f:f.material_index!=mi)
mod(base,'REMESH',mode='VOXEL',voxel_size=.011)
print('remesh',len(base.data.vertices))
# 헐렁하게 부풀리기: 몸통·다리·팔별 여유
def inflate(o,amt):
  c=V(o);n=N(o);setV(o,c+n*amt(c)[:,None])
def loose(c):
  z=c[:,2];x=np.abs(c[:,0]);a=np.full(len(c),.02)
  leg=z<.86;a[leg]=.026+.008*np.clip((.5-z[leg])/.4,0,1)
  tor=(z>=.86)&(x<.24);a[tor]=.026
  arms=(x>=.24)&(z>.8);a[arms]=.022
  return a
for k in range(3):
  inflate(base,lambda c:loose(c)/3);mod(base,'REMESH',mode='VOXEL',voxel_size=.012)
mod(base,'SMOOTH',factor=.5,iterations=10)
suit=base;suit.name='Suit'
# 목, 손목, 발목에서 자르기
def bone(n): b=arm.data.bones['Bip01 '+n];return Vector(b.head_local)
cut(suit,(0,.0,1.515),(0,-.22,1))
for s,k in (('L',1),('R',-1)):
  h=bone(s+' Hand');f=bone(s+' Forearm');d=(h-f).normalized()
  # 해당 팔만 자르도록 bisect 후 바깥쪽 조각 버리기
  import bmesh
  b=bmesh.new();b.from_mesh(suit.data)
  g=[x for x in b.faces if (x.calc_center_median().x*k>.4)]
  geo=list({v for q in g for v in q.verts})+list({e for q in g for e in q.edges})+g
  bmesh.ops.bisect_plane(b,geom=geo,plane_co=h-d*.012,plane_no=d,clear_outer=True);b.to_mesh(suit.data);b.free()
cut(suit,(0,0,.105),(0,0,-1))
keep_big(suit,1)
print('suit',len(suit.data.vertices),suit.dimensions[:])
suit.data.materials.clear();suit.data.materials.append(mat('SuitW','#eef1f3',.72))
for p in suit.data.polygons:p.use_smooth=True;p.material_index=0
bpy.ops.wm.save_as_mainfile(filepath=W+'s1.blend')
body.hide_render=False
t=time.time();shoot(W+'s1_f.png');print('render',time.time()-t);shoot(W+'s1_s.png',cam=(3.0,-1.8,1.1))
