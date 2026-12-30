from common import *
import bmesh
bpy.ops.wm.open_mainfile(filepath=W+'s2.blend')
arm=bpy.data.objects['Rig'];body=bpy.data.objects['Body'];suit=bpy.data.objects['SuitD']
B=lambda n:np.array(arm.data.bones['Bip01 '+n].head_local)
mi=[m.name for m in body.data.materials].index('m017_opacity')
white=mat('SuitW','#eef1f3',.72)
def fin(o,m):
  o.data.materials.clear();o.data.materials.append(m)
  for p in o.data.polygons:p.use_smooth=True;p.material_index=0
def proxy(name,vs=.009,extra=True):
  p=dup(body,name);p.modifiers.clear();p.parent=None
  if not extra: keep_faces(p,lambda f:f.material_index!=mi)
  mod(p,'REMESH',mode='VOXEL',voxel_size=vs);keep_big(p,1);return p
def infl(o,a,steps=2,vs=.009,sm=4):
  for i in range(steps):
    c=V(o);n=N(o);k=a(c) if callable(a) else a;setV(o,c+n*(np.asarray(k)/steps).reshape(-1,1) if callable(a) else c+n*(k/steps));mod(o,'REMESH',mode='VOXEL',voxel_size=vs)
  mod(o,'SMOOTH',factor=.5,iterations=sm)
rng=np.random.default_rng(3)
def wr(c,f,a,ph=0): return a*(np.sin(c@f[0]+ph)*np.sin(c@f[1]+1.3+ph))
# ---- 후드
hood=proxy('Hood',.0095)
infl(hood,lambda c:np.where(c[:,2]>1.60,.022,np.where(c[:,2]>1.30,.036,.004)),3,.0095,14)
c=V(hood);n=N(hood)
# 뒤통수·목 사이를 자연스럽게 메우기
setV(hood,c+n*(wr(c,(np.array([38,0,60]),np.array([12,40,18])),.0035)*(c[:,2]<1.62)+wr(c,(np.array([20,30,95]),np.array([60,8,20])),.0022))[:,None]);mod(hood,'SMOOTH',factor=.4,iterations=3)
isocut(hood,lambda c:np.where(c[:,1]<.0,1-((np.abs(c[:,0])/.066)**3.2+(np.abs(c[:,2]-1.664)/.050)**3.2),-1))
isocut(hood,lambda c:(1.335+.55*np.clip(np.abs(c[:,0])-.06,0,1)**1.35*1.6-.02*(c[:,1]>.03))-c[:,2]);keep_big(hood,1)
# ---- 헤어캡
cap=proxy('Cap',.009)
infl(cap,lambda c:np.where(c[:,2]>1.5,.013,.001),2,.009,8);c=V(cap);n=N(cap)
def inside(c): return c[:,2]>1.712+.62*(-c[:,1]-.105)*(c[:,1]<-.02)-np.clip((c[:,1]+.02)*.95,0,.13)
c2=c.copy();ctr=np.array([0,.02,1.72]);d=c-ctr;top=np.clip((c[:,2]-1.66)/.12,0,1);c2+=d/np.linalg.norm(d,axis=1)[:,None]*(.018*top)[:,None]
ang=np.arctan2(d[:,1],d[:,0]);c2+=n*(.0045*np.sin(ang*26)*np.clip(1.15-top,0,1)+.003*np.sin(ang*11+c[:,2]*70))[:,None];setV(cap,c2)
isocut(cap,lambda c:(1.716+.55*np.clip(-c[:,1]-.09,0,1)-np.clip((c[:,1]+.03)*.9,0,.125))-c[:,2]);keep_big(cap,1);mod(cap,'SMOOTH',factor=.4,iterations=1)
# ---- 마스크 (주름 3단)
mask=proxy('Mask',.0065,False);infl(mask,lambda c:np.where((c[:,2]>1.52)&(c[:,1]<0),.0105,.001),2,.0065,14)
isocut(mask,lambda c:np.maximum.reduce([c[:,1]+.046,np.abs(c[:,0])-.071,(1.578+.14*np.clip(np.abs(c[:,0])-.04,0,1))-c[:,2],c[:,2]-(1.669-.17*np.clip(np.abs(c[:,0])-.012,0,1))])*10);keep_big(mask,1)
c=V(mask);n=N(mask);fade=np.clip((.066-np.abs(c[:,0]))/.02,0,1);setV(mask,c+n*(.004*np.abs(((c[:,2]-1.586)/.021)%1-.5)*2*fade)[:,None]);mod(mask,'SOLIDIFY',thickness=.0016)
# 귀 끈
def tubeline(name,pts,r,m):
  cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=2;s=cu.splines.new('NURBS');s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=3
  for q,p in zip(s.points,pts): q.co=(*p,1)
  o=bpy.data.objects.new(name,cu);bpy.context.scene.collection.objects.link(o);act(o);bpy.ops.object.convert(target='MESH');fin(o,m);return o
