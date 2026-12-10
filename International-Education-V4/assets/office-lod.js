// Desktop can enter immediately. VR waits for the worker-built hierarchy before using its budget.
export async function showOffice(scene,splat,status){
 await splat.initialized;scene.add(splat);status.hidden=true;
 splat.lodPreparation=new Promise((resolve,reject)=>setTimeout(()=>{splat.createLodSplats({quality:false}).then(resolve,reject)},100));
 // Attach a handler immediately; the caller reports VR preparation failure.
 splat.lodPreparation.catch(error=>console.warn('VR office detail preparation failed',error));
}
