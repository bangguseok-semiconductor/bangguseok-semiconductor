import sys;sys.path.insert(0,'/home/claude/suit')
import bpy,bmesh,math,numpy as np
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
W='/home/claude/room2/'
MATS=dict(White=('#e9e9e6',.5,0),White2=('#dfe2e2',.55,0),Silver=('#a7afb2',.34,.55),Steel=('#b9c0c3',.28,.85),Dark=('#34424a',.45,.2),Black=('#1e252b',.5,.1),Navy=('#485d70',.5,.1),Glass=('#263739',.10,.2),Floor=('#bcc3c4',.42,0),Floor2=('#abb5b6',.42,0),Yellow=('#d9a436',.5,0),Blue=('#5b83a8',.6,0),Light=('#ffffff',1,0),Green=('#46ffac',1,0),Sign=('#ffffff',.6,0),Cloth=('#eef0f1',.8,0),Mat=('#86aecb',.7,0))
lin=lambda h:[(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(1,3,5))]
def M(n):
  m=bpy.data.materials.get(n)
  if m: return m
  h,r,me=MATS[n];m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*lin(h),1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=0 # 굽기는 확산광만
  if n=='Light':p.inputs['Emission Color'].default_value=(1,.985,.96,1);p.inputs['Emission Strength'].default_value=9
  if n=='Green':p.inputs['Emission Color'].default_value=(*lin(h),1);p.inputs['Emission Strength'].default_value=2
  if n=='Sign':
    t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(W+'signs.png');m.node_tree.links.new(t.outputs[0],p.inputs['Base Color'])
  return m
PARTS={}
grp='room'
def add(bm,mat,g=None):
  PARTS.setdefault((g or grp,mat),[]).append(bm)
def box(x0,x1,y0,y1,z0,z1,mat,bev=.006,g=None,rot=None):
  b=bmesh.new();bmesh.ops.create_cube(b,size=1);b.loops.layers.uv.new('UVMap')
  sx,sy,sz=x1-x0,y1-y0,z1-z0
  for v in b.verts:v.co=Vector((v.co.x*sx,v.co.y*sy,v.co.z*sz))
  bv=min(bev,.3*min(sx,sy,sz))
  if bv>.0008: bmesh.ops.bevel(b,geom=b.edges[:]+b.verts[:],offset=bv,segments=2,affect='EDGES',profile=.6)
  c=Vector(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));T=Matrix.Translation(c)
  if rot is not None:T=T@rot
  b.transform(T);add(b,mat,g)
def cyl(p,q,r,mat,seg=14,g=None,r2=None,cap=True):
  p,q=Vector(p),Vector(q);b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=cap,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=(q-p).length);b.loops.layers.uv.new('UVMap')
  b.transform(Matrix.Translation((p+q)/2)@(q-p).to_track_quat('Z','Y').to_matrix().to_4x4());add(b,mat,g)
def plane(c,n,w,h,uv,mat='Sign',g=None):
  c,n=Vector(c),Vector(n);r=Vector((0,0,1)).cross(n).normalized();u=Vector((0,0,1));b=bmesh.new();l=b.loops.layers.uv.new('UVMap');vs=[b.verts.new(c+r*a*w/2+u*e*h/2) for a,e in((-1,-1),(1,-1),(1,1),(-1,1))];f=b.faces.new(vs);x0,y0,x1,y1=uv
  for lp,t in zip(f.loops,((x0,y1),(x1,y1),(x1,y0),(x0,y0))): lp[l].uv=(t[0]/1024,1-t[1]/1024)
  add(b,mat,g)
X0,X1,Y0,Y1,ZC=-2.10,2.40,-2.00,2.00,2.72
DY,DW,DH=.35,.96,2.06   # 에어샤워 문
# ---- 바닥 타일 (라인과 같은 .6m 타일, 가운데 줄은 타공판)
def floor(x0,x1,y0,y1,g=None,perf=lambda i,j:False,s=.6):
  nx=round((x1-x0)/s);ny=round((y1-y0)/s);sx,sy=(x1-x0)/nx,(y1-y0)/ny;box(x0,x1,y0,y1,-.05,-.012,'Dark',0,g)
  for i in range(nx):
    for j in range(ny):
      a,b=x0+i*sx,y0+j*sy;pf=perf(i,j);box(a+.0015,a+sx-.0015,b+.0015,b+sy-.0015,-.03,0,'Floor2' if pf else 'Floor',.0015,g)
