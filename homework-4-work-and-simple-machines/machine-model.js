(() => {
  'use strict';
  const models = window.models ||= {};
  const C = {
    field:'#121b2a', edge:'#607b9b', muted:'#a4b8ce', light:'#f1f6fd', rail:'#7c9ab9',
    blue:'#6e9ccb', steel:'#3d6088', deep:'#223955', ink:'#0b1421',
    cyan:'#75d6f6', gold:'#ffcf70', amber:'#d89d50', red:'#ff947e'
  };
  const limit = t => Math.min(1,Math.max(0,Number(t)||0));
  function stroke(c, points, color, w=2, dash=[]) {
    c.save(); c.strokeStyle=color; c.lineWidth=w; c.lineCap='round'; c.lineJoin='round';
    c.setLineDash(dash); c.beginPath(); c.moveTo(points[0][0],points[0][1]);
    for (let i=1;i<points.length;i++) c.lineTo(points[i][0],points[i][1]);
    c.stroke(); c.restore();
  }
  function polygon(c,points,fill,outline,width=2){
    c.beginPath(); c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++) c.lineTo(...points[i]); c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke();}
  }
  function dot(c,x,y,r,fill,edge,width=2){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  }
  function rect(c,x,y,w,h,rad,fill,edge,line=2){
    c.beginPath();c.roundRect(x,y,w,h,rad);
    if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke();}
  }
  function type(c,x,y,text,size=19,color=C.light,align='left'){
    c.save();c.font='600 '+size+'px system-ui, sans-serif';c.fillStyle=color;
    c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y);c.restore();
  }
  function arrow(c,x1,y1,x2,y2,color,w=3){
    const a=Math.atan2(y2-y1,x2-x1),h=12;
    stroke(c,[[x1,y1],[x2,y2]],color,w);
    polygon(c,[[x2,y2],[x2-h*Math.cos(a-.46),y2-h*Math.sin(a-.46)],[x2-h*Math.cos(a+.46),y2-h*Math.sin(a+.46)]],color);
  }
  function focus(c,x,y,r,color,t){
    c.save();c.strokeStyle=color;c.lineWidth=2;c.setLineDash([4,5]);c.lineDashOffset=-7*t;
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.restore();
  }
  function surfaceText(c, x, y, s, a){
    c.save();c.translate(x,y);c.rotate(a);
    const width=s.length*10.8+22;
    rect(c,-width/2,-14,width,28,8,C.deep,C.edge,1);
    type(c,0,1,s,18,C.light,'center');c.restore();
  }
  function gearCase(c){
    rect(c,-32,-36,64,34,5,'#7794ba',C.ink,2.7);
    rect(c,-34,-39,68,8,2,'#adc0d8',C.ink,2);
    rect(c,-15,-44,30,6,2,C.steel,C.rail,1.5);
    rect(c,-22,-30,7,26,1,C.deep);
    rect(c,15,-30,7,26,1,C.deep);
    rect(c,-11,-23,22,11,2,'#e9bc6b',C.deep,1);
    stroke(c,[[-33,-1],[33,-1]],C.light,2.2);
  }

  models.ramp=(c,time,e,v)=>{
    const t=limit(time),heat=e.id==='heat',rise=122,metres=heat||!v ? 4 : 8;
    const length=rise*metres/2, run=Math.sqrt(length*length-rise*rise);
    const middle=355, bottom=308, start=middle-run/2, end=middle+run/2;
    const theta=-Math.asin(rise/length),ux=run/length,uy=-rise/length, nx=uy,ny=-ux;
    c.save();c.lineJoin='round';c.lineCap='round';
    stroke(c,[[68,bottom+11],[721,bottom+11]],C.edge,1.5);
    // Deck and truss share the same endpoints in both runs, in a common scene scale.
    polygon(c,[[start,bottom],[end,bottom-rise],[end+12,bottom-rise+7],[start+12,bottom+7]],'#7993ad',C.ink,2);
    polygon(c,[[start+12,bottom+7],[end+12,bottom-rise+7],[end+12,bottom+7]],'#263b54',C.edge,2);
    const panels=Math.max(3,Math.round(run/64));
    for(let i=1;i<panels;i++){
      const q=i/panels,next=(i+1)/panels,px=start+12+run*q, py=bottom+7-rise*q;
      stroke(c,[[px,py],[px,bottom+7],[start+12+run*next,bottom+7-rise*next]],'#45627f',2);
    }
    stroke(c,[[start,bottom],[end,bottom-rise]],heat&&v?'#dea278':'#b1c6da',5);
    for(let i=1;i<length/11;i++){
      const d=11*i; if(d>length-4)break;
      const px=start+d*ux,py=bottom+d*uy;
      if(heat&&v){
        stroke(c,[[px-3*ux,py-3*uy],[px+nx*2.5,py+ny*2.5],[px+3*ux,py+3*uy]],'#956b58',1.6);
      }
    }
    const measureX=end+62;
    stroke(c,[[end+15,bottom-rise+2],[measureX+6,bottom-rise+2]],C.edge,1,[3,5]);
    stroke(c,[[measureX,bottom-rise+2],[measureX,bottom+3]],C.rail,1.5);
    for(const y of [bottom-rise+2,bottom+3])stroke(c,[[measureX-6,y],[measureX+6,y]],C.rail,1.5);
    type(c,measureX+11,bottom-rise*.5,'2 m',19);
    surfaceText(c,middle+14,bottom-rise*.48+25,metres+' m',theta);
    const travel=32+(length-66)*t, px=start+ux*travel,py=bottom+uy*travel;
    c.save();c.translate(px,py);c.rotate(theta);gearCase(c);c.restore();
    const pullStart=[px+ux*32+nx*23,py+uy*32+ny*23];
    arrow(c,pullStart[0],pullStart[1],pullStart[0]+ux*52,pullStart[1]+uy*52,C.cyan);
    const wx=px+nx*18,wy=py+ny*18;
    arrow(c,wx,wy,wx,wy+53,C.gold,3);
    if(heat){
      arrow(c,px-ux*31+nx*4,py-uy*31+ny*4,px-ux*62+nx*4,py-uy*62+ny*4,C.red,2.8);
      // Small moving contact-temperature marks encode rubbing, independently of force labels.
      c.save();c.translate(px,py);c.rotate(theta);
      for(let i=0;i<(v?7:3);i++){
        const phase=(t*2.5+i*.31)%1;
        const ax=-29-(i%3)*4-phase*7, ay=-1-phase*(v?11:6);
        c.globalAlpha=(1-phase)*.75+.1; dot(c,ax,ay,1.5+(v?1:.3)*(1-phase),C.red);
      }
      c.restore();
    }
    arrow(c,78,365,111,365,C.cyan,3); type(c,123,365,'Pull along ramp',18);
    arrow(c,325,353,325,376,C.gold,3);type(c,342,365,'Weight · 120 N',18);
    if(heat){arrow(c,587,365,555,365,C.red,2.6);type(c,600,365,'Friction',18);}
    c.restore();
  };

  function pulley(c,x,y,r,angle,emphasis){
    dot(c,x,y,r+1,'#3d5676',C.ink,2.8);
    dot(c,x,y,r-4,'#2e496a', '#7d9bbd',2.5);
    dot(c,x,y,r-11,'#15273d','#90a6bc',1.5);
    c.save();c.translate(x,y);c.rotate(angle);
    for(let s=0;s<6;s++){
      c.rotate(Math.PI/3);polygon(c,[[-3,-4],[-6,-r+12],[3,-r+12],[5,-4]],'#718eae',C.deep,1);
    }
    c.restore(); dot(c,x,y,8,emphasis?C.gold:'#b7c9dc',C.ink,2.5);
    dot(c,x,y,2.5,C.steel);
  }
  function rope(c,anchorX,anchorY,mx,my,r,fx,fy,tailY,color,w){
    c.beginPath();c.moveTo(anchorX,anchorY);c.lineTo(mx-r,my);
    c.arc(mx,my,r,Math.PI,0,true);c.lineTo(fx-r,fy);
    c.arc(fx,fy,r,Math.PI,Math.PI*2);c.lineTo(fx+r,tailY);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  models.tackle=(c,time,e,v)=>{
    const t=limit(time),r=36,mx=338,fx=mx+2*r,fy=102;
    const shift=44*t,my=228-shift,tailY=174+2*shift,ax=mx-r,tx=fx+r;
    c.save();c.lineCap='round';c.lineJoin='round';
    rect(c,228,45,273,15,3,'#7994b4',C.ink,2);
    stroke(c,[[233,49],[496,49]],'#b7c9df',2);
    for(let x=239;x<496;x+=24)stroke(c,[[x,43],[x+8,33]],C.edge,2);
    rect(c,ax-8,59,16,16,3,'#8198b3',C.ink,2);
    dot(c,ax,79,7,C.field,C.rail,3);
    stroke(c,[[fx,59],[fx,96]],'#597191',7);
    pulley(c,mx,my,r,-shift/r,Boolean(v));pulley(c,fx,fy,r,2*shift/r,false);
    rope(c,ax,81,mx,my,r,fx,fy,tailY,C.ink,7.5);
    rope(c,ax,81,mx,my,r,fx,fy,tailY,'#eec584',3.8);
    // Links run from the moving axle to its suspended load, independent of rope motion.
    polygon(c,[[mx-9,my+2],[mx-3,my+r+8],[mx+3,my+r+8],[mx+9,my+2]],'#587392',C.ink,2);
    dot(c,mx,my,5.6,'#c5d4e4',C.ink,2);
    const by=my+51;
    stroke(c,[[mx,my+r+8],[mx,by]],C.rail,4);
    rect(c,mx-43,by,86,54,5,v?'#355e7a':'#34516c',v?C.cyan:C.rail,2);
    rect(c,mx-46,by-1,92,8,2,'#7997b3',C.ink,1.7);
    for(const x of [mx-33,mx+33])stroke(c,[[x,by+10],[x,by+49]],'#7590ab',2);
    type(c,mx,by+29,'64 N',20,C.light,'center');
    rect(c,tx-5,tailY-3,10,24,4,v?C.rail:C.cyan,C.ink,1.8);
    if(!v)focus(c,tx,tailY+8,19,C.cyan,t);
    arrow(c,tx+31,tailY-7,tx+31,tailY+27,C.cyan,2.8);
    type(c,tx+47,tailY+8,'32 N pull',20);
    stroke(c,[[ax-7,79],[ax-30,90],[ax-69,90]],C.edge,1.6);
    type(c,ax-77,90,'Anchor',18,C.muted,'right');
    stroke(c,[[fx+31,fy-19],[fx+61,fy-31],[fx+98,fy-31]],C.edge,1.6);
    type(c,fx+104,fy-31,'Fixed pulley',18,C.muted);
    stroke(c,[[mx-35,my+12],[mx-64,my+24],[mx-101,my+24]],C.edge,1.6);
    type(c,mx-108,my+24,'Moving pulley',18,C.muted,'right');
    if(v)focus(c,mx,by+28,57,C.cyan,t);
    c.restore();
  };

  const paddle={x:373,y:307,lower:103,tip:252,start:-155*Math.PI/180,end:-29*Math.PI/180};
  function swingArc(c,r,start,end,color,w,dash=[]){
    c.save();c.lineCap='round';c.setLineDash(dash);c.beginPath();c.arc(paddle.x,paddle.y,r,start,end);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();c.restore();
  }
  function hand(c,x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    rect(c,-10,-9,22,21,7,'#bb8f76',C.ink,1.6);
    for(let i=0;i<4;i++)rect(c,-9+i*5,-9,5,11+(i%2),2.5,'#e4b092',C.ink,.85);
    rect(c,-8,0,12,5,2,'#f1c3a5',C.ink,1);
    c.restore();
  }
  models.paddle=(c,time,e,v)=>{
    const t=limit(time), a=paddle.start+(paddle.end-paddle.start)*t;
    const radius=v?paddle.tip:paddle.lower;
    c.save();c.lineJoin='round';c.lineCap='round';
    for(const r of [paddle.lower,paddle.tip]){
      swingArc(c,r,paddle.start,paddle.end,C.edge,1.6,[3,8]);
      dot(c,paddle.x+r*Math.cos(paddle.start),paddle.y+r*Math.sin(paddle.start),3,C.muted);
    }
    if(t>0)swingArc(c,radius,paddle.start,a,C.cyan,4);
    c.save();c.translate(paddle.x,paddle.y);c.rotate(a);
    rect(c,-7,-5,190,10,5,'#d9ae74','#403c38',1.7);
    stroke(c,[[14,-2],[166,-2]],'#f9d19b',1.8);
    c.beginPath();c.moveTo(154,-4);c.bezierCurveTo(169,-5,182,-19,204,-23);
    c.bezierCurveTo(219,-26,243,-23,251,-13);c.bezierCurveTo(256,-5,256,5,251,13);
    c.bezierCurveTo(244,23,217,25,204,21);c.bezierCurveTo(179,17,171,5,154,4);c.closePath();
    c.fillStyle='#426d98';c.fill();c.strokeStyle='#9bb8d3';c.lineWidth=2;c.stroke();
    c.beginPath();c.moveTo(162,0);c.bezierCurveTo(182,1,211,-1,247,-2);c.strokeStyle='#96b9d6';c.lineWidth=2;c.stroke();
    c.beginPath();c.moveTo(192,-10);c.quadraticCurveTo(214,-18,234,-14);c.strokeStyle='#6d93b5';c.lineWidth=2;c.stroke();
    rect(c,-8,-15,12,30,5,'#a3b9c9',C.ink,1.8);
    hand(c,-1,0,Math.PI/2);hand(c,paddle.lower,0,0);
    c.restore();
    const x=paddle.x+radius*Math.cos(a),y=paddle.y+radius*Math.sin(a);
    focus(c,x,y,17,C.cyan,t);dot(c,x,y,4.4,C.cyan,C.ink,1.4);
    dot(c,paddle.x,paddle.y,4.2,C.gold,C.ink,1.6);
    stroke(c,[[paddle.x+4,paddle.y+8],[paddle.x+23,paddle.y+29],[paddle.x+53,paddle.y+29]],C.edge,1.5);
    type(c,paddle.x+61,paddle.y+30,'Fixed upper grip',18,C.muted);
    dot(c,91,373,5,C.cyan);type(c,108,373,v?'Blade tip':'Lower grip',20);
    c.restore();
  };
})();
