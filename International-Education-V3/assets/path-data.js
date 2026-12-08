// Hotspot IDs are references only. Walking points are independent world coordinates.
export function resolvePathEndpoints(path){return path.waypoints.map(p=>[...p])}
export function pathLinkError(path){
 if(!Array.isArray(path.waypoints)||path.waypoints.length<2)return 'A route needs Start and End points.';
 if(!path.waypoints.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)))return 'Enter valid 3D waypoint coordinates.';
 if(!path.waypoints.some((p,i)=>i&&p.some((v,j)=>Math.abs(v-path.waypoints[0][j])>.001)))return 'Move Start or End to give the route some length.';
 return '';
}

// Keep the advisor's established standing height, preserving relative route elevation.
export function groundedPathPoints(path,standingY){const startY=path.waypoints[0][1];return path.waypoints.map(([x,y,z])=>[x,standingY+y-startY,z])}
