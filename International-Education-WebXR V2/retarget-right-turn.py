import bpy, os, math, json
from mathutils import Quaternion
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(root,'Assets','student.glb'))
target=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
student_objects=list(bpy.context.scene.objects)
target.animation_data_create()
for filename,label in [('Right Turn.fbx','RightTurn')]:
 before=set(bpy.context.scene.objects)
 bpy.ops.import_scene.fbx(filepath=os.path.join(root,'Assets',filename))
 imported=set(bpy.context.scene.objects)-before
 source=next(o for o in imported if o.type=='ARMATURE')
 source_action=source.animation_data.action
 print('SOURCE',filename,'bones',len(source.data.bones),'frames',list(source_action.frame_range))
 mapping={b.name.split(':')[-1]:b.name for b in source.data.bones}
 action=bpy.data.actions.new(label);action.use_fake_user=True;target.animation_data.action=action
 first,last=map(int,source_action.frame_range)
 tw=target.matrix_world.to_quaternion();sw=source.matrix_world.to_quaternion()
 rest={b.name:tw@b.matrix_local.to_quaternion() for b in target.data.bones}
 # Calibrate the source T-pose against the student's lowered-arm bind pose.
 # Align segment directions in world space, retaining the target's bone roll.
 # This is a virtual rest correction: the target rig/mesh are never changed.
 calibrated_rest={}
 for bone in target.data.bones:
  if bone.name in mapping and any(part in bone.name for part in ['Shoulder','Arm','Hand']):
   sb=source.data.bones[mapping[bone.name]]
   td=(target.matrix_world.to_3x3()@(bone.tail_local-bone.head_local)).normalized()
   sd=(source.matrix_world.to_3x3()@(sb.tail_local-sb.head_local)).normalized()
   calibrated_rest[bone.name]=td.rotation_difference(sd)@rest[bone.name]
 heading_samples=[]
 count=0
 previous={}
 for frame in range(first,last+1):
  bpy.context.scene.frame_set(frame)
  desired={}
  hips=source.pose.bones[mapping['Hips']]
  root_delta=(sw@hips.matrix.to_quaternion())@(sw@hips.bone.matrix_local.to_quaternion()).inverted()
  heading=Quaternion((root_delta.w,0,0,root_delta.z))
  if heading.magnitude>1e-8:heading.normalize()
  else:heading=Quaternion()
  heading_samples.append(2*math.atan2(heading.z,heading.w))
  for bone in target.pose.bones:
   name=bone.name; parent=bone.parent
   parent_q=desired[parent.name] if parent else tw
   local_rest=(rest[parent.name].inverted()@rest[name]) if parent else (tw.inverted()@rest[name])
   if name in mapping:
    sb=source.pose.bones[mapping[name]]
    source_rest=sw@sb.bone.matrix_local.to_quaternion()
    source_pose=sw@sb.matrix.to_quaternion()
    q=(heading.inverted()@source_pose@source_rest.inverted())@calibrated_rest.get(name,rest[name])
    basis=local_rest.inverted()@parent_q.inverted()@q
    count+=int(frame==first)
   else:
    basis=Quaternion();q=parent_q@local_rest
   desired[name]=q
   # Keep quaternion signs continuous across baked keyframes.
   if name in previous and basis.dot(previous[name])<0:basis.negate()
   previous[name]=basis.copy()
   bone.rotation_mode='QUATERNION';bone.rotation_quaternion=basis
   bone.location=(0,0,0);bone.scale=(1,1,1)
   bone.keyframe_insert('rotation_quaternion',frame=frame-first,group=name)
 print('TURN_HEADING_DEGREES', [round(math.degrees(h),2) for h in heading_samples])
 with open(os.path.join(root,'International-Education-WebXR-V2','source','assets','right-turn-motion.json'),'w') as f:json.dump({'duration':(last-first)/30,'headings':heading_samples},f)
 print('RETARGETED',label,'mapped bones',count,'frames',last-first+1)
 target.animation_data.action=None
 track=target.animation_data.nla_tracks.new();track.name=label;track.mute=True
 track.strips.new(label,0,action)
 for obj in imported:bpy.data.objects.remove(obj,do_unlink=True)
 bpy.data.actions.remove(source_action,do_unlink=True)
# Export only the retargeted skeleton/clip: reuse the existing advisor model unchanged.
bpy.context.scene.render.fps=30
bpy.context.scene.frame_set(0)
for bone in target.pose.bones:bone.rotation_quaternion=Quaternion()
bpy.ops.object.select_all(action='DESELECT')
target.select_set(True)
bpy.context.view_layer.objects.active=target
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'International-Education-WebXR-V2','source','assets','advisor-right-turn.glb'),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True)

