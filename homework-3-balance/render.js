import {createCamera,pyramidFaces} from './camera.js?v=20261202-2';

const COLORS=['#6ee7d0','#93b8ff','#f2c57c'];
const ROTATE=(q,v)=>{
  const [w,x,y,z]=q,[a,b,c]=v;
  // Unit quaternion rotation, equivalent to q * [0,v] * conjugate(q).
  const tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);
  return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];
};
const number=(v,d=2)=>Math.abs(v)<1e-9?'0':Number(v.toFixed(d)).toLocaleString('en-US');
const getRects=p=>(p.rects||p.rectangles||[]).map(r=>Array.isArray(r)?{x:r[0],y:r[1],w:r[2],h:r[3]}:r);

/** Square AREA encodes load mass. Its center is the actual point-mass location.
 * The square is a diagram symbol, not extra rigid-body material or inertia. */
export function beamLoadGeometry(load,pivot,angle=0){
  const side=Math.sqrt(Math.max(0,load.mass)),half=side/2,co=Math.cos(angle),si=Math.sin(angle);
  const rotate=(x,y)=>[pivot+(x-pivot)*co-y*si,(x-pivot)*si+y*co];
  return {side,center:rotate(load.x,0),vertices:[[-half,-half],[half,-half],[half,half],[-half,half]].map(([dx,dy])=>rotate(load.x+dx,dy))};
}


/**
 * All coordinates returned by screenToSupport are in the worksheet's world
 * grid. Call with pointer coordinates relative to canvas.getBoundingClientRect.
 * Pointer capture, rounding, answer feedback, and simulation stepping belong
 * to the app. No true centroid or answer is calculated or displayed here.
 */
