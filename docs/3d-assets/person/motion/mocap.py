# 사람 동작 자료(Rocketbox, MIT) → 뼈별 회전(우리 기본자세 기준)과 골반 위치
import bpy,glob,pickle,numpy as np,os,sys,time
D=pickle.load(open('/home/claude/suit/data.pkl','rb'))['rig'];BN=D['bones'];REST=D['rest']
out={}
t0=time.time()
for f in sorted(glob.glob('/home/claude/rb/Assets/Animations/*/*.fbx')):
  n=os.path.basename(f).replace('.max.fbx','');bpy.ops.wm.read_factory_settings(use_empty=True)
  try:bpy.ops.import_scene.fbx(filepath=f,ignore_leaf_bones=False,automatic_bone_orientation=False)
  except Exception as e:print('x',n,e);continue
  arm=[o for o in bpy.data.objects if o.type=='ARMATURE']
  if not arm:print('x 뼈대 없음',n);continue
  arm=arm[0];act=arm.animation_data.action if arm.animation_data else None
  if act is None:print('x 동작 없음',n);continue
  a,b=[int(round(v)) for v in act.frame_range];sc=bpy.context.scene;fps=sc.render.fps/sc.render.fps_base;names=[p.name for p in arm.pose.bones];M=[]
  for fr in range(a,b+1):
    sc.frame_set(fr);W=np.array(arm.matrix_world);M.append([W@np.array(arm.pose.bones[q].matrix) if q in arm.pose.bones else np.full((4,4),np.nan) for q in BN])
  M=np.array(M);R=M[:,:,:3,:3];sc_=np.linalg.norm(R,axis=2,keepdims=True);R=R/sc_;P=M[:,:,:3,3]
  out[n]=dict(G=np.einsum('fbij,bkj->fbik',R,REST[:,:3,:3]/np.linalg.norm(REST[:,:3,:3],axis=1,keepdims=True)).astype(np.float32),P=P.astype(np.float32),fps=fps)
  if len(out)<3:print(n,M.shape,fps,'골반',P[0,0],'머리',P[0,[i for i,q in enumerate(BN) if q.endswith('Head')][0]],'없는 뼈',[q for q in BN if q not in names][:5]);print('배율',np.linalg.norm(M[0,0,:3,0]))
pickle.dump(out,open('mocap.pkl','wb'));print(len(out),time.time()-t0,{k:len(v['G']) for k,v in out.items()})
