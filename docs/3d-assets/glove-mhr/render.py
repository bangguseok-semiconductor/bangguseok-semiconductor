import bpy,sys,mathutils;sys.path.insert(0,'.')
from skin import *
A=sys.argv[1:];OUT=A[0];FR=[int(x) for x in A[1].split(',')] if ',' in A[1] or A[1].isdigit() else list(range(*map(int,A[1].split(':'))));W_,SMP=int(A[2]),int(A[3]);OW='o' in A[4:]
Sm=pickle.load(open('sim.pkl','rb'));K_=pickle.load(open('skin.pkl','rb'));LS,RS=K_['L'],K_['R'];X=Sm['X'];NS=len(X)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mk(n,c,F_,mat,attrs={},uv=None):
  me=bpy.data.meshes.new(n);me.vertices.add(len(c));me.loops.add(3*len(F_));me.polygons.add(len(F_));me.vertices.foreach_set('co',np.asarray(c,np.float32).ravel());me.loops.foreach_set('vertex_index',np.asarray(F_,np.int32).ravel());me.polygons.foreach_set('loop_start',np.arange(0,3*len(F_),3,dtype=np.int32));me.polygons.foreach_set('loop_total',np.full(len(F_),3,np.int32));me.update();me.shade_smooth()
  for k,v in attrs.items():
    if v.ndim==2:a=me.attributes.new(k,'FLOAT_VECTOR','POINT');a.data.foreach_set('vector',v.astype(np.float32).ravel())
    else:a=me.attributes.new(k,'FLOAT','POINT');a.data.foreach_set('value',v.astype(np.float32))
  me.materials.append(mat);o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);return o
def setc(o,c):o.data.vertices.foreach_set('co',np.asarray(c,np.float32).ravel());o.data.update()
def seta(o,k,v):o.data.attributes[k].data.foreach_set('value',v.astype(np.float32))
def mat(n):m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;return m,t,t.nodes['Principled BSDF']
def node(t,k,**i):
  x=t.nodes.new(k)
  for a,b in i.items():
    if a in x.inputs.keys():x.inputs[a].default_value=b
    else:setattr(x,a,b)
  return x
