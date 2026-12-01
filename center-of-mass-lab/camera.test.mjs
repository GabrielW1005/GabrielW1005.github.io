import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const code=await readFile(new URL('./camera.js',import.meta.url),'utf8');
const {createCamera,pyramidFaces}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
for(const yaw of [-4,-.8,0,.7,Math.PI,9])for(const pitch of [-1.4,-.4,.1,.6,1.4]) {
  const center=[6,5,-.5],c=createCamera({width:900,height:600,yaw,pitch,scale:32,distance:40,center,screenCenter:[430,310]});
  const p=c.project(center);close(p[0],430);close(p[1],310);close(c.depth(center),40);
  close(dot(c.right,c.up),0);close(dot(c.up,c.forward),0);close(dot(c.forward,c.right),0);
  [c.right,c.up,c.forward].forEach(v=>close(Math.hypot(...v),1));
  // Perspective projection and inverse screen ray must recover the same point
  // on a world plane, for arbitrary camera angles and target translations.
  for(const point of [[1,2,0],[6,5,0],[10,9,-3],[8,2,2]]) {
    const screen=c.project(point),hit=c.intersectPlane(...screen,point[2]);
    assert.ok(hit);hit.forEach((v,i)=>close(v,point[i],1e-8));
  }
}
const c=createCamera({width:800,height:600,yaw:0,pitch:0,scale:30,distance:30});
close(c.project([1,0,0])[0],430);close(c.project([0,0,1])[1],270);
assert.equal(c.project([0,-31,0]),null,'Geometry behind camera must be clipped');
assert.equal(c.intersectPlane(400,300,3),null,'A horizontal center ray cannot intersect a parallel horizontal plane');
const near=c.project([1,-10,0]),far=c.project([1,10,0]);assert.ok(near[0]-400>far[0]-400,'Near geometry must project larger');
const q=createCamera({width:800,height:600,yaw:.8,pitch:.6,scale:30,distance:30});
const toward=q.center.map((v,i)=>v-q.forward[i]*3),away=q.center.map((v,i)=>v+q.forward[i]*3);
assert.ok(q.depth(toward)<q.depth(away));
const f=pyramidFaces({x:5,y:4,z:0,height:3,halfWidth:1});assert.equal(f.length,5);
for(const side of f.slice(0,4)){assert.deepEqual(side.vertices[2],[5,4,0]);assert.equal(side.vertices[0][2],-3);assert.equal(side.vertices[1][2],-3);}
assert.throws(()=>createCamera({width:0,height:1}));
console.log('Camera checks passed: perspective, orthonormal basis, target centering, plane/ray inversion at 30 viewing angles, clipping, depth order, and stationary 3D pyramid geometry.');