floor(X0,X1,Y0,Y1,perf=lambda i,j:j in(2,3))
# 바닥 선: 에어샤워로 가는 길
for y in (DY-.62,DY+.62): box(X0+.02,.15,y-.022,y+.022,.0,.0016,'Yellow' if y>DY else 'Blue',0)
box(-1.72,-.86,DY-.42,DY+.42,.0,.008,'Mat',.002);box(-1.74,-.84,DY-.44,DY+.44,.0,.005,'Navy',.001)
# ---- 벽 판넬
def wallY(y,x0,x1,z0,z1,s,holes=(),step=.9,g=None):  # s: 방 안쪽 방향(+1/-1)
  n=max(1,round((x1-x0)/step));w=(x1-x0)/n
  for i in range(n): box(x0+i*w+.002,x0+(i+1)*w-.002,min(y,y-s*.05),max(y,y-s*.05),z0,z1,'White',.003,g)
  if z0<.05: box(x0,x1,min(y,y+s*.012),max(y,y+s*.012),0,.10,'Navy',.002,g);box(x0,x1,min(y,y+s*.014),max(y,y+s*.014),.10,.115,'Silver',.002,g)
def wallX(x,y0,y1,z0,z1,s,step=.9,g=None):
  n=max(1,round((y1-y0)/step));w=(y1-y0)/n
  for i in range(n): box(min(x,x-s*.05),max(x,x-s*.05),y0+i*w+.002,y0+(i+1)*w-.002,z0,z1,'White',.003,g)
  if z0<.05: box(min(x,x+s*.012),max(x,x+s*.012),y0,y1,0,.10,'Navy',.002,g);box(min(x,x+s*.014),max(x,x+s*.014),y0,y1,.10,.115,'Silver',.002,g)
wallY(Y0,X0,X1,0,ZC,1);wallY(Y1,X0,X1,0,ZC,-1);wallX(X1,Y0,Y1,0,ZC,-1)
wallX(X0,Y0,DY-DW/2-.06,0,ZC,1);wallX(X0,DY+DW/2+.06,Y1,0,ZC,1);wallX(X0,DY-DW/2-.06,DY+DW/2+.06,DH+.06,ZC,1)
# 상단 띠
for a in((X0,X1,Y0,Y0+.03),(X0,X1,Y1-.03,Y1),(X1-.03,X1,Y0,Y1),(X0,X0+.03,Y0,Y1)): box(*a,2.34,2.38,'Navy',.003)
# ---- 천장: 루버 + 긴 조명
box(X0,X1,Y0,Y1,ZC+.10,ZC+.14,'White2',0)
NX=5;sx=(X1-X0)/NX
for i in range(NX+1):
  x=X0+i*sx;box(x-.03,x+.03,Y0,Y1,ZC-.03,ZC+.05,'White',.004)
for i in range(NX):
  x=X0+(i+.5)*sx
  box(x-.10,x+.10,Y0+.12,Y1-.12,ZC-.012,ZC+.03,'White',.004);box(x-.07,x+.07,Y0+.16,Y1-.16,ZC-.020,ZC-.0125,'Light',.002)
  for sgn in(-1,1):
    for k in range(4):
      xx=x+sgn*(.16+k*.065);box(xx-.022,xx+.022,Y0,Y1,ZC+.005,ZC+.012,'White2',0,rot=Matrix.Rotation(sgn*.5,4,'Y'))
for y in np.linspace(Y0+.5,Y1-.5,4): box(X0,X1,y-.02,y+.02,ZC-.006,ZC+.03,'White',.003)
# ---- 거울 틀 (거울면은 실행할 때)
mx,mz0,mz1=.62,.14,2.10
for a in((-mx-.05,-mx,mz0-.05,mz1+.05),(mx,mx+.05,mz0-.05,mz1+.05)): box(a[0],a[1],Y0,Y0+.045,a[2],a[3],'Silver',.006)
for z in((mz0-.05,mz0),(mz1,mz1+.05)): box(-mx,mx,Y0,Y0+.045,z[0],z[1],'Silver',.006)
for s in(-1,1): box(s*(mx+.095)-.022,s*(mx+.095)+.022,Y0,Y0+.03,mz0+.1,mz1-.02,'White',.006);box(s*(mx+.095)-.013,s*(mx+.095)+.013,Y0+.0305,Y0+.034,mz0+.13,mz1-.05,'Light',.002)
plane((0,Y0+.012,2.24),(0,1,0),.90,.14,(0,170,1024,330))
# ---- 물품 선반 (왼손 쪽)
T0,T1,U0,U1=.27,.98,-.68,-.28
box(T0,T1,U0,U1,.985,1.012,'Steel',.005);box(T0+.03,T1-.03,U0+.03,U1-.03,.42,.436,'Steel',.004)
for x in(T0+.03,T1-.03):
  for y in(U0+.03,U1-.03): cyl((x,y,.03),(x,y,.985),.014,'Steel');cyl((x,y,0),(x,y,.03),.022,'Black')