SK,t,b=mat('skin');c=node(t,'ShaderNodeAttribute',attribute_name='col');t.links.new(c.outputs['Vector'],b.inputs['Base Color']);nl=node(t,'ShaderNodeAttribute',attribute_name='nail');rs=node(t,'ShaderNodeAttribute',attribute_name='rest')
b.inputs['Subsurface Weight'].default_value=.22;b.inputs['Subsurface Radius'].default_value=(1,.32,.18);b.inputs['Subsurface Scale'].default_value=.35
vo=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE');vo.inputs['Scale'].default_value=13;t.links.new(rs.outputs['Vector'],vo.inputs['Vector']);ns=node(t,'ShaderNodeTexNoise');ns.inputs['Scale'].default_value=9;t.links.new(rs.outputs['Vector'],ns.inputs['Vector'])
mr=node(t,'ShaderNodeMapRange');mr.inputs['From Max'].default_value=.22;t.links.new(vo.outputs['Distance'],mr.inputs['Value']);bp=node(t,'ShaderNodeBump');bp.inputs['Distance'].default_value=.007;bp.inputs['Strength'].default_value=.55
inv=node(t,'ShaderNodeMath',operation='SUBTRACT');inv.inputs[0].default_value=1;t.links.new(nl.outputs['Fac'],inv.inputs[1]);mu=node(t,'ShaderNodeMath',operation='MULTIPLY');t.links.new(mr.outputs[0],mu.inputs[0]);t.links.new(inv.outputs[0],mu.inputs[1]);t.links.new(mu.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
rr=node(t,'ShaderNodeMapRange');rr.inputs['To Min'].default_value=.52;rr.inputs['To Max'].default_value=.24;t.links.new(nl.outputs['Fac'],rr.inputs['Value']);rn=node(t,'ShaderNodeMath',operation='ADD');t.links.new(rr.outputs[0],rn.inputs[0]);n2=node(t,'ShaderNodeMapRange');n2.inputs['To Min'].default_value=-.08;n2.inputs['To Max'].default_value=.08;t.links.new(ns.outputs[0],n2.inputs['Value']);t.links.new(n2.outputs[0],rn.inputs[1]);t.links.new(rn.outputs[0],b.inputs['Roughness'])
GL,t,b=mat('glove');ty=node(t,'ShaderNodeAttribute',attribute_name='st');mx=node(t,'ShaderNodeMix',data_type='RGBA');mx.inputs[6].default_value=(.40,.60,.74,1);mx.inputs[7].default_value=(.60,.62,.62,1);t.links.new(ty.outputs['Fac'],mx.inputs[0]);t.links.new(mx.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.46;b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Scale'].default_value=.2
rs=node(t,'ShaderNodeAttribute',attribute_name='rest');ns=node(t,'ShaderNodeTexNoise');ns.inputs['Scale'].default_value=26;ns.inputs['Detail'].default_value=3;t.links.new(rs.outputs['Vector'],ns.inputs['Vector']);b1=node(t,'ShaderNodeBump');b1.inputs['Distance'].default_value=.006;b1.inputs['Strength'].default_value=.5;t.links.new(ns.outputs[0],b1.inputs['Height']);t.links.new(b1.outputs[0],b.inputs['Normal'])
FB,t,b=mat('suit');b.inputs['Base Color'].default_value=(.66,.69,.72,1);b.inputs['Roughness'].default_value=.68
rs=node(t,'ShaderNodeAttribute',attribute_name='rest');br=node(t,'ShaderNodeTexWave',bands_direction='X');br.inputs['Scale'].default_value=.62;sx=node(t,'ShaderNodeSeparateXYZ');t.links.new(rs.outputs['Vector'],sx.inputs[0]);cb=node(t,'ShaderNodeCombineXYZ');at=node(t,'ShaderNodeMath',operation='ADD');t.links.new(sx.outputs[0],at.inputs[0]);t.links.new(sx.outputs[1],at.inputs[1]);t.links.new(at.outputs[0],cb.inputs[0]);t.links.new(cb.outputs[0],br.inputs['Vector']);b1=node(t,'ShaderNodeBump');b1.inputs['Distance'].default_value=.01;b1.inputs['Strength'].default_value=.35;t.links.new(br.outputs[1],b1.inputs['Height']);t.links.new(b1.outputs[0],b.inputs['Normal'])
# 왼쪽
T=lambda f:f/FPS
def disp(S,F_,c,h):x=S@c;return x+normals(x,F_)*h[:,None]
cL=Sm['H'];xL=disp(LS['S'],LS['F'],cL,LS['h']);oL=mk('L',xL,LS['F'],SK,dict(col=LS['C'],nail=LS['nail'],rest=xL))
def fine(c,f,k):S,DF=dense(f,len(c),k);u=np.unique(DF);mp=-np.ones(S.shape[0],int);mp[u]=np.arange(len(u));return S[u],mp[DF]
fs=FC[SLM[FC].all(1)];sS,sF=fine(Sm['SL'],fs,1);sl=sS@Sm['SL'];oS=mk('SL',sl,sF,FB,dict(rest=sl));oS.modifiers.new('t','SOLIDIFY').thickness=.12
GF=Sm['GF'];gS,gF=fine(X[0],GF,1);R0=Sm['R0'];gr=gS@R0;gw_=.030*noise(gr,1.5,60)+.026*noise(gr*np.array([.5,.5,1.3]),2.6,61)+.05*np.exp(-((gr[:,2]+.6+.5*np.sin(gr[:,0]*1.3))/.16)**2)+.045*np.exp(-((gr[:,2]+1.5+.4*np.sin(gr[:,1]*1.6))/.18)**2);oG=mk('G',gS@X[0],gF,GL,dict(rest=gr,st=np.zeros(len(gr))));oG.modifiers.new('t','SOLIDIFY').thickness=.05
E_=np.vstack([GF[:,[0,1]],GF[:,[1,2]],GF[:,[2,0]]]);L0_=np.linalg.norm(R0[E_[:,0]]-R0[E_[:,1]],axis=1);cnt=np.bincount(E_.ravel(),minlength=len(R0))
def stretch(x):s=np.linalg.norm(x[E_[:,0]]-x[E_[:,1]],axis=1)/L0_;return (np.bincount(E_[:,0],s,len(R0))+np.bincount(E_[:,1],s,len(R0)))/cnt
# 오른쪽
rc_=K_['rv'];oR=mk('R',disp(RS['S'],RS['F'],rc_,RS['h']),RS['F'],SK,dict(col=RS['C'],nail=RS['nail'],rest=RS['S']@rc_));rsc,rsf=K_['rs'];qS,qF=fine(rsc,rsf,1);oQ=mk('SR',qS@rsc,qF,FB,dict(rest=qS@rsc));oQ.modifiers.new('t','SOLIDIFY').thickness=.12
rT=K_['rT'];pr=(jn(rT,'r_thumb_null')+jn(rT,'r_index_null'))/2
def basis(a,t):a=np.array(a,float);a/=np.linalg.norm(a);t=np.array(t,float);t-=a*(t@a);t/=np.linalg.norm(t);return np.array([t,np.cross(a,t),a])
B0=basis((.72,-.42,.55),(-.25,.62,.62));B1=basis((.55,-.55,.62),(-.45,.55,.6))
P_=Sm['P'];rel=4.5
def right(f):
  t=T(f);k=min(f,NS-1);p=P_[k].copy();go=ss(rel,rel+.9,t);p=p+np.array([-13,9,-13])*go+np.array([-.5,.5,-.4])*ss(rel,rel+.12,t);B=B0*(1-go)+B1*go;B=basis(B[2],B[0]);return lambda c:(c-pr)@B+p
OPEN=pose('l',[(-.06,.02,.02)]*4,{'1_rz':.0,'1_ry':.15,'2_rz':.0,'3_rz':.0},(.26,.10,-.02,-.12));FIST=pose('l',[(1.15,1.45,.85),(1.2,1.5,.9),(1.22,1.5,.9),(1.2,1.45,.9)],{'1_rz':.45,'1_ry':-.35,'2_rz':.75,'3_rz':.7,'0_rz':.2},(0,0,0,0))
def left(f):
  t=T(f);a=ss(5.0,5.45,t);b_=ss(5.65,6.25,t);c_=ss(6.6,7.2,t);d={k:IN.get(k,0)+(OPEN.get(k,0)-IN.get(k,0))*a for k in set(IN)|set(OPEN)|set(FIST)};lag=lambda n:{'index':0,'middle':.05,'ring':.09,'pinky':.13}.get(n,.03)
  for k in d:
    n=k.split('_')[1][:-1];w=ss(5.65+lag(n),6.25+lag(n),t)*(1-ss(6.6+lag(n),7.2+lag(n),t));d[k]=d[k]*(1-w)+FIST.get(k,0)*w
  return d
off=None
def gl(f):
  """장갑을 다 낀 뒤에는 손과 같이 굽어요"""
  c=arm('l',left(f))[0][ID];n=normals(c,FC);w=ss(-.8,-2.4,R0[:,2])[:,None];return c,(c[gi]+n[gi]*offn[:,None]+res)*(1-w)+X[-1]*w
offn=((X[-1]-Sm['H'][gi])*N[gi]).sum(1);res=X[-1]-(Sm['H'][gi]+N[gi]*offn[:,None])
# 배경·빛·카메라
im=bpy.data.images.load('/home/claude/v3/bg.png');bm=bpy.data.materials.new('bg');bm.use_nodes=True;t=bm.node_tree;t.nodes.clear();ti=node(t,'ShaderNodeTexImage');ti.image=im;em=node(t,'ShaderNodeEmission');em.inputs[1].default_value=.75;t.links.new(ti.outputs[0],em.inputs[0]);om=node(t,'ShaderNodeOutputMaterial');t.links.new(em.outputs[0],om.inputs[0])
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=31;cam.sensor_width=36
def look(o,p,q):o.location=p;o.rotation_euler=(mathutils.Vector(q)-mathutils.Vector(p)).to_track_quat('-Z','Y').to_euler()
# 카메라 위쪽 = 손끝 방향이 살짝 기울게
CP,CT=np.array([-7,43,-19.]),np.array([-1.2,0,5.0])
look(co,CP,CT);cam.dof.use_dof=True;cam.dof.focus_distance=float(np.linalg.norm(CP-CT))-1;cam.dof.aperture_fstop=1.1
v_=(CT-CP)/np.linalg.norm(CT-CP);bpy.ops.mesh.primitive_plane_add(size=1);pl=bpy.context.object;pl.data.materials.append(bm);look(pl,CP+v_*330,CP);pl.scale=(420,236,1);pl.visible_shadow=False;pl.visible_diffuse=False
Rm=np.array(co.rotation_euler.to_matrix())
for p,e,sz,col in(((-26,34,30),30000,14,(1,.98,.95)),((34,22,26),9000,26,(.93,.97,1)),((0,-34,26),26000,40,(1,1,1))):
  q=bpy.data.lights.new('a','AREA');q.energy=e;q.size=sz;q.color=col;o=bpy.data.objects.new('a',q);sc.collection.objects.link(o);look(o,CT+Rm@np.array([p[0],p[2],p[1]]),CT)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.82,.87,.92,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.30
r=sc.render;r.engine='CYCLES';sc.cycles.samples=SMP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;r.use_persistent_data=True;r.resolution_x=W_;r.resolution_y=W_*9//16;r.image_settings.file_format='PNG';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=-.1
for f in FR:
  if f<NS:x=X[f];c=cL
  else:
    c,x=gl(f)
  s=stretch(x);g=gS@x;gn=normals(g,gF);sf=gS@s;g=g+gn*(gw_*np.clip(2.2-1.6*sf,0.15,2.2))[:,None];setc(oG,g);p_=LS['S']@c;n_=normals(p_,LS['F']);dg=cKDTree(g).query(p_,distance_upper_bound=.8)[0];setc(oL,p_+n_*(LS['h']-.17*ss(.75,.35,np.minimum(dg,.8)))[:,None]);seta(oG,'st',ss(1.04,1.45,sf))
  tt=T(f);co.location=CP+np.array([.35*np.sin(tt*.9),.2*np.sin(tt*.7+1),.30*np.sin(tt*1.3+.5)]);q=right(f);setc(oR,q(disp(RS['S'],RS['F'],rc_,RS['h'])));setc(oQ,q(qS@rsc))
  r.filepath=f'{OUT}_{f:03d}.png';bpy.ops.render.render(write_still=True);print('장면',f,flush=True)