lat=mat('Mask','#dfe9f0',.8)
loops=[tubeline('Loop'+s,[(k*.069,-.052,1.650),(k*.083,-.015,1.668),(k*.092,.012,1.672),(k*.088,.018,1.640),(k*.077,-.01,1.606),(k*.066,-.047,1.592)],.0011,lat) for s,k in (('L',1),('R',-1))]
act(mask);[o.select_set(True) for o in loops];bpy.ops.object.join()
# ---- 장갑
glove=dup(body,'Glove');glove.modifiers.clear();glove.parent=None;names,w=weights(body);hand=np.array([('Hand' in n or 'Finger' in n) for n in names]);hw=w[:,hand].sum(1);co=V(body)
fk=[]
for s in 'LR':
  h,f=B(s+' Hand'),B(s+' Forearm');fk.append((h,(h-f)/np.linalg.norm(h-f),1 if s=='L' else -1))
def gk(p): return any(p[0]*k>.4 and (np.array(p)-h)@d>-.075 for h,d,k in fk)
keep_faces(glove,lambda f:f.material_index!=mi and gk(f.calc_center_median()))
mod(glove,'SUBSURF',levels=1,render_levels=1);c=V(glove);n=N(glove);cu=np.zeros(len(c))
for h,d,k in fk: t=(c-h)@d;m=c[:,0]*k>.4;cu=np.where(m,np.clip((-t-.005)/.03,0,1),cu)
setV(glove,c+n*(.0018+.016*cu+cu*.002*np.sin(c[:,2]*260))[:,None])
# ---- 부츠 
boot=proxy('Boot',.0095,False)
infl(boot,lambda c:np.where(c[:,2]<.09,.010,np.where(c[:,2]<.2,.018,np.where(c[:,2]<.45,.026,.002))),3,.009,8)
c=V(boot);c[:,2]=np.maximum(c[:,2],-.012+0*c[:,2]);n=N(boot);setV(boot,c+n*(np.clip((c[:,2]-.1)/.06,0,1)*(.0045*np.sin(c[:,2]*88+4*np.sin(c[:,0]*22)+c[:,1]*16)+wr(c,(np.array([30,60,40]),np.array([50,10,70])),.003)))[:,None])
isocut(boot,lambda c:c[:,2]-.405);keep_big(boot,2);mod(boot,'SMOOTH',factor=.4,iterations=2)
for o,m in ((hood,white),(cap,mat('Cap','#dfeaf2',.85)),(mask,lat),(glove,mat('Glove','#dfe7ec',.42)),(boot,white)): fin(o,m)
navy=mat('Navy','#485d70',.6)
hem(hood,.0032,navy,sel=lambda p:p.z>1.55);hem(hood,.0030,sel=lambda p:p.z<1.55);hem(cap,.0042);hem(boot,.0045,navy,off=.001);hem(glove,.0022)
hem(suit,.0042,sel=lambda p:p.z>1.3)
sole=mat('Sole','#485d70',.7);boot.data.materials.append(sole);si=len(boot.data.materials)-1
for p in boot.data.polygons:
  if p.center.z<.024: p.material_index=si
bv=BVHTree.FromObject(suit,bpy.context.evaluated_depsgraph_get());vs=[];fs=[];NZ=70
for i in range(NZ):
  z=.90+(1.505-.90)*i/(NZ-1)
  for x in (-.017,-.0165,0,.0165,.017):
    h=bv.ray_cast(Vector((x,-1,z)),Vector((0,1,0)));y=h[0].y if h[0] else -.15;vs.append((x+.006,y-(.001 if abs(x)>.0168 else .0042),z))
for i in range(NZ-1):
  for k in range(4): a=i*5+k;fs.append((a,a+1,a+6,a+5))
me=bpy.data.meshes.new('Zip');me.from_pydata(vs,[],fs);me.update();zp=bpy.data.objects.new('Zip',me);bpy.context.scene.collection.objects.link(zp);c=V(zp).reshape(NZ,5,3)
for _ in range(5): c[1:-1,:,1]=(c[:-2,:,1]+2*c[1:-1,:,1]+c[2:,:,1])/4
setV(zp,c.reshape(-1,3));fin(zp,white)
for o in (suit,hood,cap,mask,glove,boot): print(o.name,len(o.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath=W+'s3.blend')
shoot(W+'a.png');shoot(W+'b.png',cam=(2.4,-2.0,1.3));shoot(W+'c.png',cam=(.55,-.95,1.7),tgt=(0,0,1.62),lens=50,res=(520,520))
