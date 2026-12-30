from common import *
import time,bmesh,sys
SRC=(open('s1_suit.py').read().split("suit.data.materials.clear()")[0].replace("a=np.full(len(c),.02)","a=np.full(len(c),.014)").replace(".026+.008",".017+.007").replace("a[tor]=.026","a[tor]=.018").replace("a[arms]=.022","a[arms]=.015").replace("from common import *","")).replace("  return a\nfor k","  nk=(z>1.40)&(x<.26);a[nk]*=np.clip((1.52-z[nk])/.12,.35,1)\n  return a\nfor k").replace("cut(suit,(0,.0,1.515),(0,-.22,1))","cut(suit,(0,0,1.553),(0,-.42,1))")
exec(SRC)
# 균일한 삼각형 천으로 다시 짜기
mod(suit,'REMESH',mode='VOXEL',voxel_size=.0095) if False else None
act(suit);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.quads_convert_to_tris();bpy.ops.object.mode_set(mode='OBJECT')
c0=V(suit);print('cloth verts',len(c0))
def bone(n): return np.array(arm.data.bones['Bip01 '+n].head_local)
# 핀: 목둘레, 손목·발목 밴드
z=c0[:,2];pin=np.zeros(len(c0))
collar=np.clip((z-(1.490+.35*c0[:,1]))/.02,0,1)*(np.abs(c0[:,0])<.2);pin=np.maximum(pin,collar)
for s in 'LR':
  hnd,fore=bone(s+' Hand'),bone(s+' Forearm');d=(hnd-fore)/np.linalg.norm(hnd-fore);k=1 if s=='L' else -1
  t=(c0-hnd)@d;m=(c0[:,0]*k>.4);pin=np.maximum(pin,np.where(m,np.clip((t+.06)/.03,0,1),0))
pin=np.maximum(pin,np.clip((.15-z)/.02,0,1))
g=suit.vertex_groups.new(name='pin')
for i,p in enumerate(pin):
  if p>0: g.add([i],float(p),'REPLACE')
# 밴드 조이기: 핀 자리를 몸쪽으로 당긴 모양 키
suit.shape_key_add(name='Basis');k=suit.shape_key_add(name='cinch');tgt=c0.copy()
for s in 'LR':
  sg=1 if s=='L' else -1
  hnd,fore=bone(s+' Hand'),bone(s+' Forearm');d=(hnd-fore)/np.linalg.norm(hnd-fore);t=(c0-hnd)@d;m=c0[:,0]*sg>.4
  ax=hnd+np.outer(t,d);r=c0-ax;L=np.linalg.norm(r,axis=1);f=np.where(m,np.clip((t+.06)/.03,0,1),0);tl=np.minimum(L,.04)
  tgt+=r/np.maximum(L,1e-6)[:,None]*((tl-L)*f)[:,None]
  ft,cf=bone(s+' Foot'),bone(s+' Calf');f=np.where((c0[:,0]*sg>0)&(z<.2),np.clip((.15-z)/.02,0,1),0);u=np.clip((z-ft[2])/(cf[2]-ft[2]),0,1);ax=ft+(cf-ft)*u[:,None];r=c0-ax;r[:,2]=0;L=np.linalg.norm(r,axis=1);tl=np.minimum(L,.068)
  tgt+=r/np.maximum(L,1e-6)[:,None]*((tl-L)*f)[:,None]
k.data.foreach_set('co',tgt.ravel())
k.value=0;k.keyframe_insert('value',frame=1);k.value=1;k.keyframe_insert('value',frame=14)
prox=dup(body,'Prox');prox.modifiers.clear();keep_faces(prox,lambda f:f.material_index!=mi);mod(prox,'REMESH',mode='VOXEL',voxel_size=.012);mod(prox,'SMOOTH',factor=.5,iterations=12);keep_big(prox,1);prox.hide_render=True
act(prox);bpy.ops.object.modifier_add(type='COLLISION');prox.collision.thickness_outer=.006;prox.collision.cloth_friction=5
act(suit);bpy.ops.object.modifier_add(type='CLOTH');cl=suit.modifiers[-1];cs=cl.settings
cs.quality=6;cs.mass=.16;cs.tension_stiffness=22;cs.compression_stiffness=22;cs.shear_stiffness=8;cs.bending_stiffness=.35;cs.air_damping=2;cs.shrink_min=-.035
cs.vertex_group_mass='pin';cs.pin_stiffness=1;cl.collision_settings.collision_quality=3;cl.collision_settings.distance_min=.004;cl.collision_settings.use_self_collision=False
sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=70;cl.point_cache.frame_end=70
t=time.time()
for f in range(1,46): 
  sc.frame_set(f)
  if f%20==0: print(f,round(time.time()-t,1),flush=True)
dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(suit.evaluated_get(dg))
o=bpy.data.objects.new('SuitD',me);sc.collection.objects.link(o);o.vertex_groups.clear()
bpy.data.objects.remove(suit);bpy.data.objects.remove(prox)
o.data.materials.clear();o.data.materials.append(mat('SuitW','#eef1f3',.72))
for p in o.data.polygons:p.use_smooth=True;p.material_index=0
bpy.ops.wm.save_as_mainfile(filepath=W+'s2.blend')
shoot(W+'s1_f.png');shoot(W+'s1_s.png',cam=(3.0,-1.8,1.1))
