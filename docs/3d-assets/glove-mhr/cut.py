# 가장 촘촘한 MHR에서 두 팔·손만 잘라 두기 (메모리 절약)
import numpy as np,zipfile,os
A='/home/claude/mhr/dl/assets/';z=zipfile.ZipFile(A+'lod0.npz');os.makedirs('/home/claude/v3/tmp',exist_ok=True)
z.extract('corrective_blendshapes.npy','/home/claude/v3/tmp');cb=np.load('/home/claude/v3/tmp/corrective_blendshapes.npy',mmap_mode='r')
l=np.load(A+'lod0.npz');r=np.load(A+'rig.npz');J=[str(x) for x in r['joint_names']];si,sw,F=l['skin_indices'],l['skin_weights'],l['faces']
near=[i for i,n in enumerate(J) if n[:2] in('l_','r_') and any(k in n for k in('arm','wrist','thumb','index','middle','ring','pinky'))]
w=(sw*np.isin(si,near)).sum(1);fi=(w>.5)[F].all(1);f=F[fi];ids=np.unique(f);mp=-np.ones(len(w),int);mp[ids]=np.arange(len(ids))
c=np.zeros((3000,len(ids),3),np.float32)
for a in range(0,3000,50):c[a:a+50]=cb[a:a+50][:,ids]
use=np.abs(c).max((1,2))>1e-4;print('보정 모양',use.sum(),'점',len(ids))
tf=l['texcoord_faces'][fi];np.savez('/home/claude/v3/arms.npz',base_shape=l['base_shape'][ids],corr=c[use],cid=np.nonzero(use)[0],shape_vectors=l['shape_vectors'][:45][:,ids],skin_indices=si[ids],skin_weights=sw[ids],faces=mp[f],tf=tf,texcoords=l['texcoords'],ids=ids)
os.remove('/home/claude/v3/tmp/corrective_blendshapes.npy')
