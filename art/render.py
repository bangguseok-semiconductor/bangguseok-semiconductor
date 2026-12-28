# Run from project root in Blender 4.3 with an external Intel Open Image Denoise binary.
import bpy as B,math as M,numpy as np,json,sys,os,subprocess,tempfile,glob
from mathutils import Vector, Matrix
from functools import lru_cache
from bpy_extras.object_utils import world_to_camera_view
a=sys.argv[sys.argv.index('--')+1:]
size=int(a[0]); spp=int(a[1]); ids=a[2:]; root=os.getcwd()
doc=json.load(open('art/layout.tmp'))
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene
s.render.engine='CYCLES'
s.cycles.samples=spp;s.cycles.use_denoising=False;s.cycles.max_bounces=4;s.render.use_persistent_data=True
s.cycles.diffuse_bounces=2;s.cycles.glossy_bounces=3;s.cycles.sample_clamp_indirect=3
s.cycles.use_adaptive_sampling=False
s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
s.world=B.data.worlds.new('neutral');s.world.color=(.37,.41,.47)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=-.51
s.view_layers[0].cycles.denoising_store_passes=True
s.use_nodes=True
g=s.node_tree
passes=g.nodes.get('Render Layers')
out=g.nodes.new("CompositorNodeOutputFile")
out.format.file_format='OPEN_EXR';out.format.color_mode='RGB';out.format.color_depth='16'
out.file_slots[0].path='alb';out.file_slots.new('nrm')
g.links.new(passes.outputs['Denoising Albedo'],out.inputs[0]);g.links.new(passes.outputs['Denoising Normal'],out.inputs[1])

s.render.resolution_x=size;s.render.resolution_y=round(size*.625)
cam=B.data.cameras.new('Lens');camera=B.data.objects.new('Camera',cam);s.collection.objects.link(camera);s.camera=camera
cam.clip_start=.03
def convert(p): return Vector((p[0],-p[2],p[1]))
def view(eye,subject,mm):
 camera.location=convert(eye);camera.rotation_euler=(convert(subject)-camera.location).to_track_quat('-Z','Y').to_euler();cam.lens=mm
 B.context.view_layer.update()
def link(name,data):
 o=B.data.objects.new(name,data);s.collection.objects.link(o);return o
def area(p,focus,energy,w,h,c=(1,1,1)):
 l=B.data.lights.new('Softbox','AREA');o=link('Light',l)
 l.energy=energy;l.shape='RECTANGLE';l.size=w;l.size_y=h;l.color=c
 o.location=convert(p);o.rotation_euler=(convert(focus)-o.location).to_track_quat('-Z','Y').to_euler()
@lru_cache(None)
def mat(c):
 m=B.data.materials.new(hex(c));m.use_nodes=True
 n=m.node_tree.nodes;L=m.node_tree.links.new
 p=n.get('Principled BSDF');i=p.inputs
 rgb=[((c>>k&255)/255)**2.2 for k in [16,8,0]]
 i['Base Color'].default_value=(*rgb,1);i['Roughness'].default_value=.29
 if c in [0xa7afb2,0x717d82,0xb6bbbe,0x89959a,0x626c73,0xa55c2c,0xe18b49,0x353a3f]:
  i['Metallic'].default_value=.84;i['Roughness'].default_value=.236 if c!=0x89959a else .14
 if c in [0x263739,0x273e44,0x425a64,0x674321,0x97550d,0x79531c,0x39485c]:
  i['Roughness'].default_value=.082;i['Metallic'].default_value=.47;i['Coat Weight'].default_value=.69
 if c in [0x46ffac,0x0eef88,0xfcffff,0xd1e3ea,0x476a85,0x83b7d1,0x82bfa2,0xd0dde2,0x34bb84,0x94acbe]:
  i['Emission Color'].default_value=(*((.89,.96,1) if c==0xfcffff else rgb),1)
  i['Emission Strength'].default_value=7 if c==0xfcffff else 3.8 if c in [0x46ffac,0x0eef88] else 1.08
  m.cycles.emission_sampling='NONE'
 if c in [0xabb5b6,0xe6edf1]:
  geo=n.new('ShaderNodeNewGeometry');sep=n.new('ShaderNodeSeparateXYZ');L(geo.outputs[0],sep.inputs[0])
  def op(name,a,b=0):
   q=n.new('ShaderNodeMath');q.operation=name
   for j,k in enumerate((a,b)):
    if type(k) in (int,float):q.inputs[j].default_value=k
    else:L(k,q.inputs[j])
   return q.outputs[0]
  def dist(a):
   b=op('SUBTRACT',op('FRACT',op('MULTIPLY',a,40 if c==0xabb5b6 else 78)),.5)
   return op('MULTIPLY',b,b)
  q=op('LESS_THAN',op('ADD',dist(sep.outputs[0]),dist(sep.outputs[1])),.037)
  mix=n.new('ShaderNodeMixRGB');mix.inputs[1].default_value=(.58,.616,.63,1);mix.inputs[2].default_value=(.029,.035,.039,1)
  L(q,mix.inputs[0]);L(mix.outputs[0],i['Base Color'])
 if c in [0xcfd3d4,0xabb5b6]:
  i['Roughness'].default_value=.211;i['Metallic'].default_value=.126
 return m
