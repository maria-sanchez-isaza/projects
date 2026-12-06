// Show the decoded office immediately; fast LOD preparation must never gate entry.
export async function showOffice(scene,splat,status){
 await splat.initialized;
 scene.add(splat);
 status.hidden=true;
 // Give the browser an opportunity to paint before preparing the hierarchy.
 setTimeout(()=>{splat.createLodSplats({quality:false}).catch(error=>{
  console.warn('Fast office LOD preparation failed; the original scan remains visible.',error);
 })},100);
}
