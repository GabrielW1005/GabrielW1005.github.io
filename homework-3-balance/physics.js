/**
 * Newtonian mechanics for Center of Mass Lab. No animation is an answer lookup.
 * SI units in beam/plate modes (m, kg, s); orbit presets state their own units.
 * Plates are nonoverlapping, axis-aligned rectangular laminae of equal density.
 * A beam has a frictionless hinge; a plate has an ideal spherical joint at its
 * underside. The supports enforce position and supply reaction forces, but no
 * torque. These ideal supports let a wrong answer visibly tip without simulating
 * sliding, detachment, collision, air resistance, or a tabletop.
 */

const EPS = 1e-12;
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const add = (a,b) => a.map((v,i)=>v+b[i]);
const scale = (a,s) => a.map(v=>v*s);
const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
const normQ = q => {const n=Math.hypot(...q);return q.map(v=>v/n);};
const mulQ = (a,b) => [a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];

export function rotateVector(q,v) {
  const p=mulQ(mulQ(q,[0,...v]),[q[0],-q[1],-q[2],-q[3]]);
  return p.slice(1);
}

/** Ixy is the positive product integral ∫(x-cx)(y-cy) dm, not a tensor entry. */
export function composite(rects,density=1) {
  if (!(density>0) || !rects.length) throw new RangeError('Positive density and at least one rectangle are required.');
  const parts=rects.map(r=>{
    if (![r.x,r.y,r.w,r.h].every(Number.isFinite) || r.w<=0 || r.h<=0) throw new RangeError('Invalid rectangle.');
    return {...r,mass:density*r.w*r.h,cx:r.x+r.w/2,cy:r.y+r.h/2};
  });
  const mass=parts.reduce((s,r)=>s+r.mass,0);
  const cx=parts.reduce((s,r)=>s+r.mass*r.cx,0)/mass;
  const cy=parts.reduce((s,r)=>s+r.mass*r.cy,0)/mass;
  const Ixx=parts.reduce((s,r)=>s+r.mass*(r.h*r.h/12+(r.cy-cy)**2),0);
  const Iyy=parts.reduce((s,r)=>s+r.mass*(r.w*r.w/12+(r.cx-cx)**2),0);
  const Ixy=parts.reduce((s,r)=>s+r.mass*(r.cx-cx)*(r.cy-cy),0);
  return {mass,cx,cy,Ixx,Iyy,Ixy,Izz:Ixx+Iyy};
}

/** Uniform bar and uniform square loads, held together while rotating.
 * Areal density is 1 kg per square unit: barHeight = barMass / length;
 * square side = sqrt(mass). The pivot touches the bar's underside at y=0.
 * A raised block's own inertia and height both affect motion after release. */
export function createBeam({length,barMass,pivot,loads=[],g=9.81,angle=0,omega=0,barHeight=barMass/length}) {
  if (!(Number.isFinite(length)&&length>0) || !(Number.isFinite(barMass)&&barMass>=0) || !Number.isFinite(pivot) || !(Number.isFinite(barHeight)&&barHeight>=0) || loads.some(r=>!Number.isFinite(r.mass)||r.mass<0||!Number.isFinite(r.x))) throw new RangeError('Invalid beam.');
  const blocks=loads.map(r=>{const side=Math.sqrt(r.mass);return {...r,side,y:barHeight+side/2};});
  const mass=barMass+blocks.reduce((sum,r)=>sum+r.mass,0);
  if (!(mass>0)) throw new RangeError('Beam needs mass.');
  const barCenterY=barHeight/2;
  const moment=barMass*(length/2-pivot)+blocks.reduce((sum,r)=>sum+r.mass*(r.x-pivot),0);
  const momentY=barMass*barCenterY+blocks.reduce((sum,r)=>sum+r.mass*r.y,0);
  const I=barMass*((length*length+barHeight*barHeight)/12+(length/2-pivot)**2+barCenterY*barCenterY)+blocks.reduce((sum,r)=>sum+r.mass*(r.side*r.side/6+(r.x-pivot)**2+r.y*r.y),0);
  if (!(I>0)) throw new RangeError('Beam must have nonzero inertia.');
  return {length,barMass,barHeight,barCenterY,pivot,loads:blocks,g,angle,omega,mass,moment,momentX:moment,momentY,I,cx:pivot+moment/mass,cy:momentY/mass,time:0};
}
export const beamTorque = state => -state.g*(state.moment*Math.cos(state.angle)-state.momentY*Math.sin(state.angle));
export const beamEnergy = state => .5*state.I*state.omega**2+state.g*(state.moment*Math.sin(state.angle)+state.momentY*Math.cos(state.angle));

