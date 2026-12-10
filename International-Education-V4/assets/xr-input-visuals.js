import {Group} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {XRHandModelFactory} from 'three/addons/webxr/XRHandModelFactory.js';

function disposeModel(root){const resources=new Set();root.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(const material of (Array.isArray(o.material)?o.material:[o.material])){if(!material)continue;resources.add(material);for(const value of Object.values(material))if(value?.isTexture)resources.add(value)}});resources.forEach(r=>r.dispose())}
// A factory event proxy keeps reconnect listeners and late model loads scoped
// to one input-source lifetime, rather than accumulating on tracked XR groups.
export function createXRInputVisuals({renderer,rig}){
 const slots=[0,1].map(index=>{
  const ray=renderer.xr.getController(index),grip=renderer.xr.getControllerGrip(index),hand=renderer.xr.getHand(index);rig.add(grip,hand);let active=null;
  function clear(){if(!active)return;const old=active;active=null;old.live=false;old.model.removeFromParent();disposeModel(old.model);old.proxy.dispatchEvent({type:'disconnected',data:old.source});old.model.clear()}
  hand.addEventListener('connected',event=>{clear();const source=event.data;if(!source.hand)return;
   const current={source,live:true,proxy:new Group(),model:null};active=current;
   class SourceLoader extends GLTFLoader{load(url,onLoad,onProgress,onError){if(!current.live)return;return super.load(url,gltf=>{if(current.live){gltf.scene.traverse(o=>{if(o.isMesh){o.renderOrder=1600;for(const m of Array.isArray(o.material)?o.material:[o.material]){m.transparent=true;m.depthTest=true;m.depthWrite=true}}});onLoad(gltf);}else disposeModel(gltf.scene)},onProgress,error=>{if(current.live){console.warn('XR input model could not load:',url,error)}})}}
   const loader=new SourceLoader();if(source.hand){loader.setPath(new URL('./xr-profiles/generic-hand/',import.meta.url).href);current.proxy.joints=hand.joints;const factory=new XRHandModelFactory(loader);current.model=factory.createHandModel(current.proxy,'mesh');hand.add(current.model)}
   current.model.name='Tracked '+source.handedness+' hand';current.model.visible=false;current.proxy.dispatchEvent({type:'connected',data:source});
  });hand.addEventListener('disconnected',clear);
  return {clear,update(enabled=true){if(!active)return;const tracked=active.source.hand?hand.visible&&(hand.joints.wrist?.visible||hand.joints['index-finger-tip']?.visible):grip.visible;active.model.visible=enabled&&renderer.xr.isPresenting&&!!tracked}};
 });
 renderer.xr.addEventListener('sessionend',()=>slots.forEach(s=>s.clear()));
 return {update(enabled=true){slots.forEach(s=>s.update(enabled))}};
}
