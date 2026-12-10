// VR-only render policy and opt-in development instrumentation.
export const VR_DEFAULTS={scale:.9,foveation:1,targetHz:72};
export function vrOptions(search=''){
 const q=new URLSearchParams(search),enabled=q.get('vrPerf')==='1',scale=Number(q.get('vrScale')),f=Number(q.get('vrFoveation'));
 return {enabled,scale:enabled&&[1,.9,.85,.8].includes(scale)?scale:VR_DEFAULTS.scale,foveation:enabled&&q.has('vrFoveation')&&[0,.5,1].includes(f)?f:VR_DEFAULTS.foveation,mode:enabled?q.get('vrMode')||'full':'full',freeze:enabled&&q.get('vrFreeze')==='1'};
}
export function summarize(rows,hz=72){
 const v=rows.map(r=>r.interval).filter(n=>n>0).sort((a,b)=>a-b),avg=a=>a.reduce((s,n)=>s+n,0)/(a.length||1),p=n=>v[Math.min(v.length-1,Math.floor(v.length*n))]||0;
 return {samples:v.length,fps:v.length?1000/avg(v):0,frameMs:avg(v),p95Ms:p(.95),p99Ms:p(.99),spikes:v.filter(n=>n>1500/hz).length,cpuMs:avg(rows.map(r=>r.cpu)),gpuMs:rows.some(r=>r.gpu!=null)?avg(rows.filter(r=>r.gpu!=null).map(r=>r.gpu)):null};
}
export function createVRPerformance({renderer,spark}){
 const options=vrOptions(location.search),rows=[];let last=0,start=0,gpu=null,query=null,queryActive=false,interval=0;
 const gl=renderer.getContext(),ext=options.enabled?gl.getExtension('EXT_disjoint_timer_query_webgl2'):null;
 function report(){const layer=renderer.xr.getBaseLayer?.();return {...summarize(rows,renderer.xr.getSession()?.frameRate||72),...options,refreshHz:renderer.xr.getSession()?.frameRate,activeSplats:spark.visible===false?0:spark.activeSplats,cachedActiveSplats:spark.activeSplats,targetSplats:spark.lodSplatCount,framebuffer:layer?{width:layer.framebufferWidth,height:layer.framebufferHeight}:null,gpuScope:'Scene passes only; excludes asynchronous Spark preparation and compositor'};}
 if(options.enabled){window.__vrPerf={options,report,reset(){rows.length=0;last=0},download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({summary:report(),rows},null,2)],{type:'application/json'}));a.download='vr-performance.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}};renderer.xr.addEventListener('sessionend',()=>{console.table(report());const b=document.createElement('button');b.textContent='Download VR performance report';b.style.cssText='position:fixed;top:8px;right:8px;z-index:9999';b.onclick=()=>window.__vrPerf.download();document.body.append(b)})}
 return {options,prepare(){renderer.xr.setFramebufferScaleFactor(options.scale)},async session(session){renderer.xr.setFoveation(options.foveation);last=0;rows.length=0;try{if(Array.from(session.supportedFrameRates||[]).includes(72))await session.updateTargetFrameRate(72)}catch(e){console.warn('72 Hz unavailable',e)}},
 begin(t){if(!options.enabled||!renderer.xr.isPresenting)return;start=performance.now();const disjoint=ext&&gl.getParameter(ext.GPU_DISJOINT_EXT);if(query&&gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){gpu=disjoint?null:gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6;gl.deleteQuery(query);query=null}if(disjoint)gpu=null;interval=last?t-last:0;last=t},
 gpuBegin(){if(!options.enabled||!renderer.xr.isPresenting||!ext||query)return;query=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,query);queryActive=true},
 end(){if(!options.enabled||!renderer.xr.isPresenting)return;if(queryActive){gl.endQuery(ext.TIME_ELAPSED_EXT);queryActive=false}if(interval>0){if(rows.length>=21600)rows.shift();rows.push({interval,cpu:performance.now()-start,gpu});gpu=null}}
 };
}