box(T0,T1,U0-.004,U0+.008,1.012,1.06,'Steel',.003)
for i in range(3): box(.34+i*.21,.51+i*.21,-.62,-.36,.437,.58,'White',.01);box(.37+i*.21,.48+i*.21,-.359,-.357,.49,.53,'Navy',0)
# ---- 방진복 걸이 (오른손 쪽)
cyl((-.84,-.36,1.12),(-.20,-.36,1.12),.011,'Steel',16);cyl((-.84,-.36,.03),(-.84,-.36,1.45),.016,'Steel',16);cyl((-.84,-.36,1.45),(-.84,-.36,1.47),.022,'Black');box(-.90,-.78,-.62,-.10,.0,.03,'Steel',.008);cyl((-.20,-.36,1.12),(-.192,-.36,1.12),.02,'Black')
# ---- 부츠 자리
box(-.30,.30,-.50,-.17,.0,.006,'Blue',.002);box(-.28,.28,-.48,-.19,.006,.0072,'Floor',0)
# ---- 왼쪽 벽: 유리 옷장 + 걸린 방진복
box(X1-.52,X1-.02,-1.55,.55,.10,.16,'White',.006);box(X1-.52,X1-.02,-1.55,.55,2.02,2.22,'White',.008);box(X1-.52,X1-.02,-1.58,-1.55,.10,2.22,'White',.004);box(X1-.52,X1-.02,.55,.58,.10,2.22,'White',.004);box(X1-.06,X1-.02,-1.55,.55,.16,2.02,'White2',0)
cyl((X1-.27,-1.55,1.90),(X1-.27,.55,1.90),.013,'Steel');box(X1-.40,X1-.14,-1.45,.45,2.006,2.02,'Light',.002)
for y in(-1.55,-.5,.55): box(X1-.535,X1-.515,y-.02,y+.02,.16,2.02,'Silver',.004)
box(X1-.526,X1-.520,-1.55,.55,2.08,2.14,'Navy',.001)
def suitcase(y,k):
  # 걸린 옷: 접힌 천 느낌의 납작한 통
  b=bmesh.new();lay=b.loops.layers.uv.new('UVMap');rows=[];rng=np.random.RandomState(k);ph=rng.rand(4)*6
  for i in range(26):
    u=i/25;z=1.80-u*1.28;hw=.05+.19*min(1,(u/.07)**.6);hw=hw*(1-.12*max(0,u-.4));th=.035+.030*min(1,u/.1)
    row=[]
    for j in range(28):
      a=2*math.pi*j/28;f=1+.14*math.sin(5*a+ph[0]+u*2)*u+.08*math.sin(9*a+ph[1]);row.append(b.verts.new((X1-.27+hw*math.cos(a)*f*.98*1.0,y+th*math.sin(a)*f*1.25,z)))
    rows.append(row)
  for i in range(25):
    for j in range(28): b.faces.new((rows[i][j],rows[i+1][j],rows[i+1][(j+1)%28],rows[i][(j+1)%28]))
  b.faces.new(rows[0][::-1]);b.faces.new(rows[-1]);bmesh.ops.recalc_face_normals(b,faces=b.faces[:]);add(b,'Cloth')
  cyl((X1-.27,y,1.79),(X1-.27,y,1.915),.004,'Steel',8)
for k,y in enumerate(np.linspace(-1.36,.36,13)): suitcase(y,k)
# ---- 뒷벽: 사물함 + 입구문
for i in range(5):
  x=.55+i*.36;box(x,x+.352,Y1-.42,Y1-.02,.12,1.98,'White',.006)
  for z in(.14,1.06): box(x+.012,x+.34,Y1-.434,Y1-.42,z,z+.90,'White2',.005);box(x+.30,x+.315,Y1-.446,Y1-.434,z+.38,z+.52,'Dark',.004);box(x+.04,x+.16,Y1-.4365,Y1-.434,z+.80,z+.84,'Navy',0)
  for q in range(4): box(x+.06,x+.24,Y1-.4365,Y1-.434,.20+q*.018,.208+q*.018,'Dark',0)
