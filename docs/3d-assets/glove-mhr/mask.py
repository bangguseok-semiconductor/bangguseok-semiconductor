# 이미 그린 장면에서 손·장갑·소매만 오려 낼 마스크
import re
s=open('render.py').read()
s=s.replace("for f in FR:","""_m=bpy.data.materials.new('w');_m.use_nodes=True;_t=_m.node_tree;_t.nodes.clear();_e=node(_t,'ShaderNodeEmission');_o=node(_t,'ShaderNodeOutputMaterial');_t.links.new(_e.outputs[0],_o.inputs[0]);bpy.context.view_layer.material_override=_m
pl.hide_render=True;r.film_transparent=True;r.image_settings.color_mode='RGBA';sc.cycles.use_denoising=False;sc.cycles.max_bounces=0;sc.world.node_tree.nodes['Background'].inputs[1].default_value=0
for _x in list(bpy.data.objects):
  if _x.type=='LIGHT':bpy.data.objects.remove(_x)
for f in FR:""",1)
exec(compile(s,'mask','exec'))
