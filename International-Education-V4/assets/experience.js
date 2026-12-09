import {createQuestionSystem} from './question-system.js';
import {groundedPathPoints} from './path-data.js';
import {curvedRoute,pathPose} from './path-editor.js';
import {createReceptionButton} from './reception-button.js';
import {createXRInputVisuals} from './xr-input-visuals.js';
import {createAdvisorSpeech} from './advisor-speech.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export function createExperience({scene,camera,renderer,rig,getPositions,getScene=()=>({}),transitionToOffice=()=>false,resetViewpoint=transitionToOffice,preloadAudio=async()=>new Map(),isCameraMoving=()=>false,setYaw,focusEntrance=(target,done)=>done(),focusFollow=()=>{},isTeleportAiming=()=>false,tryHotspot=()=>false}){
 const reception=createReceptionButton({scene,getPositions,onPress:beginReception});
 let questions=null,answerFeedback='',selectedAnswer=null;
 function answerQuestion(index){if(state!=='question')return;const result=questions.answer(index);selectedAnswer={index,correct:result.correct};answerFeedback=result.text;play(result.audio,result.correct?'correct':'incorrect',result.after)}
 function progress(){return receptionStage==='office'?questions?.progress||'':''}

 const appointmentGroup=new T.Group();appointmentGroup.name='Appointment panel';appointmentGroup.visible=false;scene.add(appointmentGroup);const welcomeGroup=new T.Group();welcomeGroup.name='Welcome panel';welcomeGroup.visible=false;scene.add(welcomeGroup);let entranceCueTime=0,entranceCueTarget=new T.Vector3();let active=true,vrInstructions=false,vrHelpPlaced=false;let editing=false,editingPanel='questionPanel';const group=new T.Group();scene.add(group);group.visible=false;let receptionStage='waiting',routeMotion=null,receptionJourney=null,dialogueTimer=0,routeSignature='',needsRouteReset=true,editorPose=null,previewWalking=false,stopTurn=null,introBusy=false,introError='',officePlaced=false,turnMotion=null,resetting=false,flowGeneration=0;let hoveredAction=-1,pressFlash=0;let mixer,advisor,ready=false,state='loading',buttons=[],speech=null,error='',placed=false,activated=false,focusedAction=-1,controlTitle='',controlMessage='';
 scene.add(new T.HemisphereLight(0xffffff,0x777777,2));const light=new T.DirectionalLight(0xffffff,2);light.position.set(-2,5,2);scene.add(light);
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=780;const ctx=canvas.getContext('2d');let texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(1.5,1),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,depthTest:false,alphaTest:.01,side:T.FrontSide}));mesh.renderOrder=1000;group.add(mesh);
 const heading={arrival:'Welcome to International Education!',loading:'Loading advisor…',start:'International Education',welcome:'Welcome',question:'Question',next:'Next question',incorrect:'Try again',correct:'That’s correct!',done:'Congratulations!',officeIntro:'Welcome to advising',appointment:'Welcome',yes:'Welcome in',no:'Appointments'};
 const flowStages=Object.freeze({waiting:'lobbyWelcome',entranceFocus:'advisorApproaching',approach:'advisorApproaching',lobbyTurning:'advisorApproaching',lobbyPause:'advisorApproaching',appointment:'appointmentQuestion',yes:'appointmentResponse',no:'appointmentResponse',returnTurning:'transitionToOffice',returnWalking:'transitionToOffice',transition:'transitionToOffice',awaitingTransition:'transitionToOffice',officeTurning:'officeIntroduction',officePause:'officeIntroduction',officeIntro:'officeIntroduction',retryingOffice:'officeIntroduction'});
 function phase(){return receptionStage==='office'?(state==='done'?'activityCompletion':'cptQuestionFeedback'):flowStages[receptionStage]}
 const helpCanvas=document.createElement('canvas');helpCanvas.width=1024;helpCanvas.height=640;const helpCtx=helpCanvas.getContext('2d');helpCtx.fillStyle='#f8fafb';helpCtx.beginPath();helpCtx.roundRect(0,0,1024,640,28);helpCtx.fill();helpCtx.fillStyle='#003f77';helpCtx.font='bold 54px Arial';helpCtx.fillText('Using your controllers',55,90);helpCtx.fillStyle='#172c40';helpCtx.font='38px Arial';helpCtx.fillText('Point at buttons and objects.',55,205);helpCtx.fillText('Press the trigger to select.',55,270);helpCtx.fillText('Left stick: move. Right stick: turn.',55,355);helpCtx.fillStyle='#003f77';helpCtx.beginPath();helpCtx.roundRect(45,470,934,125,62);helpCtx.fill();helpCtx.fillStyle='white';helpCtx.font='bold 40px Arial';helpCtx.fillText('Begin experience',310,550);const helpTexture=new T.CanvasTexture(helpCanvas);helpTexture.colorSpace=T.SRGBColorSpace;const vrHelp=new T.Mesh(new T.PlaneGeometry(1.35,.844),new T.MeshBasicMaterial({map:helpTexture,transparent:true,alphaTest:.01,depthTest:false,depthWrite:false}));vrHelp.name='VR instructions';vrHelp.renderOrder=1200;vrHelp.visible=false;scene.add(vrHelp);
 function updateVRHelp(){vrHelp.visible=active&&vrInstructions;if(!vrHelp.visible)return;if(!vrHelpPlaced){const q=(renderer.xr.getCamera?renderer.xr.getCamera(camera):camera).getWorldQuaternion(new T.Quaternion());vrHelp.position.set(0,-.05,-1.65).applyQuaternion(q).add(eye);vrHelpPlaced=true}vrHelp.rotation.set(0,Math.atan2(eye.x-vrHelp.position.x,eye.z-vrHelp.position.z),0)}
 // A short, head-relative direction cue in VR; never rotates or moves the headset.
 const entranceCue=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(),.2,0xe8edf2,.07,.055);entranceCue.name='Advisor entrance cue';entranceCue.visible=false;for(const part of [entranceCue.line,entranceCue.cone]){part.material.depthTest=false;part.material.depthWrite=false;part.renderOrder=1200}scene.add(entranceCue);
 function updateEntranceCue(dt){
  entranceCueTime=Math.max(0,entranceCueTime-dt);entranceCue.visible=active&&!editing&&!vrInstructions&&!!renderer.xr.isPresenting&&entranceCueTime>0;if(!entranceCue.visible)return;
  const view=renderer.xr.getCamera?renderer.xr.getCamera(camera):camera,q=view.getWorldQuaternion(new T.Quaternion()),forward=new T.Vector3(0,0,-1).applyQuaternion(q),right=new T.Vector3(1,0,0).applyQuaternion(q),up=new T.Vector3(0,1,0).applyQuaternion(q),toward=entranceCueTarget.clone().sub(eye);toward.y=0;toward.normalize();
  entranceCue.position.copy(eye).addScaledVector(forward,1.1).addScaledVector(up,-.38);
  const direction=right.clone().multiplyScalar(toward.dot(right)).addScaledVector(up,toward.dot(forward));if(direction.lengthSq()<.001)direction.copy(up);entranceCue.setDirection(direction.normalize());
 }
 function retryAppointment(){if(receptionStage!=='no'||resetting)return;stop();introBusy=false;introError='';receptionStage='appointment';draw()}
 function clearInteraction(){++flowGeneration;stop();speech.reset();stopTurn=null;routeMotion=null;receptionJourney=null;dialogueTimer=0;introBusy=false;introError='';error='';lastFile=lastDuring=lastAfter=undefined;needsRouteReset=false;editorPose=null;previewWalking=false}
 function home(){if(!ready||editing||resetting)return false;clearInteraction();questions.reset();selectedAnswer=null;answerFeedback='';resetting=true;active=true;state='start';receptionStage='homing';const generation=flowGeneration;const finish=()=>{if(generation!==flowGeneration)return;resetting=false;needsRouteReset=true;draw()};if(!resetViewpoint(getPositions().playerStart,finish))finish();return true}
 function homeAction(){return {label:'Home',role:'home',action:home}}
 function retryActivity(){
  if(!ready||editing||resetting||receptionStage!=='office'||state!=='done')return false;
  resetting=true;questions.reset();selectedAnswer=null;answerFeedback='';clearInteraction();const generation=flowGeneration;receptionStage='retryingOffice';state='start';group.visible=false;
  const finish=()=>{if(generation!==flowGeneration)return;resetting=false;restorePanel();startIntroduction('officeIntro')};
  const accepted=resetViewpoint(getPositions().officeViewpoint,finish,restorePanel);if(!accepted)finish();draw();return true;
 }
 function wrap(text,x,y,width,size=38){ctx.font=`${size}px Arial`;let line='';for(const word of text.split(' ')){let next=line+word+' ';if(ctx.measureText(next).width>width){ctx.fillText(line,x,y);y+=size*1.25;line=word+' '}else line=next}ctx.fillText(line,x,y);return y+size*1.25}
 function draw(){
 // Measure first, then draw the same rows. Pixel size maps to a constant world width.
 const rows=[];let y=185;buttons=[];
 const text=(value,size=38,bold=false,highlightRed=false)=>{ctx.font=(bold?'bold ':'')+size+'px Arial';let lines=[],line='';for(const word of value.split(' ')){const next=line?line+' '+word:word;if(ctx.measureText(next).width>1090&&line){lines.push(line);line=word}else line=next}if(line)lines.push(line);rows.push({type:'text',lines,y,size,bold,highlightRed});y+=lines.length*size*1.25+25};
 const button=(label,action)=>{ctx.font='bold 32px Arial';const words=label.split(' ');let lines=[],line='';for(const word of words){const next=line?line+' '+word:word;if(ctx.measureText(next).width>1020&&line){lines.push(line);line=word}else line=next}if(line)lines.push(line);const height=Math.max(100,lines.length*40+40);rows.push({type:'button',lines,y,height,index:buttons.length});const actionStage=receptionStage,actionState=state;buttons.push({label,y,height,action:()=>{if(receptionStage!==actionStage||state!==actionState)return;action()},disabled:false});y+=height+20};
 if((!editing&&receptionStage==='waiting')||(editing&&editingPanel==='welcomePanel')){text("In this experience, you'll meet with an international student advisor and explore different topics related to studying at Bellevue College.",38);text('Press the red button on the table to get started.',40,true,true)}else if(dialogueActive()||(editing&&editingPanel==='appointmentPanel')){
 if((editing&&editingPanel==='appointmentPanel')||receptionStage==='appointment'){text(introductions.appointment.text,42);button('Yes',()=>{if(receptionStage!=='appointment')return;dialogueTimer=Infinity;startIntroduction('yes')});button('No',()=>{if(receptionStage!=='appointment')return;stop();introBusy=false;introError='';receptionStage='no';draw()})}
 if(receptionStage==='officeIntro'){text(introductions.officeIntro.text,38);button('Start',()=>{stop();introBusy=false;introError='';receptionStage='office';state='question';draw()})}
 if(introError){text(introError,30);button('Replay introduction',()=>startIntroduction(receptionStage))}
 if(receptionStage==='yes'){text('Great! Welcome in. Follow me.',42);if(!introBusy&&!introError)button('Continue to office',beginReturnWalk)}
 if(receptionStage==='no'){text("No problem! You'll need to schedule an appointment before meeting with an advisor.",42);button('Try Again',retryAppointment)}
 }else{
 if(state==='start'){text('Meet your advisor and practice one internship question.');button('Start Experience',()=>play('WelcomeAudio.mp3','welcome','question'))}
 if(['question','incorrect','correct','next','done'].includes(state)){text(questions.current.text,42);questions.current.answers.forEach((label,i)=>{button(label,()=>answerQuestion(i));const b=buttons.at(-1);b.disabled=state!=='question';if(selectedAnswer?.index===i){b.selected=true;b.correct=selectedAnswer.correct}})}
 if(state==='welcome')text('Please listen to your advisor’s welcome.');
 if(state==='incorrect')text(answerFeedback);
 if(state==='correct')text(answerFeedback);
 if(state==='next'){text(answerFeedback);button('Next question',()=>{questions.next();selectedAnswer=null;answerFeedback='';state='question';draw()})}
 if(state==='done'){text('You completed the activity.');button('Try Again',retryActivity)}
 if(error){text(error,30);button('Retry audio',()=>play(lastFile,lastDuring,lastAfter))}
 }
 const height=Math.ceil(y+30);if(canvas.height!==height){canvas.height=height;texture.dispose();texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;mesh.material.map=texture;mesh.material.needsUpdate=true}ctx.clearRect(0,0,1200,height);ctx.fillStyle='rgba(248,250,251,1)';ctx.beginPath();ctx.roundRect(0,0,1200,height,32);ctx.fill();ctx.fillStyle='#003f77';ctx.font='bold 26px Arial';ctx.fillText('BELLEVUE COLLEGE · INTERNATIONAL EDUCATION',55,65);ctx.fillStyle='#003f77';ctx.font='bold 52px Arial';ctx.fillText(heading[((!editing&&receptionStage==='waiting')||(editing&&editingPanel==='welcomePanel'))?'arrival':editing&&editingPanel==='appointmentPanel'?'appointment':dialogueActive()?receptionStage:state],55,145);
 for(const row of rows){if(row.type==='text'){ctx.fillStyle='#172c40';ctx.font=(row.bold?'bold ':'')+row.size+'px Arial';row.lines.forEach((line,i)=>{const y=row.y+row.size+i*row.size*1.25;if(!row.highlightRed){ctx.fillStyle='#172c40';ctx.fillText(line,55,y);return}let x=55;for(const part of line.split(/(\bred\b)/)){ctx.fillStyle=part==='red'?'#c83232':'#172c40';ctx.fillText(part,x,y);x+=ctx.measureText(part).width}})}else{ctx.fillStyle=introBusy?'#5c7185':row.index===hoveredAction&&!buttons[row.index]?.disabled?'#195c94':'#003f77';ctx.beginPath();ctx.roundRect(45,row.y,1110,row.height,50);ctx.fill();ctx.fillStyle='white';ctx.font='bold 32px Arial';row.lines.forEach((line,i)=>ctx.fillText(line,78,row.y+(row.height-row.lines.length*40)/2+32+i*40))}}
 controlTitle=heading[((!editing&&receptionStage==='waiting')||(editing&&editingPanel==='welcomePanel'))?'arrival':editing&&editingPanel==='appointmentPanel'?'appointment':dialogueActive()?receptionStage:state];controlMessage=rows.filter(row=>row.type==='text').map(row=>row.lines.join(' ')).join(' ');if(focusedAction>=0&&buttons[focusedAction]){const b=buttons[focusedAction];ctx.strokeStyle='#d47b00';ctx.lineWidth=7;ctx.strokeRect?.(49,b.y+4,1102,b.height-8)}mesh.scale.y=height/1200*1.5;texture.needsUpdate=true;
 }
 let lastFile,lastDuring,lastAfter;function stop(){speech?.stop()}
 function play(file,during,after){if(!speech)return;lastFile=file;lastDuring=during;lastAfter=after;error='';state=during;draw();speech.play('./assets/'+file,()=>{state=after;if(after==='question'){selectedAnswer=null;answerFeedback=''}draw()},e=>{console.warn(e);error='Audio could not play. Select Retry audio to continue.';draw()})}
 const introductions={
  yes:{file:'Follow.mp3',text:'Great! Welcome in. Follow me.'},
  appointment:{file:'LobbyIntro.mp3',text:'Hi there! Welcome to the International Education office. Do you have an appointment with an advisor today?'},
  officeIntro:{file:'OfficeIntro.mp3',text:"Thanks for coming in! I understand you have some questions about Curricular Practical Training. Let's go through a few common situations together so you know what to do."}
 };
 function startIntroduction(stage){receptionStage=stage;introBusy=true;introError='';if(stage==='officeIntro')restorePanel();draw();speech.play('./assets/'+introductions[stage].file,()=>{introBusy=false;if(stage==='yes')dialogueTimer=.35;draw()},e=>{console.warn(e);introBusy=false;introError='Audio could not play. Select Replay introduction.';draw()})}
 // Reception uses saved routes and the same panel, rays and button layout as CPT.
 function dialogueActive(){return ['appointment','yes','no','officeIntro'].includes(receptionStage)}
 function receptionBusy(){return dialogueActive()||!!routeMotion}
 function approachRoute(){const paths=(getScene()?.paths||[]).filter(p=>p.character==='advisor');return paths.find(p=>p.role==='reception')||paths.find(p=>!p.role)}
 function validRoute(p){return p&&p.waypoints.length>=2&&p.speed>0&&p.waypoints.some((v,i)=>i&&v.some((n,j)=>Math.abs(n-p.waypoints[0][j])>.001))}
 function restorePanel(){if(ready){const entry=entries().find(e=>e.key==='questionPanel');apply(entry,original(entry,getPositions()))}}
 function placeWelcomePanel(){const entry=entries().find(e=>e.key==='welcomePanel');apply(entry,original(entry,getPositions()))}
 function faceStudent(){stopTurn={from:advisor.quaternion.clone(),to:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(eye.x-advisor.position.x,eye.z-advisor.position.z)),time:0}}
 function showAppointment(){receptionStage='lobbyTurning';const fromYaw=advisor.rotation.y,toYaw=Math.atan2(eye.x-advisor.position.x,eye.z-advisor.position.z),delta=Math.atan2(Math.sin(toYaw-fromYaw),Math.cos(toYaw-fromYaw));stopTurn={animated:true,name:'LeftTurn',fromYaw,delta,time:0,duration:speech.playTurn('LeftTurn')}}
 function walk(points,speed,arrived){stopTurn=null;const route=points.map(p=>[...p]);if(advisor.position.distanceTo(new T.Vector3(...route[0]))>.02)route.unshift(advisor.position.toArray());routeMotion={points:route,speed,distance:0,length:curvedRoute(route).lengths.at(-1),arrived};advisor.visible=true;speech.setWalking(true)}
 function getPathPoints(path){
  if(path.character!=='advisor')return path.waypoints.map(p=>[...p]);
  const p=getPositions(),saved=p.AvisorPosition||p.advisor||p['Advisor Position'];
  return groundedPathPoints(path,saved.position[1]-1.6);
 }
 function activateReception(){return reception.press()}
 function beginReception(){
  if(!ready||editing||receptionStage!=='waiting'||['welcome','incorrect','correct'].includes(state))return false;
  speech.unlock().catch(console.warn);const path=approachRoute();if(!validRoute(path)){console.warn('Save a reception journey with Start, Waypoint 1 (reception), and End (office).');return false}
  receptionJourney={points:getPathPoints(path),speed:path.speed};
  restorePanel();group.visible=false;receptionStage='entranceFocus';draw();
  entranceCueTarget.fromArray(receptionJourney.points[0]);entranceCueTime=renderer.xr.isPresenting?3:0;
  receptionStage='approach';walk(receptionJourney.points.slice(),receptionJourney.speed,showAppointment);focusEntrance(getPositions().advisorViewpoint,()=>{});return true;
 }
 function beginReturnWalk(){
  const reverse=receptionJourney.points.slice().reverse(),pose=pathPose(reverse,0);
  receptionStage='returnTurning';restorePanel();group.visible=false;draw();
  const fromYaw=advisor.rotation.y,toYaw=Math.atan2(pose.direction.x,pose.direction.z);let delta=Math.atan2(Math.sin(toYaw-fromYaw),Math.cos(toYaw-fromYaw));if(delta>0.001)delta-=Math.PI*2;
  stopTurn={animated:true,fromYaw,delta,time:0,duration:speech.playTurn()};
 }
 function returnToOffice(early=false){
  if(receptionStage==='transition'||officePlaced)return;
  if(!early&&isCameraMoving()){receptionStage='awaitingTransition';return}
  receptionStage='transition';restorePanel();draw();
  const view=getPositions().officeViewpoint;
  const accepted=transitionToOffice(view,()=>{receptionStage='officeTurning';faceStudent()},()=>{routeMotion=null;const entry=entries().find(e=>e.character==='advisor');apply(entry,original(entry,getPositions()));advisor.visible=true;officePlaced=true;speech.setWalking(false)});
  if(!accepted){receptionStage='awaitingTransition'}
 }
 function updateReception(dt){
  if(resetting)return;
  if(needsRouteReset){needsRouteReset=false;speech.cancelTurn();stop();introBusy=false;introError='';officePlaced=false;stopTurn=null;routeMotion=null;receptionJourney=null;dialogueTimer=0;receptionStage='waiting';speech.setWalking(false);restorePanel();const p=approachRoute();if(validRoute(p)){const pose=pathPose(getPathPoints(p),0);advisor.position.copy(pose.position);advisor.rotation.set(0,Math.atan2(pose.direction.x,pose.direction.z),0)}draw()}
  if(stopTurn){const turn=stopTurn;turn.time+=dt;const t=Math.min(1,turn.time/(turn.animated?turn.duration:.85));if(turn.animated){const samples=turnMotion[turn.name||'RightTurn'].headings,index=t*(samples.length-1),i=Math.min(samples.length-2,Math.floor(index)),heading=T.MathUtils.lerp(samples[i],samples[i+1],index-i),span=samples[samples.length-1]-samples[0],progress=Math.abs(span)>.001?T.MathUtils.clamp((heading-samples[0])/span,0,1):t;advisor.rotation.set(0,turn.fromYaw+turn.delta*progress,0)}else{const ease=t*t*(3-2*t);advisor.quaternion.slerpQuaternions(turn.from,turn.to,ease)}if(t===1){stopTurn=null;if(receptionStage==='returnTurning'){receptionStage='returnWalking';focusFollow();walk(receptionJourney.points.slice().reverse(),receptionJourney.speed,returnToOffice)}else if(receptionStage==='officeTurning'){receptionStage='officePause';dialogueTimer=.5}else if(receptionStage==='lobbyTurning'){speech.cancelTurn();receptionStage='lobbyPause';dialogueTimer=.5}}}
  if(['lobbyPause','officePause'].includes(receptionStage)){dialogueTimer-=dt;if(dialogueTimer<=0&&(receptionStage==='lobbyPause'||!isCameraMoving()))startIntroduction(receptionStage==='lobbyPause'?'appointment':'officeIntro')}
  if(receptionStage==='awaitingTransition')returnToOffice();
  if(routeMotion){const motion=routeMotion;motion.distance+=motion.speed*dt;const pose=pathPose(motion.points,motion.distance);advisor.position.copy(pose.position);const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(pose.direction.x,pose.direction.z));advisor.quaternion.slerp(q,1-Math.exp(-10*dt));if(receptionStage==='returnWalking'&&!pose.done&&motion.distance>=motion.length*.5)returnToOffice(true);if(pose.done){routeMotion=null;speech.setWalking(false);motion.arrived()}}
 }
 function setEditing(value){
  if(value===editing)return;editing=value;speech?.pauseTurn(value);draw();
  if(ready){const entry=entries().find(e=>e.character==='advisor');if(value){if(introBusy){stop();introBusy=false;introError='Introduction paused. Select Replay introduction.';draw()}editorPose={position:advisor.position.clone(),quaternion:advisor.quaternion.clone(),scale:advisor.scale.clone()};speech.setWalking(false);restorePanel();apply(entry,original(entry,getPositions()))}else{if(editorPose&&!needsRouteReset){advisor.position.copy(editorPose.position);advisor.quaternion.copy(editorPose.quaternion);advisor.scale.copy(editorPose.scale)}editorPose=null;speech.setWalking(!!routeMotion);if(receptionStage==='waiting')placeWelcomePanel();if(dialogueActive()){if(receptionStage==='officeIntro')restorePanel();draw()}}}
 }
 const readyPromise=Promise.all([...['advisor.glb','advisor-walking.glb','advisor-right-turn.glb','advisor-left-turn.glb','advisor-talking-v2.glb'].map(file=>new GLTFLoader().loadAsync('./assets/'+file)),fetch('./assets/right-turn-motion.json').then(r=>{if(!r.ok)throw Error('Turn timing unavailable');return r.json()}),fetch('./assets/left-turn-motion.json').then(r=>{if(!r.ok)throw Error('Left turn timing unavailable');return r.json()}),preloadAudio(),reception.ready,fetch('./data/activity.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Activity configuration unavailable');return r.json()})]).then(([g,walking,turn,left,talking,motion,leftMotion,audioUrls,receptionAsset,activity])=>{questions=createQuestionSystem(activity);turnMotion={RightTurn:motion,LeftTurn:leftMotion};advisor=g.scene;const box=new T.Box3().setFromObject(advisor),height=box.max.y-box.min.y;advisor.scale.setScalar(1.75*1.05/height);const b=new T.Box3().setFromObject(advisor);advisor.position.y=-b.min.y;const holder=new T.Group();holder.add(advisor);advisor=holder;scene.add(advisor);mixer=new T.AnimationMixer(g.scene);speech=createAdvisorSpeech(g.scene,[...g.animations.filter(clip=>clip.name!=='Talking'),...g.animations.filter(clip=>clip.name==='Talking').map(clip=>{const alternate=clip.clone();alternate.name='TalkingAlternate';alternate.tracks=alternate.tracks.filter(track=>track.name.endsWith('.quaternion'));return alternate}),...[...walking.animations,...turn.animations,...left.animations,...talking.animations].map(clip=>{clip.tracks=clip.tracks.filter(track=>track.name.endsWith('.quaternion'));return clip})],mixer,audioUrls);ready=true;state='start';draw()}).catch(e=>{console.error(e);state='loading';heading.loading='Advisor could not load';draw();throw e});draw();
 const ray=new T.Raycaster(),point=new T.Vector2();
 const pointer=new T.Mesh(new T.SphereGeometry(.008,12,8),new T.MeshBasicMaterial({color:0xffffff,depthTest:false,depthWrite:false}));pointer.name='VR panel pointer';pointer.renderOrder=2000;pointer.visible=false;scene.add(pointer);
 // Hover and activation share this exact UV-to-button mapping, including dynamic panel height.
 function panelHit(){if(editing||!mesh.visible||!mesh.parent.visible)return null;mesh.updateWorldMatrix(true,false);const h=ray.intersectObject(mesh)[0];if(!h)return null;const x=h.uv.x*1200,y=(1-h.uv.y)*canvas.height,index=buttons.findIndex(b=>x>=45&&x<=1155&&y>=b.y&&y<=b.y+b.height);return {hit:h,index,button:buttons[index]}}
 function hit(){const result=panelHit();if(result?.button&&!result.button.disabled){if(renderer.xr.isPresenting){pressFlash=.18;pointer.position.copy(result.hit.point).addScaledVector(ray.ray.direction,-.003)}result.button.action();return true}return false}
 function updatePointer(dt){
  pressFlash=Math.max(0,pressFlash-dt);let next=-1,found=false;
  if(active&&!editing&&!resetting&&renderer.xr.isPresenting){for(const c of controllers){if(!c.userData.panelInput||isTeleportAiming(c))continue;c.updateWorldMatrix(true,false);ray.setFromXRController(c);let result=vrInstructions?null:panelHit();if(vrInstructions){vrHelp.updateWorldMatrix(true,false);const h=ray.intersectObject(vrHelp)[0];if(h)result={hit:h,index:-1}}const line=c.userData.panelRay;line.scale.z=result?result.hit.distance/5:1;if(!result)continue;found=true;pointer.position.copy(result.hit.point).addScaledVector(ray.ray.direction,-.003);if(result.button&&!result.button.disabled)next=result.index;break}}
  pointer.visible=!!renderer.xr.isPresenting&&active&&!editing&&(found||pressFlash>0);pointer.material.color.set(pressFlash>0?0xffc761:next>=0?0xffffff:0x003f77);if(next!==hoveredAction){hoveredAction=next;draw()}
 }
 function interact(){if(!active||editing||resetting)return;if(vrInstructions){vrHelp.updateWorldMatrix(true,false);const hit=ray.intersectObject(vrHelp)[0];if(hit&&hit.uv.y<.28){pressFlash=.18;pointer.position.copy(hit.point).addScaledVector(ray.ray.direction,-.003);vrInstructions=false;vrHelp.visible=false}return;}if(!hit()&&!reception.select(ray))tryHotspot(ray)}
 const dom=renderer.domElement;let down;
 dom.addEventListener('pointerdown',e=>{if(down||(e.button!==undefined&&e.button!==0))return;down={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}},true);
 dom.addEventListener('pointermove',e=>{if(down&&e.pointerId===down.id&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>=8)down.moved=true},true);
 dom.addEventListener('pointercancel',()=>{down=null},true);
 dom.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.id)return;const gesture=down;down=null;if(gesture.moved||Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>=8)return;const rect=dom.getBoundingClientRect();point.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(point,camera);interact()},true);
 const controllers=[];
 const inputVisuals=createXRInputVisuals({renderer,rig});
 const eye=new T.Vector3();let signature='';
 function entries(){if(!ready)return [];const p=getPositions();const key=['AvisorPosition','advisor','Advisor Position'].find(k=>p[k])||'advisor';return [{key:'appointmentPanel',label:'Appointment / reception panel',object:appointmentGroup,eyeOffset:0},{key:'welcomePanel',label:'Welcome panel',object:welcomeGroup,eyeOffset:0},reception.entry,{key,character:'advisor',label:'Advisor',object:advisor,eyeOffset:1.6},{key:'questionPanel',label:'Question / answer panel',object:group,eyeOffset:0}]}
 function original(entry,positions){const p=positions.playerStart,a=positions.AvisorPosition||positions.advisor||positions['Advisor Position'];const v=positions[entry.key];if(!v&&entry.key==='appointmentPanel')throw Error('Missing saved appointmentPanel transform; import a complete V2 scene.');if(!v&&entry.key==='welcomePanel'){const forward=new T.Vector3(0,0,-1).applyAxisAngle(new T.Vector3(0,1,0),T.MathUtils.degToRad(p.rotationY)),position=new T.Vector3(...p.position).addScaledVector(forward,1.8);position.y=p.position[1]+.15;return {position:position.toArray(),rotation:[0,0,0],scale:[.9,.9,.9]}}if(v)return {position:[v.position[0],v.position[1]-entry.eyeOffset,v.position[2]],rotation:v.rotation||[0,v.rotationY,0],scale:v.scale||[1,1,1]};return {position:[p.position[0]+(a.position[0]-p.position[0])*.55,p.position[1]-.55,p.position[2]+(a.position[2]-p.position[2])*.55],rotation:[0,0,0],scale:[1,1,1]}}
 function apply(entry,values){entry.object.position.fromArray(values.position);entry.object.rotation.set(...values.rotation.map(T.MathUtils.degToRad));entry.object.scale.fromArray(values.scale)}
 return {home,getHomeAction:homeAction,getHandModel(){return this.getKeyboardControls()},getReceptionTouchTarget(){return reception.touchTarget()},setReceptionTouch(value){reception.setTouch(value)},getKeyboardControls(){if(!active||!ready||editing||resetting||vrInstructions)return {key:'unavailable',title:'Please wait',message:'Preparing the next step.',actions:[]};if(receptionStage==='waiting')return {key:'reception',title:controlTitle,message:controlMessage,actions:[{label:'Press red reception button',action:activateReception},homeAction()]};const visible=dialogueActive()||receptionStage==='office';return {key:receptionStage+':'+state,title:visible?controlTitle:'Your advisor',progress:progress(),feedback:receptionStage==='office'&&selectedAnswer?answerFeedback:'',message:receptionStage==='office'&&['question','incorrect','correct','next','done'].includes(state)?questions.current.text:visible?controlMessage:receptionStage==='approach'?'Your advisor is approaching reception.':'Your advisor is getting ready for the next step.',actions:[...(visible?buttons:[]),homeAction()]}},setKeyboardFocus(index){if(index!==focusedAction){focusedAction=index;draw()}},get instructionsVisible(){return vrInstructions},ready:readyPromise,unlockAudio(){return speech?.unlock()},setActive(value){active=!!value},showVRInstructions(){vrInstructions=true;vrHelpPlaced=false},hideVRInstructions(){vrInstructions=false;vrHelp.visible=false},get flowState(){return phase()},setInteractionActive(){},getEditableObjects:entries,setEditorSelection(entry){const next=['welcomePanel','appointmentPanel'].includes(entry?.key)?entry.key:'questionPanel';if(next!==editingPanel){editingPanel=next;draw()}},getPathPoints,getCinematic(){const kind=receptionStage==='returnWalking'?'return':null;return !editing&&kind?{kind,position:advisor.position.clone()}:null},original,apply,setEditing,setPreviewWalking(value){previewWalking=!!value;speech?.setWalking(previewWalking||(!editing&&!!routeMotion))},update(dt,headPosition){
 reception.update(dt);const positions=getPositions(),p=positions.playerStart,a=positions.AvisorPosition||positions.advisor||positions['Advisor Position'];
 if(ready&&p&&a){
  if(headPosition)eye.copy(headPosition);else camera.getWorldPosition(eye);
  const sig=JSON.stringify([p,a,positions.questionPanel,positions.welcomePanel,positions.appointmentPanel]);if(sig!==signature){signature=sig;for(const entry of entries()){const value=original(entry,positions);if(entry.eyeOffset&&!positions[entry.key].rotation)value.rotation=[0,T.MathUtils.radToDeg(Math.atan2(p.position[0]-a.position[0],p.position[2]-a.position[2])),0];apply(entry,value)}placed=true}
  const routeSig=JSON.stringify([getScene()?.paths,a]);if(routeSig!==routeSignature){routeSignature=routeSig;needsRouteReset=true}
  if(active&&!editing&&!vrInstructions)updateReception(dt);
  mixer?.update(dt);speech?.update(dt);
  const showWelcome=editing?editingPanel==='welcomePanel':receptionStage==='waiting',showAppointment=editing?editingPanel==='appointmentPanel':['appointment','yes','no'].includes(receptionStage),panelRoot=showWelcome?welcomeGroup:showAppointment?appointmentGroup:group;if(mesh.parent!==panelRoot)panelRoot.add(mesh);welcomeGroup.visible=active&&showWelcome&&!vrInstructions;appointmentGroup.visible=active&&showAppointment&&!vrInstructions;advisor.visible=true;group.visible=active&&!vrInstructions&&!resetting&&!showWelcome&&!showAppointment&&(editing||dialogueActive()||receptionStage==='office');
  panelRoot.updateWorldMatrix(true,false);const center=new T.Vector3().setFromMatrixPosition(panelRoot.matrixWorld);if(editing)mesh.quaternion.identity();else{const facing=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(eye.x-center.x,eye.z-center.z)+panelRoot.rotation.y);mesh.quaternion.copy(panelRoot.getWorldQuaternion(new T.Quaternion()).invert()).multiply(facing)}
  mesh.visible=editing;vrHelp.visible=false;updateEntranceCue(dt);pointer.visible=false;inputVisuals.update();
 }
 }};
}