export function createRenderer(canvas){
  const ctx=canvas.getContext('2d');
  let W=800,H=600,lastTransform=null;
  const beamEnvelopes=new Map();
  function resize(){
    const b=canvas.getBoundingClientRect();W=b.width||canvas.width||800;H=b.height||canvas.height||600;
    const ratio=Math.min(globalThis.devicePixelRatio||1,2);canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function line(a,b,color='#50667a',width=1,dash=[]){if(!a||!b)return;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
  function text(value,x,y,color='#d9e5f1',size=16,align='center'){
    if(!Number.isFinite(x)||!Number.isFinite(y))return;ctx.fillStyle=color;ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(value),x,y);
  }
  function poly(points,fill,stroke='#93afc3',width=1.3){if(points.some(p=>!p))return;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  function dot(p,r,color){if(!p)return;ctx.beginPath();ctx.arc(...p,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
  function cross(p,color=COLORS[0],size=7){if(!p)return;line([p[0]-size,p[1]],[p[0]+size,p[1]],color,2);line([p[0],p[1]-size],[p[0],p[1]+size],color,2);}
  function arrow(a,b,color='#f2c57c'){if(!a||!b)return;line(a,b,color,2);const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);line(b,[b[0]-9*Math.cos(theta-.4),b[1]-9*Math.sin(theta-.4)],color,2);line(b,[b[0]-9*Math.cos(theta+.4),b[1]-9*Math.sin(theta+.4)],color,2);}
  function triangle(p){poly([p,[p[0]-17,p[1]+31],[p[0]+17,p[1]+31]],'#304c64','#c7dae8',1.6);}
  function bounds(rs){return {minX:Math.min(0,...rs.map(r=>r.x)),maxX:Math.max(1,...rs.map(r=>r.x+r.w)),minY:Math.min(0,...rs.map(r=>r.y)),maxY:Math.max(1,...rs.map(r=>r.y+r.h))};}
  function transformForBounds(b,zoom=1){
    const spanX=Math.max(1,b.maxX-b.minX),spanY=Math.max(1,b.maxY-b.minY),s=Math.min((W-120)/spanX,(H-165)/spanY)*zoom;
    const cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2,ox=W/2-cx*s,oy=H*.47+cy*s;
    return {...b,s,ox,oy,point:(x,y)=>[ox+x*s,oy-y*s]};
  }
  function flatTransform(rs,zoom=1,extra=[]){
    const b=bounds(rs);
    if(extra.length){b.minX=Math.min(b.minX,...extra.map(v=>v[0]));b.maxX=Math.max(b.maxX,...extra.map(v=>v[0]));b.minY=Math.min(b.minY,...extra.map(v=>v[1]));b.maxY=Math.max(b.maxY,...extra.map(v=>v[1]));}
    return transformForBounds(b,zoom);
  }
  function grid(t,enabled=true,units=''){
    if(!enabled)return;
    const labelStep=t.s<23?2:1;
    for(let x=Math.ceil(t.minX);x<=t.maxX;x++){
      line(t.point(x,t.minY),t.point(x,t.maxY),x===0?'#8aa0b4':'#293f51',x===0?1.4:1);
      if(x%labelStep===0)text(x,...t.point(x,t.minY-.48),'#9fb2c4',14);
    }
    for(let y=Math.ceil(t.minY);y<=t.maxY;y++){
      line(t.point(t.minX,y),t.point(t.maxX,y),y===0?'#8aa0b4':'#293f51',y===0?1.4:1);
      if(y%labelStep===0)text(y,...t.point(t.minX-.48,y),'#9fb2c4',14);
    }
    const xAxisY=t.minY<=0&&t.maxY>=0?0:t.minY,yAxisX=t.minX<=0&&t.maxX>=0?0:t.minX;
    text(units?`x (${units})`:'x',...t.point(t.maxX+.6,xAxisY),'#e0eaf3',16);
    text(units?`y (${units})`:'y',...t.point(yAxisX,t.maxY+.55),'#e0eaf3',16);
  }
  function drawBeam(p,values,s,o){
    const L=s.length,pivot=s.pivot,a=s.angle||0,unit=p.unitPosition||'m',mode=p.mode||p.type||p.kind;
    const symbols=s.loads.map(load=>beamLoadGeometry(load,pivot,a));
    const maximumMass=o.massMax??p.massMax??40;
    const rotated=(x,y=0)=>[pivot+(x-pivot)*Math.cos(a)-y*Math.sin(a),(x-pivot)*Math.sin(a)+y*Math.cos(a)];
    const barCorners=[[0,-.11],[L,-.11],[L,.11],[0,.11]].map(v=>rotated(...v));
    // Fixed world-grid framing includes every legal input and every release
    // pose through the 60-degree stop. It never follows or rotates with a load.
    const pivots=/pivot|fulcrum/i.test(String(mode))?[0,L]:[pivot];
    const referenceLoads=s.loads.map((load,i)=>{
      const adjustable=i===s.loads.length-1;
      return {mass:mode==='mass'&&adjustable?maximumMass:load.mass,positions:/position/i.test(String(mode))&&adjustable?[0,L]:[load.x]};
    });
    const frameKey=JSON.stringify([L,pivots,referenceLoads]);
    let b=beamEnvelopes.get(frameKey);
    if(!b){
      const reference=[];
      for(const referencePivot of pivots)for(let degrees=-60;degrees<=60;degrees+=5){
        const theta=degrees*Math.PI/180,co=Math.cos(theta),si=Math.sin(theta);
        for(const [x,y]of [[0,-.11],[L,-.11],[L,.11],[0,.11]])reference.push([referencePivot+(x-referencePivot)*co-y*si,(x-referencePivot)*si+y*co]);
        for(const load of referenceLoads)for(const x of load.positions)reference.push(...beamLoadGeometry({x,mass:load.mass},referencePivot,theta).vertices);
      }
      // One unit of padding covers labels and the tiny last-step overshoot.
      b={minX:Math.min(...reference.map(v=>v[0]))-1,maxX:Math.max(...reference.map(v=>v[0]))+1,minY:Math.min(...reference.map(v=>v[1]))-1,maxY:Math.max(...reference.map(v=>v[1]))+1};
      beamEnvelopes.set(frameKey,b);
    }
    const t=transformForBounds(b,o.zoom),point=x=>t.point(...rotated(x)),base=point(pivot);
    grid(t,o.showGrid,unit);
    poly(barCorners.map(v=>t.point(...v)),'#779ab3','#c6dae8',1.4);
    triangle(base);
    const largest=Math.max(s.barMass,...s.loads.map(l=>l.mass),1),forceScale=68/largest;
    const nearbyLoads=s.loads.some((l,i)=>s.loads.some((other,j)=>j<i&&Math.hypot(point(l.x)[0]-point(other.x)[0],point(l.x)[1]-point(other.x)[1])<105));
    s.loads.forEach((l,i)=>{
      const symbol=symbols[i],q=t.point(...symbol.center),variable=i===s.loads.length-1&&!/pivot|fulcrum/.test(String(mode).toLowerCase()),color=variable?COLORS[0]:COLORS[1],vertices=symbol.vertices.map(v=>t.point(...v));
      if(l.mass>0)poly(vertices,color+'35',color,2);else cross(q,color,5);
      cross(q,color,4);
      const stagger=nearbyLoads?(i%2)*26:0,top=Math.min(...vertices.map(v=>v[1])),bottom=Math.max(...vertices.map(v=>v[1]));
      text(`${number(l.mass)} kg`,q[0],top-21-stagger,color,18);text(`start x = ${number(l.x)} ${unit}`,q[0],bottom+22+stagger,'#d1e0ec',15);
      if(o.showForces&&l.mass>0)arrow(q,[q[0],q[1]+l.mass*forceScale]);
    });
    const center=point(L/2);dot(center,4,COLORS[2]);
    // The bar's own mass is independent of the square-area convention.
    const barLabel=[W/2,76];text(`bar: ${number(s.barMass)} kg · start midpoint x = ${number(L/2)} ${unit}`,barLabel[0],barLabel[1],COLORS[2],16);
    line(center,[barLabel[0],barLabel[1]+12],COLORS[2],1,[3,4]);
    if(o.showForces&&s.barMass>0)arrow(center,[center[0],center[1]+s.barMass*forceScale]);
    text(`fulcrum x = ${number(pivot)} ${unit}`,base[0],base[1]+55,'#dce8f1',16);
    lastTransform={kind:'beam',...t,xFromScreen:x=>(x-t.ox)/t.s,symbols,referenceGrid:b};
    return {kind:'beam',tilt:Math.abs(a),readout:`Tilt ${number(a*180/Math.PI,1)}° · load square area = mass in kg`};
  }
  function drawLamina(p,values,s,o){
    const rs=s.rects?.length?s.rects:getRects(p),pivot=s.pivot||{x:values.x,y:0},a=s.angle||0;
    const world=(x,y)=>{const dx=x-pivot.x,dy=y-pivot.y;return[pivot.x+dx*Math.cos(a)-dy*Math.sin(a),pivot.y+dx*Math.sin(a)+dy*Math.cos(a)];};
    const pose=rs.flatMap(r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>world(...v))),t=flatTransform(rs,o.zoom,pose);
    const point=(x,y)=>t.point(...world(x,y));
    grid(t,o.showGrid);
    rs.forEach((r,i)=>{const color=COLORS[i%COLORS.length];poly([[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>point(...v)),color+'2b',color);});
    if(o.showForces){const maxArea=Math.max(...rs.map(r=>r.w*r.h));rs.forEach((r,i)=>{const q=point(r.x+r.w/2,r.y+r.h/2);dot(q,3,COLORS[i%3]);arrow(q,[q[0],q[1]+64*r.w*r.h/maxArea]);});}
    const q=t.point(pivot.x,pivot.y);triangle(q);text(`support x = ${number(pivot.x)}`,q[0],q[1]+57,COLORS[0],17);
    text('1 square = 1 grid unit',W/2,30,'#a6bbce',15);
    lastTransform={kind:'x',...t};
    return {kind:'x',tilt:Math.abs(a),readout:`Tilt ${number(a*180/Math.PI,1)}° · gravity acts on every part of the plate`};
  }
  function drawPlate(p,values,s,o){
    const rs=s.rects?.length?s.rects:getRects(p),support=s.support||{x:values.x,y:values.y},b=bounds(rs);
    if(!o.view3d){
      const t=flatTransform(rs,o.zoom);grid(t,o.showGrid);
      rs.forEach((r,i)=>poly([[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>t.point(...v)),COLORS[i%3]+'30',COLORS[i%3]));
      const q=t.point(support.x,support.y);dot(q,9,'#112431');cross(q,COLORS[0],9);text(`your support (${number(support.x)}, ${number(support.y)})`,q[0],q[1]-25,COLORS[0],16);
      text('Top view · move your support on the grid',W/2,30,'#adc1d2',16);lastTransform={kind:'xy',...t};
      return {kind:'xy',tilt:0,readout:'Set x and y, then use the 3D view to release the plate.'};
    }
    const span=Math.hypot(b.maxX-b.minX,b.maxY-b.minY),height=Math.max(2,span*.16),scale=Math.min((W-150)/(span*1.1),(H-180)/(span*.83))*o.zoom;
    const camera=createCamera({width:W,height:H,yaw:o.yaw,pitch:o.pitch,scale,distance:span*3,center:[(b.minX+b.maxX)/2,(b.minY+b.maxY)/2,-height*.23],screenCenter:[W*.49,H*.49]});
    const thick=.12,q=s.q||[1,0,0,0],world=(x,y,z=thick)=>{const v=ROTATE(q,[x-support.x,y-support.y,z]);return[v[0]+support.x,v[1]+support.y,v[2]];};
    const project=(x,y,z=thick)=>camera.project(world(x,y,z));
    if(o.showGrid){
      const z=0,minX=Math.floor(b.minX)-1,maxX=Math.ceil(b.maxX)+1,minY=Math.floor(b.minY)-1,maxY=Math.ceil(b.maxY)+1;
      for(let x=minX;x<=maxX;x++)line(camera.project([x,minY,z]),camera.project([x,maxY,z]),x===0?'#829aaf':'#324b60',x===0?1.5:1);
      for(let y=minY;y<=maxY;y++)line(camera.project([minX,y,z]),camera.project([maxX,y,z]),y===0?'#829aaf':'#324b60',y===0?1.5:1);
      const step=scale<28?2:1;
      for(let x=Math.ceil(b.minX);x<=b.maxX;x++)if(x%step===0){const a=camera.project([x,minY-.4,z]);if(a)text(x,...a,'#b3c7d7',14);}
      for(let y=Math.ceil(b.minY);y<=b.maxY;y++)if(y%step===0){const a=camera.project([minX-.4,y,z]);if(a)text(y,...a,'#b3c7d7',14);}
      const xa=camera.project([maxX+.65,0,z]),ya=camera.project([0,maxY+.65,z]);if(xa)text('x',...xa,'#e0eaf3',17);if(ya)text('y',...ya,'#e0eaf3',17);
      text('Fixed reference grid · z = 0',W/2,31,'#a6bbce',15);
    }
    const faces=pyramidFaces({x:support.x,y:support.y,height,halfWidth:height*.34}).map((f,i)=>({...f,fill:['#91a6b9','#506f8c','#bccbd6','#708ca4','#354d62'][i],stroke:'#c7d9e6',alpha:1}));
    const outline=p.polygon||p.outline;
    if(outline){outline.forEach((v,i)=>{const next=outline[(i+1)%outline.length];faces.push({vertices:[world(...v,0),world(...next,0),world(...next,thick),world(...v,thick)],fill:'#a9c8da',stroke:'#b7d0df',alpha:Math.min(1,o.opacity+.2)});});}
    rs.forEach((r,i)=>faces.push({vertices:[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>world(...v)),fill:COLORS[i%3],stroke:COLORS[i%3],alpha:o.opacity}));
    faces.sort((a,b)=>camera.faceDepth(b.vertices)-camera.faceDepth(a.vertices));
    for(const f of faces){ctx.save();ctx.globalAlpha=f.alpha;poly(f.vertices.map(camera.project),f.fill,f.stroke);ctx.restore();}
    if(o.showGrid){
      for(const r of rs){
        for(let x=Math.ceil(r.x);x<=r.x+r.w;x++)line(project(x,r.y,thick+.01),project(x,r.y+r.h,thick+.01),'#b3cedb66',.7);
        for(let y=Math.ceil(r.y);y<=r.y+r.h;y++)line(project(r.x,y,thick+.01),project(r.x+r.w,y,thick+.01),'#b3cedb66',.7);
      }
    }
    if(o.showForces){const maxArea=Math.max(...rs.map(r=>r.w*r.h));rs.forEach((r,i)=>{const g=world(r.x+r.w/2,r.y+r.h/2),a=camera.project(g),end=camera.project([g[0],g[1],g[2]-2.5*r.w*r.h/maxArea]);if(a){dot(a,3,COLORS[i%3]);arrow(a,end);}});}
    const tip=camera.project([support.x,support.y,0]),foot=camera.project([support.x,support.y,-height]);dot(tip,4,COLORS[0]);if(foot)text(`fulcrum (${number(support.x)}, ${number(support.y)})`,foot[0],foot[1]+26,COLORS[0],16);
    lastTransform={kind:'3d',camera,referenceGrid:{...b,z:0}};
    const normal=ROTATE(q,[0,0,1]),tilt=Math.acos(Math.max(-1,Math.min(1,normal[2])));
    return {kind:'3d',tilt,readout:`Tilt ${number(tilt*180/Math.PI,1)}° · drag to rotate the camera`};
  }
  function draw(problem,values,sim,options={}){
    const o={view3d:true,zoom:1,showGrid:true,showForces:false,yaw:.58,pitch:.66,opacity:.48,...options};
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#101b27';ctx.fillRect(0,0,W,H);
    if(!sim){lastTransform=null;return {kind:'none',tilt:0,readout:''};}
    if(sim.q&&sim.support)return drawPlate(problem,values,sim,o);
    if(sim.rects)return drawLamina(problem,values,sim,o);
    return drawBeam(problem,values,sim,o);
  }
  function screenToSupport(x,y){
    if(!lastTransform)return null;
    if(lastTransform.kind==='beam')return {x:lastTransform.xFromScreen(x)};
    if(lastTransform.kind==='x'||lastTransform.kind==='xy'){
      const t=lastTransform,v={x:(x-t.ox)/t.s};if(t.kind==='xy')v.y=(t.oy-y)/t.s;return v;
    }
    return null;
  }
  resize();return {resize,draw,screenToSupport,get transform(){return lastTransform;}};
}
