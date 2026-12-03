import {createCamera,pyramidFaces} from './camera.js?v=20261203-2';

const COLORS=['#6ee7d0','#93b8ff','#f2c57c','#d5afff'];
const SUPPORT_EDGE='#ffd6ab';
const SUPPORT_FACES=['#dd925c','#a75d36','#f7b27c','#c6784a','#82472f'];
const SUB=['₁','₂','₃','₄','₅','₆'];
const number=(value,digits=2)=>Math.abs(value)<1e-9?'0':Number(value.toFixed(digits)).toLocaleString('en-US');
const rotateQ=(q,v)=>{const[w,x,y,z]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];};
const rectsOf=p=>(p.rects||[]).map(r=>Array.isArray(r)?{x:r[0],y:r[1],w:r[2],h:r[3]}:r);
const corners=r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
const bounds=points=>({minX:Math.min(0,...points.map(p=>p[0])),maxX:Math.max(1,...points.map(p=>p[0])),minY:Math.min(0,...points.map(p=>p[1])),maxY:Math.max(1,...points.map(p=>p[1]))});
const padded=(b,p=1)=>({minX:b.minX-p,maxX:b.maxX+p,minY:b.minY-p,maxY:b.maxY+p});

export function beamLoadGeometry(load,pivot,angle=0,barHeight=0){
  const side=Math.sqrt(Math.max(0,load.mass)),half=side/2,cy=load.y??barHeight+half,co=Math.cos(angle),si=Math.sin(angle);
  const rotate=(x,y)=>[pivot+(x-pivot)*co-y*si,(x-pivot)*si+y*co];
  return{side,bodyCenter:[load.x,cy],center:rotate(load.x,cy),vertices:[[-half,-half],[half,-half],[half,half],[-half,half]].map(([dx,dy])=>rotate(load.x+dx,cy+dy))};
}

