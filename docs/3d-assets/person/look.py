# person.pkl 확인용 렌더
import bpy,numpy as np,pickle,mathutils,sys
from PIL import Image
P=pickle.load(open('person.pkl','rb'))
def go(out='p',res=640,samples=32,cams=None,arms=True):
  bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
  def mat(n,col,nor=None,rough=.48,sss=.12,alpha=False):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load('/home/claude/v4/'+col);t.links.new(im.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough;b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(1,.35,.2);b.inputs['Subsurface Scale'].default_value=.006
    if alpha:t.links.new(im.outputs[1],b.inputs['Alpha'])
    if nor:
      nm=t.nodes.new('ShaderNodeTexImage');nm.image=bpy.data.images.load('/home/claude/v4/'+nor);nm.image.colorspace_settings.name='Non-Color';nn=t.nodes.new('ShaderNodeNormalMap');nn.inputs[0].default_value=.6;t.links.new(nm.outputs[0],nn.inputs[1]);t.links.new(nn.outputs[0],b.inputs['Normal'])
    return m
  def mesh(n,v,F,uv,m,nr=None):
    me=bpy.data.meshes.new(n);me.from_pydata(np.asarray(v).tolist(),[],np.asarray(F).tolist());u=me.uv_layers.new();uv=np.asarray(uv);uv=uv if uv.ndim==3 else uv[F];u.data.foreach_set('uv',uv.ravel());me.shade_smooth();me.materials.append(m);o=bpy.data.objects.new(n,me);sc.collection.objects.link(o)
    if nr is not None:me.normals_split_custom_set_from_vertices(np.asarray(nr).tolist())
  mesh('h',*P['head'],mat('h','face.png','face_n.png'))
  me_=mat('e','eye.png',rough=.08,sss=0)
  for e in P['eyes']:mesh('e',e['v'],e['F'],e['uv'],me_)
  if arms:
    ma=mat('a','arm_color.png','arm_normal.png')
    for a in P['arms']:mesh('a',a['v'],a['F'],a['uv'],ma)
  def blk():
    m=bpy.data.materials.new('b');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.008,.006,.005,1);return m
  h=P['hair'];mesh('hair',h['v'],h['F'],h['uv'],mat('hr','strand.png',rough=.55,sss=0,alpha=True),h['n'])
  if 'lash' in P:l=P['lash'];mesh('l',l['v'],l['F'],l['uv'],blk())
  def look(o,p,q):o.location=p;o.rotation_euler=(mathutils.Vector(q)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler()
  c=np.array([0,-.02,1.68])
  for p,en,s in(((-.7,-1.1,2.4),18,.6),((1.0,-.7,1.8),8,.8),((.3,1.0,2.3),12,.6)):
    q=bpy.data.lights.new('a','AREA');q.energy=en;q.size=s;o=bpy.data.objects.new('a',q);sc.collection.objects.link(o);look(o,p,c)
  w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.84,.88,1);w.node_tree.nodes['Background'].inputs[1].default_value=.45
  cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;sc.render.engine='CYCLES';sc.cycles.samples=samples;sc.cycles.use_denoising=True;sc.cycles.transparent_max_bounces=24;sc.render.resolution_x=res;sc.render.resolution_y=int(res*1.2);sc.view_settings.view_transform='AgX'
  cams=cams or [((0,-1.0,1.72),c,85),((-.72,-.70,1.72),c,85),((-1.0,-.05,1.74),c,85),((-.15,-.45,1.62),(0,-.1,1.655),100)]
  S=Image.new('RGB',(res*len(cams),int(res*1.2)))
  for i,(p,t,ln) in enumerate(cams):
    cam.lens=ln;look(co,p,t);sc.render.filepath=f'/home/claude/v4/_{i}.png';bpy.ops.render.render(write_still=True);S.paste(Image.open(f'_{i}.png').convert('RGB'),(i*res,0))
  S.save(out+'.png')
if __name__=='__main__':go(arms=False)
