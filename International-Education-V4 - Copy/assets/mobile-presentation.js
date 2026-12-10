// Presentation offsets only. Never mutate the saved scene/viewpoint records.
export function mobileView(view,kind,enabled){
 if(!enabled||!view||!kind)return view;
 const copy=structuredClone(view);
 if(kind==='lobby'){copy.rotationY-=20;if(copy.rotation)copy.rotation[1]=copy.rotationY}
 if(kind==='office')copy.position[1]-=.06;
 return copy;
}
