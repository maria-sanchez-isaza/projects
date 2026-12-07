import * as T from 'three';
export function createReceptionButton({scene,getPositions,onPress=()=>true}){
 const mesh=new T.Mesh(new T.SphereGeometry(.10,24,16),new T.MeshBasicMaterial({color:0xc83232}));mesh.name='Reception button';scene.add(mesh);let signature='',feedback=0;
 return {entry:{key:'receptionButton',label:'Reception button',object:mesh,eyeOffset:0},select(ray){if(!mesh.visible)return false;mesh.updateWorldMatrix(true,false);if(!ray.intersectObject(mesh).length)return false;if(onPress()===false)return true;feedback=.7;mesh.material.color.set(0x43a778);return true},update(dt){const p=getPositions().receptionButton;if(p){const sig=JSON.stringify(p);if(sig!==signature){signature=sig;mesh.position.fromArray(p.position);mesh.rotation.set(...(p.rotation||[0,p.rotationY,0]).map(T.MathUtils.degToRad));mesh.scale.fromArray(p.scale||[1,1,1])}}mesh.visible=!!p;if(feedback>0){feedback-=dt;if(feedback<=0)mesh.material.color.set(0xc83232)}}};
}
