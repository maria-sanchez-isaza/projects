// Browser instructions are universal. Only a positive immersive WebXR check adds VR options.
export async function detectInstructionDevice(nav,secure){
 if(!secure)return {mode:'browser',vrSupported:false,message:'Start Experience opens browser mode. VR requires HTTPS or localhost.'};
 if(!nav.xr?.isSessionSupported)return {mode:'browser',vrSupported:false,message:'Start Experience opens the office in this browser.'};
 try{const supported=await nav.xr.isSessionSupported('immersive-vr');return {mode:supported?'browser-vr':'browser',vrSupported:!!supported,message:supported?'VR requires hand tracking. Enable it in Quest settings and put down controllers after entering. Start Experience opens regular browser mode.':'Start Experience opens the office in this browser.'}}
 catch{return {mode:'browser',vrSupported:false,message:'VR availability could not be checked. You can use Start Experience.'}}
}
