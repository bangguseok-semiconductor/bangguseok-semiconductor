import sys;sys.path.insert(0,'/home/claude/suit')
from common import *
import pickle
reset();arm,body=load_body();me=body.data;me.calc_loop_triangles()
uv=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
F=np.array([t.vertices for t in me.loop_triangles]);L=np.array([t.loops for t in me.loop_triangles]);M=np.array([t.material_index for t in me.loop_triangles])
nm,w=weights(body);pickle.dump(dict(v=V(body),n=N(body),F=F,uv=uv[L],M=M,mats=[m.name for m in me.materials],bones=nm,w=w,J={b.name:np.array(b.head_local) for b in arm.data.bones},T={b.name:np.array(b.tail_local) for b in arm.data.bones}),open('rb.pkl','wb'))
print(len(F),[m.name for m in me.materials],V(body).min(0),V(body).max(0))