box(.54,2.36,Y1-.40,Y1-.04,.0,.12,'Dark',.004)
box(-1.15,.05,Y1-.03,Y1,0,2.14,'Silver',.006)
for s in(-1,1): 
  xc=-.55+s*.285;box(xc-.275,xc+.275,Y1-.05,Y1-.03,.02,2.08,'White2',.006);box(xc-.17,xc+.17,Y1-.055,Y1-.05,1.05,1.85,'Glass',.004);box(xc-.24,xc+.24,Y1-.056,Y1-.05,.06,.28,'Silver',.002);cyl((-.55+s*.05,Y1-.09,.92),(-.55+s*.05,Y1-.09,1.22),.011,'Steel')
# ---- 앞벽 오른쪽: 클린룸이 보이는 어두운 창 + 착용 순서판
box(-1.90,-.92,Y0,Y0+.035,.98,2.02,'Silver',.006);box(-1.86,-.96,Y0+.030,Y0+.038,1.02,1.98,'Glass',.002);box(-1.42,-1.40,Y0+.03,Y0+.042,1.02,1.98,'Silver',.002)
for q in range(5): box(-1.86,-.96,Y0+.002,Y0+.016,.42+q*.05,.452+q*.05,'Silver',.003,rot=Matrix.Rotation(.45,4,'X'))
box(1.02,1.98,Y0,Y0+.022,1.10,1.64,'Silver',.004);plane((1.50,Y0+.0235,1.37),(0,1,0),.93,.505,(0,470,1024,1024))
box(1.05,1.95,Y0,Y0+.30,.0,.46,'White',.01);box(1.03,1.97,Y0,Y0+.32,.46,.49,'Steel',.005)
# ---- 에어샤워 입구 쪽 벽
def frame(x,s,g=None):
  d=.05;t=.06
  for y in(DY-DW/2-t,DY+DW/2): box(x-d,x+d,y,y+t,0,DH+t,'Silver',.006,g)
  box(x-d,x+d,DY-DW/2,DY+DW/2,DH,DH+t,'Silver',.006,g);box(x-d,x+d,DY-DW/2,DY+DW/2,0,.012,'Steel',.003,g)
frame(X0,1)
plane((X0+.004,DY,2.24),(1,0,0),.92,.144,(0,0,1024,160))
plane((X0+.004,DY-.80,1.30),(1,0,0),.36,.086,(520,340,1024,460))
box(X0,X0+.05,DY-.90,DY-.70,1.42,1.72,'White',.01);box(X0+.05,X0+.053,DY-.875,DY-.725,1.58,1.69,'Black',.001)
box(X0,X0+.03,1.30,1.72,.9,1.25,'White',.008);
for q in range(3): cyl((X0+.03,1.40+q*.11,1.07),(X0+.036,1.40+q*.11,1.07),.03,'Silver',20)
# ---- 은은한 간접 조명과 소품
box(.58,2.34,Y1-.408,Y1-.402,.122,.134,'Light',0)                       # 사물함 발밑
box(1.07,1.93,Y0+.302,Y0+.308,.448,.456,'Light',0)                      # 벤치 아래
for y in(DY-DW/2-.085,DY+DW/2+.073): box(X0+.012,X0+.020,y,y+.012,.02,DH+.09,'Light',0)   # 에어샤워 문 둘레
box(X0+.012,X0+.020,DY-DW/2-.085,DY+DW/2+.085,DH+.078,DH+.09,'Light',0)
cyl((-.55,Y1-.03,2.40),(-.55,Y1-.055,2.40),.15,'Silver',40);cyl((-.55,Y1-.055,2.40),(-.55,Y1-.058,2.40),.135,'White',40)   # 시계
box(-.553,-.547,Y1-.061,Y1-.059,2.40,2.50,'Black',0);box(-.553,-.48,Y1-.061,Y1-.059,2.397,2.403,'Black',0)
cyl((1.28,-.50,0),(1.28,-.50,.40),.125,'Silver',36,r2=.135);cyl((1.28,-.50,.40),(1.28,-.50,.43),.138,'Steel',36,r2=.10)   # 휴지통
for z in(1.02,1.10): box(X1-.05,X1,.80,1.45,z,z+.02,'Silver',.004)
# ================= 에어샤워 부스
grp='air'
A0,A1=-4.06,X0-.05;H=2.20;W2=.62
floor(A0,A1,DY-W2,DY+W2,perf=lambda i,j:True,s=.41)
for s in(-1,1):
  y=DY+s*W2;box(A0,A1,min(y,y+s*.05),max(y,y+s*.05),0,H,'White',.003)
  # 스테인리스 노즐 판
  L=(A1-A0);n=3;w=(L-.16)/n
  for i in range(n):
    x=A0+.08+i*w;f=y-s*.028;box(x+.008,x+w-.008,min(y,f),max(y,f),.42,2.02,'Steel',.006)
    for r in range(5):
      for q in(0,1):
        c=Vector((x+w*(.28+.44*q),f,.60+r*.30));cyl(c+Vector((0,s*.004,0)),c-Vector((0,s*.010,0)),.052,'Silver',28);cyl(c-Vector((0,s*.008,0)),c-Vector((0,s*.026,0)),.036,'Steel',24,r2=.026);cyl(c-Vector((0,s*.0255,0)),c-Vector((0,s*.0272,0)),.017,'Black',20)
    for q in range(8): box(x+.02,x+w-.02,min(y-s*.004,y-s*.020),max(y-s*.004,y-s*.020),.10+q*.036,.118+q*.036,'Silver',.002,rot=Matrix.Rotation(s*.5,4,'X'))
  box(A0,A1,min(y,y-s*.006),max(y,y-s*.006),2.06,2.09,'Navy',.001);box(A0,A1,min(y,y-s*.032),max(y,y-s*.032),.02,.085,'Navy',.003)
