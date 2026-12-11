(() => {
  'use strict';
  const models=window.models || (window.models={});
  const p={
    edge:'#aac0d0', dark:'#16263a', pale:'#deebf5', muted:'#acbfd2',
    navy:'#263d58', blue:'#8ad2ff', amber:'#ffd083', coral:'#ff9e8a'
  };
  const clamp=n=>Math.max(0,Math.min(1,Number(n)||0));
  function seg(c,ax,ay,bx,by,color,w=2,dash=[]) {
    c.save();c.setLineDash(dash);c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();c.restore();
  }
  function poly(c,points,color,border,w=1.5) {
    c.beginPath();c.moveTo(...points[0]);for(const a of points.slice(1))c.lineTo(...a);
    c.closePath();if(color){c.fillStyle=color;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
  }
  function box(c,x,y,w,h,r,fill,border,lineWidth=1.5) {
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=lineWidth;c.stroke()}
  }
  function ellipse(c,x,y,rx,ry,fill,border,w=1.5) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    if(fill){c.fillStyle=fill;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
  }
  function write(c,s,x,y,color=p.pale,size=20,align='left',bold=true) {
    c.save();c.fillStyle=color;c.font=(bold?'bold':'normal')+' '+size+'px Arial, sans-serif';
    c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);c.restore();
  }
  function arrow(c,x,y,x2,y2,color,w=3.5) {
    const u=Math.atan2(y2-y,x2-x),bx=x2-13*Math.cos(u),by=y2-13*Math.sin(u);
    seg(c,x,y,x2-4*Math.cos(u),y2-4*Math.sin(u),color,w);
    poly(c,[[x2,y2],[bx-5.4*Math.sin(u),by+5.4*Math.cos(u)],[bx+5.4*Math.sin(u),by-5.4*Math.cos(u)]],color);
  }
  function supportHand(c) {
    // Service jacket, buttoned cuff, wrist and palm beneath the tray.
    poly(c,[[-184,70],[-177,47],[-100,32],[-60,15],[-49,32],[-91,52],[-152,77]],'#57718a','#9ab2c4',1.8);
    poly(c,[[-158,65],[-98,45],[-64,31],[-56,34],[-96,53]],'#728ea4');
    poly(c,[[-69,17],[-54,11],[-40,30],[-56,37]],'#c5d0d6','#577188');
    seg(c,-59,18,-48,29,'#ecf1ed',2);ellipse(c,-53,29,1.9,1.9,'#4f6581');
    poly(c,[[-52,16],[-32,7],[-20,3],[-15,-2],[-4,-3],[0,1],[-8,6],[5,5],[15,1],[28,0],[36,3],[31,9],[17,13],[3,15],[-9,22],[-30,23],[-44,28]],'#e2b398','#565261',1.7);
    seg(c,1,11,24,6,'#ad7b67',1.2);seg(c,0,15,20,10,'#ad7b67',1.2);
    seg(c,-22,10,-12,7,'#bd8c78',1.25);
  }
  function teaService(c) {
    // Broad service tray with a folded napkin, a porcelain cup and its lidded pot.
    const chrome=c.createLinearGradient(0,-9,0,4);
    chrome.addColorStop(0,'#cfdee5');chrome.addColorStop(.42,'#6f8c9e');chrome.addColorStop(.95,'#334c64');
    ellipse(c,0,-7,94,12,'#556c7e','#b5c9d5',2);
    c.beginPath();c.moveTo(-94,-7);c.bezierCurveTo(-86,8,76,13,94,-7);
    c.lineTo(92,-1);c.bezierCurveTo(74,15,-73,15,-92,-1);c.closePath();c.fillStyle=chrome;c.fill();c.strokeStyle='#acbfce';c.lineWidth=1.7;c.stroke();
    poly(c,[[-66,-8],[-28,-14],[-6,-8],[-45,-2]],'#92a6c5','#c0cddd',1);
    // Ceramic coffee cup and saucer.
    ellipse(c,42,-13,28,5.3,'#cddbdc','#607989',1.4);
    c.beginPath();c.moveTo(54,-37);c.bezierCurveTo(78,-44,76,-20,57,-19);c.strokeStyle='#b9cdd6';c.lineWidth=6;c.stroke();
    c.beginPath();c.moveTo(20,-40);c.lineTo(60,-40);c.quadraticCurveTo(61,-14,46,-14);c.lineTo(34,-14);c.quadraticCurveTo(21,-17,20,-40);c.closePath();
    c.fillStyle='#c2d6de';c.fill();c.strokeStyle='#5a778c';c.lineWidth=1.6;c.stroke();
    ellipse(c,40,-40,20,5,'#e4eef0','#94b0ba',1.3);ellipse(c,40,-39.5,15,2.8,'#73503a');
    seg(c,27,-33,30,-25,'#f4f8ef',2.2);
    // Side handle, short spout, warm enamel body and fitted lid.
    c.beginPath();c.moveTo(-54,-64);c.bezierCurveTo(-84,-74,-84,-37,-58,-32);c.strokeStyle='#91a7bd';c.lineWidth=6;c.stroke();
    c.beginPath();c.moveTo(-54,-64);c.bezierCurveTo(-78,-72,-79,-44,-60,-38);c.strokeStyle='#3f566c';c.lineWidth=2;c.stroke();
    poly(c,[[-18,-52],[-4,-52],[8,-68],[15,-67],[7,-48],[-14,-32]],'#ce9860','#f0bd88',1.6);
    c.beginPath();c.moveTo(-58,-65);c.bezierCurveTo(-61,-54,-72,-43,-69,-26);c.bezierCurveTo(-66,-10,-22,-8,-15,-26);c.bezierCurveTo(-10,-41,-24,-61,-26,-65);
    c.closePath();const body=c.createLinearGradient(-68,0,-16,0);
    body.addColorStop(0,'#a56c44');body.addColorStop(.24,'#d39655');body.addColorStop(.53,'#f0be7c');body.addColorStop(.9,'#b17b49');c.fillStyle=body;c.fill();c.strokeStyle='#e0b788';c.lineWidth=1.6;c.stroke();
    ellipse(c,-42,-65,17,4.6,'#8f684c','#dbb98d',1.2);
    poly(c,[[-62,-66],[-55,-72],[-47,-74],[-36,-74],[-27,-70],[-22,-66]],'#d9a976','#ecbf8c');
    ellipse(c,-42,-76,4.4,3.5,'#b9c8d1','#6c7f8d',1.1);
    seg(c,-61,-43,-58,-49,'#ffd8a3',2.3);
  }

  models.tray=function(c,t,e,v) {
    const horizontal=Number(v)===1, q=clamp(t);
    const startX=horizontal?274:365, startY=horizontal?214:278;
    const x=startX+(horizontal?214*q:0),y=startY-(horizontal?0:104*q);
    c.save();c.lineJoin='round';c.lineCap='round';
    if(horizontal) {
      const yLine=321;
      seg(c,startX,startY+22,startX,yLine,'#5e8296',1.4,[4,6]);
      seg(c,startX+214,startY+22,startX+214,yLine,'#5e8296',1.4,[4,6]);
      arrow(c,startX,yLine,startX+214,yLine,p.amber,3.1);
      ellipse(c,startX,yLine,4.2,4.2,p.amber);
      write(c,'Displacement',startX+107,yLine+30,p.amber,20,'center');
    } else {
      const xLine=582;
      seg(c,startX+103,startY,xLine+6,startY,'#5e8296',1.45,[4,6]);
      seg(c,startX+103,startY-104,xLine+6,startY-104,'#5e8296',1.45,[4,6]);
      arrow(c,xLine,startY,xLine,startY-104,p.amber,3.1);
      ellipse(c,xLine,startY,4.2,4.2,p.amber);
      write(c,'Displacement',xLine+15,startY-52,p.amber,20,'left');
    }
    c.save();c.translate(x,y);supportHand(c);teaService(c);
    // The dotted leader identifies the hand–tray contact as the force application point.
    seg(c,13,8,107,8,'#6c96ac',1.35,[3,5]);
    arrow(c,107,8,107,-67,p.blue);
    if(horizontal)write(c,'Support force',119,-52,p.blue,20);
    else write(c,'Support force',105,-89,p.blue,20,'center');
    c.restore();c.restore();
  };

  const x0=187,y0=315,run=54,rise=22,count=6;
  function stair(c) {
    const start=x0-70,end=x0+count*run+64;
    const profile=[[start,y0]];
    for(let i=0;i<count;i++) {
      const nose=x0+26+i*run;
      profile.push([nose,y0-i*rise],[nose,y0-(i+1)*rise]);
    }
    profile.push([end,y0-count*rise]);
    const outline=profile.concat([[end,y0+22],[start,y0+22]]);
    poly(c,outline,'#25384b','#526b82',1.8);
    // Slim caps and front deck edge keep the actual walking surfaces legible.
    for(let i=0;i<=count;i++){
      const a= i===0?start:x0+26+(i-1)*run;
      const b= i===count?end:x0+26+i*run;
      const yy=y0-i*rise;
      seg(c,a,yy,b,yy,'#a6becc',3);
      seg(c,a+2,yy+4,b-2,yy+4,'#668094',1.2);
      if(i>0){seg(c,a,yy+1,a,yy+19,'#748b9e',1.7);box(c,a+3,yy+1,12,4,1,'#d6ae68')}
    }
    seg(c,start,y0+21,end,y0+21,'#7290a6',1.6);
    // Equal start and end elevation references in both trials.
    const rx=602,topY=y0-rise*count;
    seg(c,end+2,topY,rx+5,topY,'#6b859c',1.5,[3,6]);
    seg(c,end+2,y0,rx+5,y0,'#6b859c',1.5,[3,6]);
    seg(c,rx,topY,rx,y0,'#6b859c',1.4);
    seg(c,rx-5,topY,rx+5,topY,p.blue,2.1);seg(c,rx-5,y0,rx+5,y0,p.blue,2.1);
    write(c,'Finish height',rx+13,topY,p.blue,18,'left');write(c,'Start height',rx+13,y0,p.blue,18,'left');
  }

  function leg(c,hip,foot,far) {
    // Solve a two-segment knee bend for the sampled planted/swing foot.
    const [hx,hy]=hip,[fx,fy]=foot,dx=fx-hx,dy=fy-hy;
    const d=Math.max(.01,Math.hypot(dx,dy)),length=Math.max(24,d*.508);
    const side=Math.sqrt(Math.max(0,length*length-d*d/4));
    const kx=(hx+fx)/2+side*dy/d,ky=(hy+fy)/2-side*dx/d;
    c.beginPath();c.moveTo(hx,hy);c.lineTo(kx,ky);c.lineTo(fx,fy-4);
    c.strokeStyle=far?'#3f5974':'#708da4';c.lineWidth=far?8.3:9.5;c.stroke();
    poly(c,[[fx-4,fy-7],[fx+2,fy-8],[fx+5,fy-4],[fx+13,fy-2],[fx+13,fy],[fx-5,fy]],far?'#6f8595':'#b9cad0','#33495b',1.3);
  }
  function climber(c,progress) {
    const travel=clamp(progress)*count, step=Math.min(count-1,Math.floor(travel));
    const phase=travel-step, xb=x0+step*run,yb=y0-step*rise;
    const lead=clamp(phase*2),follow=clamp(phase*2-1);
    const foot=(offset,f)=>[xb+offset+run*f,yb-rise*f-17*Math.sin(Math.PI*f)];
    const nearLeads=step%2===0;
    const near=foot(-5,nearLeads?lead:follow),far=foot(5,nearLeads?follow:lead);
    const bx=xb+phase*run,by=yb-phase*rise-1.5*Math.sin(Math.PI*phase);
    const hy=by-44;
    leg(c,[bx+1,hy+1],far,true);leg(c,[bx-2,hy],near,false);
    c.save();c.translate(bx,by);
    // A small daypack travels with the figure in both trials.
    c.beginPath();c.moveTo(-14,-81);c.quadraticCurveTo(-22,-83,-24,-74);c.lineTo(-27,-56);c.quadraticCurveTo(-25,-49,-13,-49);c.lineTo(-6,-68);c.closePath();
    c.fillStyle='#c38b52';c.fill();c.strokeStyle='#eed19c';c.lineWidth=1.6;c.stroke();
    seg(c,-22,-62,-13,-60,'#91623f',1.6);seg(c,-22,-76,-17,-77,'#efd09e',1.4);
    poly(c,[[-10,-81],[0,-86],[8,-83],[11,-74],[4,-47],[0,-41],[-14,-45],[-10,-55]],'#5785a3','#a5bdc9',1.6);
    poly(c,[[-10,-82],[-5,-85],[2,-82],[-8,-54],[-11,-54]],'#dfb779','#536375',1);
    poly(c,[[-14,-47],[4,-45],[3,-41],[-15,-43]],'#34465d');
    poly(c,[[1,-86],[4,-93],[11,-94],[12,-88],[8,-82]],'#c48e73','#35455b',1);
    poly(c,[[0,-104],[11,-106],[16,-101],[16,-96],[19,-93],[15,-92],[13,-87],[7,-88],[2,-93]],'#e0b197','#35445a',1.4);
    poly(c,[[-1,-101],[-1,-106],[3,-110],[12,-111],[16,-108],[17,-103],[10,-104],[4,-100],[3,-95],[0,-96]],'#554944','#a79781',1.4);
    seg(c,5,-77,13,-65,'#7aa2b8',7.8);seg(c,13,-65,24,-69,'#deb092',5.3);
    ellipse(c,25,-69,3.8,2.7,'#e2b398');
    c.restore();
  }

  function clock(c,seconds) {
    const cx=119,cy=78;
    ellipse(c,cx,cy,18,18,'#20364b','#a3bdd0',2);
    for(const k of [0,3,6,9]){
      const a=k*Math.PI/6-Math.PI/2;
      seg(c,cx+13*Math.cos(a),cy+13*Math.sin(a),cx+16*Math.cos(a),cy+16*Math.sin(a),'#91aabf',1.2);
    }
    seg(c,cx,cy,cx+11*Math.cos(seconds/60*2*Math.PI-Math.PI/2),cy+11*Math.sin(seconds/60*2*Math.PI-Math.PI/2),p.amber,2.5);
    ellipse(c,cx,cy,2,2,p.amber);
    write(c,seconds.toFixed(1)+' s',151,cy,p.pale,23);
  }

  models.stairs=function(c,t,e,v) {
    const q=clamp(t), paused=Number(v)===1,total=paused?12:8;
    const seconds=q*total;
    const activeTime=paused?seconds-Math.min(4,Math.max(0,seconds-4)):seconds;
    const resting=paused&&seconds>=4&&seconds<8;
    c.save();c.lineCap='round';c.lineJoin='round';
    stair(c);
    climber(c,activeTime/8);
    clock(c,seconds);
    if(resting) {
      box(c,110,118,4,14,1,p.amber);box(c,118,118,4,14,1,p.amber);
      write(c,'Paused',134,125,p.amber,18);
    }
    c.restore();
  };
})();
