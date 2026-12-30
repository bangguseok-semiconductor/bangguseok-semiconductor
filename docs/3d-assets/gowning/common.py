import bpy,math,numpy as np,os
from mathutils import Vector,Matrix,Quaternion
from mathutils.bvhtree import BVHTree
RB='/home/claude/rb/Assets/Avatars/Adults/Male_Adult_09/'
W='/home/claude/suit/'
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def load_body():
  bpy.ops.import_scene.fbx(filepath=RB+'Export/Male_Adult_09.fbx')
  arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];body=[o for o in bpy.data.objects if o.type=='MESH'][0]
  for o in list(bpy.data.objects):
    if o.type=='EMPTY': bpy.data.objects.remove(o)
  bpy.ops.object.select_all(action='DESELECT')
  for o in (arm,body): o.select_set(True)
  bpy.context.view_layer.objects.active=arm
  arm.animation_data_clear();body.animation_data_clear()
  bpy.context.view_layer.update();mw=body.matrix_world.copy();aw=arm.matrix_world.copy()
  body.parent=None;body.matrix_world=mw
  bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
  body.parent=arm;body.matrix_parent_inverse=arm.matrix_world.inverted()
  for pb in arm.pose.bones: pb.matrix_basis=Matrix()
  for im in bpy.data.images:
    q=RB+'Textures/'+os.path.basename(im.filepath.replace('\\\\','/'))
    if os.path.exists(q): im.filepath=q;im.reload()
  arm.name='Rig';body.name='Body'
  return arm,body
def V(o): 
  a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def setV(o,a): o.data.vertices.foreach_set('co',np.asarray(a,dtype=float).ravel());o.data.update()
def N(o):
  a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('normal',a);return a.reshape(-1,3)
def weights(o):
  names=[g.name for g in o.vertex_groups];w=np.zeros((len(o.data.vertices),len(names)))
  for v in o.data.vertices:
    for g in v.groups: w[v.index,g.group]=g.weight
  return names,w
def act(o):
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def mod(o,t,**k):
  act(o);m=o.modifiers.new(t,t)
  for a,b in k.items(): setattr(m,a,b)
  bpy.ops.object.modifier_apply(modifier=m.name)
def dup(o,name):
  d=o.copy();d.data=o.data.copy();d.name=name;d.data.name=name;bpy.context.scene.collection.objects.link(d);return d
def keep_faces(o,fn):
  import bmesh
  b=bmesh.new();b.from_mesh(o.data);b.faces.ensure_lookup_table()
  bmesh.ops.delete(b,geom=[f for f in b.faces if not fn(f)],context='FACES');b.to_mesh(o.data);b.free();o.data.update()
def keep_big(o,n=1):
  import bmesh
  b=bmesh.new();b.from_mesh(o.data);b.verts.ensure_lookup_table();seen=set();isl=[]
  for v in b.verts:
    if v in seen: continue
    st=[v];c=[];seen.add(v)
    while st:
      x=st.pop();c.append(x)
      for e in x.link_edges:
        y=e.other_vert(x)
        if y not in seen: seen.add(y);st.append(y)
    isl.append(c)
  isl.sort(key=len,reverse=True)
  bmesh.ops.delete(b,geom=[v for c in isl[n:] for v in c],context='VERTS');b.to_mesh(o.data);b.free();o.data.update()
def cut(o,co,no,clear_outer=True):
  import bmesh
  b=bmesh.new();b.from_mesh(o.data)
  bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=co,plane_no=no,clear_outer=clear_outer);b.to_mesh(o.data);b.free();o.data.update()
def mat(name,rgb,rough=.6,metal=0,**k):
  m=bpy.data.materials.get(name) or bpy.data.materials.new(name);m.use_nodes=True;p=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]
  h=[int(rgb[i:i+2],16)/255 for i in (1,3,5)] if isinstance(rgb,str) else rgb
  h=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in h]
  p.inputs['Base Color'].default_value=(*h,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
  for a,b in k.items(): p.inputs[a.replace('_',' ')].default_value=b
  return m
def shoot(path,cam=(0,-3.4,1.05),tgt=(0,0,.95),lens=50,res=(420,760),samples=20):
  s=bpy.context.scene;c=bpy.data.objects.get('ShotCam')
  if not c:
    c=bpy.data.objects.new('ShotCam',bpy.data.cameras.new('ShotCam'));s.collection.objects.link(c)
    for n,l,e,sz in [('k',(-2.2,-2.6,3.2),190,1.0),('f',(2.8,-1.8,1.9),25,2.5),('r',(0,2.6,2.6),70,2)]:
      L=bpy.data.lights.new(n,'AREA');L.energy=e;L.size=sz;o=bpy.data.objects.new('L_'+n,L);s.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector((0,0,1))-Vector(l)).to_track_quat('-Z','Y').to_euler()
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.86,.92,1);w.node_tree.nodes['Background'].inputs[1].default_value=.22
  c.location=cam;c.rotation_euler=(Vector(tgt)-Vector(cam)).to_track_quat('-Z','Y').to_euler();c.data.lens=lens;s.camera=c
  s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.render.resolution_x,s.render.resolution_y=res;s.view_settings.view_transform='AgX';s.render.filepath=path;s.render.threads_mode='AUTO'
  bpy.ops.render.render(write_still=True)
