import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
// Loading via a data URL keeps this test independent of a parent package.json.
const code=await readFile(new URL('./physics.js',import.meta.url),'utf8');
const P=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} differs from ${b} by ${Math.abs(a-b)}`);
const L=[{x:0,y:0,w:4,h:8},{x:4,y:0,w:4,h:2},{x:8,y:0,w:4,h:2}];
const c=P.composite(L);near(c.mass,48);near(c.cx,4);near(c.cy,3);
// A rectangle's central moment and a translated composite obey the parallel-axis rule.
const r=P.composite([{x:0,y:0,w:12,h:4}],2);near(r.Ixx,128);near(r.Iyy,1152);
const shifted=P.composite(L.map(r=>({...r,x:r.x+73,y:r.y-41})));near(shifted.cx,77);near(shifted.cy,-38);near(shifted.Izz,c.Izz);
const b=P.createBeam({length:12,barMass:6,pivot:4,loads:[{x:0,mass:12},{x:10,mass:6}]});
near(P.beamTorque(b),0);P.stepBeam(b,5);near(b.angle,0);near(b.omega,0);
const b2=P.createBeam({length:16,barMass:8,pivot:10,loads:[{x:16,mass:16},{x:2,mass:10}]});near(P.beamTorque(b2),0);
const unbalanced=P.createBeam({length:12,barMass:6,pivot:4,loads:[{x:0,mass:12},{x:10,mass:7}]});
assert.ok(P.beamTorque(unbalanced)<0);P.stepBeam(unbalanced,.2);assert.ok(unbalanced.angle<0,'heavier right side must fall');
const energy0=P.beamEnergy(unbalanced);for(let i=0;i<1000;i++)P.stepBeam(unbalanced,.01);near(P.beamEnergy(unbalanced),energy0,1e-6);
const upright=P.createLamina({rects:L,pivot:{x:4,y:0}});near(P.laminaTorque(upright),0);P.stepLamina(upright,2);near(upright.angle,0);
// Exact x balance is an unstable top-heavy equilibrium, not an artificial lock.
upright.angle=.01;P.stepLamina(upright,.5);assert.ok(upright.angle>.01);
const leftPivot=P.createLamina({rects:L,pivot:{x:3,y:0}});assert.ok(P.laminaTorque(leftPivot)<0);P.stepLamina(leftPivot,.1);assert.ok(leftPivot.angle<0);
const flat=P.createPlate({rects:L,support:{x:4,y:3}});P.stepPlate(flat,3);flat.q.forEach((v,i)=>near(v,i===0?1:0));
const tipping=P.createPlate({rects:L,support:{x:3,y:3}});assert.ok(P.plateTorque(tipping)[1]>0);const pe=P.plateEnergy(tipping);P.stepPlate(tipping,.25);assert.ok(P.rotateVector(tipping.q,tipping.r)[2]<0,'COM must initially descend');
for(let i=0;i<500;i++)P.stepPlate(tipping,.01);near(P.plateEnergy(tipping),pe,1e-5);near(Math.hypot(...tipping.q),1);
const worksheet=JSON.parse(await readFile(new URL('./problems.json',import.meta.url),'utf8'));
for(const preset of [...worksheet.filter(problem=>problem.type==='orbit'),P.ORBIT_PRESETS.earthMoon,P.ORBIT_PRESETS.sunEarth]) {
  const orbit=P.createOrbit(preset),e=P.orbitEnergy(orbit),initial=orbit.bodies.map(b=>[...b.pos]);
  const radius=orbit.separation;
  for(let i=0;i<1200;i++)P.stepOrbit(orbit,orbit.period/1200);
  const bc=P.barycenter(orbit);
  assert.ok(Math.hypot(...bc.pos)/radius<1e-12,'center of mass drifts');
  assert.ok(Math.abs((P.orbitEnergy(orbit)-e)/e)<1e-8,'orbital energy drifts');
  const separation=Math.hypot(...orbit.bodies[1].pos.map((v,i)=>v-orbit.bodies[0].pos[i]));
  near(separation/radius,1,1e-7);
  assert.ok(Math.hypot(...orbit.bodies[1].pos.map((v,i)=>v-initial[1][i]))/radius<.0001,'orbit must close after one period');
}
console.log('Physics checks passed: composite mass/inertia, both beam answers, tipping directions, upright instability, 3D torque/energy, orbital energy and barycenter in toy and SI systems.');