@lru_cache(None)
def primitive(t,res):
 if t=='B':
  return [Vector((x*.5,y*.5,z*.5)) for x in [-1,1] for y in [-1,1] for z in [-1,1]],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
 N=res;Q=8
 angles=[k*2*M.pi/N for k in range(N)]
 if t=='C':
  return [Vector((M.sin(a),y,M.cos(a))) for y in [-.5,.5] for a in angles], [ (k,(k+1)%N,(k+1)%N+N,k+N) for k in range(N)]+[tuple(reversed(range(N))),tuple(range(N,N*2))]
 return [Vector((M.cos(a)*(1+.046*M.cos(j*2*M.pi/Q)),M.sin(a)*(1+.046*M.cos(j*2*M.pi/Q)),.046*M.sin(j*2*M.pi/Q))) for a in angles for j in range(Q)],[(k*Q+j,((k+1)%N)*Q+j,((k+1)%N)*Q+(j+1)%Q,k*Q+(j+1)%Q) for k in range(N) for j in range(Q)]
C=Matrix.Rotation(M.pi/2,4,'X')
def model(pieces):
 batch={}
 for t,c,key,P in pieces:
  trans=C@Matrix([P[k:k+4] for k in range(0,16,4)]).transposed()
  scale=trans.to_scale()
  bevel=0 if min(scale)<.013 or t=='T' else (.002 if min(scale)<.07 else .007 if min(scale)<.21 else .014)
  if c in [0xcfd3d4,0xabb5b6]:bevel=.00135
  vs,fs=batch.setdefault((c,bevel,t),([],[]))
  pts,polys=primitive(t,48 if scale.x>.25 else 24 if scale.x>.079 else 12)
  N=len(vs);vs.extend([trans@p for p in pts]);fs.extend([tuple(N+k for k in f) for f in polys])
 for (c,r,t),(pts,polys) in batch.items():
  me=B.data.meshes.new('geometry')
  me.from_pydata(pts,[],polys);me.update();me.materials.append(mat(c))
  obj=link('Assembly',me)
  if t!='B':
   for p in me.polygons:p.use_smooth=p.loop_total==4
  if r:
   b=obj.modifiers.new('Edge finish','BEVEL');b.width=r;b.segments=3;b.harden_normals=True;b.limit_method='ANGLE';b.angle_limit=.6
   b=obj.modifiers.new('Normals','WEIGHTED_NORMAL');b.keep_sharp=True
def cube(p,dim,c):
 B.ops.mesh.primitive_cube_add(size=1,location=convert(p));o=B.context.object;o.scale=Vector((dim[0],dim[2],dim[1]));o.data.materials.append(mat(c));return o
def label(text,x,y,z,size,side=1,c=0x1e252b):
 d=B.data.curves.new('ID','FONT');d.body=text;d.size=size;d.align_x='CENTER';d.align_y='CENTER';d.materials.append(mat(c))
 o=link('Mark',d);o.location=convert((x,y,z));o.rotation_euler=(M.pi/2,0,M.pi if side<0 else 0)
def render(id):
 path=os.path.join(root,'art','photos',id+'.jpg')
 with tempfile.TemporaryDirectory() as tmp:
  tmp+='/'
  out.base_path=tmp
  s.render.filepath=tmp+'raw.exr';s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_mode='RGB'
  B.ops.render.render(write_still=True)
  a=B.data.images.load(tmp+'raw.exr')
  w,h=a.size;raw=np.empty(w*h*4,dtype='f');a.pixels.foreach_get(raw)
  with open(tmp+'raw.pfm','wb') as f:
   f.write(('PF\n%d %d\n-1.0\n'%(w,h)).encode());f.write(raw.reshape(-1,4)[:,:3].copy().tobytes())
  for aux in ['alb','nrm']:
   im=B.data.images.load(tmp+aux+'0001.exr');data=np.empty(w*h*4,dtype='f');im.pixels.foreach_get(data)
   with open(tmp+aux+'.pfm','wb') as f:
    f.write(('PF\n%d %d\n-1.0\n'%(w,h)).encode());f.write(data.reshape(-1,4)[:,:3].copy().tobytes())
   B.data.images.remove(im)
  tool=os.getenv('OIDN') or next(iter(glob.glob('/tmp/oidn-*/bin/oidnDenoise')),'oidnDenoise')
  subprocess.run([tool,'--hdr',tmp+'raw.pfm','--alb',tmp+'alb.pfm','--nrm',tmp+'nrm.pfm','-o',tmp+'clean.pfm','--threads','8','--affinity','0'],check=True)
  with open(tmp+'clean.pfm','rb') as f:
   for k in range(3):f.readline()
   raw.reshape(-1,4)[:,:3]=np.frombuffer(f.read(),dtype='f').reshape(-1,3)
  result=B.data.images.new('result',w,h,float_buffer=True);result.pixels.foreach_set(raw);result.update()
  s.render.image_settings.file_format='JPEG';result.save_render(path,scene=s)
  B.data.images.remove(a);B.data.images.remove(result)
  print('Done',path,flush=True)