def isocut(o,f):
  """f(co Nx3)->값, 양수 쪽을 매끈하게 잘라 버려요"""
  import bmesh
  mod(o,'TRIANGULATE');b=bmesh.new();b.from_mesh(o.data);b.verts.ensure_lookup_table()
  val={v:float(x) for v,x in zip(b.verts,f(V(o)))}
  for v in val:
    if abs(val[v])<1e-5: val[v]=-1e-5
  new=set()
  for e in list(b.edges):
    p,q=e.verts
    if val[p]*val[q]<0:
      t=val[p]/(val[p]-val[q]);ne,nv=bmesh.utils.edge_split(e,p,t);val[nv]=0;new.add(nv)
  for fc in list(b.faces):
    vs=[v for v in fc.verts if v in new]
    if len(vs)==2:
      try: bmesh.utils.face_split(fc,vs[0],vs[1])
      except ValueError: pass
  bmesh.ops.delete(b,geom=[fc for fc in b.faces if max(val[v] for v in fc.verts)>0 and min(val[v] for v in fc.verts)>=0],context='FACES')
  bmesh.ops.triangulate(b,faces=b.faces[:]);bmesh.ops.dissolve_degenerate(b,dist=.0008,edges=b.edges[:]);bmesh.ops.triangulate(b,faces=[x for x in b.faces if len(x.verts)>3])
  b.to_mesh(o.data);b.free();o.data.update()
def hem(o,r,m=None,sel=None,off=0):
  """열린 가장자리를 따라 둥근 단(바이어스)을 붙여요"""
  import bmesh
  b=bmesh.new();b.from_mesh(o.data);be=[e for e in b.edges if e.is_boundary and (sel is None or sel((e.verts[0].co+e.verts[1].co)/2))];adj={}
  for e in be:
    p,q=e.verts;adj.setdefault(p,[]).append(q);adj.setdefault(q,[]).append(p)
  seen=set();loops=[]
  for v in adj:
    if v in seen: continue
    L=[v];seen.add(v);cur=v
    while True:
      nx=[x for x in adj[cur] if x not in seen]
      if not nx: break
      cur=nx[0];seen.add(cur);L.append(cur)
    if len(L)>12: loops.append((np.array([x.co[:] for x in L]),np.array([x.normal[:] for x in L])))
  b.free();vs=[];fs=[]
  for P,Nn in loops:
    n=len(P)
    for _ in range(6): P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
    T=np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
    for _ in range(4): Nn=(np.roll(Nn,1,0)+2*Nn+np.roll(Nn,-1,0))/4
    Nn=Nn-T*(Nn*T).sum(1)[:,None];Nn/=np.linalg.norm(Nn,axis=1)[:,None]+1e-9;Bn=np.cross(T,Nn);base=len(vs);K=6
    for i in range(n):
      for k in range(K):
        a=2*math.pi*k/K;vs.append(P[i]+Nn[i]*(off+r*.6*math.sin(a))+Bn[i]*r*math.cos(a))
    for i in range(n):
      for k in range(K):
        j=(i+1)%n;l=(k+1)%K;fs.append((base+i*K+k,base+i*K+l,base+j*K+l,base+j*K+k))
  me=bpy.data.meshes.new('hem');me.from_pydata([tuple(x) for x in vs],[],fs);me.update();h=bpy.data.objects.new('hem',me);bpy.context.scene.collection.objects.link(h)
  act(h);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
  h.data.materials.append(m or o.data.materials[0])
  for p in h.data.polygons:p.use_smooth=True
  act(o);h.select_set(True);bpy.ops.object.join()
