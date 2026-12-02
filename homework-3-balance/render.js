import {createCamera,pyramidFaces} from './camera.js';

const COLORS=['#6ee7d0','#93b8ff','#f2c57c'];
const ROTATE=(q,v)=>{
  const [w,x,y,z]=q,[a,b,c]=v;
  // Unit quaternion rotation, equivalent to q * [0,v] * conjugate(q).
  const tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);
  return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];
};
const number=(v,d=2)=>Math.abs(v)<1e-9?'0':Number(v.toFixed(d)).toLocaleString('en-US');
const getRects=p=>(p.rects||p.rectangles||[]).map(r=>Array.isArray(r)?{x:r[0],y:r[1],w:r[2],h:r[3]}:r);

/**
 * All coordinates returned by screenToSupport are in the worksheet's world
 * grid. Call with pointer coordinates relative to canvas.getBoundingClientRect.
 * Pointer capture, rounding, answer feedback, and simulation stepping belong
 * to the app. No true centroid or answer is calculated or displayed here.
 */
export function createRenderer(canvas){
  const ctx=canvas.getContext('2d');
  let W=800,H=600,lastTransform=null;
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
  function flatTransform(rs,zoom=1){
    const b=bounds(rs),spanX=b.maxX-b.minX,spanY=b.maxY-b.minY,s=Math.min((W-135)/spanX,(H-200)/spanY)*zoom;
    const cx=(b.minX+b.maxX)/2,cy=(b.minY+b.maxY)/2,ox=W/2-cx*s,oy=H*.46+cy*s;
    return {...b,s,ox,oy,point:(x,y)=>[ox+x*s,oy-y*s]};
  }
  function grid(t,enabled=true){
    if(!enabled)return;
    const labelStep=t.s<25?2:1;
    for(let x=Math.ceil(t.minX);x<=t.maxX;x++){
      line(t.point(x,t.minY),t.point(x,t.maxY),x===0?'#8aa0b4':'#263d50',x===0?1.4:1);
      if(x%labelStep===0)text(x,...t.point(x,t.minY-.45),'#9fb2c4',14);
    }
    for(let y=Math.ceil(t.minY);y<=t.maxY;y++){
      line(t.point(t.minX,y),t.point(t.maxX,y),y===0?'#8aa0b4':'#263d50',y===0?1.4:1);
      if(y!==0&&y%labelStep===0)text(y,...t.point(t.minX-.42,y),'#9fb2c4',14);
    }
    text('x',...t.point(t.maxX+.55,t.minY),'#e0eaf3',17);text('y',...t.point(t.minX,t.maxY+.55),'#e0eaf3',17);
  }
  function drawBeam(p,values,s,o){
    const L=s.length,scale=Math.min((W-160)/L,(H-195)/5)*o.zoom,pivot=s.pivot,base=[W/2+(pivot-L/2)*scale,H*.43],a=s.angle||0;
    const point=x=>[base[0]+(x-pivot)*scale*Math.cos(a),base[1]-(x-pivot)*scale*Math.sin(a)];
    const unit=p.unitPosition||'m',mode=p.mode||p.type||p.kind;
    // This baseline always denotes initial x coordinates, not a moving ruler.
    const baseline=H*.73;
    if(o.showGrid){
      line([W/2-L*scale/2,baseline],[W/2+L*scale/2,baseline],'#6c8194');
      const step=scale<26?2:1;
      for(let x=0;x<=L;x++){const sx=W/2+(x-L/2)*scale;line([sx,baseline-4],[sx,baseline+4],'#a2b4c5');if(x%step===0||x===L)text(x,sx,baseline+22,'#a9bacb',14);}
      text(`x (${unit}) · positions before release`,W/2,baseline+51,'#9db2c5',15);
    }
    line(point(0),point(L),'#7396b2',13);line(point(0),point(L),'#c6dae8',2);
    triangle(base);
    const largest=Math.max(s.barMass,...s.loads.map(l=>l.mass),1),forceScale=68/largest;
    const nearbyLoads=s.loads.some((l,i)=>s.loads.some((other,j)=>j<i&&Math.hypot(point(l.x)[0]-point(other.x)[0],point(l.x)[1]-point(other.x)[1])<105));
    s.loads.forEach((l,i)=>{
      const q=point(l.x),variable=i===s.loads.length-1&&!/pivot|fulcrum/.test(String(mode).toLowerCase()),color=variable?COLORS[0]:COLORS[1],radius=Math.min(29,9+Math.sqrt(Math.max(0,l.mass))*2.1);
      const stagger=nearbyLoads?(i%2)*28:0;
      dot(q,radius,color);text(`${number(l.mass)} kg`,q[0],q[1]-radius-26-stagger,color,18);text(`x = ${number(l.x)} ${unit}`,q[0],q[1]+radius+24+stagger,'#d1e0ec',15);
      if(o.showForces&&l.mass>0)arrow(q,[q[0],q[1]+l.mass*forceScale]);
    });
    const center=point(L/2);dot(center,4,COLORS[2]);
    const midpointCrowded=s.loads.some(l=>Math.hypot(point(l.x)[0]-center[0],point(l.x)[1]-center[1])<85);
    if(midpointCrowded)text(`bar: ${number(s.barMass)} kg · midpoint x = ${number(L/2)}`,center[0],center[1]-88,COLORS[2],16);
    else{text(`bar: ${number(s.barMass)} kg`,center[0],center[1]-45,COLORS[2],17);text(`midpoint x = ${number(L/2)}`,center[0],center[1]-70,'#b8c9d8',14);}
    if(o.showForces&&s.barMass>0)arrow(center,[center[0],center[1]+s.barMass*forceScale]);
    text(`fulcrum x = ${number(pivot)} ${unit}`,base[0],base[1]+68,'#dce8f1',16);
    lastTransform={kind:'beam',xFromScreen:x=>(x-W/2)/scale+L/2};
    return {kind:'beam',tilt:Math.abs(a),readout:`Tilt ${number(a*180/Math.PI,1)}° · uniform bar + attached loads`};
  }
  function drawLamina(p,values,s,o){
    const rs=s.rects?.length?s.rects:getRects(p),t=flatTransform(rs,o.zoom),pivot=s.pivot||{x:values.x,y:0},a=s.angle||0;
    const point=(x,y)=>{const dx=x-pivot.x,dy=y-pivot.y;return t.point(pivot.x+dx*Math.cos(a)-dy*Math.sin(a),pivot.y+dx*Math.sin(a)+dy*Math.cos(a));};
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
    const faces=pyramidFaces({x:support.x,y:support.y,height,halfWidth:height*.34}).map((f,i)=>({...f,fill:['#91a6b9','#506f8c','#bccbd6','#708ca4','#354d62'][i],stroke:'#c7d9e6',alpha:1}));
    const outline=p.polygon||p.outline;
    if(outline){outline.forEach((v,i)=>{const next=outline[(i+1)%outline.length];faces.push({vertices:[world(...v,0),world(...next,0),world(...next,thick),world(...v,thick)],fill:'#a9c8da',stroke:'#b7d0df',alpha:Math.min(1,o.opacity+.2)});});}
    rs.forEach((r,i)=>faces.push({vertices:[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>world(...v)),fill:COLORS[i%3],stroke:COLORS[i%3],alpha:o.opacity}));
    faces.sort((a,b)=>camera.faceDepth(b.vertices)-camera.faceDepth(a.vertices));
    for(const f of faces){ctx.save();ctx.globalAlpha=f.alpha;poly(f.vertices.map(camera.project),f.fill,f.stroke);ctx.restore();}
    if(o.showGrid){
      const inside=(x,y)=>rs.some(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h);
      for(let x=Math.ceil(b.minX);x<=b.maxX;x++)for(let y=Math.ceil(b.minY);y<=b.maxY;y++)if(inside(x,y))dot(project(x,y,thick+.015),1.4,'#d1e0ea');
      const step=scale<30?2:1;
      for(let x=Math.ceil(b.minX);x<=b.maxX;x++)if(x%step===0){const a=project(x,b.minY-.55);if(a)text(x,...a,'#b3c7d7',14);}
      for(let y=Math.ceil(b.minY);y<=b.maxY;y++)if(y!==0&&y%step===0){const a=project(b.minX-.5,y);if(a)text(y,...a,'#b3c7d7',14);}
      const xa=project(b.maxX+.6,b.minY),ya=project(b.minX,b.maxY+.7);if(xa)text('x',...xa,'#dfebf3',17);if(ya)text('y',...ya,'#dfebf3',17);
    }
    if(o.showForces){const maxArea=Math.max(...rs.map(r=>r.w*r.h));rs.forEach((r,i)=>{const g=world(r.x+r.w/2,r.y+r.h/2),a=camera.project(g),end=camera.project([g[0],g[1],g[2]-2.5*r.w*r.h/maxArea]);if(a){dot(a,3,COLORS[i%3]);arrow(a,end);}});}
    const tip=camera.project([support.x,support.y,0]),foot=camera.project([support.x,support.y,-height]);dot(tip,4,COLORS[0]);if(foot)text(`fulcrum (${number(support.x)}, ${number(support.y)})`,foot[0],foot[1]+26,COLORS[0],16);
    lastTransform={kind:'3d',camera};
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
