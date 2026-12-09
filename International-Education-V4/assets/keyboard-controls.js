// One semantic button set, shared with the VR dialogue's action model.
export function createKeyboardControls({host,onFocus=()=>{}}){
 const heading=host.querySelector('h2'),message=host.querySelector('p'),buttons=host.querySelector('div');const counter=document.createElement('p');counter.className='questionProgress';counter.setAttribute('aria-live','polite');host.insertBefore(counter,message);const feedback=document.createElement('p');feedback.className='answerFeedback';feedback.setAttribute('role','status');host.append(feedback);let signature='',keyboard=false;
 window.addEventListener('keydown',e=>{if(e.key==='Tab'){keyboard=true;document.body.classList.add('keyboard-mode')}},true);
 window.addEventListener('pointerdown',()=>{keyboard=false;document.body.classList.remove('keyboard-mode');onFocus(-1)},true);
 function renderMessage(text){
  const instruction='Press the red button on the table to get started.',index=text.indexOf(instruction);
  if(index<0){message.textContent=text;return}
  const strong=document.createElement('strong'),red=document.createElement('span');red.className='reception-red';red.textContent='red';strong.append('Press the ',red,' button on the table to get started.');
  message.replaceChildren(document.createTextNode(text.slice(0,index)),strong,document.createTextNode(text.slice(index+instruction.length)));
 }
 return {sync(model,enabled){
  if(!enabled){host.hidden=true;signature='';return}host.hidden=false;host.dataset.welcome=String(model.key==='reception');
  const key=JSON.stringify([model.key,model.title,model.message,model.progress,model.feedback,model.actions.map(a=>[a.label,a.disabled,a.selected,a.correct,a.role])]);if(key===signature)return;
  const wasInside=host.contains(document.activeElement);signature=key;heading.textContent=model.title;counter.textContent=model.progress||'';counter.hidden=!model.progress;renderMessage(model.message);buttons.replaceChildren();feedback.textContent=model.feedback||'';feedback.hidden=!model.feedback;
  let feedbackPlaced=false;model.actions.forEach((action,index)=>{if(action.role!=='answer'&&!feedbackPlaced&&model.feedback){buttons.append(feedback);feedbackPlaced=true}const button=document.createElement('button');button.type='button';button.textContent=(action.selected?(action.correct?'✓ Correct: ':'✕ Incorrect: '):'')+action.label;if(action.selected)button.classList.add(action.correct?'answerCorrect':'answerIncorrect');if(action.role==='home')button.classList.add('homeControl');button.disabled=!!action.disabled;button.onclick=()=>{if(!button.disabled)action.action()};button.onfocus=()=>onFocus(index);button.onblur=()=>onFocus(-1);buttons.append(button)});if(!feedbackPlaced)buttons.append(feedback);
  if(keyboard||wasInside)(buttons.querySelector('button:not(:disabled)')||heading).focus({preventScroll:true});
 },focus(){keyboard=true;document.body.classList.add('keyboard-mode');(buttons.querySelector('button:not(:disabled)')||heading).focus({preventScroll:true})}};
}