/** Fixed-step RK4 with subdivisions makes UI frame rate irrelevant. */
export function stepBeam(state,dt) {
  if (!Number.isFinite(dt) || dt<0) throw new RangeError('dt must be finite and nonnegative.');
  const n=Math.max(1,Math.ceil(dt/(1/240))),h=dt/n;
  const acceleration=a=>-state.g*(state.moment*Math.cos(a)-state.momentY*Math.sin(a))/state.I;
  for(let k=0;k<n;k++) {
    const a=state.angle,w=state.omega;
    const k1=[w,acceleration(a)],k2=[w+h*k1[1]/2,acceleration(a+h*k1[0]/2)],k3=[w+h*k2[1]/2,acceleration(a+h*k2[0]/2)],k4=[w+h*k3[1],acceleration(a+h*k3[0])];
    state.angle+=h*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6;
    state.omega+=h*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6;
  }
  state.time+=dt; return state;
}

/** Upright lamina balanced on a frictionless hinge at its bottom edge. */
export function createLamina({rects,pivot,density=1,g=9.81,angle=0,omega=0}) {
  const c=composite(rects,density),dx=c.cx-pivot.x,dy=c.cy-pivot.y;
  const I=c.Izz+c.mass*(dx*dx+dy*dy);
  if (!(I>0)) throw new RangeError('Lamina needs rotational inertia.');
  return {rects:rects.map(r=>({...r})),pivot:{...pivot},density,g,...c,dx,dy,I,angle,omega,time:0};
}
export const laminaTorque = state => -state.mass*state.g*(state.dx*Math.cos(state.angle)-state.dy*Math.sin(state.angle));
export const laminaEnergy = state => .5*state.I*state.omega**2+state.mass*state.g*(state.dx*Math.sin(state.angle)+state.dy*Math.cos(state.angle));
export function stepLamina(state,dt) {
  if (!Number.isFinite(dt) || dt<0) throw new RangeError('dt must be finite and nonnegative.');
  const n=Math.max(1,Math.ceil(dt/(1/240))),h=dt/n;
  const acc=a=>-state.mass*state.g*(state.dx*Math.cos(a)-state.dy*Math.sin(a))/state.I;
  for(let k=0;k<n;k++) {
    const a=state.angle,w=state.omega;
    const k1=[w,acc(a)],k2=[w+h*k1[1]/2,acc(a+h*k1[0]/2)],k3=[w+h*k2[1]/2,acc(a+h*k2[0]/2)],k4=[w+h*k3[1],acc(a+h*k3[0])];
    state.angle+=h*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6;
    state.omega+=h*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6;
  }
  state.time+=dt;return state;
}

export function createPlate({rects,support,density=1,g=9.81,q=[1,0,0,0],omega=[0,0,0]}) {
  const c=composite(rects,density),dx=c.cx-support.x,dy=c.cy-support.y;
  const Ixx=c.Ixx+c.mass*dy*dy,Iyy=c.Iyy+c.mass*dx*dx,Ixy=c.Ixy+c.mass*dx*dy;
  const determinant=Ixx*Iyy-Ixy*Ixy;
  if (!(determinant>EPS)) throw new RangeError('Plate inertia is singular.');
  const tensor=[[Ixx,-Ixy,0],[-Ixy,Iyy,0],[0,0,Ixx+Iyy]];
  const inv=[[Iyy/determinant,Ixy/determinant,0],[Ixy/determinant,Ixx/determinant,0],[0,0,1/(Ixx+Iyy)]];
  return {rects:rects.map(r=>({...r})),support:{...support},density,g,...c,r:[dx,dy,0],tensor,inv,q:normQ(q),omega:[...omega],time:0};
}
const matV = (a,v)=>a.map(row=>dot(row,v));
export function plateTorque(state) {
  return cross(rotateVector(state.q,state.r),[0,0,-state.mass*state.g]);
}
export function plateEnergy(state) {
  return .5*dot(state.omega,matV(state.tensor,state.omega))+state.mass*state.g*rotateVector(state.q,state.r)[2];
}
export function stepPlate(state,dt) {
  if (!Number.isFinite(dt) || dt<0) throw new RangeError('dt must be finite and nonnegative.');
  const derivative=y=>{
    const q=normQ(y.slice(0,4)),w=y.slice(4);
    const gravityBody=rotateVector([q[0],-q[1],-q[2],-q[3]],[0,0,-state.mass*state.g]);
    const torque=cross(state.r,gravityBody);
    const angular=matV(state.inv,add(torque,scale(cross(w,matV(state.tensor,w)),-1)));
    return [...scale(mulQ(q,[0,...w]),.5),...angular];
  };
  const n=Math.max(1,Math.ceil(dt/(1/240))),h=dt/n;
  let y=[...state.q,...state.omega];
  for(let k=0;k<n;k++) {
    const k1=derivative(y),k2=derivative(add(y,scale(k1,h/2))),k3=derivative(add(y,scale(k2,h/2))),k4=derivative(add(y,scale(k3,h)));
    y=y.map((v,i)=>v+h*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6);
    y.splice(0,4,...normQ(y.slice(0,4)));
  }
  state.q=y.slice(0,4);state.omega=y.slice(4);state.time+=dt;return state;
}

