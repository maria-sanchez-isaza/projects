import * as T from 'three';
// Saved viewpoints only: no avatar tracking or calculated camera framing.
export function createEntranceFocus({rig,renderer,getView,setView,getReducedMotion=()=>false,onBegin=()=>{}}){
 let motion=null;
 function exact(v){rig.position.fromArray(v.position);rig.rotation.set(0,0,0);setView(T.MathUtils.degToRad(v.rotationY),T.MathUtils.degToRad(v.rotationX||0))}
 function finish(){const m=motion;if(!m)return;motion=null;exact(m.view);m.done()}
 return {get active(){return !!motion},cancel(){motion=null},start(view,done=()=>{}){
  if(renderer.xr.isPresenting){done();return}if(!view){done();return}
  const from=getView(),yaw=T.MathUtils.degToRad(view.rotationY);motion={view:structuredClone(view),from:rig.position.clone(),yaw:from.yaw,pitch:from.pitch,delta:Math.atan2(Math.sin(yaw-from.yaw),Math.cos(yaw-from.yaw)),time:0,done};onBegin();if(getReducedMotion())finish();
 },update(dt){if(!motion)return;if(renderer.xr.isPresenting){const done=motion.done;motion=null;done();return}if(getReducedMotion()){finish();return}
  const m=motion;m.time+=dt;const t=T.MathUtils.clamp((m.time-.3)/1.8,0,1),ease=t*t*t*(t*(t*6-15)+10);rig.position.lerpVectors(m.from,new T.Vector3(...m.view.position),ease);setView(m.yaw+m.delta*ease,T.MathUtils.lerp(m.pitch,T.MathUtils.degToRad(m.view.rotationX||0),ease));if(t===1)finish();
 }};
}
