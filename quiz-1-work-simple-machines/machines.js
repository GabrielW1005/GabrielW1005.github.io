/* Ideal, massless classroom machines. Motion is prescribed at steady speed. */
(() => {
  'use strict';
  window.QSim = window.QSim || {};

  const C = {
    ink: '#142d60', muted: '#415c88', faint: '#a8bee0', blue: '#245de5',
    deep: '#1847ba', mid: '#6f96eb', pale: '#cbdfff', red: '#dc4b59',
    yellow: '#ffda60', shade: '#eeb933', paper: '#ffffff', light: '#eef5ff'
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
    c.save(); c.font=(opts.bold?'700 ':'600 ')+(opts.size||18)+'px Barlow, Arial, sans-serif';
    c.textAlign=opts.align||'left'; c.textBaseline='middle';
    if (!opts.plain) {c.strokeStyle=C.paper; c.lineJoin='round'; c.lineWidth=6; c.strokeText(str,x,y);}
    c.fillStyle=opts.color||C.ink; c.fillText(str,x,y); c.restore();
  }
  function arrow(c,x1,y1,x2,y2,color=C.red,width=4.2) {
    stroke(c,[x1,y1,x2,y2],color,width);
    const a=Math.atan2(y2-y1,x2-x1),h=12,wing=6;
    const bx=x2-h*Math.cos(a), by=y2-h*Math.sin(a);
    shape(c,[x2,y2,bx+wing*Math.sin(a),by-wing*Math.cos(a),bx-wing*Math.sin(a),by+wing*Math.cos(a)],color,null);
  }
  function brace(c,x1,x2,y,label) {
    stroke(c,[x1,y-4,x1,y+4,x1,y,x2,y,x2,y-4,x2,y+4],C.muted,1.3);
    caption(c,(x1+x2)/2,y+14,label,{align:'center',color:C.muted,size:15});
  }
  function anchor(c,x,y,width=76) {
    box(c,x-width/2,y-8,width,15,C.pale,C.ink,3,2);
    box(c,x-width/2+2,y+2,width-4,3,C.mid,null,1);
    for(const end of [-1,1]) disk(c,x+end*(width/2-8),y-1,2.1,C.ink,null);
  }
  function weight(c,x,top,mass,w=77,h=44,details=true) {
    const l=x-w/2;
    box(c,l,top,w,h,C.yellow,C.ink,6,2.7);
    box(c,l+3,top+h-8,w-6,5,C.shade,null,2);
    stroke(c,[l+8,top+5,l+w-9,top+5],'#fff5bd',2.1);
    for(const inset of [5,w-5]) disk(c,l+inset,top+h/2,1.7,C.ink,null);
    caption(c,x,top+h/2,details?number(mass)+' N':'Load',{align:'center',plain:true,size:17,bold:true});
  }
  function sheave(c,x,y,r,angle) {
    const small = r < 25;
    disk(c,x,y,r,C.deep,C.ink,2.6);
    disk(c,x,y,r*.84,C.pale,C.ink,1.3);
    c.save(); c.translate(x,y); c.rotate(angle);
    for(let i=0;i<(small?3:5);i++){
      c.save(); c.rotate(i*TAU/(small?3:5));
      shape(c,[r*.10,-r*.10,r*.72,-r*.12,r*.78,-r*.03,r*.73,r*.065,r*.10,r*.10],i===0?C.yellow:C.blue,C.ink,small?.7:1.15);
      c.restore();
    }
    c.restore();
    disk(c,x,y,Math.max(4,r*.19),C.mid,C.ink,1.7);
    disk(c,x,y,Math.max(2,r*.08),C.paper,C.ink,1);
  }
  function openArc(c,x,y,r,start,end,color,width=3,ccw=false) {
    c.beginPath(); c.arc(x,y,r,start,end,ccw); c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function shaft(c,x,y,angle,r) {
    c.save(); c.translate(x,y); c.rotate(angle);
    stroke(c,[0,0,r,0],C.ink,12); stroke(c,[2,0,r,0],C.blue,8);
    disk(c,r,0,8,C.yellow,C.ink,2.2); disk(c,0,0,6.5,C.pale,C.ink,2.1);
    c.restore();
  }
  function crankArrow(c,x,y,r,a,sign) {
    const startX=x+r*Math.cos(a), startY=y+r*Math.sin(a);
    const dx=-sign*Math.sin(a), dy=sign*Math.cos(a);
    arrow(c,startX+5*dx,startY+5*dy,startX+37*dx,startY+37*dy);
  }
  const framing = {
    lever: {on:[40,34,540,303],off:[42,38,537,235]},
    pulley: {on:[60,18,500,315],off:[75,20,471,311]},
    wheel: {on:[34,4,538,351],off:[34,4,538,351]},
    wedge: {on:[26,26,554,305],off:[24,42,558,251]},
    screw: {on:[35,17,534,324],off:[35,20,534,320]},
    compound: {on:[65,14,520,328],off:[75,15,478,326]}
  };
  function framed(kind,draw) {
    return (ctx,w,h,p,t,options={}) => {
      const details=options.details!==false;
      const [left,top,width,height]=framing[kind][details?'on':'off'];
      const scale=Math.min(w/width,h/height)*.97;
      if (!(scale > 0)) return;
      ctx.save(); ctx.translate((w-width*scale)/2-left*scale,(h-height*scale)/2-top*scale);
      ctx.scale(scale,scale);
      draw(ctx,p,done(t),details); ctx.restore();
    };
  }
  function make(kind,controls,description,metrics,draw) {
    return {controls,description,metrics:(p,t)=>metrics(p,done(t)),draw:framed(kind,draw),duration:()=>seconds};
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
    return make('lever',[{key:'layout',label:'Arrangement',options:choices,value:'pivot'},loadControl()],
      'The rigid bar turns slowly. Vertical forces balance in torque about a frictionless pivot.',
      (p,u)=>{const g=geom(p,u); return [reading('Input force',g.f,'N'),reading('Input travel',Math.abs(g.ey-193)/2,'cm'),reading('Load rise',(193-g.ly)/2,'cm')];},
      (c,p,u,details)=>{
        const g=geom(p,u), pry=p.layout==='pry';
        const shorter=Math.min(g.effort,0,g.load)-19, longer=Math.max(g.effort,g.load,0)+18;
        const pushDown=g.effort<0;
        // Draw the original level to make the vertical change visible without a force arrow.
        stroke(c,[g.x+shorter,193,g.x+longer,193],C.faint,1.5,[4,5]);
        shape(c,[g.x,191,g.x-31,257,g.x+31,257],C.pale);
        shape(c,[g.x,197,g.x+5,206,g.x+25,253,g.x+17,253],C.mid,null);
        disk(c,g.x,236,7,C.paper,C.ink,1.7);
        anchor(c,g.x,260,79);
        c.save(); c.translate(g.x,193); c.rotate(-g.a);
        if(pry) {
          shape(c,[shorter,-7,-20,-7,7,-11,longer,-5,longer,1,12,6,-19,7,shorter,7],C.blue);
          box(c,shorter,-10,74,20,C.yellow,C.ink,7);
          for(let j=12;j<70;j+=12) stroke(c,[shorter+j,-6,shorter+j-2,6],C.shade,2.2);
        } else {
          box(c,shorter,-9,longer-shorter,18,C.blue,C.ink,6);
          stroke(c,[shorter+7,-5,longer-8,-5],C.mid,2.2);
          for(let k=Math.ceil(shorter/25)*25;k<longer-5;k+=25)
            stroke(c,[k,2,k,6],C.pale,1.5);
        }
        c.restore();
        disk(c,g.x,193,8,C.yellow,C.ink,2.5);
        disk(c,g.x,193,2.5,C.ink,null);
        if(pry) {
          box(c,g.lx-29,g.ly-25,83,16,C.yellow,C.ink,3);
          stroke(c,[g.lx-24,g.ly-19,g.lx+46,g.ly-19],C.shade,2);
        } else {
          weight(c,g.lx,g.ly-53,p.load,70,42,details);
        }
        if(pushDown) arrow(c,g.ex,g.ey-65,g.ex,g.ey-11);
        else arrow(c,g.ex,g.ey+61,g.ex,g.ey+10);
        caption(c,g.ex+(pushDown?-13:16),pushDown?g.ey-61:g.ey+48,'Effort',{color:C.red,align:pushDown?'right':'left'});
        arrow(c,g.lx+41,g.ly-14,g.lx+41,g.ly-50,C.blue,3);
        caption(c,g.lx+40,g.ly-73,pry?'Lid rises':'Load rises',{align:'center',color:C.blue});
        const side=pushDown?-1:1;
        stroke(c,[g.x+side*13,217,g.x+side*39,233],C.muted,1.2);
        caption(c,g.x+side*43,236,'Pivot',{color:C.muted,align:pushDown?'right':'left'});
        if(pry && details) caption(c,g.lx+4,g.ly-39,number(p.load)+' N',{align:'center',size:13,color:C.muted});
        if(!details) return;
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
    return make('pulley',[{key:'rig',label:'Rigging',value:'moving',options:[{value:'fixed',label:'Fixed pulley'},{value:'moving',label:'Movable pulley'}]},loadControl()],
      'One light rope runs over frictionless pulleys. Each supporting rope segment carries equal tension.',
      (p,u)=>{const supports=p.rig==='fixed'?1:2; return [reading('Pull force',Number(p.load)/supports,'N'),reading('Rope pulled',40*u,'cm'),reading('Load rise',40*u/supports,'cm')];},
      (c,p,u,details)=>{
        const fixed=p.rig==='fixed', distance=96*u;
        if(fixed) {
          const x=305,y=108,r=49,top=261-distance,end=140+distance;
          anchor(c,x,46); stroke(c,[x,49,x,y],C.muted,5);
          sheave(c,x,y,r,distance/r);
          stroke(c,[x-r,top,x-r,y],C.ink,3); openArc(c,x,y,r,Math.PI,TAU,C.ink);
          stroke(c,[x+r,y,x+r,end],C.ink,3);
          weight(c,x-r,top,p.load,77,45,details);
          box(c,x+r-15,end-3,30,10,C.yellow,C.ink,4,1.8);
          arrow(c,x+r+23,end-10,x+r+23,end+24);
          caption(c,x+r+36,end+16,'Pull',{color:C.red});
          if(details) {
            caption(c,x-88,y+36,'Supporting rope',{align:'right',color:C.muted});
            stroke(c,[x-83,y+37,x-r-3,y+42],C.muted,1.5);
          }
          arrow(c,x-r-47,top+23,x-r-47,top-9,C.blue);
          caption(c,x-r-57,top+13,'Lift',{align:'right',color:C.blue});
        } else {
          const ax=217,mr=41,mx=ax+mr, my=214-distance/2, r=32, fx=mx+mr+r,fy=92;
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
          weight(c,mx,my+mr+13,p.load,77,45,details);
          box(c,fx+r-15,end-3,30,10,C.yellow,C.ink,4,1.8);
          arrow(c,fx+r+23,end-8,fx+r+23,end+26);
          caption(c,fx+r+35,end+17,'Pull',{color:C.red});
          arrow(c,mx-47,my+52,mx-47,my+17,C.blue);
          caption(c,mx-59,my+48,'Lift',{color:C.blue,align:'right'});
          if(details){
            caption(c,ax-14,84,'Anchored end',{align:'right',color:C.muted});
            stroke(c,[ax-10,79,ax,60],C.muted,1.4);
          }
          caption(c,fx+52,65,'Fixed pulley',{color:C.muted});
          stroke(c,[fx+47,67,fx+18,79],C.muted,1);
          caption(c,mx+115,my+75,'Movable pulley',{color:C.muted});
          stroke(c,[mx+110,my+70,mx+25,my+20],C.muted,1.2);
        }
      });
  }

  function wheel() {
    const axle=7, scale=3;
    return make('wheel',[{key:'radius',label:'Wheel radius',min:18,max:36,step:2,value:26,unit:'cm'},loadControl()],
      'The wheel and axle share a shaft. One wheel revolution winds one axle circumference of rope.',
      (p,u)=>[reading('Rim force',Number(p.load)*axle/Number(p.radius),'N'),reading('Rim travel',TAU*Number(p.radius)*u,'cm'),reading('Load rise',TAU*axle*u,'cm')],
      (c,p,u,details)=>{
        const x=173,y=152,r=Number(p.radius)*scale,a=TAU*u-Math.PI/2,dx=442,dr=axle*scale;
        stroke(c,[x,y,dx,y],C.faint,2,[5,5]);
        caption(c,343,y+22,'Shared shaft',{align:'center',color:C.muted,size:16});
        sheave(c,x,y,r,a);
        disk(c,x,y,r*.22,C.blue,C.ink,2);
        disk(c,x,y,5,C.pale,C.ink,1.7);
        stroke(c,[x,y,x+r*Math.cos(a),y+r*Math.sin(a)],C.yellow,5);
        disk(c,x+r*Math.cos(a),y+r*Math.sin(a),6,C.yellow,C.ink,1.7);
        crankArrow(c,x,y,r,a,1);
        const top=309-TAU*dr*u;
        stroke(c,[dx-dr,y,dx-dr,top],C.ink,3);
        sheave(c,dx,y,dr,a);
        weight(c,dx-dr,top,p.load,75,42,details);
        arrow(c,dx-dr+48,top+22,dx-dr+48,top-8,C.blue);
        caption(c,x,22,details?'Wheel · radius '+p.radius+' cm':'Wheel',{align:'center',bold:true});
        caption(c,dx,22,details?'Axle · radius 7 cm':'Axle',{align:'center',bold:true});
        caption(c,x,314,'Push along the rim',{align:'center',color:C.red});
      });
  }

  function wedge() {
    const thick=12, scale=5, strokeLength=16;
    return make('wedge',[{key:'length',label:'Wedge length',min:20,max:44,step:2,value:32,unit:'cm'},loadControl('Resistance per block')],
      'A frictionless wedge pushes two guided blocks apart. Each block resists with the selected force.',
      (p,u)=>[reading('Push force',Number(p.load)*thick/Number(p.length),'N'),reading('Wedge travel',strokeLength*u,'cm'),reading('Each block moves',strokeLength*u*thick/(2*Number(p.length)),'cm')],
      (c,p,u,details)=>{
        const L=Number(p.length)*scale,T=thick*scale, mouth=330,cy=177, travel=strokeLength*scale*u;
        const gap=travel*T/L, tip=mouth+travel, base=tip-L;
        const top=cy-gap/2, bottom=cy+gap/2, bw=172,bh=53;
        // The nearest edges touch the inclined faces. Rails guide each block vertically.
        for(const x of [mouth+25,mouth+bw-25]) {
          box(c,x-4,49,8,245,C.light,C.faint,4,1);
          stroke(c,[x,55,x,287],C.faint,1);
        }
        for(const by of [top-bh,bottom]){
          box(c,mouth,by,bw,bh,C.blue,C.ink,5,2.7);
          box(c,mouth+5,by+5,bw-10,7,C.mid,null,2);
          box(c,mouth+14,by+bh-12,bw-28,5,C.deep,null,2);
          for(const x of [mouth+25,mouth+bw-25]) {
            disk(c,x,by+bh/2,5,C.pale,C.ink,1.2);
            stroke(c,[x-2,by+bh/2,x+2,by+bh/2],C.ink,1.2);
          }
        }
        shape(c,[base,cy-T/2,tip,cy,base,cy+T/2],C.yellow,C.ink,2.6);
        shape(c,[base+3,cy+T/2-4,tip-10,cy,base+3,cy+T/2-11],C.shade,null);
        arrow(c,base-55,cy,base-6,cy);
        caption(c,base-31,cy-18,'Push',{align:'center',color:C.red});
        arrow(c,mouth+bw+16,top-14,mouth+bw+16,top-46,C.blue);
        arrow(c,mouth+bw+16,bottom+14,mouth+bw+16,bottom+46,C.blue);
        caption(c,mouth+bw/2,top-bh-19,'Guided blocks',{align:'center',color:C.muted});
        if(!details) return;
        brace(c,base,tip,302,'Length '+p.length+' cm');
        caption(c,base-10,cy+T/2+20,'12 cm thick',{align:'center',size:13,color:C.muted});
      });
  }

  function screw() {
    const radius=12, turns=3;
    return make('screw',[{key:'pitch',label:'Thread pitch',min:4,max:12,step:2,value:8,unit:'mm/turn'},loadControl()],
      'The fixed nut guides a frictionless screw. The load rises one thread pitch per crank turn.',
      (p,u)=>[reading('Crank force',Number(p.load)*Number(p.pitch)/(TAU*radius*10),'N'),reading('Crank turns',turns*u,'rev'),reading('Load rise',Number(p.pitch)*turns*u,'mm')],
      (c,p,u,details)=>{
        const x=207, pitch=Number(p.pitch), dist=pitch*turns*u*1.7;
        const top=140-dist, bottom=327-dist, r=24, nutY=230, a=-TAU*turns*u-.75;
        anchor(c,x,nutY+28,140);
        box(c,x-r,top,2*r,bottom-top,C.light,C.ink,3);
        c.save(); c.beginPath(); c.rect(x-r+1,top+1,2*r-2,bottom-top-2); c.clip();
        for(let yy=top-pitch*1.7; yy<bottom+pitch*1.7; yy+=pitch*1.7){
          const phase=(dist%(pitch*1.7));
          stroke(c,[x-r-1,yy+phase+3,x+r+1,yy+phase-3],C.blue,3);
        }
        c.restore();
        shape(c,[x-48,nutY-7,x-37,nutY-17,x+38,nutY-17,x+48,nutY-7,x+48,nutY+13,x+35,nutY+21,x-36,nutY+21,x-48,nutY+13],C.blue,C.ink,2.5);
        stroke(c,[x-37,nutY-10,x+36,nutY-10],C.mid,2.7);
        for (const ox of [-32,32]) disk(c,x+ox,nutY+4,3,C.paper,C.muted,1);
        box(c,x-43,top-7,86,13,C.blue,C.ink,4);
        weight(c,x,top-52,p.load,73,44,details);
        // Side projection of the rotating crank; the top view preserves the circular path.
        stroke(c,[x,top+11,x+Math.cos(a)*60,top+11+Math.sin(a)*5],C.ink,7);
        disk(c,x+Math.cos(a)*60,top+11+Math.sin(a)*5,6.5,C.yellow,C.ink,1.5);
        arrow(c,x-53,top-11,x-53,top-42,C.blue);
        caption(c,140,nutY+2,'Fixed nut',{align:'right',color:C.muted}); stroke(c,[144,nutY+2,x-50,nutY+2],C.muted,1.4);
        const cx=432,cy=170,cr=69;
        c.save(); c.setLineDash([4,6]); openArc(c,cx,cy,cr,0,TAU,C.faint,1.4); c.restore();
        shaft(c,cx,cy,a,cr); crankArrow(c,cx,cy,cr,a,-1);
        caption(c,cx,65,'Crank · top view',{align:'center',bold:true});
        if(!details) return;
        caption(c,cx,270,'Crank radius 12 cm',{align:'center',color:C.muted});
        caption(c,cx,290,'Pitch '+pitch+' mm per turn',{align:'center',color:C.muted,size:14});
      });
  }

  function compound() {
    const drum=6, scale=3.35;
    return make('compound',[{key:'arm',label:'Crank length',min:12,max:30,step:2,value:20,unit:'cm'},loadControl()],
      'A hand winch winds rope around a movable pulley. The crank torque and the two supporting strands balance the load.',
      (p,u)=>[reading('Crank force',Number(p.load)*drum/(2*Number(p.arm)),'N'),reading('Handle travel',TAU*Number(p.arm)*u,'cm'),reading('Load rise',Math.PI*drum*u,'cm')],
      (c,p,u,details)=>{
        const x=218,y=143,rd=drum*scale,rm=36, mx=x+rd+rm, ax=mx+rm;
        const a=-.65-TAU*u, rise=Math.PI*rd*u,my=246-rise;
        anchor(c,x,40,110); anchor(c,ax,40,48);
        stroke(c,[x,45,x,y],C.mid,6);
        stroke(c,[ax,45,ax,my],C.ink,3);
        stroke(c,[x+rd,y,x+rd,my],C.ink,3);
        sheave(c,mx,my,rm,rise/rm);
        openArc(c,mx,my,rm,Math.PI,0,C.ink,3,true);
        stroke(c,[mx,my,mx,my+rm+8],C.muted,4);
        weight(c,mx,my+rm+8,p.load,77,44,details);
        sheave(c,x,y,rd,a); shaft(c,x,y,a,Number(p.arm)*scale);
        crankArrow(c,x,y,Number(p.arm)*scale,a,-1);
        caption(c,85,108,'Crank',{color:C.red});
        const handleRadius=Number(p.arm)*scale;
        stroke(c,[137,108,151,108,x+Math.cos(a)*handleRadius*.64,y+Math.sin(a)*handleRadius*.64],C.muted,1.4);
        caption(c,398,89,'Winch drum',{color:C.muted});
        stroke(c,[391,88,321,88,x+13,y-13],C.muted,1.1);
        if(details) {
          caption(c,381,160,'Two rope segments',{color:C.muted});
          stroke(c,[375,160,346,160,ax+2,150],C.muted,1.4);
        }
        caption(c,401,my+14,'Movable pulley',{color:C.muted});
        stroke(c,[396,my+14,352,my+14,mx+rm,my],C.muted,1);
        arrow(c,mx-48,my+49,mx-48,my+18,C.blue);
      });
  }
  const factories = {lever,pulley,wheel,wedge,screw,compound};
  window.QSim.machines = kind => {
    if (!factories[kind]) throw new Error('Unknown machine model: '+kind);
    return factories[kind]();
  };
})();