box(A0,A1,DY-W2,DY+W2,H,H+.05,'White',0);box(A0+.12,A1-.12,DY-.30,DY+.30,H-.022,H,'White',.005);box(A0+.17,A1-.17,DY-.055,DY+.055,H-.027,H-.0215,'Light',.001)
for s in(-1,1):
  for i in range(5): c=(A0+.30+i*(A1-A0-.6)/4,DY+s*.20,H-.022);cyl(c,(c[0],c[1],H-.045),.034,'Steel',20,r2=.05);cyl((c[0],c[1],H-.0445),(c[0],c[1],H-.0465),.016,'Black',16)
# 양끝 벽(문 둘레)
for x,s in((A0,1),(A1,-1)):
  a,b=(x-.05,x) if s>0 else (x,x+.049)
  for y0,y1 in((DY-W2,DY-DW/2-.06),(DY+DW/2+.06,DY+W2)): box(a,b,y0,y1,0,H,'White',.003)
  box(a,b,DY-DW/2-.06,DY+DW/2+.06,DH+.06,H,'White',.003)
frame(A0-.0,1);plane((A0+.056,DY,2.15),(1,0,0),.50,.075,(0,340,512,460))
box(A0+.05,A0+.075,DY-.60,DY-.55,1.30,1.52,'White',.004);box(A0+.075,A0+.077,DY-.594,DY-.556,1.40,1.51,'Black',0)
# ---- 합치기
OB={}
for (g,m),l in PARTS.items():
  b=bmesh.new();b.loops.layers.uv.new('UVMap')
  me=bpy.data.meshes.new(f'{g}_{m}')
  for x in l:
    t=bpy.data.meshes.new('t');x.to_mesh(t);x.free();b.from_mesh(t);bpy.data.meshes.remove(t)
  b.to_mesh(me);b.free();o=bpy.data.objects.new(f'{g}_{m}',me);bpy.context.scene.collection.objects.link(o);me.materials.append(M(m));OB[g,m]=o
  me.shade_smooth() if m=='Cloth' else None
  if m!='Cloth':
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.shade_smooth_by_angle(angle=.6)
print({k:len(o.data.polygons) for k,o in OB.items()})
s=bpy.context.scene;s.render.engine='CYCLES';w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.85,.9,.95,1);w.node_tree.nodes['Background'].inputs[1].default_value=.10
bpy.ops.wm.save_as_mainfile(filepath=W+'room.blend')
def cam(fn,at,to,lens=20,res=(960,600),sp=24):
  c=bpy.data.objects.get('C') or bpy.data.objects.new('C',bpy.data.cameras.new('C'))
  if c.name not in s.collection.objects:s.collection.objects.link(c)
  c.location=at;c.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler();c.data.lens=lens;s.camera=c;s.render.resolution_x,s.render.resolution_y=res;s.cycles.samples=sp;s.cycles.use_denoising=True;s.view_settings.view_transform='AgX';s.view_settings.exposure=-.6;s.render.filepath=fn;bpy.ops.render.render(write_still=True)
if 'prev' in sys.argv:
  cam('/tmp/r0.png',(0,.1,1.6),(0,-2,1.3));cam('/tmp/r1.png',(1.6,.6,1.6),(-2.1,.3,1.2));cam('/tmp/r2.png',(-2.3,DY,1.62),(-4,DY,1.4),16);cam('/tmp/r3.png',(-1.5,-1.4,1.6),(1.5,1.2,1.2))
  from PIL import Image
  S=Image.new('RGB',(1920,1200))
  for i in range(4): S.paste(Image.open(f'/tmp/r{i}.png'),(i%2*960,i//2*600))
  S.save(W+'o.png')
