import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export function createReceptionButton({scene,getPositions,onPress=()=>true}){
 // The saved editor transform belongs to this stable parent; only the cap animates.
 const root=new T.Group();root.name='Reception button';scene.add(root);let signature='',cap=null,restY=0,time=null;
 const ready=new GLTFLoader().loadAsync('./assets/button_round_flat.glb').then(g=>{
  const visual=g.scene;visual.updateMatrixWorld(true);const box=new T.Box3().setFromObject(visual),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),factor=.2/Math.max(size.x,size.z);
  const fit=new T.Group();fit.scale.setScalar(factor);fit.position.copy(center).multiplyScalar(-factor);fit.add(visual);root.add(fit);
  cap=visual.getObjectByName('Button_Cyrcle_1_Button');if(!cap)throw Error('Reception button cap is missing');restY=cap.position.y;
 });
 function press(){if(!cap||time!==null)return false;if(onPress()===false)return false;time=0;return true}
 return {ready,press,entry:{key:'receptionButton',label:'Reception button',object:root,eyeOffset:0},select(ray){if(!root.visible)return false;root.updateWorldMatrix(true,false);if(!ray.intersectObject(root,true).length)return false;press();return true},update(dt){
  const p=getPositions().receptionButton;if(p){const sig=JSON.stringify(p);if(sig!==signature){signature=sig;root.position.fromArray(p.position);root.rotation.set(...(p.rotation||[0,p.rotationY,0]).map(T.MathUtils.degToRad));root.scale.fromArray(p.scale||[1,1,1])}}root.visible=!!p;
  if(time!==null){time=Math.min(.26,time+dt);const t=time/.26;cap.position.y=restY-4*Math.sin(Math.PI*t)**2;if(time===.26){cap.position.y=restY;time=null}}
 }};
}
