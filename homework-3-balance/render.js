import {createCamera,pyramidFaces} from './camera.js?v=20261203-1';

const COLORS=['#6ee7d0','#93b8ff','#f2c57c','#d5afff'];
const SUB=['₁','₂','₃','₄','₅','₆'];
const ROTATE=(q,v)=>{
  const [w,x,y,z]=q,[a,b,c]=v;
  // Unit quaternion rotation, equivalent to q * [0,v] * conjugate(q).
  const tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);
  return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];
};
const number=(v,d=2)=>Math.abs(v)<1e-9?'0':Number(v.toFixed(d)).toLocaleString('en-US');
const getRects=p=>(p.rects||p.rectangles||[]).map(r=>Array.isArray(r)?{x:r[0],y:r[1],w:r[2],h:r[3]}:r);

/** Uniform square resting on the bar, secured during the release. */
export function beamLoadGeometry(load,pivot,angle=0,barHeight=0){
  const side=Math.sqrt(Math.max(0,load.mass)),half=side/2,cy=load.y??barHeight+half,co=Math.cos(angle),si=Math.sin(angle);
  const rotate=(x,y)=>[pivot+(x-pivot)*co-y*si,(x-pivot)*si+y*co];
  return {side,bodyCenter:[load.x,cy],center:rotate(load.x,cy),vertices:[[-half,-half],[half,-half],[half,half],[-half,half]].map(([dx,dy])=>rotate(load.x+dx,cy+dy))};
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
  const beamEnvelopes=new Map(),plateFrames=new Map();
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
  function boxLabel(value,p,color='#d9e5f1',size=14){
    if(!p)return;
    const source=String(value);
    // Latin b has no Unicode subscript character. Draw real smaller/lowered
    // glyph runs for P_b, x_b and d_b rather than substituting Greek beta.
    const runs=source.split(/(_[A-Za-z])/).filter(Boolean).map(run=>({text:run.startsWith('_')?run.slice(1):run,sub:run.startsWith('_')}));
    const measured=runs.map(run=>{const fontSize=run.sub?size*.72:size;ctx.font=`${fontSize}px system-ui, sans-serif`;return {...run,fontSize,width:ctx.measureText?.(run.text)?.width||run.text.length*fontSize*.55};});
    const width=measured.reduce((sum,run)=>sum+run.width,0)+10;
    ctx.fillStyle='#101b27e8';ctx.fillRect(p[0]-width/2,p[1]-size*.66,width,size*1.32);
    ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='middle';let x=p[0]-(width-10)/2;
    for(const run of measured){ctx.font=`${run.fontSize}px system-ui, sans-serif`;ctx.fillText(run.text,x,p[1]+(run.sub?size*.27:0));x+=run.width;}
  }
  function horizontalDimension(t,center,pivot,rowY,label,color){
    const a=t.point(center[0],rowY),b=t.point(pivot,rowY);
    line(t.point(...center),a,color+'80',1,[3,4]);line(t.point(pivot,0),b,color+'80',1,[3,4]);
    line(a,b,color,1.3);line([a[0],a[1]-4],[a[0],a[1]+4],color,1.3);line([b[0],b[1]-4],[b[0],b[1]+4],color,1.3);
    boxLabel(label,[(a[0]+b[0])/2,a[1]-10],color,14);
  }
  function partsInfo(rs,support,world){return rs.map((r,i)=>{
    const cx=r.x+r.w/2,cy=r.y+r.h/2,c=world(cx,cy,0);
    return {id:String(i+1),label:'P'+SUB[i],area:r.w*r.h,cx,cy,worldX:c[0],worldY:c[1],worldZ:c[2]||0,dx:Math.abs(c[0]-support.x),dy:Math.abs(c[1]-support.y)};
  });}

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
    const L=s.length,pivot=s.pivot,a=s.angle||0,unit=p.unitPosition||'m',mode=p.mode||p.type||p.kind,barHeight=s.barHeight??s.barMass/L;
    const symbols=s.loads.map(load=>beamLoadGeometry(load,pivot,a,barHeight)),maximumMass=o.massMax??p.massMax??40;
    const rotated=(x,y=0)=>[pivot+(x-pivot)*Math.cos(a)-y*Math.sin(a),(x-pivot)*Math.sin(a)+y*Math.cos(a)];
    const barCorners=[[0,0],[L,0],[L,barHeight],[0,barHeight]].map(v=>rotated(...v));
    const pivots=/pivot|fulcrum/i.test(String(mode))?[0,L]:[pivot];
    const referenceLoads=s.loads.map((load,i)=>{const adjustable=i===s.loads.length-1;return {mass:mode==='mass'&&adjustable?maximumMass:load.mass,positions:/position/i.test(String(mode))&&adjustable?[0,L]:[load.x]};});
    const frameKey=JSON.stringify([L,barHeight,pivots,referenceLoads]);let b=beamEnvelopes.get(frameKey);
    if(!b){
      const reference=[];
      for(const referencePivot of pivots)for(let degrees=-60;degrees<=60;degrees+=5){
        const theta=degrees*Math.PI/180,co=Math.cos(theta),si=Math.sin(theta);
        for(const [x,y]of [[0,0],[L,0],[L,barHeight],[0,barHeight]])reference.push([referencePivot+(x-referencePivot)*co-y*si,(x-referencePivot)*si+y*co]);
        for(const load of referenceLoads)for(const x of load.positions)reference.push(...beamLoadGeometry({x,mass:load.mass},referencePivot,theta,barHeight).vertices);
      }
      b={minX:Math.min(...reference.map(v=>v[0]))-1,maxX:Math.max(...reference.map(v=>v[0]))+1,minY:Math.min(...reference.map(v=>v[1]))-3.7,maxY:Math.max(...reference.map(v=>v[1]))+1};beamEnvelopes.set(frameKey,b);
    }
    const t=transformForBounds(b,o.zoom),point=(x,y=0)=>t.point(...rotated(x,y)),base=point(pivot);
    grid(t,o.showGrid,unit);poly(barCorners.map(v=>t.point(...v)),'#779ab3','#d2e3ec',1.3);triangle(base);
    const largest=Math.max(s.barMass,...s.loads.map(l=>l.mass),1),forceScale=62/largest;
    const pieces=[];
    s.loads.forEach((load,i)=>{
      const symbol=symbols[i],q=t.point(...symbol.center),color=COLORS[i%COLORS.length],vertices=symbol.vertices.map(v=>t.point(...v)),sub=SUB[i];
      if(load.mass>0)poly(vertices,color+'48',color,2);else cross(q,color,5);dot(q,4,color);cross(q,color,5);
      const top=Math.min(...vertices.map(v=>v[1])),bottom=Math.max(...vertices.map(v=>v[1]));
      boxLabel(`m${sub} = ${number(load.mass)} kg`,[q[0],top-18],color,16);
      const coordinatePoint=symbol.side*t.s>=38?[q[0],q[1]+18]:[q[0]+42,q[1]];
      const positionLabel=symbol.side*t.s<100?`P${sub}: x = ${number(symbol.center[0])}`:`P${sub}: x${sub} = ${number(symbol.center[0])}`;
      boxLabel(positionLabel,coordinatePoint,color,14);
      if(o.showForces&&load.mass>0)arrow(q,[q[0],q[1]+load.mass*forceScale]);
      pieces.push({label:'m'+sub,center:symbol.center,color,dimension:'d'+sub});
    });
    const barCenter=rotated(L/2,barHeight/2),center=t.point(...barCenter);dot(center,4,COLORS[2]);cross(center,COLORS[2],5);
    boxLabel(`P_b: x_b = ${number(barCenter[0])}`,[center[0],center[1]-19],COLORS[2],14);
    const barLabel=[W/2,76];text(`Bar: ${number(s.barMass)} kg · ${number(L)} × ${number(barHeight,3)} units`,...barLabel,COLORS[2],16);
    if(o.showForces&&s.barMass>0)arrow(center,[center[0],center[1]+s.barMass*forceScale]);
    const minimum=Math.min(...barCorners.map(v=>v[1]),...symbols.flatMap(g=>g.vertices.map(v=>v[1])));
    const dimensions=[pieces[0],{label:'P_b',center:barCenter,color:COLORS[2],dimension:'d_b'},...pieces.slice(1)];
    dimensions.forEach((piece,i)=>horizontalDimension(t,piece.center,pivot,minimum-.9-i*.83,`${piece.dimension} = ${number(Math.abs(piece.center[0]-pivot))}`,piece.color));
    boxLabel(`fulcrum x = ${number(pivot)}`,[base[0],base[1]+51],'#e1edf4',14);
    lastTransform={kind:'beam',...t,xFromScreen:x=>(x-t.ox)/t.s,symbols,barCorners,barCenter,referenceGrid:b};
    return {kind:'beam',tilt:Math.abs(a),barHeight,readout:`Tilt ${number(a*180/Math.PI,1)}° · horizontal arms from each marked center`};
  }
  function drawLamina(p,values,s,o){
    const rs=s.rects?.length?s.rects:getRects(p),pivot=s.pivot||{x:values.x,y:0},a=s.angle||0;
    const world=(x,y)=>{const dx=x-pivot.x,dy=y-pivot.y;return[pivot.x+dx*Math.cos(a)-dy*Math.sin(a),pivot.y+dx*Math.sin(a)+dy*Math.cos(a),0];};
    const pose=rs.flatMap(r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>world(...v))),minimum=Math.min(...pose.map(v=>v[1]));
    const frameKey=JSON.stringify(['x',rs,pivot]);let framing=plateFrames.get(frameKey);
    if(!framing){
      const envelope=[];
      for(let degrees=-60;degrees<=60;degrees+=5){const co=Math.cos(degrees*Math.PI/180),si=Math.sin(degrees*Math.PI/180);for(const r of rs)for(const [x,y]of [[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]]){const dx=x-pivot.x,dy=y-pivot.y;envelope.push([pivot.x+dx*co-dy*si,pivot.y+dx*si+dy*co]);}}
      const original=bounds(rs);framing={minX:Math.min(original.minX,...envelope.map(v=>v[0]))-.5,maxX:Math.max(original.maxX,...envelope.map(v=>v[0]))+.5,minY:Math.min(original.minY,...envelope.map(v=>v[1]))-rs.length*.76-1.4,maxY:Math.max(original.maxY,...envelope.map(v=>v[1]))+.5};plateFrames.set(frameKey,framing);
    }
    const t=transformForBounds(framing,o.zoom),point=(x,y)=>t.point(...world(x,y));
    grid(t,o.showGrid);const pieceInfo=partsInfo(rs,pivot,world);
    rs.forEach((r,i)=>{
      const color=COLORS[i%COLORS.length],info=pieceInfo[i],q=point(info.cx,info.cy);
      poly([[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>point(...v)),color+'2b',color,1.6);
      dot(q,4,color);cross(q,color,5);
      const offset=r.w<3?-Math.min(70,t.s*3):0;boxLabel(`${info.label}: x${SUB[i]} = ${number(info.worldX)}`,[q[0]+offset,q[1]-19],color,14);
      horizontalDimension(t,[info.worldX,info.worldY],pivot.x,minimum-.9-i*.76,`d${SUB[i]} = ${number(info.dx)}`,color);
      if(o.showForces)arrow(q,[q[0],q[1]+60*r.w*r.h/Math.max(...rs.map(r=>r.w*r.h))]);
    });
    const q=t.point(pivot.x,pivot.y);triangle(q);boxLabel(`support x = ${number(pivot.x)}`,[q[0],q[1]+52],COLORS[0],14);
    lastTransform={kind:'x',...t,pieceInfo};
    return {kind:'x',pieceInfo,tilt:Math.abs(a),readout:`Tilt ${number(a*180/Math.PI,1)}° · dᵢ is the horizontal arm from the support`};
  }
  function drawPlate(p,values,s,o){
    const rs=s.rects?.length?s.rects:getRects(p),support=s.support||{x:values.x,y:values.y},b=bounds(rs),q=s.q||[1,0,0,0],thick=.12;
    const world=(x,y,z=0)=>{const v=ROTATE(q,[x-support.x,y-support.y,z]);return[v[0]+support.x,v[1]+support.y,v[2]];};
    const pieceInfo=partsInfo(rs,support,world),normal=ROTATE(q,[0,0,1]),tilt=Math.acos(Math.max(-1,Math.min(1,normal[2])));
    if(!o.view3d){
      const frameKey=JSON.stringify(['xy',rs,support]);let framing=plateFrames.get(frameKey);
      if(!framing){
        const original=bounds(rs),envelope=[];
        for(const r of rs)for(const [x,y]of [[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]]){const dx=x-support.x,dy=y-support.y,radius=Math.hypot(dx,dy);envelope.push([x,y],[support.x+.75*dx-.25*radius,support.y+.75*dy-.25*radius],[support.x+.75*dx+.25*radius,support.y+.75*dy+.25*radius]);}
        framing={minX:Math.min(original.minX,...envelope.map(v=>v[0]))-1,maxX:Math.max(original.maxX,...envelope.map(v=>v[0]))+1,minY:Math.min(original.minY,...envelope.map(v=>v[1]))-1,maxY:Math.max(original.maxY,...envelope.map(v=>v[1]))+1};plateFrames.set(frameKey,framing);
      }
      const t=transformForBounds(framing,o.zoom),point=(x,y)=>t.point(...world(x,y));
      grid(t,o.showGrid);
      rs.forEach((r,i)=>{
        const color=COLORS[i%COLORS.length],info=pieceInfo[i],center=t.point(info.worldX,info.worldY),elbow=t.point(info.worldX,support.y),tip=t.point(support.x,support.y);
        poly([[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>point(...v)),color+'32',color,1.6);
        line(tip,elbow,color+'a0',1,[4,4]);line(elbow,center,color+'a0',1,[4,4]);dot(center,4,color);cross(center,color,5);
        boxLabel(`${info.label}: (${number(info.worldX)}, ${number(info.worldY)})`,[center[0],center[1]-20],color,14);
      });
      const tip=t.point(support.x,support.y);cross(tip,'#ffffff',9);boxLabel(`support (${number(support.x)}, ${number(support.y)})`,[tip[0],tip[1]+25],'#e4eef6',14);
      lastTransform={kind:'xy',...t,pieceInfo,world};
      return {kind:'xy',pieceInfo,tilt,readout:`Top projection · tilt ${number(tilt*180/Math.PI,1)}° · guides show |Δx| and |Δy|`};
    }
    const span=Math.hypot(b.maxX-b.minX,b.maxY-b.minY),height=Math.max(2,span*.16),scale=Math.min((W-150)/(span*1.1),(H-180)/(span*.83))*o.zoom;
    const camera=createCamera({width:W,height:H,yaw:o.yaw,pitch:o.pitch,scale,distance:span*3,center:[(b.minX+b.maxX)/2,(b.minY+b.maxY)/2,-height*.23],screenCenter:[W*.49,H*.49]});
    const project=(x,y,z=thick)=>camera.project(world(x,y,z));
    if(o.showGrid){
      const z=0,minX=Math.floor(b.minX)-1,maxX=Math.ceil(b.maxX)+1,minY=Math.floor(b.minY)-1,maxY=Math.ceil(b.maxY)+1;
      for(let x=minX;x<=maxX;x++)line(camera.project([x,minY,z]),camera.project([x,maxY,z]),x===0?'#829aaf':'#324b60',x===0?1.5:1);
      for(let y=minY;y<=maxY;y++)line(camera.project([minX,y,z]),camera.project([maxX,y,z]),y===0?'#829aaf':'#324b60',y===0?1.5:1);
      const step=scale<28?2:1;
      for(let x=Math.ceil(b.minX);x<=b.maxX;x++)if(x%step===0){const a=camera.project([x,minY-.4,z]);if(a)text(x,...a,'#b3c7d7',14);}
      for(let y=Math.ceil(b.minY);y<=b.maxY;y++)if(y%step===0){const a=camera.project([minX-.4,y,z]);if(a)text(y,...a,'#b3c7d7',14);}
      const xa=camera.project([maxX+.65,0,z]),ya=camera.project([0,maxY+.65,z]);if(xa)text('x',...xa,'#e0eaf3',17);if(ya)text('y',...ya,'#e0eaf3',17);
    }
    const faces=pyramidFaces({x:support.x,y:support.y,height,halfWidth:height*.34}).map((f,i)=>({...f,fill:['#91a6b9','#506f8c','#bccbd6','#708ca4','#354d62'][i],stroke:'#c7d9e6',alpha:1}));
    const outline=p.polygon||p.outline;
    if(outline)outline.forEach((a,i)=>{const next=outline[(i+1)%outline.length];faces.push({vertices:[world(...a,0),world(...next,0),world(...next,thick),world(...a,thick)],fill:'#a9c8da',stroke:'#b7d0df',alpha:Math.min(1,o.opacity+.2)});});
    rs.forEach((r,i)=>faces.push({vertices:[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(v=>world(...v,thick)),fill:COLORS[i%COLORS.length],stroke:COLORS[i%COLORS.length],alpha:o.opacity}));
    faces.sort((a,b)=>camera.faceDepth(b.vertices)-camera.faceDepth(a.vertices));
    for(const f of faces){ctx.save();ctx.globalAlpha=f.alpha;poly(f.vertices.map(camera.project),f.fill,f.stroke);ctx.restore();}
    if(o.showGrid)for(const r of rs){
      for(let x=Math.ceil(r.x);x<=r.x+r.w;x++)line(project(x,r.y,thick+.01),project(x,r.y+r.h,thick+.01),'#b3cedb66',.7);
      for(let y=Math.ceil(r.y);y<=r.y+r.h;y++)line(project(r.x,y,thick+.01),project(r.x+r.w,y,thick+.01),'#b3cedb66',.7);
    }
    pieceInfo.forEach((info,i)=>{
      const color=COLORS[i%COLORS.length],center=camera.project([info.worldX,info.worldY,info.worldZ]),tip=camera.project([support.x,support.y,0]),elbow=camera.project([info.worldX,support.y,0]),floor=camera.project([info.worldX,info.worldY,0]);
      line(tip,elbow,color+'a0',1,[4,4]);line(elbow,floor,color+'a0',1,[4,4]);line(floor,center,color+'80',1,[2,4]);
      dot(center,4,color);cross(center,color,5);if(center)boxLabel(`${info.label}: (${number(info.worldX)}, ${number(info.worldY)})`,[center[0]+(i%2?22:-22),center[1]-22],color,14);
      if(o.showForces&&center)arrow(center,camera.project([info.worldX,info.worldY,info.worldZ-2.5*info.area/Math.max(...pieceInfo.map(v=>v.area))]));
    });
    const tip=camera.project([support.x,support.y,0]),foot=camera.project([support.x,support.y,-height]);dot(tip,4,'#ffffff');if(foot)boxLabel(`fulcrum (${number(support.x)}, ${number(support.y)})`,[foot[0],foot[1]+25],'#e5eef5',14);
    lastTransform={kind:'3d',camera,referenceGrid:{...b,z:0},pieceInfo,world};
    return {kind:'3d',pieceInfo,tilt,readout:`3D view · tilt ${number(tilt*180/Math.PI,1)}° · guides show |Δx| and |Δy|`};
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