def room():
 for j in range(2):
  side=(-1)**j
  for x in range(-10,12,2):
   for z in [-2.89,2.89]:
    if side<0: continue
    cube((x,4.958,z),(.109,.134,.118),0x717d82)
    cube((x,4.888,z),(.122,.037,.121),0xe9e9e4)
 for j in range(-20,21):
  cube((j*.6,.0037,0),(.0037,.001,4.121),0x717d82)
 for j in range(-4,5):
  cube((0,.0037,j*.6),(24,.001,.0048),0x717d82)

 model(doc['room'])
 for x in [-9,-3,3,9]:
  for z in [-4.73,0,4.73]:
   area((x,5.035,z),(x,0,z),332 if z else 428,5.77,1.94,(.938,.975,1))
 for z in [-2.2,2.2]:
  for x in [-10,-5,0,5,10]:area((x,4.822,z),(x,2.2,z*2),79,4.5,.49)
 for i,txt in enumerate(['CZ   /   CRYSTAL','OX   /   THERMAL','LI   /   LITHOGRAPHY','ET   /   PLASMA','CV   /   DEPOSITION','CU   /   CMP','WS   /   PROBE','DA   /   BOND']):
  side=1 if i<4 else -1;x=((i if i<4 else 7-i)-1.5)*5.5
  u=x+side*1.965
  cube((u,3.3,-3.943*side),(1.286,.426,.076),0xe8eae8)
  cube((u-.436*side,3.3,-3.897*side),(.405,.413,.018),0x34536a)
  label('0'+str(i+1),u-.436*side,3.3,-3.885*side,.231,side,0xe8eae8)
  label(txt,u+.191*side,3.308,-3.891*side,.088,side)
  for d in [-1,1]:cube((u+d*.455,4.348,-3.943*side),(.014,1.712,.014),0x717d82)
  # small equipment labels on the upper rail of the EFEM
  if i in [1,2,3,4,5,6]:
   for l,dx in enumerate([[],[-.87,0,.87],[-.87,0],[-.87,0,.87],[-1.74,-.87,0,.87],[-.87,0],[0],[]][i]):
    label('LP - 0'+str(l+1),x+(dx+.152)*side,1.65,-2.777*side,.031,side,0xe8eae8)
    label('AUTO',x+(dx+.206)*side,.823,-2.129*side,.029,side,0xe8eae8)
   u=[0,1.675,-1.689,1.591,1.694,-1.723,.965,0][i]
   label('E M O',x+(u+.224)*side,1.19,-2.688*side,.021,side)

   y=[0,1.954,2.026,1.974,1.915,1.895,1.795][i]
   label(['','VF - 02','DUV - 03','ICP - 04','CVD - 05','CMP - 06','WS - 07'][i],x+(-.876 if i!=6 else 0)*side,y,-2.9*side,.072,side)
def aisle(id):
 if id=='main':view((-6.17,1.593,1.206),(1.666,2.25,-1.847),18.14)
 elif id=='long':view((-10.88,1.56,.46),(2,2.291,-.32),18)
 else:
  k=int(id[-1]);side=1 if k<4 else -1;x=((k if k<4 else 7-k)-1.5)*5.5
  off=[2.08,-2.475,-2.51,-2.85,2.87,-2.76,2.277,2.633][k]
  view((x+off*side,1.622,1.416*side),(x,[2.175,1.55,1.562,1.524,1.427,1.496,1.535,1.398][k],-4.647*side),[24,25,24,26,25,26,27,28][k])
 render(id)
def inside(id):
 k=int(id[-1])
 for o in list(s.objects):
  if o!=camera:B.data.objects.remove(o,do_unlink=True)
 model(doc['inside'][k])
 cube((0,-.071,0),(200,.2,200),0xe0e3e5)
 area((-3.5,6.6,4.5),(0,1,0),585,4.5,4.5)
 area((4,3,-3),(0,1,0),422,2,4,(.83,.924,1))
 area((-.35,6,-3),(0,1,0),444,4,2)
 area((.96,3.7,5.6),(0,1,0),204,3,4)
 s.world.color=(.558,.618,.676)
 s.view_settings.exposure=-.16
 look=[(-.192,2.068,-.3),(0,1.548,-.036),(0,1.634,-.36),(0,1.249,-.287),(0,1.249,-.287),(0,1.052,-.333),(0,1.398,-.16),(0,1.198,0)][k]
 eye=[(4.51,4.711,9.83),(4.151,4.52,8.6),(-4.193,5.571,9.236),(4.553,6.22,7.454),(4.458,6.119,8.037),(4.234,6.445,7.086),(-3.596,4.418,8.7),(3.126,4.97,7.922)][k]
 view(eye,(look[0],look[1]-.14,look[2]+.097),[43,42,41,40,40,41,44,44][k])
 render(id)
if any(not i.startswith('cut') for i in ids):
 room()
 for i in ids:
  if not i.startswith('cut'):aisle(i)
for i in ids:
 if i.startswith('cut'):inside(i)
