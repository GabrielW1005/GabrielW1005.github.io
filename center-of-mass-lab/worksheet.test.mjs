import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const data=JSON.parse(await readFile(new URL('./problems.json',import.meta.url),'utf8'));
const source=await readFile(new URL('./physics.js',import.meta.url),'utf8');
const P=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const near=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const problem=id=>data.find(p=>p.id===id);
assert.deepEqual(data.map(p=>p.id),[1,2,3,4,5,6,7,8,9]);
// Independent polygon shoelace integration verifies that colored partitions
// cover the actual drawn plate and not just a matching weighted-average answer.
function polygonProperties(vertices){
  let crossSum=0,xSum=0,ySum=0;
  for(let i=0;i<vertices.length;i++){
    const a=vertices[i],b=vertices[(i+1)%vertices.length],cross=a[0]*b[1]-b[0]*a[1];
    crossSum+=cross;xSum+=(a[0]+b[0])*cross;ySum+=(a[1]+b[1])*cross;
  }
  return {area:Math.abs(crossSum/2),cx:xSum/(3*crossSum),cy:ySum/(3*crossSum)};
}
const outlines={
  3:[[0,0],[12,0],[12,2],[4,2],[4,8],[0,8]],
  4:[[0,0],[12,0],[12,8],[8,8],[8,2],[0,2]],
  5:[[0,0],[10,0],[10,6],[6,6],[6,2],[2,2],[2,8],[0,8]],
  8:[[0,0],[2,0],[2,8],[8,8],[8,12],[0,12]],
  9:[[0,0],[14,0],[14,2],[8,2],[8,9],[0,9]]
};
for(const id of [3,4,5,8,9]){
  const p=problem(id);assert.deepEqual(p.polygon,outlines[id],`Q${id} outline changed`);
  const rs=p.rects.map(([x,y,w,h])=>({x,y,w,h})),c=P.composite(rs),shape=polygonProperties(p.polygon);
  near(c.mass,shape.area);near(c.cx,shape.cx);near(c.cy,shape.cy);
  near(c.cx,p.answer);near(c.cy,p.answerY);
  assert.ok(Number.isInteger(p.answer)&&Number.isInteger(p.answerY),`Q${id} must retain whole-number centers`);
  for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){
    const a=rs[i],b=rs[j],overlapX=Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)),overlapY=Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
    near(overlapX*overlapY,0);
  }
}
for(const id of [3,4,5])assert.equal(problem(id).rects.length,3,`Q${id} needs three nonoverlapping rectangles`);
near(problem(5).answer,5);near(problem(5).answerY,3);
for(const id of [1,2]){
  const p=problem(id),s=P.createBeam({length:p.length,barMass:p.barMass,pivot:p.pivot,loads:[...p.known,{x:p.unknownX,mass:p.answer}]});
  near(P.beamTorque(s),0);near(s.cx,p.pivot);
}
for(const [id,expected,labels,radius] of [[6,9,['Earth','Moon'],12],[7,7,['Sun','Earth'],10850]]){
  const p=problem(id),b=p.m2*p.separation/(p.m1+p.m2);
  assert.deepEqual(p.labels,labels);near(b,expected);near(p.answer,expected);near(p.radius1,radius);
  assert.ok(b>0&&b<p.radius1,`Q${id} barycenter should be inside the larger object`);
  const orbit=P.createOrbit({m1:p.m1,m2:p.m2,separation:p.separation,G:1});
  near(orbit.bodies[0].pos[0],-b);near(P.barycenter(orbit).pos[0],0);
}
// The simplified models keep recognizable physical ratios while using
// whole-number arithmetic; they are not current ephemerides.
const moonRatio=P.ORBIT_PRESETS.earthMoon.m1/P.ORBIT_PRESETS.earthMoon.m2;
const sunRatio=P.ORBIT_PRESETS.sunEarth.m1/P.ORBIT_PRESETS.sunEarth.m2;
assert.ok(Math.abs((problem(6).m1/problem(6).m2)/moonRatio-1)<.005);
assert.ok(Math.abs((problem(7).m1/problem(7).m2)/sunRatio-1)<.001);
assert.equal(problem(6).m1/problem(6).m2,81);
assert.equal(problem(7).m1/problem(7).m2,333000);
console.log('Worksheet integration checks passed: all nine answers, polygon/partition agreement, three-piece shapes, revised Q5 center (5,3), beam torque, realistic simplified mass ratios, and barycenters inside Earth/Sun.');
