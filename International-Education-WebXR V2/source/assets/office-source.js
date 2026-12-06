// Transport decompression only: the PLY payload reaches Spark byte-for-byte unchanged.
export async function loadOfficeSource(env,onProgress){
 if(env.encoding!=='ply-gzip-parts')return {url:env.asset,onProgress};
 if(typeof DecompressionStream==='undefined')throw Error('This browser needs gzip DecompressionStream support. Please update the browser.');
 const response=await fetch(env.asset,{cache:'no-cache'});if(!response.ok)throw Error('Office manifest unavailable');const manifest=await response.json();if(manifest.format!=='ply-gzip-parts'||!manifest.parts?.length)throw Error('Invalid office manifest');
 const abort=new AbortController();let index=0,reader=null,loaded=0;
 const compressed=new ReadableStream({async pull(controller){while(true){if(!reader){if(index>=manifest.parts.length){controller.close();return}const part=manifest.parts[index++];const result=await fetch(part.url,{signal:abort.signal});if(!result.ok||!result.body)throw Error('Unable to download office part '+index);reader=result.body.getReader()}const {done,value}=await reader.read();if(done){reader.releaseLock();reader=null;continue}loaded+=value.byteLength;onProgress({lengthComputable:true,loaded,total:manifest.compressedBytes});controller.enqueue(value);return}},async cancel(){abort.abort();await reader?.cancel()}});
 return {stream:compressed.pipeThrough(new DecompressionStream('gzip')),streamLength:manifest.sourceBytes,fileType:'ply',fileName:'office.ply'};
}
