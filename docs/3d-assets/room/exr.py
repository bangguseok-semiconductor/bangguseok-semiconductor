import bpy,numpy as np
def load(f):
  i=bpy.data.images.load(f);w,h=i.size;a=np.empty(w*h*4,np.float32);i.pixels.foreach_get(a);bpy.data.images.remove(i);return a.reshape(h,w,4)[::-1,:,:3].copy()