export function createRenderer(canvas){
  const ctx=canvas.getContext('2d');
  let W=930,H=600,lastTransform=null;
  const frames=new Map(),orbitHistory=new WeakMap();
  function resize(){const box=canvas.getBoundingClientRect();W=box.width||930;H=box.height||600;const ratio=Math.min(globalThis.devicePixelRatio||1,2);canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);}
  function line(a,b,color='#526d83',width=1,dash=[]){if(!a||!b)return;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
  function dot(p,r,color){if(!p)return;ctx.beginPath();ctx.arc(...p,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
  function ring(p,r,color){if(!p)return;ctx.beginPath();ctx.arc(...p,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();}
  function cross(p,color='#ffffff',r=5){if(!p)return;line([p[0]-r,p[1]],[p[0]+r,p[1]],color,1.5);line([p[0],p[1]-r],[p[0],p[1]+r],color,1.5);}
  function polygon(points,fill,stroke='#b8cfdf',width=1.3){if(points.some(p=>!p))return;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  function text(value,p,color='#dce8f1',size=16){if(!p)return;ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(String(value),...p);}
  function runs(value,size){return String(value).split(/(_[A-Za-z0-9]|[₀-₉])/).filter(Boolean).map(part=>{const digit=/^[₀-₉]$/.test(part),sub=part.startsWith('_')||digit,content=digit?String(part.charCodeAt(0)-'₀'.charCodeAt(0)):part.startsWith('_')?part.slice(1):part,fontSize=sub?size*.72:size;ctx.font=`${fontSize}px system-ui, sans-serif`;return{text:content,sub,fontSize,width:ctx.measureText?.(content)?.width||content.length*fontSize*.55};});}
  function labelWidth(value,size=16){return runs(value,size).reduce((sum,p)=>sum+p.width,0)+12;}
  function boxLabel(value,p,color='#dce8f1',size=16){if(!p)return;const parts=runs(value,size),width=parts.reduce((sum,v)=>sum+v.width,0);ctx.fillStyle='#101b27ed';ctx.fillRect(p[0]-width/2-5,p[1]-size*.7,width+10,size*1.4);ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='middle';let x=p[0]-width/2;for(const part of parts){ctx.font=`${part.fontSize}px system-ui, sans-serif`;ctx.fillText(part.text,x,p[1]+(part.sub?size*.27:0));x+=part.width;}}
  function arrow(a,b,color='#f2c57c'){if(!a||!b)return;line(a,b,color,2);const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);line(b,[b[0]-8*Math.cos(angle-.4),b[1]-8*Math.sin(angle-.4)],color,2);line(b,[b[0]-8*Math.cos(angle+.4),b[1]-8*Math.sin(angle+.4)],color,2);}
  function triangle(p){polygon([p,[p[0]-15,p[1]+29],[p[0]+15,p[1]+29]],SUPPORT_FACES[1],SUPPORT_EDGE,2);}
  function supportTip(p){
    dot(p,5,'#40291f');
    ring(p,5,SUPPORT_EDGE);
    dot(p,2.3,'#fff1df');
  }
  function transform(b, {zoom, panX, panY}, reserve) {
    const top = 64, bottom = Math.max(top + 70, H - reserve);
    const width = Math.max(1, b.maxX - b.minX), height = Math.max(1, b.maxY - b.minY);
    const scale = Math.min((W - 105) / width, (bottom - top) / height) * zoom;
    const ox = W / 2 + panX - (b.minX + b.maxX) / 2 * scale;
    const oy = (top + bottom) / 2 + panY + (b.minY + b.maxY) / 2 * scale;
    return {
      ...b, s: scale, ox, oy,
      // Keep captions outside the full grid so zoomed edges can be reached by panning.
      plotTop: Math.min(top + panY, oy - b.maxY * scale),
      plotBottom: Math.max(bottom + panY, oy - b.minY * scale),
      point: (x, y) => [ox + x * scale, oy - y * scale]
    };
  }
  function drawGrid(t,enabled=true){if(!enabled)return;const step=Math.max(1,Math.ceil(28/t.s));for(let x=Math.ceil(t.minX);x<=t.maxX;x++){line(t.point(x,t.minY),t.point(x,t.maxY),x===0?'#829aad':'#294153',x===0?1.4:1);if(x%step===0)text(x,t.point(x,t.minY+.22),'#a5b8c8',14);}for(let y=Math.ceil(t.minY);y<=t.maxY;y++){line(t.point(t.minX,y),t.point(t.maxX,y),y===0?'#829aad':'#294153',y===0?1.4:1);if(y%step===0)text(y,t.point(t.minX+.22,y),'#a5b8c8',14);}text('x',t.point(t.maxX+.5,Math.max(t.minY,Math.min(t.maxY,0))),'#dce8f1',17);text('y',t.point(Math.max(t.minX,Math.min(t.maxX,0)),t.maxY+.45),'#dce8f1',17);}
  function positionPlan(items,project){const placed=[],lanes=[];for(const item of items){const anchor=project(item.start),width=Math.max(...item.labels.map(label=>labelWidth(label))),left=anchor[0]-width/2-7,right=anchor[0]+width/2+7;let lane=0;while(lanes[lane]?.some(range=>left<range[1]&&right>range[0]))lane++;(lanes[lane]??=[]).push([left,right]);placed.push({...item,anchor,lane});}return{items:placed,lanes:lanes.length,lineHeight:items.some(item=>item.labels.length>1)?42:24};}
  function layout2D(b,items,view,dimensionCount=0){let reserve=100+dimensionCount*29,t,plan;for(let pass=0;pass<4;pass++){t=transform(b,view,reserve);plan=positionPlan(items,p=>t.point(p[0],p[1]));reserve=54+plan.lanes*plan.lineHeight+(dimensionCount?dimensionCount*29+23:0);}t=transform(b,view,reserve);plan=positionPlan(items,p=>t.point(p[0],p[1]));return{t,plan};}
  function drawPositions(plan,bottom,released,panX){
    const base=bottom+39;
    for(const item of plan.items){const y=base+item.lane*plan.lineHeight;line([item.anchor[0],y-12],item.anchor,item.color+'a0',1);if(released)ring(item.anchor,4,item.color);else dot(item.anchor,4,item.color);}
    text(released?'Starting positions':'Positions',[W/2+panX,bottom+15],'#8fa7bb',14);
    for(const item of plan.items){const y=base+item.lane*plan.lineHeight;item.labels.forEach((label,i)=>boxLabel(label,[item.anchor[0],y+i*19],item.color,16));}
    return base+(plan.lanes-1)*plan.lineHeight+(plan.lineHeight===42?19:0)+14;
  }
  function drawDimensions(items,t,top){return items.map((item,i)=>{const y=top+25+i*29,a=t.point(item.x,0)[0],b=t.point(item.pivot,0)[0];line([a,y],[b,y],item.color,1.4);line([a,y-4],[a,y+4],item.color,1.4);line([b,y-4],[b,y+4],item.color,1.4);boxLabel(`${item.label} = ${number(Math.abs(item.x-item.pivot))}`,[(a+b)/2,y-11],item.color,16);return{y,x1:a,x2:b,label:item.label};});}
  function bodyParts(rs,world){return rs.map((r,i)=>{const cx=r.x+r.w/2,cy=r.y+r.h/2,current=world(cx,cy,0);return{id:String(i+1),label:'x'+SUB[i],area:r.w*r.h,cx,cy,worldX:current[0],worldY:current[1],worldZ:current[2]||0};});}
  function beamFrame(p,state,maxMass){
    const L=state.length,h=state.barHeight??state.barMass/L,loads=state.loads.map(load=>({x:load.x,mass:load.mass})),key=JSON.stringify(['beam-visible',L,h,state.pivot,loads]);
    if(!frames.has(key)){
      const initial=[[0,0],[L,0],[L,h],[0,h],...loads.flatMap(load=>beamLoadGeometry(load,state.pivot,0,h).vertices)],b=bounds(initial);
      frames.set(key,{minX:b.minX-1,maxX:b.maxX+1,minY:Math.min(-3,b.minY-1),maxY:b.maxY+1});
    }
    return frames.get(key);
  }
  function drawBeam(p,values,state,o){
    const h=state.barHeight??state.barMass/state.length,L=state.length,pivot=state.pivot,a=state.angle||0,co=Math.cos(a),si=Math.sin(a),world=(x,y=0)=>[pivot+(x-pivot)*co-y*si,(x-pivot)*si+y*co],symbols=state.loads.map(load=>beamLoadGeometry(load,pivot,a,h));
    const positions=state.loads.map((load,i)=>({start:[load.x,load.y??h+Math.sqrt(load.mass)/2],labels:[`x${SUB[i]} = ${number(load.x)}`],color:COLORS[i%COLORS.length]}));positions.splice(1,0,{start:[L/2,h/2],labels:[`x_b = ${number(L/2)}`],color:COLORS[2]});
    const dimensions=state.loads.map((load,i)=>({x:load.x,pivot,label:'d'+SUB[i],color:COLORS[i%COLORS.length]}));dimensions.splice(1,0,{x:L/2,pivot,label:'d_b',color:COLORS[2]});
    const {t,plan}=layout2D(beamFrame(p,state,o.massMax??p.massMax??40),positions,o,dimensions.length);drawGrid(t,o.showGrid);
    // The canvas clips the moving beam at the screen edges, including when zoomed and panned.
    const startBar=[[0,0],[L,0],[L,h],[0,h]],bar=startBar.map(v=>world(...v));
    if(o.released){polygon(startBar.map(v=>t.point(...v)),'#779ab30d','#a4bdcd35');state.loads.forEach((load,i)=>polygon(beamLoadGeometry(load,pivot,0,h).vertices.map(v=>t.point(...v)),COLORS[i%COLORS.length]+'0b',COLORS[i%COLORS.length]+'48'));}
    polygon(bar.map(v=>t.point(...v)),'#779ab3','#c8dce9');triangle(t.point(pivot,0));
    const blockViews=state.loads.map((load,i)=>{const pixels=symbols[i].vertices.map(v=>t.point(...v)),xs=pixels.map(p=>p[0]),ys=pixels.map(p=>p[1]);return{load,index:i,color:COLORS[i%COLORS.length],pixels,center:t.point(...symbols[i].center),box:{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}};});
    for(const block of blockViews){if(block.load.mass>0)polygon(block.pixels,block.color+'43',block.color,1.8);else ring(block.center,3,block.color);dot(block.center,3,block.color);if(o.showForces&&block.load.mass>0)arrow(block.center,[block.center[0],block.center[1]+55*block.load.mass/Math.max(state.barMass,...state.loads.map(v=>v.mass))]);}
    const massCaptions=[],barPixels=bar.map(v=>t.point(...v)),barBox={x:Math.min(...barPixels.map(p=>p[0])),y:Math.min(...barPixels.map(p=>p[1])),w:Math.max(...barPixels.map(p=>p[0]))-Math.min(...barPixels.map(p=>p[0])),h:Math.max(...barPixels.map(p=>p[1]))-Math.min(...barPixels.map(p=>p[1]))},overlap=(a,b)=>a.x<b.x+b.w+3&&a.x+a.w>b.x-3&&a.y<b.y+b.h+3&&a.y+a.h>b.y-3;
    for(const block of blockViews){const label=`m${SUB[block.index]} = ${number(block.load.mass)} kg`,width=labelWidth(label),height=24,side=block.index===0?-1:1,[x,y]=block.center,half=block.box.w/2;
      const points=[[x,block.box.y-17],[x+side*(half+width/2+7),y],[x-side*(half+width/2+7),y],[x,block.box.y+block.box.h+17],[x,t.plotTop+7]];
      let box=points.map(([cx,cy])=>({x:cx-width/2,y:cy-height/2,w:width,h:height})).find(candidate=>candidate.x>=o.panX+6&&candidate.x+candidate.w<=W+o.panX-6&&candidate.y>=t.plotTop-7&&candidate.y+candidate.h<=t.plotBottom+7&&!blockViews.some(other=>overlap(candidate,other.box))&&!overlap(candidate,barBox)&&!massCaptions.some(other=>overlap(candidate,other.box)));
      if(!box)box={x:Math.max(o.panX+6,Math.min(W+o.panX-width-6,x-width/2)),y:t.plotTop-7+block.index*27,w:width,h:height};massCaptions.push({text:label,box});boxLabel(label,[box.x+width/2,box.y+height/2],block.color,16);
    }
    const center=world(L/2,h/2);dot(t.point(...center),3,COLORS[2]);boxLabel(`bar ${number(state.barMass)} kg`,[W/2+o.panX,t.plotTop-22],COLORS[2],16);
    const labelsBottom=drawPositions(plan,t.plotBottom,o.released,o.panX),dimensionLanes=drawDimensions(dimensions,t,labelsBottom);
    lastTransform={kind:'beam',...t,symbols,barCorners:bar,barCenter:center,referenceGrid:{minX:t.minX,maxX:t.maxX,minY:t.minY,maxY:t.maxY},positionPlan:plan,dimensionLanes,massCaptions,blockViews,xFromScreen:x=>(x-t.ox)/t.s};
    return{kind:'beam',tilt:Math.abs(a),barHeight:h,readout:`Tilt ${number(a*180/Math.PI,1)}°`};
  }
  function laminaFrame(problem, rects, centerX) {
    if (frames.has(problem)) return frames.get(problem);
    const vertices = rects.flatMap(corners);
    const {minX, maxX} = bounds(vertices);
    const swept = [...vertices];
    // A support left of the center tips clockwise; one to its right tips
    // counterclockwise. At each angle the corner positions are linear in
    // the support coordinate, so the endpoints bound every placement.
    for (let degrees = -60; degrees <= 60; degrees += 5) {
      const angle = degrees * Math.PI / 180;
      const c = Math.cos(angle), s = Math.sin(angle);
      const supports = degrees < 0 ? [minX, centerX] : [centerX, maxX];
      for (const support of supports) {
        for (const [x, y] of vertices) {
          swept.push([support + (x - support) * c - y * s, (x - support) * s + y * c]);
        }
      }
    }
    const frame = padded(bounds(swept), .75);
    frames.set(problem, frame);
    return frame;
  }
  function drawLamina(p,values,state,o){
    const rs=state.rects||rectsOf(p),pivot=state.pivot||{x:values.x,y:0},a=state.angle||0,co=Math.cos(a),si=Math.sin(a),world=(x,y)=>[pivot.x+(x-pivot.x)*co-(y-pivot.y)*si,pivot.y+(x-pivot.x)*si+(y-pivot.y)*co,0],parts=bodyParts(rs,world),positions=parts.map((part,i)=>({start:[part.cx,part.cy],labels:[`x${SUB[i]} = ${number(part.cx)}`],color:COLORS[i%COLORS.length]}));
    const {t,plan}=layout2D(laminaFrame(p,rs,state.cx),positions,o);drawGrid(t,o.showGrid);
    rs.forEach((r,i)=>{const color=COLORS[i%COLORS.length];if(o.released)polygon(corners(r).map(v=>t.point(...v)),color+'08',color+'45');polygon(corners(r).map(v=>t.point(...world(...v))),color+'2e',color,1.5);dot(t.point(parts[i].worldX,parts[i].worldY),3,color);if(o.showForces){const c=t.point(parts[i].worldX,parts[i].worldY);arrow(c,[c[0],c[1]+55*parts[i].area/Math.max(...parts.map(v=>v.area))]);}});
    if(o.placed!==false)triangle(t.point(pivot.x,pivot.y));drawPositions(plan,t.plotBottom,o.released,o.panX);
    lastTransform={kind:'x',...t,supportPoint:o.placed?t.point(pivot.x,pivot.y):null,pieceInfo:parts,positionPlan:plan,world};return{kind:'x',pieceInfo:parts,tilt:Math.abs(a),readout:`Tilt ${number(a*180/Math.PI,1)}°`};
  }
  function topFrame(problem, rects) {
    if (frames.has(problem)) return frames.get(problem);
    const vertices = rects.flatMap(corners);
    const {minX, maxX, minY, maxY} = bounds(vertices);
    const swept = [...vertices];
    // In top view a 60° tilt foreshortens one direction by half. The
    // possible projections of a corner lie on a circle; its bounds are
    // largest at an edge of the range of possible support positions.
    for (const sx of [minX, maxX]) {
      for (const sy of [minY, maxY]) {
        for (const [x, y] of vertices) {
          const dx = x - sx, dy = y - sy;
          const radius = .25 * Math.hypot(dx, dy);
          const cx = sx + .75 * dx, cy = sy + .75 * dy;
          swept.push([cx - radius, cy - radius], [cx + radius, cy + radius]);
        }
      }
    }
    const frame = padded(bounds(swept), 1);
    frames.set(problem, frame);
    return frame;
  }
  function drawPlate(p,values,state,o){
    const rs=state.rects||rectsOf(p),support=state.support||{x:values.x,y:values.y},q=state.q||[1,0,0,0],world=(x,y,z=0)=>{const v=rotateQ(q,[x-support.x,y-support.y,z]);return[v[0]+support.x,v[1]+support.y,v[2]];},parts=bodyParts(rs,world),positions=parts.map((part,i)=>({start:[part.cx,part.cy,0],labels:[`x${SUB[i]} = ${number(part.cx)}`,`y${SUB[i]} = ${number(part.cy)}`],color:COLORS[i%COLORS.length]})),normal=rotateQ(q,[0,0,1]),tilt=Math.acos(Math.max(-1,Math.min(1,normal[2])));
    const b=bounds(rs.flatMap(corners)),span=Math.hypot(b.maxX-b.minX,b.maxY-b.minY);
    const height=Math.max(2,span*.16), halfWidth=height*.34, thickness=.1;
    const fulcrum=o.placed ? pyramidFaces({x:support.x,y:support.y,height,halfWidth}).map((face,i)=>({
      ...face, fill:SUPPORT_FACES[i], stroke:SUPPORT_EDGE, alpha:1
    })) : [];
    if(!o.view3d){
      const {t,plan}=layout2D(topFrame(p,rs),positions,o);
      const tip=o.placed ? t.point(support.x,support.y) : null;
      drawGrid(t,o.showGrid);
      // Looking straight down, all four sloped sides meet at the contact point.
      for(const face of fulcrum){
        if(face.id!=='base')polygon(face.vertices.map(([x,y])=>t.point(x,y)),face.fill,face.stroke,1.5);
      }
      rs.forEach((r,i)=>{
        const color=COLORS[i%COLORS.length];
        if(o.released)polygon(corners(r).map(v=>t.point(...v)),color+'08',color+'45');
        polygon(corners(r).map(v=>t.point(...world(...v))),color+'31',color,1.5);
        dot(t.point(parts[i].worldX,parts[i].worldY),3,color);
      });
      drawPositions(plan,t.plotBottom,o.released,o.panX);
      if(tip)supportTip(tip);
      lastTransform={kind:'xy',...t,supportPoint:tip,supportHalfWidth:halfWidth*t.s,pieceInfo:parts,positionPlan:plan,world};
      return{kind:'xy',pieceInfo:parts,tilt,readout:`Top view  tilt ${number(tilt*180/Math.PI,1)}°`};
    }
    let reserve=140,cam,plan,plotBottom;
    for(let pass=0;pass<4;pass++){plotBottom=Math.max(135,H-reserve);const scale=Math.min((W-150)/(span*1.1),(plotBottom-55)/(span*.83))*o.zoom;cam=createCamera({width:W,height:H,yaw:o.yaw,pitch:o.pitch,scale,distance:span*3,center:[(b.minX+b.maxX)/2,(b.minY+b.maxY)/2,-height*.23],screenCenter:[W*.49+o.panX,(55+plotBottom)/2+o.panY]});plan=positionPlan(positions,p=>cam.project(p));reserve=54+plan.lanes*plan.lineHeight;}
    plotBottom+=o.panY;
    const project=(x,y,z=thickness)=>cam.project(world(x,y,z));
    if(o.showGrid){const minX=Math.floor(b.minX)-1,maxX=Math.ceil(b.maxX)+1,minY=Math.floor(b.minY)-1,maxY=Math.ceil(b.maxY)+1;for(let x=minX;x<=maxX;x++)line(cam.project([x,minY,0]),cam.project([x,maxY,0]),x===0?'#829aad':'#324b60',x===0?1.4:1);for(let y=minY;y<=maxY;y++)line(cam.project([minX,y,0]),cam.project([maxX,y,0]),y===0?'#829aad':'#324b60',y===0?1.4:1);const step=Math.max(1,Math.ceil(28/cam.scale));for(let x=Math.ceil(b.minX);x<=b.maxX;x++)if(x%step===0)text(x,cam.project([x,minY-.4,0]),'#adc1d0',14);for(let y=Math.ceil(b.minY);y<=b.maxY;y++)if(y%step===0)text(y,cam.project([minX-.4,y,0]),'#adc1d0',14);text('x',cam.project([maxX+.6,0,0]),'#dce8f1',17);text('y',cam.project([0,maxY+.6,0]),'#dce8f1',17);}
    const faces=fulcrum;
    if(o.released)rs.forEach((r,i)=>polygon(corners(r).map(v=>cam.project([v[0],v[1],0])),COLORS[i%COLORS.length]+'06',COLORS[i%COLORS.length]+'38'));
    const plateFaces=[];
    const outline=p.polygon||p.outline;if(outline)outline.forEach((a,i)=>{const next=outline[(i+1)%outline.length];faces.push({plate:true,vertices:[world(...a,0),world(...next,0),world(...next,thickness),world(...a,thickness)],fill:'#a9c8da',stroke:'#bdd4e2',alpha:Math.min(1,o.opacity+.18)});});
    rs.forEach((r,i)=>faces.push({plate:true,vertices:corners(r).map(v=>world(...v,thickness)),fill:COLORS[i%COLORS.length],stroke:COLORS[i%COLORS.length],alpha:o.opacity}));faces.sort((a,b)=>cam.faceDepth(b.vertices)-cam.faceDepth(a.vertices));for(const f of faces){ctx.save();ctx.globalAlpha=f.alpha;const pixels=f.vertices.map(cam.project);polygon(pixels,f.fill,f.stroke);if(f.plate)plateFaces.push(pixels);ctx.restore();}
    if(o.showGrid)for(const r of rs){for(let x=Math.ceil(r.x);x<=r.x+r.w;x++)line(project(x,r.y),project(x,r.y+r.h),'#bfd7e566',.7);for(let y=Math.ceil(r.y);y<=r.y+r.h;y++)line(project(r.x,y),project(r.x+r.w,y),'#bfd7e566',.7);}
    parts.forEach((part,i)=>{const center=cam.project([part.worldX,part.worldY,part.worldZ]);dot(center,3,COLORS[i%COLORS.length]);if(o.showForces)arrow(center,cam.project([part.worldX,part.worldY,part.worldZ-2*part.area/Math.max(...parts.map(v=>v.area))]));});
    drawPositions(plan,plotBottom,o.released,o.panX);
    if(o.placed)supportTip(cam.project([support.x,support.y,0]));
    lastTransform={kind:'3d',camera:cam,plateFaces,referenceGrid:{...b,z:0},pieceInfo:parts,positionPlan:plan,world,plotBottom};return{kind:'3d',pieceInfo:parts,tilt,readout:`3D view  tilt ${number(tilt*180/Math.PI,1)}°`};
  }
  function drawOrbit(p,values,state,o){
    const initial=state.initialBodies||p.bodies,positions=initial.map((body,i)=>({start:[body.x,0],labels:[`x${SUB[i]} = ${number(body.x)}`],color:COLORS[i%COLORS.length]})),total=initial[0].mass+initial[1].mass,centerX=(initial[0].mass*initial[0].x+initial[1].mass*initial[1].x)/total,D=Math.abs(initial[1].x-initial[0].x),outer=Math.max(...initial.map(b=>Math.abs(b.x-centerX)+b.radius)),b={minX:centerX-outer-1,maxX:centerX+outer+1,minY:-outer-1,maxY:outer+1},layout=layout2D(b,positions,o),t=layout.t;
    drawGrid(t,o.showGrid);let history=orbitHistory.get(state);if(!history||state.time<history.time){history={time:-1,paths:[[],[]]};orbitHistory.set(state,history);}if(state.time!==history.time){history.time=state.time;state.bodies.forEach((body,i)=>{history.paths[i].push([...body.pos]);if(history.paths[i].length>1800)history.paths[i].shift();});}
    if(o.released)history.paths.forEach((path,i)=>{for(let k=1;k<path.length;k++)line(t.point(...path[k-1]),t.point(...path[k]),COLORS[i%COLORS.length]+'a0',1.7);});
    initial.forEach((body,i)=>{if(o.released)ring(t.point(body.x,0),body.radius*t.s,COLORS[i%COLORS.length]+'50');});
    const disks=state.bodies.map((body,i)=>({body,index:i,color:COLORS[i%COLORS.length],point:t.point(...body.pos),radius:initial[i].radius*t.s}));
    for(const disk of disks){dot(disk.point,disk.radius,disk.color+'60');ring(disk.point,disk.radius,disk.color);dot(disk.point,3,disk.color);}
    const captions=[],intersects=(box,disk)=>{const x=Math.max(box.x,Math.min(box.x+box.w,disk.point[0])),y=Math.max(box.y,Math.min(box.y+box.h,disk.point[1]));return Math.hypot(x-disk.point[0],y-disk.point[1])<disk.radius+5;};
    for(const disk of disks){
      const label=`${initial[disk.index].name}  m${SUB[disk.index]} = ${number(disk.body.mass)}`,width=labelWidth(label),height=24,side=disk.body.pos[0]>=centerX?1:-1,[x,y]=disk.point,r=disk.radius;
      const candidates=[[x+side*(r+width/2+8),y],[x,y-r-height/2-8],[x,y+r+height/2+8],[x-side*(r+width/2+8),y],[x,y-r-height*1.5-12],[x,y+r+height*1.5+12]];
      let chosen=candidates.map(([cx,cy])=>({x:cx-width/2,y:cy-height/2,w:width,h:height})).find(box=>box.x>=o.panX+6&&box.x+box.w<=W+o.panX-6&&box.y>=t.plotTop+1&&box.y+box.h<=t.plotBottom-1&&!disks.some(other=>intersects(box,other))&&!captions.some(other=>box.x<other.box.x+other.box.w+5&&box.x+box.w>other.box.x-5&&box.y<other.box.y+other.box.h+5&&box.y+box.h>other.box.y-5));
      if(!chosen)chosen={x:Math.max(o.panX+6,Math.min(W+o.panX-width-6,x-width/2)),y:t.plotTop+3+disk.index*30,w:width,h:height};
      captions.push({text:label,box:chosen,index:disk.index});boxLabel(label,[chosen.x+width/2,chosen.y+height/2],disk.color,16);
    }
    if(o.placed!==false){const mark=t.point(values.x,0);polygon([[mark[0],mark[1]-8],[mark[0]-6,mark[1]+5],[mark[0]+6,mark[1]+5]],'#f2c57c','#f2c57c');text('Prediction',[W/2+o.panX,t.plotTop-27],'#f2c57c',14);}
    if(o.released){const actual=state.bodies[0].pos.map((value,i)=>(state.bodies[0].mass*value+state.bodies[1].mass*state.bodies[1].pos[i])/total);cross(t.point(...actual),'#ffffff',6);}
    drawPositions(layout.plan,t.plotBottom,o.released,o.panX);lastTransform={kind:'orbit',...t,supportPoint:o.placed?t.point(values.x,0):null,positionPlan:layout.plan,referenceGrid:b,orbitCaptions:captions,disks,xFromScreen:x=>(x-t.ox)/t.s};return{kind:'orbit',tilt:0,readout:`Elapsed ${number(state.time/state.period,2)} orbits`};
  }
  function draw(problem,values,state,options={}){const o={view3d:true,zoom:1,panX:0,panY:0,showGrid:true,showForces:false,yaw:.58,pitch:.66,opacity:.46,placed:true,released:false,...options};ctx.clearRect(0,0,W,H);ctx.fillStyle='#101b27';ctx.fillRect(0,0,W,H);if(!state){lastTransform=null;return{kind:'none',tilt:0,readout:''};}if(problem.type==='orbit'||state.kind==='orbit')return drawOrbit(problem,values,state,o);if(state.q&&state.support)return drawPlate(problem,values,state,o);if(state.rects)return drawLamina(problem,values,state,o);return drawBeam(problem,values,state,o);}
  function screenToSupport(x,y){if(!lastTransform)return null;if(lastTransform.kind==='beam'||lastTransform.kind==='orbit')return{x:lastTransform.xFromScreen(x)};if(lastTransform.kind==='x'||lastTransform.kind==='xy'){const t=lastTransform,value={x:(x-t.ox)/t.s};if(t.kind==='xy')value.y=(t.oy-y)/t.s;return value;}return null;}
  function hitTarget(x, y) {
    const view = lastTransform;
    if (!view) return null;
    if (view.supportPoint) {
      const dx = x - view.supportPoint[0], dy = y - view.supportPoint[1];
      const onTriangle = view.kind === 'x' && dy >= 0 && dy <= 38
        && Math.abs(dx) <= 9 + Math.min(dy, 29) * 15 / 29;
      const onFootprint = view.kind === 'xy' && Math.max(Math.abs(dx), Math.abs(dy)) <= view.supportHalfWidth;
      if (onTriangle || onFootprint || Math.hypot(dx, dy) <= 19) return 'support';
    }
    if (view.kind === '3d') {
      for (const face of view.plateFaces) {
        if (face.some(point => !point)) continue;
        let inside = false;
        for (let i = 0, j = face.length - 1; i < face.length; j = i++) {
          const [ax, ay] = face[j], [bx, by] = face[i];
          const dx = bx - ax, dy = by - ay;
          const squaredLength = dx * dx + dy * dy;
          const along = squaredLength ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / squaredLength)) : 0;
          if (Math.hypot(x - ax - along * dx, y - ay - along * dy) <= 4) return 'plate';
          if ((ay > y) !== (by > y) && x < ax + dx * (y - ay) / dy) inside = !inside;
        }
        if (inside) return 'plate';
      }
    }
    return null;
  }
  resize();return{resize,draw,screenToSupport,hitTarget,get transform(){return lastTransform;}};
}