export const ORBIT_PRESETS = {
  binary:{label:'Two planets',m1:6,m2:4,separation:15,G:1,lengthUnit:'grid units',massUnit:'mass units',note:'Fictional circular two-body system; not to scale in physical size.'},
  earthMoon:{label:'Earth–Moon',m1:5.9722e24,m2:7.346e22,separation:384400e3,G:6.67430e-11,radius1:6371e3,radius2:1737.4e3,lengthUnit:'m',massUnit:'kg',note:'Isolated circular two-body approximation at mean separation; solar perturbations and eccentricity omitted.'},
  sunEarth:{label:'Sun–Earth',m1:1.9884e30,m2:5.9722e24,separation:149598000000,G:6.67430e-11,radius1:695700e3,radius2:6371e3,lengthUnit:'m',massUnit:'kg',note:'Isolated circular two-body approximation at 1 au; other planets and eccentricity omitted.'}
};

export function createOrbit({m1,m2,separation,G=1,...metadata}) {
  if (![m1,m2,separation,G].every(v=>Number.isFinite(v)&&v>0)) throw new RangeError('Orbit masses, separation, and G must be positive.');
  const total=m1+m2,frequency=Math.sqrt(G*total/separation**3);
  const x1=-separation*m2/total,x2=separation*m1/total;
  return {m1,m2,separation,G,...metadata,bodies:[{mass:m1,pos:[x1,0],vel:[0,frequency*x1]},{mass:m2,pos:[x2,0],vel:[0,frequency*x2]}],period:2*Math.PI/frequency,time:0};
}
export function barycenter(state) {
  const [a,b]=state.bodies,total=a.mass+b.mass;
  return {pos:a.pos.map((v,i)=>(a.mass*v+b.mass*b.pos[i])/total),vel:a.vel.map((v,i)=>(a.mass*v+b.mass*b.vel[i])/total)};
}
export function orbitEnergy(state) {
  const [a,b]=state.bodies,r=Math.hypot(a.pos[0]-b.pos[0],a.pos[1]-b.pos[1]);
  return .5*a.mass*dot(a.vel,a.vel)+.5*b.mass*dot(b.vel,b.vel)-state.G*a.mass*b.mass/r;
}
function accelerations(state) {
  const [a,b]=state.bodies,dx=b.pos[0]-a.pos[0],dy=b.pos[1]-a.pos[1],r=Math.hypot(dx,dy);
  if(r===0) throw new RangeError('Two-body collision singularity.');
  const f=state.G/(r*r*r);
  return [[f*b.mass*dx,f*b.mass*dy],[-f*a.mass*dx,-f*a.mass*dy]];
}
/** Velocity Verlet, pairwise forces; neither body is held stationary. */
export function stepOrbit(state,dt) {
  if (!Number.isFinite(dt) || dt<0) throw new RangeError('dt must be finite and nonnegative.');
  const n=Math.max(1,Math.ceil(dt/(state.period/1200))),h=dt/n;
  for(let k=0;k<n;k++) {
    const old=accelerations(state);
    state.bodies.forEach((b,j)=>{for(let i=0;i<2;i++){b.pos[i]+=h*b.vel[i]+.5*h*h*old[j][i];b.vel[i]+=.5*h*old[j][i];}});
    const next=accelerations(state);
    state.bodies.forEach((b,j)=>{for(let i=0;i<2;i++)b.vel[i]+=.5*h*next[j][i];});
  }
  state.time+=dt;return state;
}

/** Circular two-body motion in the stationary coordinate frame on a worksheet.
 * Initial x coordinates are preserved exactly; neither body is held fixed. */
export function createWorksheetOrbit(bodies,{G=1}={}) {
  if(!Array.isArray(bodies)||bodies.length!==2||bodies.some(b=>!Number.isFinite(b.x)||!Number.isFinite(b.mass)||b.mass<=0||!Number.isFinite(b.radius)||b.radius<0))throw new RangeError('Two bodies need positive mass, a finite x coordinate, and nonnegative radius.');
  const [a,b]=bodies,separation=Math.abs(b.x-a.x);
  if(!(separation>0))throw new RangeError('Body centers must be distinct.');
  const state=createOrbit({m1:a.mass,m2:b.mass,separation,G}),direction=Math.sign(b.x-a.x),offset=(a.mass*a.x+b.mass*b.x)/(a.mass+b.mass);
  state.initialBodies=bodies.map(body=>({...body}));
  state.bodies.forEach((body,i)=>{body.pos[0]=bodies[i].x;body.vel[1]*=direction;body.name=bodies[i].name;body.radius=bodies[i].radius;});
  state.frameOffset=offset;state.kind='orbit';return state;
}
