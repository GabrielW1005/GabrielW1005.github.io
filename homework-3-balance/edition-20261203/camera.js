/**
 * Dependency-free z-up perspective camera for the canvas 3D plate.
 * World coordinates are metres/grid units. Camera angles are radians.
 * yaw = 0 looks toward +y from the negative-y side; positive yaw moves
 * the eye toward negative x. pitch = 0 is horizontal and +pi/2 is overhead.
 */
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(v,s)=>v.map(n=>n*s);
const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
const normalize=v=>{const n=Math.hypot(...v);return n>0?v.map(x=>x/n):null;};
const finitePoint=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);

/**
 * scale: pixels per world unit at the plane through center, perpendicular
 * to the viewing direction. Increasing scale zooms without moving the target.
 * distance: eye-to-target distance in world units. Keep it larger than the
 * object radius so no geometry crosses the camera's near plane.
 *
 * project(point) => [screenX,screenY], or null behind the near plane.
 * depth(point) => positive eye-to-point distance along the viewing direction.
 * ray(screenX,screenY) => {origin:[x,y,z],direction:[x,y,z]}.
 * intersectPlane(screenX,screenY,z=0) => world point, or null if no forward hit.
 * Face drawing order: sort by descending mean depth (far faces first).
 */
export function createCamera({
  width,height,yaw=.58,pitch=.53,scale=40,center=[0,0,0],
  distance=30,screenCenter=null,near=null
}) {
  if (![width,height,scale,distance].every(v=>Number.isFinite(v)&&v>0)
      || ![yaw,pitch].every(Number.isFinite) || !finitePoint(center)) {
    throw new RangeError('Camera needs finite dimensions, angles, target, and positive scale/distance.');
  }
  if (screenCenter!==null && (!Array.isArray(screenCenter)||screenCenter.length!==2||!screenCenter.every(Number.isFinite))) {
    throw new RangeError('screenCenter must contain two finite screen coordinates.');
  }
  // Limit the interactive orbit short of crossing an overhead pole. Projection
  // remains valid there; this bound preserves an intuitive drag direction.
  const boundedPitch=Math.max(-Math.PI/2+.01,Math.min(Math.PI/2-.01,pitch));
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(boundedPitch),cp=Math.cos(boundedPitch);
  const right=[cy,-sy,0],up=[sy*sp,cy*sp,cp],back=[-sy*cp,-cy*cp,sp];
  const forward=mul(back,-1),eye=add(center,mul(back,distance));
  const screen=screenCenter?[...screenCenter]:[width/2,height/2];
  const focal=scale*distance,nearPlane=near===null?Math.max(.001,distance*.001):near;
  if (!(Number.isFinite(nearPlane)&&nearPlane>0&&nearPlane<distance)) throw new RangeError('Camera near plane must be positive and closer than its target.');
  const depth=point=>dot(sub(point,eye),forward);
  function project(point) {
    const relative=sub(point,eye),d=dot(relative,forward);
    if (!(d>nearPlane)) return null;
    return [screen[0]+focal*dot(relative,right)/d,screen[1]-focal*dot(relative,up)/d];
  }
  function ray(screenX,screenY) {
    if (![screenX,screenY].every(Number.isFinite)) throw new RangeError('Ray coordinates must be finite.');
    const direction=normalize(add(forward,add(mul(right,(screenX-screen[0])/focal),mul(up,(screen[1]-screenY)/focal))));
    return {origin:[...eye],direction};
  }
  function intersectPlane(screenX,screenY,z=0) {
    if(!Number.isFinite(z))throw new RangeError('Plane height must be finite.');
    const r=ray(screenX,screenY),denominator=r.direction[2];
    if(Math.abs(denominator)<1e-10)return null;
    const t=(z-r.origin[2])/denominator;
    if(t<0)return null;
    return add(r.origin,mul(r.direction,t));
  }
  const faceDepth=vertices=>vertices.reduce((sum,p)=>sum+depth(p),0)/vertices.length;
  return {width,height,yaw,pitch:boundedPitch,scale,center:[...center],distance,
    eye,right,up,forward,screenCenter:screen,focal,near:nearPlane,
    project,depth,ray,intersectPlane,faceDepth};
}

/** Stationary square pyramid in WORLD coordinates; do not rotate with plate. */
export function pyramidFaces({x,y,z=0,height=3,halfWidth=1}) {
  if(![x,y,z,height,halfWidth].every(Number.isFinite)||height<=0||halfWidth<=0)throw new RangeError('Invalid fulcrum dimensions.');
  const apex=[x,y,z],base=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([dx,dy])=>[x+dx*halfWidth,y+dy*halfWidth,z-height]);
  return [
    ...base.map((v,i)=>({id:`side-${i}`,vertices:[v,base[(i+1)%base.length],apex]})),
    {id:'base',vertices:[...base].reverse()}
  ];
}
