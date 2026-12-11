// Quest browser only: no WebGL imports until the Enter VR gesture.
export function isQuestBrowser(ua){return /OculusBrowser|Quest\s*[23Pro]/i.test(ua)}
const $=id=>document.getElementById(id);
if(!isQuestBrowser(navigator.userAgent)){import('./app.js')}else{
 document.querySelectorAll('[data-device]').forEach(el=>el.hidden=el.dataset.device!=='vr');$('startExperience').hidden=true;$('openingProgress').hidden=true;$('openingStatus').textContent='Enter VR to load the office and begin.';
 const button=$('openingVR');button.hidden=false;button.disabled=true;button.textContent='Enter VR';$('vrAvailability').textContent='Checking immersive VR support…';
 if(!navigator.xr)$('vrAvailability').textContent='WebXR is unavailable. Use a current Quest Browser over HTTPS.';
 navigator.xr?.isSessionSupported('immersive-vr').then(s=>{button.disabled=!s;$('vrAvailability').textContent=s?'Use hand tracking to press buttons inside VR.':'Immersive VR is unavailable. Check browser permissions.'}).catch(e=>{$('vrAvailability').textContent=e.message});
 button.onclick=async()=>{button.disabled=true;let session;try{session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['hand-tracking','local-floor'],optionalFeatures:['bounded-floor']});window.__questEntrySession=session;await import('./app.js')}catch(e){if(session)await session.end().catch(()=>{});button.disabled=false;$('retryLoading').hidden=false;$('openingStatus').textContent='VR could not start. Please try again.';$('vrAvailability').textContent=e.message}};
}
