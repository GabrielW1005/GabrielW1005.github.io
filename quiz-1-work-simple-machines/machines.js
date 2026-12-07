/* Ideal, massless classroom machines. Motion is prescribed at steady speed. */
(() => {
  'use strict';
  window.QSim = window.QSim || {};

  const C = {
    ink: '#173644', muted: '#49636a', faint: '#adbbb5', teal: '#08756e',
    sea: '#69b6a5', pale: '#b9dbca', amber: '#ba5718', gold: '#edab51',
    wood: '#ddbc88', paper: '#fbf8ef', metal: '#809998', light: '#e9eee5'
  };
  const TAU = 2 * Math.PI;
  const seconds = 6;
  const done = t => Math.max(0, Math.min(1, (Number(t) || 0) / seconds));
  const number = n => Number(n.toFixed(2)).toLocaleString('en-US', {maximumFractionDigits: 2});
  const reading = (label, n, unit) => ({label, value: number(n) + ' ' + unit});
  const loadControl = (label = 'Resisting load') => ({
    key: 'load', label, min: 40, max: 160, step: 10, value: 90, unit: 'N'
  });
  function stroke(c, coords, color = C.ink, width = 2, dash = []) {
    c.save();
    c.strokeStyle = color; c.lineWidth = width;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(dash);
    c.beginPath(); c.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i+1]);
    c.stroke(); c.restore();
  }
  function shape(c, points, fill, outline = C.ink, width = 2) {
    c.beginPath(); c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
    c.closePath(); c.fillStyle = fill; c.fill();
    if (outline) {c.strokeStyle = outline; c.lineWidth = width; c.lineJoin = 'round'; c.stroke();}
  }
  function box(c,x,y,w,h,fill,outline=C.ink,r=4,width=2) {
    c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=fill; c.fill();
    if(outline) { c.strokeStyle=outline; c.lineWidth=width; c.stroke(); }
  }
  function disk(c,x,y,r,fill,outline = C.ink,width = 2) {
    c.beginPath(); c.arc(x,y,r,0,TAU); c.fillStyle=fill; c.fill();
    if(outline) {c.strokeStyle=outline; c.lineWidth=width; c.stroke();}
  }
  function caption(c,x,y,str,opts={}) {
    c.save(); c.font=(opts.bold?'700 ':'600 ')+(opts.size||15)+'px "Arial", sans-serif';
    c.textAlign=opts.align||'left'; c.textBaseline='middle';
    if (!opts.plain) {c.strokeStyle=C.paper; c.lineJoin='round'; c.lineWidth=5; c.strokeText(str,x,y);}
    c.fillStyle=opts.color||C.ink; c.fillText(str,x,y); c.restore();
  }
  function arrow(c,x1,y1,x2,y2,color=C.amber,width=3) {
    stroke(c,[x1,y1,x2,y2],color,width);
    const a=Math.atan2(y2-y1,x2-x1),h=10,wing=5;
    const bx=x2-h*Math.cos(a), by=y2-h*Math.sin(a);
    shape(c,[x2,y2,bx+wing*Math.sin(a),by-wing*Math.cos(a),bx-wing*Math.sin(a),by+wing*Math.cos(a)],color,null);
  }
  function brace(c,x1,x2,y,label) {
    stroke(c,[x1,y-4,x1,y+4,x1,y,x2,y,x2,y-4,x2,y+4],C.muted,1.3);
    caption(c,(x1+x2)/2,y+14,label,{align:'center',color:C.muted,size:13});
  }
  function anchor(c,x,y,width=70) {
    box(c,x-width/2,y-7,width,12,C.light,C.muted,3,1.5);
    for(let q=x-width/2+7;q<x+width/2-3;q+=11) stroke(c,[q,y-6,q-5,y+3],C.faint,1.2);
  }
  function weight(c,x,top,mass,w=61,h=38) {
    box(c,x-w/2,top,w,h,C.gold,C.ink,5);
    stroke(c,[x-w/2+5,top+5,x+w/2-5,top+5],'#f8ce8a',2);
    caption(c,x,top+h/2+2,number(mass)+' N',{align:'center',plain:true,size:14,bold:true});
  }
  function sheave(c,x,y,r,angle) {
    disk(c,x,y,r,C.teal,C.ink,2.4);
    disk(c,x,y,r-4,C.pale,C.ink,1);
    for(let i=0;i<4;i++){
      const a=angle+i*TAU/4;
      stroke(c,[x+Math.cos(a)*4,y+Math.sin(a)*4,x+Math.cos(a)*(r-8),y+Math.sin(a)*(r-8)],C.teal,3);
    }
    disk(c,x,y,4.5,C.paper,C.ink,1.5);
  }
  function openArc(c,x,y,r,start,end,color,width=3,ccw=false) {
    c.beginPath(); c.arc(x,y,r,start,end,ccw); c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function shaft(c,x,y,angle,r) {
    c.save(); c.translate(x,y); c.rotate(angle);
    stroke(c,[0,0,r,0],C.ink,8); stroke(c,[2,0,r,0],C.sea,4.5);
    disk(c,r,0,6,C.gold,C.ink,2); disk(c,0,0,5,C.paper,C.ink,2);
    c.restore();
  }
  // Wheel rotation is measured in screen coordinates; positive turns run clockwise.
  function crankArrow(c,x,y,r,a,sign) {
    const startX=x+r*Math.cos(a), startY=y+r*Math.sin(a);
    const dx=-sign*Math.sin(a), dy=sign*Math.cos(a);
    arrow(c,startX,startY,startX+28*dx,startY+28*dy);
  }
  function framed(draw) {
    return (ctx,w,h,p,t) => {
      const scale = Math.min(w/620,h/360);
      if (!(scale > 0)) return;
      ctx.save(); ctx.translate((w-620*scale)/2,(h-360*scale)/2); ctx.scale(scale,scale);
      draw(ctx,p,done(t)); ctx.restore();
    };
  }
  function make(controls,description,metrics,draw) {
    return {controls,description,metrics:(p,t)=>metrics(p,done(t)),draw:framed(draw),duration:()=>seconds};
  }

  const leverLayouts = {
    pivot:{x:373,effort:-250,load:100}, load:{x:95,effort:400,load:160},
    effort:{x:95,effort:160,load:400}, pry:{x:374,effort:-240,load:80}
  };
  function lever() {
    const choices=[
      {value:'pivot',label:'Pivot in middle'}, {value:'load',label:'Load in middle'},
      {value:'effort',label:'Effort in middle'}, {value:'pry',label:'Pry bar'}
    ];
    const geom=(p,u)=>{
      const layout=leverLayouts[p.layout]||leverLayouts.pivot;
      const a=Math.asin(.20*u);
      const ex=layout.x+layout.effort*Math.cos(a), ey=193-layout.effort*Math.sin(a);
      const lx=layout.x+layout.load*Math.cos(a), ly=193-layout.load*Math.sin(a);
      return {...layout,ex,ey,lx,ly,a,f:Number(p.load)*layout.load/Math.abs(layout.effort)};
    };
    return make([{key:'layout',label:'Arrangement',options:choices,value:'pivot'},loadControl()],
      'The rigid bar turns slowly. Vertical forces balance in torque about a frictionless pivot.',
      (p,u)=>{const g=geom(p,u); return [reading('Input force',g.f,'N'),reading('Input travel',Math.abs(g.ey-193)/2,'cm'),reading('Load rise',(193-g.ly)/2,'cm')];},
      (c,p,u)=>{
        const g=geom(p,u), pry=p.layout==='pry';
        const shorter=Math.min(g.effort,0,g.load)-19, longer=Math.max(g.effort,g.load,0)+18;
        const pushDown=g.effort<0;
        // Draw the original level to make the vertical change visible without a force arrow.
        stroke(c,[g.x+shorter,193,g.x+longer,193],C.faint,1.5,[4,5]);
        shape(c,[g.x,193,g.x-28,255,g.x+28,255],C.metal);
        anchor(c,g.x,258,76);
        c.save(); c.translate(g.x,193); c.rotate(-g.a);
        if(pry) {
          shape(c,[shorter,-6,-20,-6,7,-10,longer,-4,longer,1,12,5,-19,6,shorter,6],C.sea);
          box(c,shorter,-8,62,16,C.teal,C.ink,6);
        } else {
          box(c,shorter,-7,longer-shorter,14,C.sea,C.ink,5);
          for(let k=Math.ceil(shorter/25)*25;k<longer-5;k+=25) stroke(c,[k,1,k,5],C.teal,1.3);
        }
        c.restore();
        disk(c,g.x,193,7,C.paper,C.ink,2.5);
        if(pry) {
          box(c,g.lx-29,g.ly-22,81,13,C.wood,C.ink,2);
          stroke(c,[g.lx-26,g.ly-17,g.lx+42,g.ly-17],'#98784e',1);
        } else {
          weight(c,g.lx,g.ly-47,p.load,62,38);
        }
        if(pushDown) arrow(c,g.ex,g.ey-65,g.ex,g.ey-11);
        else arrow(c,g.ex,g.ey+61,g.ex,g.ey+10);
        caption(c,g.ex+(pushDown?-13:16),pushDown?g.ey-61:g.ey+48,'Effort',{color:C.amber,align:pushDown?'right':'left'});
        arrow(c,g.lx+41,g.ly-14,g.lx+41,g.ly-50,C.teal,3);
        caption(c,g.lx+39,g.ly-66,pry?'Lid':'Load',{align:'center',color:C.teal});
        const side=pushDown?-1:1;
        stroke(c,[g.x+side*13,217,g.x+side*39,233],C.muted,1.2);
        caption(c,g.x+side*43,236,'Pivot',{color:C.muted,align:pushDown?'right':'left'});
        if(pry) caption(c,g.lx+4,g.ly-34,number(p.load)+' N',{align:'center',size:13,color:C.muted});
        const effortArm='Effort arm '+Math.abs(g.effort)/2+' cm', loadArm='Load arm '+g.load/2+' cm';
        if(g.effort<0) {
          brace(c,g.x+g.effort,g.x,292,effortArm); brace(c,g.x,g.x+g.load,292,loadArm);
        } else {
          brace(c,g.x,g.x+Math.min(g.effort,g.load),280,g.effort<g.load?effortArm:loadArm);
          brace(c,g.x,g.x+Math.max(g.effort,g.load),310,g.effort<g.load?loadArm:effortArm);
        }
      });
  }

  function pulley() {
    return make([{key:'rig',label:'Rigging',value:'moving',options:[{value:'fixed',label:'Fixed pulley'},{value:'moving',label:'Movable pulley'}]},loadControl()],
      'One light rope runs over frictionless pulleys. Each supporting rope segment carries equal tension.',
      (p,u)=>{const supports=p.rig==='fixed'?1:2; return [reading('Pull force',Number(p.load)/supports,'N'),reading('Rope pulled',40*u,'cm'),reading('Load rise',40*u/supports,'cm')];},
      (c,p,u)=>{
        const fixed=p.rig==='fixed', distance=78*u;
        if(fixed) {
          const x=311,y=99,r=36,top=244-distance,end=145+distance;
          anchor(c,x,46); stroke(c,[x,49,x,y],C.muted,5);
          sheave(c,x,y,r,distance/r);
          stroke(c,[x-r,top,x-r,y],C.ink,3); openArc(c,x,y,r,Math.PI,TAU,C.ink);
          stroke(c,[x+r,y,x+r,end],C.ink,3);
          weight(c,x-r,top,p.load);
          box(c,x+r-11,end-2,22,7,C.amber,C.ink,3,1);
          arrow(c,x+r+23,end-10,x+r+23,end+24);
          caption(c,x+r+36,end+16,'Pull',{color:C.amber});
          caption(c,x-80,y+53,'Supporting rope',{align:'right',color:C.muted});
          stroke(c,[x-74,y+53,x-r,y+53],C.muted,1);
          arrow(c,x-r-47,top+23,x-r-47,top-9,C.teal);
          caption(c,x-r-57,top+13,'Load',{align:'right',color:C.teal});
        } else {
          const ax=225,mr=32,mx=ax+mr, my=207-distance/2, r=27, fx=mx+mr+r,fy=86;
          const end=125+distance;
          anchor(c,(ax+fx)/2,46,fx-ax+52);
          stroke(c,[fx,49,fx,fy],C.muted,5);
          sheave(c,fx,fy,r,distance/r);
          sheave(c,mx,my,mr,-distance/(2*mr));
          stroke(c,[ax,48,ax,my],C.ink,3); openArc(c,mx,my,mr,Math.PI,0,C.ink,3,true);
          stroke(c,[mx+mr,my,mx+mr,fy],C.ink,3);
          openArc(c,fx,fy,r,Math.PI,TAU,C.ink);
          stroke(c,[fx+r,fy,fx+r,end],C.ink,3);
          stroke(c,[mx,my,mx,my+mr+13],C.muted,4);
          weight(c,mx,my+mr+13,p.load);
          box(c,fx+r-11,end-2,22,7,C.amber,C.ink,3,1);
          arrow(c,fx+r+23,end-8,fx+r+23,end+26);
          caption(c,fx+r+35,end+17,'Pull',{color:C.amber});
          arrow(c,mx-47,my+52,mx-47,my+17,C.teal);
          caption(c,mx-59,my+48,'Load',{color:C.teal,align:'right'});
          caption(c,ax-14,84,'Anchored end',{align:'right',color:C.muted});
          stroke(c,[ax-10,79,ax,60],C.muted,1);
          caption(c,fx+52,65,'Fixed pulley',{color:C.muted});
          stroke(c,[fx+47,67,fx+18,79],C.muted,1);
          caption(c,mx+115,my+75,'Movable pulley',{color:C.muted});
          stroke(c,[mx+110,my+70,mx+25,my+20],C.muted,1.2);
        }
      });
  }

  function wheel() {
    const axle=7, scale=2.6;
    return make([{key:'radius',label:'Wheel radius',min:18,max:36,step:2,value:26,unit:'cm'},loadControl()],
      'The wheel and axle share a shaft. One wheel revolution winds one axle circumference of rope.',
      (p,u)=>[reading('Rim force',Number(p.load)*axle/Number(p.radius),'N'),reading('Rim travel',TAU*Number(p.radius)*u,'cm'),reading('Load rise',TAU*axle*u,'cm')],
      (c,p,u)=>{
        const x=171,y=156,r=Number(p.radius)*scale,a=TAU*u-Math.PI/2,dx=434,dr=axle*scale;
        stroke(c,[x,y,dx,y],C.faint,2,[5,5]);
        caption(c,302,y+21,'Shared shaft',{align:'center',color:C.muted,size:13});
        sheave(c,x,y,r,a);
        disk(c,x,y,r*.30,C.sea,C.ink,2);
        stroke(c,[x,y,x+r*Math.cos(a),y+r*Math.sin(a)],C.teal,5);
        disk(c,x+r*Math.cos(a),y+r*Math.sin(a),6,C.gold,C.ink,1.7);
        crankArrow(c,x,y,r,a,1);
        const top=302-TAU*dr*u;
        stroke(c,[dx-dr,y,dx-dr,top],C.ink,3);
        sheave(c,dx,y,dr,a);
        weight(c,dx-dr,top,p.load,60,34);
        arrow(c,dx-dr+48,top+22,dx-dr+48,top-8,C.teal);
        caption(c,x,39,'Wheel · radius '+p.radius+' cm',{align:'center',bold:true});
        caption(c,dx,39,'Axle · radius 7 cm',{align:'center',bold:true});
        caption(c,x,280,'Push along the rim',{align:'center',color:C.amber});
      });
  }

  function wedge() {
    const thick=12, scale=4, strokeLength=16;
    return make([{key:'length',label:'Wedge length',min:20,max:44,step:2,value:32,unit:'cm'},loadControl('Resistance per block')],
      'A frictionless wedge pushes two guided blocks apart. Each block resists with the selected force.',
      (p,u)=>[reading('Push force',Number(p.load)*thick/Number(p.length),'N'),reading('Wedge travel',strokeLength*u,'cm'),reading('Each block moves',strokeLength*u*thick/(2*Number(p.length)),'cm')],
      (c,p,u)=>{
        const L=Number(p.length)*scale,T=thick*scale, mouth=321,cy=186, travel=strokeLength*scale*u;
        const gap=travel*T/L, tip=mouth+travel, base=tip-L;
        const top=cy-gap/2, bottom=cy+gap/2, bw=188,bh=50;
        // The nearest edges of the vertically guided blocks touch the sloping faces.
        for(const x of [mouth+29,mouth+bw-28]) stroke(c,[x,63,x,303],C.faint,1.7,[3,5]);
        for(const by of [top-bh,bottom]){
          box(c,mouth,by,bw,bh,C.wood,C.ink,2);
          for(let i=0;i<3;i++){
            const yy=by+11+i*13;
            stroke(c,[mouth+10,yy,mouth+49,yy+1,mouth+73,yy-2], '#b49462',1);
            stroke(c,[mouth+121,yy+1,mouth+160,yy-1,mouth+bw-9,yy], '#b49462',1);
          }
        }
        shape(c,[base,cy-T/2,tip,cy,base,cy+T/2],C.sea,C.ink);
        stroke(c,[base+4,cy-T/2+4,tip-15,cy],C.pale,2);
        arrow(c,base-55,cy,base-6,cy);
        caption(c,base-31,cy-18,'Push',{align:'center',color:C.amber});
        arrow(c,mouth+bw+16,top-14,mouth+bw+16,top-46,C.teal);
        arrow(c,mouth+bw+16,bottom+14,mouth+bw+16,bottom+46,C.teal);
        caption(c,mouth+bw/2,top-bh-19,'Guided blocks',{align:'center',color:C.muted});
        brace(c,base,tip,307,'Length '+p.length+' cm');
        caption(c,base-10,cy+T/2+20,'12 cm thick',{align:'center',size:13,color:C.muted});
      });
  }

  function screw() {
    const radius=12, turns=3;
    return make([{key:'pitch',label:'Thread pitch',min:4,max:12,step:2,value:8,unit:'mm/turn'},loadControl()],
      'The fixed nut guides a frictionless screw. The load rises one thread pitch per crank turn.',
      (p,u)=>[reading('Crank force',Number(p.load)*Number(p.pitch)/(TAU*radius*10),'N'),reading('Crank turns',turns*u,'rev'),reading('Load rise',Number(p.pitch)*turns*u,'mm')],
      (c,p,u)=>{
        const x=214, pitch=Number(p.pitch), dist=pitch*turns*u*1.7;
        const top=140-dist, bottom=327-dist, r=19, nutY=230, a=-TAU*turns*u-.75;
        anchor(c,x,nutY+28,140);
        box(c,x-r,top,2*r,bottom-top,C.light,C.ink,3);
        c.save(); c.beginPath(); c.rect(x-r+1,top+1,2*r-2,bottom-top-2); c.clip();
        for(let yy=top-pitch*1.7; yy<bottom+pitch*1.7; yy+=pitch*1.7){
          const phase=(dist%(pitch*1.7));
          stroke(c,[x-r-1,yy+phase+3,x+r+1,yy+phase-3],C.teal,3);
        }
        c.restore();
        box(c,x-43,nutY-12,86,31,C.metal,C.ink,4);
        for (const ox of [-32,32]) disk(c,x+ox,nutY+4,3,C.paper,C.muted,1);
        box(c,x-33,top-6,66,10,C.teal,C.ink,3);
        weight(c,x,top-45,p.load,59,39);
        // Side projection of the rotating crank; the top view preserves the circular path.
        stroke(c,[x,top+11,x+Math.cos(a)*53,top+11+Math.sin(a)*5],C.ink,5);
        disk(c,x+Math.cos(a)*53,top+11+Math.sin(a)*5,4.5,C.gold,C.ink,1.5);
        arrow(c,x-53,top-11,x-53,top-42,C.teal);
        caption(c,78,nutY+2,'Fixed nut',{color:C.muted}); stroke(c,[148,nutY+2,x-44,nutY+2],C.muted,1);
        const cx=440,cy=174,cr=53;
        c.save(); c.setLineDash([4,6]); openArc(c,cx,cy,cr,0,TAU,C.faint,1.4); c.restore();
        shaft(c,cx,cy,a,cr); crankArrow(c,cx,cy,cr,a,-1);
        caption(c,cx,75,'Crank · top view',{align:'center',bold:true});
        caption(c,cx,266,'Crank radius 12 cm',{align:'center',color:C.muted});
        caption(c,cx,290,'Pitch '+pitch+' mm per turn',{align:'center',color:C.muted,size:14});
      });
  }

  function compound() {
    const drum=6, scale=3;
    return make([{key:'arm',label:'Crank length',min:12,max:30,step:2,value:20,unit:'cm'},loadControl()],
      'A hand winch winds rope around a movable pulley. The crank torque and the two supporting strands balance the load.',
      (p,u)=>[reading('Crank force',Number(p.load)*drum/(2*Number(p.arm)),'N'),reading('Handle travel',TAU*Number(p.arm)*u,'cm'),reading('Load rise',Math.PI*drum*u,'cm')],
      (c,p,u)=>{
        const x=235,y=136,rd=drum*scale,rm=29, mx=x+rd+rm, ax=mx+rm;
        const a=-.65-TAU*u, rise=Math.PI*rd*u,my=246-rise;
        anchor(c,x,40,110); anchor(c,ax,40,48);
        stroke(c,[x,45,x,y],C.metal,6);
        stroke(c,[ax,45,ax,my],C.ink,3);
        stroke(c,[x+rd,y,x+rd,my],C.ink,3);
        sheave(c,mx,my,rm,rise/rm);
        openArc(c,mx,my,rm,Math.PI,0,C.ink,3,true);
        stroke(c,[mx,my,mx,my+rm+8],C.muted,4);
        weight(c,mx,my+rm+8,p.load,64,36);
        sheave(c,x,y,rd,a); shaft(c,x,y,a,Number(p.arm)*scale);
        crankArrow(c,x,y,Number(p.arm)*scale,a,-1);
        caption(c,89,112,'Crank',{color:C.amber});
        const handleRadius=Number(p.arm)*scale;
        stroke(c,[139,111,157,111,x+Math.cos(a)*handleRadius*.64,y+Math.sin(a)*handleRadius*.64],C.muted,1.1);
        caption(c,398,89,'Winch drum',{color:C.muted});
        stroke(c,[391,88,324,88,251,126],C.muted,1.1);
        caption(c,402,179,'Two rope segments',{color:C.muted});
        stroke(c,[396,179,350,179,ax+2,166],C.muted,1);
        caption(c,401,my+14,'Movable pulley',{color:C.muted});
        stroke(c,[396,my+14,352,my+14,mx+rm,my],C.muted,1);
        arrow(c,mx-48,my+49,mx-48,my+18,C.teal);
      });
  }
  const factories = {lever,pulley,wheel,wedge,screw,compound};
  window.QSim.machines = kind => {
    if (!factories[kind]) throw new Error('Unknown machine model: '+kind);
    return factories[kind]();
  };
})();
