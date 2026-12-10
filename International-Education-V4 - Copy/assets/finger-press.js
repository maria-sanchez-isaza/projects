// A press must approach from the front, cross the surface, then retract before reuse.
export class FingerPress {
 constructor(){this.reset()}
 reset(){this.armed=false;this.frontTime=0;this.previous=null;this.latched=false}
 update(p,dt,inside=true){
  if(!p){this.reset();return false}const previous=this.previous;this.previous={...p};
  if(previous&&Math.hypot(p.x-previous.x,p.y-previous.y,p.z-previous.z)>.08){this.armed=false;this.frontTime=0;return false}
  if(this.latched){if(p.z>.045||!inside)this.reset();return false}
  if(!inside||p.z<-.025||p.z>.16){this.armed=false;this.frontTime=0;return false}
  if(p.z>.024&&p.z<.12){this.frontTime+=dt;if(this.frontTime>=.06)this.armed=true}
  if(this.armed&&previous&&previous.z>.008&&p.z<=.008&&p.z>=-.02){this.latched=true;this.armed=false;return true}return false;
 }
}
