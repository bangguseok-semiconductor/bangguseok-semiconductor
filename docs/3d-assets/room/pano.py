# 에어샤워 가운데 눈높이에서 본 장면을 경로추적으로 계산 (여섯 면)
import bpy,sys,math,numpy as np
from mathutils import Vector,Matrix
W='/home/claude/room2/';bpy.ops.wm.open_mainfile(filepath=W+'room.blend');s=bpy.context.scene;R=int(sys.argv[1]);SP=int(sys.argv[2]);only=sys.argv[3:] 
def nodes(n):
  m=bpy.data.materials.get(n);t=m.node_tree;return m,t,t.nodes['Principled BSDF']
def steel(n,base,ro,an,line,wavy):
  m,t,p=nodes(n);N=t.nodes;L=t.links;p.inputs['Metallic'].default_value=1;p.inputs['Base Color'].default_value=(*base,1);p.inputs['Anisotropic'].default_value=an
  g=N.new('ShaderNodeNewGeometry');x=N.new('ShaderNodeVectorMath');x.operation='CROSS_PRODUCT';x.inputs[1].default_value=(0,.02,1);L.new(g.outputs['Normal'],x.inputs[0]);nz=N.new('ShaderNodeVectorMath');nz.operation='NORMALIZE';L.new(x.outputs[0],nz.inputs[0]);L.new(nz.outputs[0],p.inputs['Tangent'])
  def noise(sc,scale,det=2):
    mp=N.new('ShaderNodeVectorMath');mp.operation='MULTIPLY';mp.inputs[1].default_value=sc;L.new(g.outputs['Position'],mp.inputs[0]);q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=scale;q.inputs['Detail'].default_value=det;L.new(mp.outputs[0],q.inputs['Vector']);return q.outputs[0]
  h=noise((3,3,700),1,3);c=noise((1,1,1.4),5.5,4)
  def math_(op,a,b,cc=None):
    k=N.new('ShaderNodeMath');k.operation=op
    for j,v in enumerate((a,b,cc)):
      if v is None:continue
      if hasattr(v,'links'):L.new(v,k.inputs[j])
      else:k.inputs[j].default_value=v
    return k.outputs[0]
  r=math_('MULTIPLY_ADD',h,line,ro-line*.5);r=math_('ADD',r,math_('MULTIPLY_ADD',c,.16,-.08));L.new(r,p.inputs['Roughness'])
  b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=wavy;b.inputs['Distance'].default_value=.004;w=noise((1,1,.8),2.6,1);L.new(math_('MULTIPLY_ADD',h,.006,w),b.inputs['Height']);L.new(b.outputs[0],p.inputs['Normal'])
steel('SteelA',(.70,.705,.71),.32,.55,.085,.6)
for n,base,ro in(('Chrome',(.78,.785,.79),.13),('Silver',(.66,.67,.68),.30),('Steel',(.62,.63,.64),.28)):
  _,_,p=nodes(n);p.inputs['Metallic'].default_value=1;p.inputs['Base Color'].default_value=(*base,1);p.inputs['Roughness'].default_value=ro
_,_,p=nodes('Mat');p.inputs['Roughness'].default_value=.22;p.inputs['Coat Weight'].default_value=.6
_,_,p=nodes('Black');p.inputs['Base Color'].default_value=(.012,.013,.014,1)
_,_,p=nodes('Light');p.inputs['Emission Strength'].default_value=11
_,_,p=nodes('Red');p.inputs['Coat Weight'].default_value=.7
def mat(n,c,ro,e=0):
  m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=ro
  if e:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=e
  return m
def slab(x,y0,y1,z0,z1,d,m,cam=False):
  bpy.ops.mesh.primitive_cube_add(size=1,location=(x,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(d,y1-y0,z1-z0);o.data.materials.append(m);o.visible_camera=cam;return o
DY=.35;A0,A1=-4.06,-2.15;fr=mat('F',(.8,.81,.82),.4);out=mat('O',(.80,.86,.90),1,.55);gl=mat('G',(.05,.08,.09),.05)
# 반사에만 보이는 닫힌 문과 라인 쪽 밝은 빛
for X in(-4.086,-2.126):
  for y0,y1,z0,z1 in((DY-.475,DY-.365,0,2.05),(DY+.365,DY+.475,0,2.05),(DY-.365,DY+.365,0,.6),(DY-.365,DY+.365,1.93,2.05)):slab(X,y0,y1,z0,z1,.03,fr)
slab(-4.4,DY-.8,DY+.8,0,2.3,.01,out);slab(-1.9,DY-.46,DY+.46,.6,1.93,.01,gl)
s.render.engine='CYCLES';c=s.cycles;c.samples=SP;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=10;c.glossy_bounces=8;c.diffuse_bounces=5;c.sample_clamp_indirect=6;c.use_adaptive_sampling=True;c.adaptive_threshold=.012
s.render.resolution_x=s.render.resolution_y=R;s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_depth='16';s.view_settings.view_transform='Raw';s.render.use_persistent_data=True
cd=bpy.data.cameras.new('P');cd.angle=math.pi/2;cd.clip_start=.02;o=bpy.data.objects.new('P',cd);s.collection.objects.link(o);s.camera=o;o.location=(-2.82,DY,1.64)
# three 축: x=x, y=z, z=-y → 큐브 여섯 면의 앞·위 방향
F=dict(px=((1,0,0),(0,0,1)),nx=((-1,0,0),(0,0,1)),py=((0,0,1),None),ny=((0,0,-1),None),pz=((0,-1,0),(0,0,1)),nz=((0,1,0),(0,0,1)))
for n,(f,u) in F.items():
  if only and n not in only:continue
  f=Vector(f);u=Vector(u) if u else (Vector((0,1,0)) if n=='py' else Vector((0,-1,0)));z=-f;x=u.cross(z).normalized();y=z.cross(x);o.rotation_euler=Matrix((x,y,z)).transposed().to_euler();s.render.filepath=f'{W}pano_{n}.exr';bpy.ops.render.render(write_still=True);print('face',n,flush=True)
