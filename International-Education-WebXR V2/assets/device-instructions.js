// Immersive WebXR capability takes precedence over browser/device heuristics.
export async function detectInstructionDevice(nav,secure,matchMedia=()=>({matches:false})){
 const touchOnly=(nav.maxTouchPoints||0)>0&&matchMedia('(pointer: coarse)').matches&&matchMedia('(hover: none)').matches;
 const mobile=nav.userAgentData?.mobile===true||touchOnly||/Mobi|Android|iPhone|iPad|iPod/i.test(nav.userAgent||'');
 const fallback=mobile?'mobile':'desktop';
 if(!secure)return {mode:fallback,vrSupported:false,message:'VR requires HTTPS or localhost. Use Start Experience in this browser.'};
 if(!nav.xr?.isSessionSupported)return {mode:fallback,vrSupported:false,message:'Start Experience opens the office in this browser.'};
 try{const supported=await nav.xr.isSessionSupported('immersive-vr');return {mode:supported?'vr':fallback,vrSupported:!!supported,message:supported?'Enter VR, or choose Start Experience for regular browser mode.':'Start Experience opens the office in this browser.'}}
 catch{return {mode:fallback,vrSupported:false,message:'VR availability could not be checked. You can use Start Experience.'}}
}
