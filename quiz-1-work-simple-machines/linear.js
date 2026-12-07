// The cart, hoist, and ramp use SI units. Canvas coordinates only scale the drawing.
(() => {
  "use strict";
  const C = {
    ink:"#142d60", muted:"#536b95", steel:"#91a7c8", pale:"#dce8fc",
    white:"#ffffff", panel:"#f4f8ff", blue:"#245de5", shadow:"#163da3",
    sky:"#8eb4ff", yellow:"#ffda60", gold:"#efba3d", force:"#dc4b59",
    loss:"#6751ac", lightLoss:"#e3dcfa", black:"#172749"
  };
  const g = 9.8;
  const viewW = 620, viewH = 360;
  const clip = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const format = (n, places = 1) => Number(n.toFixed(places)).toLocaleString("en-US");
  const numeric = (p, key, fallback) => Number.isFinite(+p[key]) ? +p[key] : fallback;

  function path(c, pts, color, width = 2, fill) {
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    if (color) { c.lineWidth = width; c.strokeStyle = color; c.stroke(); }
  }
  function line(c, x, y, x2, y2, color = C.ink, width = 2) {
    path(c, [[x, y], [x2, y2]], color, width);
  }
  function disc(c, x, y, r, fill, stroke, width = 1.5) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
  }
  function rect(c, x, y, w, h, fill, stroke, width = 1.5) {
    if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.strokeRect(x, y, w, h); }
  }
  function label(c, str, x, y, size = 15, color = C.ink, align = "left", weight = 500) {
    c.fillStyle = color; c.font = (weight >= 650 ? "bold " : "normal ") + size + "px Arial, sans-serif";
    c.textAlign = align; c.textBaseline = "middle"; c.fillText(str, x, y);
  }
  function arrow(c, x, y, x2, y2, color = C.force, width = 4, tip = 10) {
    const a = Math.atan2(y2 - y, x2 - x), len = Math.hypot(x2 - x, y2 - y);
    if (len < 1) return;
    const head = Math.min(tip, len * .5);
    line(c, x, y, x2 - Math.cos(a) * head * .6, y2 - Math.sin(a) * head * .6, color, width);
    c.save(); c.translate(x2, y2); c.rotate(a);
    path(c, [[0, 0], [-head, -head * .55], [-head, head * .55]], null, 0, color);
    c.restore();
  }
  function dash(c, x1, y1, x2, y2, color = C.muted) {
    c.save(); c.setLineDash([4, 5]); line(c, x1, y1, x2, y2, color, 1.25); c.restore();
  }
  function begin(c, w, h) {
    c.save();
    const scale = Math.min(w / viewW, h / viewH);
    c.translate((w - viewW * scale) / 2, (h - viewH * scale) / 2);
    c.scale(scale, scale);
    c.lineJoin = "round"; c.lineCap = "round";
  }
  function grad(c, x, y, x2, y2, top, bottom) {
    const fill = c.createLinearGradient(x,y,x2,y2);
    fill.addColorStop(0,top); fill.addColorStop(1,bottom); return fill;
  }
  function wheel(c, x, y, r, rotation) {
    const tire=grad(c,x,y-r,x,y+r,"#50648a",C.black);
    disc(c,x,y,r,tire,C.ink,2.4); disc(c,x,y,r*.72,C.steel,C.ink,1.5);
    disc(c,x,y,r*.54,C.panel,C.ink,1);
    for (let i=0;i<4;i++) {
      const a=rotation+i*Math.PI/2;
      line(c,x+Math.cos(a)*r*.20,y+Math.sin(a)*r*.20,
             x+Math.cos(a)*r*.44,y+Math.sin(a)*r*.44,C.muted,2.2);
    }
    disc(c,x,y,r*.17,C.yellow,C.ink,1);
  }
  function bolt(c,x,y,r=2.4) {
    disc(c,x,y,r,C.pale,C.ink,.9);
    line(c,x-r*.45,y+r*.45,x+r*.45,y-r*.45,C.muted,.8);
  }
  function weight(c,x,y,w,h,text) {
    // Front, right, and top faces of a slotted laboratory mass.
    const bevel=w*.065, depth=Math.min(12,w*.10), topFace=Math.min(8,h*.16);
    path(c,[[x,y+bevel],[x+bevel,y],[x+w-bevel,y],[x+w,y+bevel],[x+w,y+h],[x,y+h]],
      C.ink,2,grad(c,x,y,x,y+h,"#ffe98a",C.yellow));
    path(c,[[x+bevel,y],[x+bevel+depth,y-topFace],[x+w-bevel+depth,y-topFace],[x+w-bevel,y]],
      C.ink,1.5,"#fff4be");
    path(c,[[x+w-bevel,y],[x+w-bevel+depth,y-topFace],[x+w+depth,y+bevel-topFace],
      [x+w+depth,y+h-topFace],[x+w,y+h],[x+w,y+bevel]],C.ink,1.5,C.gold);
    line(c,x+bevel+1,y+h*.78,x+w-bevel-1,y+h*.78,C.gold,1.4);
    if (text) label(c,text,x+w/2,y+h*.45,Math.min(20,h*.56),C.ink,"center",700);
  }
  function cart(c,x,y,rotation,scale=1,showMass="") {
    // Axles, bearing housings, rubber wheels, aluminium chassis, and a ballast tray.
    c.save(); c.translate(x,y); c.scale(scale,scale);
    wheel(c,-31,-26,15,rotation); wheel(c,51,-26,15,rotation);
    path(c,[[-71,-63],[-53,-73],[63,-73],[79,-63],[62,-52],[-69,-52]],C.ink,2,C.sky);
    path(c,[[-69,-56],[-55,-63],[61,-63],[68,-55],[68,-31],[59,-23],[-58,-23],[-69,-33]],
      C.ink,2.5,grad(c,0,-63,0,-23,"#4d83fb",C.blue));
    path(c,[[68,-55],[79,-63],[79,-39],[68,-31]],C.ink,2,C.shadow);
    path(c,[[-64,-48],[62,-48],[62,-42],[-64,-42]],null,0,C.sky);
    // The top tray holds a removable slotted mass with a small steel handle.
    weight(c,-37,-94,64,28,"");
    c.beginPath(); c.moveTo(-16,-100); c.lineTo(-16,-106);
    c.quadraticCurveTo(-16,-112,-10,-112); c.lineTo(3,-112);
    c.quadraticCurveTo(9,-112,9,-106); c.lineTo(9,-100);
    c.strokeStyle=C.ink; c.lineWidth=4.8; c.stroke();
    rect(c,-82,-43,13,7,C.steel,C.ink,1.4);
    rect(c,-88,-49,7,18,C.black,C.ink,1.2);
    path(c,[[68,-46],[83,-46],[87,-43],[87,-38],[68,-38]],C.ink,1.5,C.steel);
    disc(c,80,-42,2.5,C.panel,C.ink,1);
    for (const ax of [-43,43]) {
      path(c,[[ax-12,-32],[ax+12,-32],[ax+9,-17],[ax-9,-17]],C.ink,1.5,C.shadow);
      wheel(c,ax,-14,14,rotation);
    }
    bolt(c,-59,-53); bolt(c,57,-53);
    // Two side slots make the extruded profile of the rail cart visible.
    if(showMass) {
      rect(c,-23,-43,46,15,C.panel,C.ink,1);
      label(c,showMass,0,-35,12,C.ink,"center",700);
    } else {
      line(c,-20,-34,20,-34,C.shadow,2.5); line(c,-17,-29,17,-29,C.shadow,1.4);
    }
    c.restore();
  }
  function steelTrack(c,y,start,end,details) {
    const left=12,right=599;
    for (const x of [56,530]) {
      path(c,[[x+7,y+17],[x+24,y+17],[x+29,y+38],[x+3,y+38]],C.ink,1.7,C.steel);
      rect(c,x-3,y+36,39,6,C.ink);
    }
    path(c,[[left,y],[left+12,y-8],[right+8,y-8],[right,y]],C.ink,1.6,C.pale);
    rect(c,left,y,right-left,23,grad(c,0,y,0,y+23,C.panel,C.steel),C.ink,1.8);
    for(let m=0;m<=60;m++) {
      const tx=start+(end-start)*m/60;
      const major=m%10===0;
      line(c,tx,y+1,tx,y+(major?12:m%5===0?9:6),major?C.ink:C.muted,major?1.6:1);
    }
    line(c,left+4,y+18,right-4,y+18,C.muted,1);
    for(let m=0;m<=6;m++) {
      if(details || m===0 || m===6) {
        const tx=start+(end-start)*m/6;
        label(c,m+" m",tx,y+40,15,C.ink,"center",650);
      }
    }
  }
  function carrier(c,x,y,rot,showMass) {
    c.save(); c.translate(x,y);
    wheel(c,-47,-11,11,rot); wheel(c,45,-11,11,rot);
    path(c,[[-67,-28],[57,-28],[67,-22],[59,-17],[-59,-17]],C.ink,2,C.blue);
    line(c,-40,-30,30,-58,C.ink,8); line(c,30,-30,-40,-58,C.ink,8);
    line(c,-40,-30,30,-58,C.sky,4); line(c,30,-30,-40,-58,C.sky,4);
    bolt(c,-5,-44,3.5);
    path(c,[[-54,-62],[42,-62],[53,-68],[-43,-68]],C.ink,1.8,C.sky);
    rect(c,-54,-62,96,6,C.blue,C.ink,1.6);
    weight(c,-38,-106,68,41,showMass);
    c.restore();
  }

  const workD = 6, cartM = 12, carryV = 1.5;
  function workState(p, time) {
    const mode = p.mode || "push", F = numeric(p, "force", 12);
    const T = mode === "push" ? Math.sqrt(2 * workD * cartM / F) : workD / carryV;
    const t = clip(time, 0, T);
    const x = mode === "push" ? .5 * (F / cartM) * t * t : mode === "carry" ? carryV * t : 0;
    return {mode, F, T, t, x, W: mode === "push" ? F * x : 0};
  }
  function drawWork(c,w,h,p,t,opts={}) {
    const s=workState(p,t), details=!!opts.details;
    begin(c,w,h);
    const start=139,end=441,floor=228,held=s.mode==="hold",push=s.mode==="push";
    const x=held?304:start+(end-start)*s.x/workD;
    // The plotted coordinate is the axle midpoint, calibrated to the ruler below it.
    steelTrack(c,floor,start,end,details);
    const rot=s.x*(end-start)/workD/14;
    if(push) cart(c,x,floor,rot,1.13,details?"12 kg":"");
    else carrier(c,x,floor,rot,"");
    if(push) {
      // Vector at the front attachment, directed along the level rail.
      const ax=x+92, ay=floor-47, len=31+2.2*s.F;
      arrow(c,ax,ay,ax+len,ay,C.force,5,14);
      arrow(c,35,36,64,36,C.force,4,10);
      label(c,details?"Applied push · "+format(s.F)+" N":"Applied push",77,36,18,C.force,"left",700);
    } else {
      const ay=floor-62, len=79+1.7*s.F;
      arrow(c,x,ay,x,ay-len,C.force,5,13);
      label(c,details?"Support · "+format(s.F)+" N":"Support",x+12,ay-len,18,C.force,"left",700);
    }
    const axisY=300;
    if(held) {
      dash(c,x,floor+24,x,axisY-7,C.blue);
      path(c,[[x,axisY-8],[x-6,axisY],[x+6,axisY]],null,0,C.blue);
      label(c,"Fixed position",x,axisY+19,18,C.ink,"center",700);
    } else {
      dash(c,start,floor+52,start,axisY+4,C.steel);
      dash(c,end,floor+52,end,axisY+4,C.steel);
      line(c,start,axisY,end,axisY,C.steel,1.4);
      if(s.x>.05) arrow(c,start,axisY,x,axisY,C.blue,4.5,11);
      disc(c,start,axisY,4.5,C.yellow,C.ink,1.4);
      disc(c,x,axisY,4.5,C.blue,C.ink,1);
      label(c,details?"Displacement · "+format(s.x,2)+" m":"Displacement",(start+end)/2,axisY+24,18,C.ink,"center",700);
    }
    c.restore();
  }
  const riseLift = 3;
  function liftState(p, time) {
    const m = numeric(p, "mass", 3), T = numeric(p, "time", 4), t = clip(time, 0, T);
    const a = 2 * riseLift / (T * T), y = .5 * a * t * t, v = a * t, F = m * (g + a);
    return {m, T, t, y, v, F, U: m * g * y, K: .5 * m * v * v, W: F * y};
  }
  function drawLift(c,w,h,p,t,opts={}) {
    const s=liftState(p,t),details=!!opts.details;
    begin(c,w,h);
    const cx=191, zero=291, rise=122, y=zero-rise*s.y/riseLift;
    // A portal frame with a trolley motor and a winding drum above the load.
    path(c,[[30,25],[42,17],[325,17],[314,25]],C.ink,1.8,C.sky);
    rect(c,30,25,284,14,C.blue,C.ink,2);
    rect(c,37,39,13,262,C.pale,C.ink,1.7);
    line(c,42,43,42,294,C.steel,2);
    path(c,[[49,39],[80,39],[49,73]],C.ink,1.8,C.sky);
    rect(c,28,299,33,7,C.ink);
    for(const bx of [38,301]) bolt(c,bx,31);
    rect(c,cx-52,43,79,18,C.steel,C.ink,1.8);
    for(const dx of [-37,15]) disc(c,cx+dx,42,7,C.black,C.ink,1.3);
    // The motor shaft drives the drum. Its rim moves upward on the cable side.
    path(c,[[cx-49,57],[cx-14,57],[cx-7,65],[cx-7,83],[cx-43,83],[cx-52,77]],C.ink,2,C.blue);
    for(let i=0;i<4;i++) line(c,cx-45+i*6,63,cx-45+i*6,76,C.sky,2);
    const drumX=cx-1, drumY=75;
    wheel(c,drumX,drumY,18,-s.y/.10);
    const cableX=drumX+17;
    line(c,cableX,drumY,cableX,y-77,C.ink,3);
    disc(c,cableX,y-76,4.8,C.yellow,C.ink,1.6);
    path(c,[[cx-39,y-49],[cableX,y-72],[cx+43,y-50]],C.ink,2.7);
    weight(c,cx-49,y-45,94,45,details?format(s.m)+" kg":"");
    const wr=44,tr=wr*s.F/(s.m*g);
    arrow(c,cx+47,y-45,cx+47,y-45-tr,C.force,4.5,12);
    arrow(c,cx-49,y-22,cx-49,y-22+wr,C.ink,4.5,12);
    const meterX=294;
    line(c,meterX,zero-rise,meterX,zero,C.muted,1.8);
    for(let i=0;i<=6;i++) {
      if(!details && i%6!==0)continue;
      const ty=zero-rise*i/6;
      line(c,meterX-(i%2===0?6:3),ty,meterX+4,ty,C.muted,1.5);
      if(i%2===0)label(c,i/2+" m",meterX+9,ty,15,C.muted,"left",650);
    }
    dash(c,cx+59,y,meterX-6,y,C.steel);
    path(c,[[meterX-3,y],[meterX-10,y-4],[meterX-10,y+4]],null,0,C.blue);
    arrow(c,90,333,90,314,C.force,3.5,8); label(c,"Cable pull",102,323,17,C.force,"left",700);
    arrow(c,215,314,215,333,C.ink,3.5,8); label(c,"Weight",226,323,17,C.ink,"left",700);

    const left=371,barWidth=221;
    label(c,"Energy gained",left,81,23,C.ink,"left",700);
    const full=s.F*riseLift, bars=[
      [s.U,"Gravitational potential",C.blue],
      [s.K,"Kinetic",C.gold]
    ];
    bars.forEach(([val,name,color],i)=>{
      const top=125+i*76;
      label(c,name,left,top,17,C.ink,"left",650);
      rect(c,left,top+15,barWidth,14,C.pale,C.steel,1);
      if(val>0)rect(c,left+1,top+16,(barWidth-2)*val/full,12,color);
      if(details) label(c,format(val,2)+" J",left+barWidth,top+46,15,C.muted,"right",650);
    });
    c.restore();
  }

  const rampM = 6, rampH = 1.2, rampV = .65, roughL = 3.6;
  function rampState(p, time, rough) {
    const L = rough ? roughL : numeric(p, "length", 3.6);
    const mu = rough ? numeric(p, "mu", .25) : 0;
    const T = L / rampV, t = clip(time, 0, T), d = rampV * t, theta = Math.asin(rampH / L);
    const friction = mu * rampM * g * Math.cos(theta), lift = rampM * g * Math.sin(theta);
    const F = lift + friction;
    return {L, mu, T, d, theta, F, friction, out:lift*d, loss:friction*d, efficiency:100*lift/F};
  }
  function drawRamp(c,w,h,p,t,rough,opts={}) {
    const s=rampState(p,t,rough),details=!!opts.details;
    begin(c,w,h);
    const unit=86, run=Math.cos(s.theta)*s.L*unit, sy=257;
    const sx=300-run/2, ex=sx+run, ey=sy-rampH*unit;
    const rail=9;
    // The test rig has an open triangulated frame and a yellow top edge.
    const lead=42, cs=Math.cos(s.theta), sn=Math.sin(s.theta);
    const leadX=sx-lead*cs, leadY=sy+lead*sn, outX=ex+lead*cs, outY=ey-lead*sn;
    line(c,14,sy+31,603,sy+31,C.steel,2);
    const n=Math.max(3,Math.round(run/53)), dx=run/n;
    for(let i=0;i<n;i++) {
      const x0=sx+i*dx,x1=x0+dx,top=sy-Math.tan(s.theta)*(x0-sx);
      const nextTop=sy-Math.tan(s.theta)*(x1-sx);
      if(i>0)line(c,x0,top+5,x0,sy+5,C.steel,4.2);
      line(c,x0+2,sy+5,x1-1,nextTop+7,C.sky,4);
    }
    rect(c,sx-3,sy+3,run+45,6,C.muted,C.ink,1.2);
    for(const px of [sx+4,ex+22]) {
      rect(c,px,sy+9,7,20,C.steel,C.ink,1.2);
      rect(c,px-4,sy+27,15,5,C.ink);
    }
    // Short lead-in and overrun rails support both wheels past the calibrated endpoints.
    path(c,[[leadX,leadY],[sx,sy],[sx,sy+rail],[leadX,leadY+rail]],C.ink,1.5,C.sky);
    path(c,[[ex,ey],[outX,outY],[outX+9,outY],[outX+9,outY+rail],[ex,ey+rail]],C.ink,1.5,C.sky);
    line(c,outX+3,outY+rail,outX+3,sy+2,C.steel,3);
    path(c,[[sx-1,sy],[ex,ey],[ex+40,ey],[ex+40,ey+rail],[ex+1,ey+rail],[sx-1,sy+rail]],
      C.ink,1.8,C.blue);
    line(c,sx,sy,ex,ey,rough?C.loss:C.yellow,2.5);
    for(const [markX,markY] of [[sx,sy],[ex,ey]]) {
      line(c,markX,markY+2,markX,markY+rail-1,C.yellow,3);
    }
    for(const px of [ex+3,ex+33]) {
      rect(c,px,ey+rail+1,5,sy-ey-rail+2,C.steel,C.ink,1);
      rect(c,px-4,sy+7,14,5,C.ink);
    }
    if(rough && s.mu>0) {
      const pitch=18-18*s.mu;
      for(let a=6;a<s.L*unit-3;a+=pitch) {
        const gx=sx+a*Math.cos(s.theta), gy=sy-a*Math.sin(s.theta);
        line(c,gx-1.2,gy+1,gx+1.6,gy-1.3,C.loss,1.6);
      }
    }
    // The solid cargo and the arrow both rotate onto the true slope of the rail.
    const vx=sx+s.d*unit*Math.cos(s.theta),vy=sy-s.d*unit*Math.sin(s.theta);
    c.save();c.translate(vx,vy);c.rotate(-s.theta);
    if(rough) {
      path(c,[[-49,-12],[39,-12],[51,-20],[47,-8],[38,-1],[-48,-1],[-54,-5]],
        C.ink,2.3,C.blue);
      weight(c,-35,-48,64,34,details?"6 kg":"");
      line(c,-33,-3,38,-3,C.loss,2.8);
    } else { cart(c,0,0,s.d*unit/(14*.67),.67,details?"6 kg":""); }
    const tail=rough?37:52, fy=rough?-27:-29, forceScale=1.55;
    arrow(c,tail,fy,tail+s.F*forceScale,fy,C.force,4.4,10);
    if(rough && s.friction>.005)arrow(c,-38,-12,-38-s.friction*forceScale,-12,C.loss,4.4,10);
    c.restore();
    // Show the distance through which the load rises and the path along the rail.
    const dimX=ex+58;
    line(c,dimX,ey,dimX,sy,C.muted,1.5);
    line(c,dimX-4,ey,dimX+4,ey,C.muted,1.5);
    line(c,dimX-4,sy,dimX+4,sy,C.muted,1.5);
    label(c,"1.2 m",Math.min(dimX+7,572),(ey+sy)/2,15,C.ink,"left",650);
    const dy=35;
    if(details) { dash(c,sx,sy+12,sx,sy+dy+1,C.steel); dash(c,ex,ey+3,ex,ey+dy+1,C.steel); }
    c.save();c.translate((sx+ex)/2,(sy+ey)/2+dy);c.rotate(-s.theta);
    line(c,-s.L*unit/2,0,s.L*unit/2,0,C.muted,1.5);
    for(const side of [-1,1])line(c,side*s.L*unit/2,-4,side*s.L*unit/2,4,C.muted,1.5);
    rect(c,-26,-9,52,18,C.white);
    label(c,format(s.L,1)+" m",0,0,16,C.ink,"center",700);c.restore();
    arrow(c,35,36,64,36,C.force,4,10);
    label(c,details?"Pull · "+format(s.F,1)+" N":"Applied pull",77,36,18,C.force,"left",700);
    if(rough) {
      arrow(c,270,36,241,36,C.loss,4,10);
      label(c,details?"Friction · "+format(s.friction,1)+" N":"Sliding friction",281,36,18,C.loss,"left",700);
    }
    if(details) {
      label(c,rough?"Input work":"Load weight",31,326,16,C.muted);
      label(c,rough?format(s.F*s.d,1)+" J":format(rampM*g,1)+" N",136,326,18,C.ink,"left",700);
    }
    c.restore();
  }

  window.QSim = window.QSim || {};
  window.QSim.linear = function (kind) {
    if (kind === "work") return {
      controls: [
        {key:"mode",label:"Trial",value:"push",options:[{value:"push",label:"Push cart"},{value:"carry",label:"Carry level"},{value:"hold",label:"Hold still"}]},
        {key:"force",label:"Force size",min:4,max:20,step:2,value:12,unit:"N"}
      ],
      description:"The cart starts from rest. In the carry and hold trials, the load weighs exactly as much as the selected upward force.",
      duration:p => workState(p, 0).T,
      metrics:(p,t) => {
        const s=workState(p,t);
        return [{label:"Applied force",value:format(s.F)+" N"},{label:"Distance moved",value:format(s.x,2)+" m"},{label:"Work by this force",value:format(s.W,2)+" J"}];
      }, draw:drawWork
    };
    if (kind === "lift") return {
      controls:[
        {key:"mass",label:"Load mass",min:2,max:8,step:1,value:3,unit:"kg"},
        {key:"time",label:"Lift time",min:2,max:6,step:1,value:4,unit:"s"}
      ],
      description:"A hoist accelerates a load upward from rest. The trial ends as the rising load passes the 3 m mark.",
      duration:p=>liftState(p,0).T,
      metrics:(p,t)=>{
        const s=liftState(p,t);
        return [{label:"Load height",value:format(s.y,2)+" m"},{label:"Cable work",value:format(s.W,2)+" J"},{label:"Average power so far",value:s.t>0?format(s.W/s.t,2)+" W":"—"}];
      }, draw:drawLift
    };
    const rough = kind === "friction";
    return {
      controls:rough ? [{key:"mu",label:"Sliding friction (μ)",min:0,max:.5,step:.05,value:.25,unit:""}] :
        [{key:"length",label:"Ramp length",min:2,max:5,step:.2,value:3.6,unit:"m"}],
      description:rough ? "Compare smooth and rough surfaces on the same ramp. The uphill pull balances gravity along the ramp and sliding friction." :
        "A 6 kg cart climbs a smooth ramp at 0.65 m/s. Each ramp reaches the same 1.2 m height.",
      duration:p=>rampState(p,0,rough).T,
      metrics:(p,t)=>{
        const s=rampState(p,t,rough);
        return rough ? [{label:"Useful work",value:format(s.out,1)+" J"},{label:"Friction loss",value:format(s.loss,1)+" J"},{label:"Efficiency in motion",value:format(s.efficiency,1)+"%"}] :
          [{label:"Ideal advantage",value:format(s.L/rampH,2)+"×"},{label:"Work by pull",value:format(s.F*s.d,1)+" J"},{label:"Height gained",value:format(s.d*Math.sin(s.theta),2)+" m"}];
      },
      draw:(c,w,h,p,t,opts)=>drawRamp(c,w,h,p,t,rough,opts)
    };
  };
})();
