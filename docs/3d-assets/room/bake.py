import bpy,sys,numpy as np,random,time
from mathutils import Vector
from mathutils.bvhtree import BVHTree
W='/home/claude/room2/';bpy.ops.wm.open_mainfile(filepath=W+'room.blend');s=bpy.context.scene;random.seed(2)
t0=time.time();dg=bpy.context.evaluated_depsgraph_get();vs=[];fs=[]
for o in s.objects:
  if o.type=='MESH': b=len(vs);vs+=[v.co[:] for v in o.data.vertices];fs+=[tuple(b+i for i in p.vertices) for p in o.data.polygons]
bv=BVHTree.FromPolygons(vs,fs)
P=dict(room=[Vector((random.uniform(-2,2.3),random.uniform(-1.9,1.9),random.uniform(.05,2.6))) for _ in range(150)]+[Vector((random.uniform(-1.9,.5),random.uniform(-.3,1),1.6)) for _ in range(20)]+[Vector((-3,.35,z)) for z in(1,1.5,1.9)],air=[Vector((random.uniform(-4,-2.2),random.uniform(-.2,.9),random.uniform(.05,2.1))) for _ in range(120)]+[Vector((random.uniform(-2,1.5),.35,1.6)) for _ in range(10)])
import bmesh
for g in('room','air'):
  L=[o for o in s.objects if o.type=='MESH' and o.name.startswith(g+'_')];tot=kept=0
  for o in L:
    bm=bmesh.new();bm.from_mesh(o.data);bm.normal_update();dl=[]
    for f in bm.faces:
      c=f.calc_center_median();ps=[c+f.normal*.0015]+[c.lerp(v.co,.8)+f.normal*.0015 for v in list(f.verts)[:4]];ok=False
      for q in P[g]:
        if (q-c)@f.normal<=0 and 'Sign' not in o.name: continue
        p=random.choice(ps);d=q-p
        if bv.ray_cast(p,d.normalized(),d.length)[0] is None: ok=True;break
      if not ok: dl.append(f)
    tot+=len(bm.faces);bmesh.ops.delete(bm,geom=dl,context='FACES');kept+=len(bm.faces);bm.to_mesh(o.data);bm.free()
  print(g,tot,kept,time.time()-t0,flush=True)
  L=[o for o in L if len(o.data.polygons)]
  bpy.ops.object.select_all(action='DESELECT')
  for o in L:o.select_set(True)
  bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();o=bpy.context.object;o.name=g
  uv=o.data.uv_layers.new(name='LM');o.data.uv_layers.active=uv
  bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0012,area_weight=.3,correct_aspect=True,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.wm.save_as_mainfile(filepath=W+'baked.blend')
s.render.engine='CYCLES';s.cycles.max_bounces=6;s.cycles.diffuse_bounces=5
for g,R,sp in(('air',1024,96),('room',2048,80)):
  im=bpy.data.images.new('lm_'+g,R,R,float_buffer=True);o=bpy.data.objects[g]
  for m in o.data.materials:
    n=m.node_tree.nodes.get('BAKE') or m.node_tree.nodes.new('ShaderNodeTexImage');n.name='BAKE';n.image=im;m.node_tree.nodes.active=n
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;s.cycles.samples=sp
  bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=4,use_clear=True)
  a=np.empty(R*R*4,np.float32);im.pixels.foreach_get(a);np.save(W+f'lm_{g}.npy',a.reshape(R,R,4)[::-1]);print('baked',g,time.time()-t0,flush=True)
