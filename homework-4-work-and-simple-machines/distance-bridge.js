/* One winding drum, four drives. All lengths in the model are in centimeters. */
(() => {
  'use strict';
  const blue = '#82cfff', gold = '#ffc46e', white = '#edf4fc', gray = '#a8bbcf';
  const steel = '#677f97', edge = '#91a9be', grid = '#324357';
  const tau = 2 * Math.PI;
  const pixelsPerCm = 8;
  const drumRadius = 4;
  const loadForce = 30;
  const centerY = 110; // Look along the axle so the driver and reel share a visible center.

  function segment(c,x1,y1,x2,y2,color,width=2) {
    c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2);
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function ellipse(c,x,y,rx,ry,fill,stroke,width=2) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function polygon(c,points,fill,stroke,width=2){
    c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath(); if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function label(c,x,y,words,color,size=18,weight=600,align='left'){
    c.fillStyle=color;c.font=weight+' '+size+'px Arial, sans-serif';
    c.textBaseline='middle';c.textAlign=align;c.fillText(words,x,y);
  }
  function onFace(cx,r,angle) {
    return [cx+r*Math.cos(angle),centerY+r*Math.sin(angle)];
  }
  function hoop(c,cx,r,fill,stroke,width=2) {
    ellipse(c,cx,centerY,r,r,fill,stroke,width);
  }
  function trail(c,x,r,start,end,colour) {
    if(start===end)return;
    c.beginPath();c.ellipse(x,centerY,r,r,0,start,end,end<start);
    c.strokeStyle=colour;c.lineWidth=4;c.stroke();
  }
  function foot(c,x) {
    polygon(c,[[x-7,centerY],[x+7,centerY],[x+15,centerY+57],[x-15,centerY+57]],'#293d50','#53697c');
    segment(c,x-26,centerY+58,x+26,centerY+58,'#778da3',4);
  }
  function gear(c,x,r,teeth,angle) {
    const points=[];
    for(let k=0;k<teeth;k++) {
      for(const [offset,add] of [[-.5,-2.1],[-.31,-2.1],[-.20,2.3],[.20,2.3],[.31,-2.1]]) {
        points.push(onFace(x,r+add,angle+tau*(k+offset)/teeth));
      }
    }
    polygon(c,points,'#354d65',edge,1.6);
    hoop(c,x,r*.70,'#1b2b3d','#566f88',1.3);
    for(let k=0;k<5;k++){
      const a=angle+k*tau/5;
      segment(c,...onFace(x,r*.13,a),...onFace(x,r*.65,a),'#4c647d',Math.max(3,r*.09));
    }
    hoop(c,x,6,'#9cb1c4','#24374c');
  }
  function wheel(c,x,r,angle) {
    hoop(c,x,r,'#182738',edge,7);
    hoop(c,x,r-5,null,'#415971',2);
    for(let k=0;k<8;k++) {
      const a=angle+k*tau/8;
      segment(c,x,centerY,...onFace(x,r-6,a),steel,4.5);
    }
    hoop(c,x,10,steel,edge);
  }
  function handle(c,x,r,a,view){
    const grip=onFace(x,r,a);
    if(view!==1) {
      segment(c,x,centerY,...grip,'#182536',14);
      segment(c,x,centerY,...grip,view===0?'#8cacc0':steel,9);
    }
    if(view===2||view===3) {
      segment(c,...grip,grip[0]+14,grip[1],'#b0d6e8',7);
      ellipse(c,grip[0]+14,grip[1],4,5,'#7dbadd',null);
    }
    ellipse(c,...grip,7,7,blue,'#162a3d',2);
    hoop(c,x,5,'#a5b8c8','#273c50');
  }
  function windingDrum(c,cx,angle,rise) {
    const r=drumRadius*pixelsPerCm;
    hoop(c,cx,r+3,'#314357','#8c9eb0',2);
    // The near flange is cut away to show the outer winding at its working radius.
    hoop(c,cx,r-2,'#534434','#ba915d',2);
    hoop(c,cx,r-5,null,'#94734f',1.5);
    const ropeX=cx+r;
    const startHook=224, endHook=startHook-rise*pixelsPerCm;
    // The free rope and the outer winding are a single continuous path.
    // At the right-hand tangent, counterclockwise rotation takes up the rope.
    c.beginPath();c.moveTo(ropeX,endHook);c.lineTo(ropeX,centerY);
    c.arc(cx,centerY,r,0,-1.84*Math.PI,true);
    c.strokeStyle='#172230';c.lineWidth=6.2;c.stroke();
    c.strokeStyle=gold;c.lineWidth=3.4;c.stroke();
    for(let i=0;i<14;i++){
      const theta=-((i*tau/14-angle)%tau);
      if(theta < -1.84*Math.PI)continue;
      const [x,y]=onFace(cx,r,theta);
      segment(c,x-1.6*Math.cos(theta),y-1.6*Math.sin(theta),
        x+1.6*Math.cos(theta),y+1.6*Math.sin(theta),'#906a3e',1.3);
    }
    hoop(c,cx,r-9,'#283d4e','#7f92a1',1.5);
    // A key mark rotates with the drum. The bearing pin stays at its center.
    segment(c,...onFace(cx,7,angle-.8),...onFace(cx,r-12,angle-.8),gold,3.5);
    hoop(c,cx,6,'#afbeca','#192b3b',2);
    const span=13;
    for(let y=centerY+span-((rise*pixelsPerCm)%span);y<endHook-2;y+=span){
      if(y>centerY+2)segment(c,ropeX-1.7,y+1,ropeX+1.7,y-1,'#8b673f',1.6);
    }
    if(rise>.24){
      c.save();c.setLineDash([4,5]);segment(c,ropeX-43,startHook+34,ropeX+51,startHook+34,'#8191a1',1.3);c.restore();
    }
    const top=endHook+10;
    segment(c,ropeX-15,top,ropeX,endHook,'#e4b576',2);
    segment(c,ropeX,endHook,ropeX+15,top,'#e4b576',2);
    polygon(c,[[ropeX-27,top],[ropeX+27,top],[ropeX+25,top+24],[ropeX-25,top+24]],'#534435',gold,2);
    label(c,ropeX,top+12,'30 N',white,16,700,'center');
    const markX=ropeX+48;
    segment(c,markX,startHook+34,markX,startHook+34-4*pixelsPerCm,'#788b9f',1.2);
    for(let i=0;i<=4;i++){
      const y=startHook+34-i*pixelsPerCm;
      segment(c,markX-3,y,markX+3,y,'#91a2b6',1);
    }
    const markY=endHook+34;
    polygon(c,[[markX+1,markY],[markX+8,markY-4],[markX+8,markY+4]],gold);
  }
  function measurements(c,hand,rise){
    const left=199, width=425, units=width/12;
    for(let tick=0;tick<=12;tick+=4) {
      const x=left+tick*units;
      segment(c,x,290,x,370,grid,1);
      label(c,x,390,tick+' cm',gray,17,500,'center');
    }
    for(const [y,title,n,tint] of [[312,'Hand input',hand,blue],[355,'Load output',rise,gold]]){
      label(c,37,y,title,tint,21);
      segment(c,left,y,left+width,y,'#253548',8);
      if(n>0) segment(c,left,y,left+n*units,y,tint,8);
      ellipse(c,left+n*units,y,5.2,5.2,tint,null);
      label(c,756,y,Number(n.toFixed(1))+' cm',white,25,650,'right');
    }
  }

  window.models.tradebridge=(c,t,e,view,ratio=3)=>{
    const gain=ratio===2?2:3;
    const progress=Math.max(0,Math.min(1,t));
    const drumAngle=-progress; // The measured lift uses one radian of drum travel.
    const rise=-drumAngle*drumRadius;
    const geared=view===2;
    const driveX=geared?290:248;
    const pitchRadius=26, drivenRadius=gain*pitchRadius;
    const handX=geared?driveX-(pitchRadius+drivenRadius):driveX;
    const handRadius=drumRadius*(geared?1:gain);
    const inputAngle=geared?-gain*drumAngle:drumAngle;
    const handTravel=Math.abs(inputAngle)*handRadius;
    const startAngle=geared?-2.4:-2.50;
    const a=startAngle+inputAngle;
    c.save();c.lineCap='round';c.lineJoin='round';
    segment(c,530,28,530,247,grid,1);
    label(c,58,26,['Swing lever','Handwheel','Geared crank','Hand crank'][view],blue,20);
    foot(c,driveX);
    if(geared)foot(c,handX);
    if(geared){
      // At the pitch point an input tooth meets an output gap.
      gear(c,driveX,drivenRadius,12*gain,Math.PI+Math.PI/(12*gain)+drumAngle);
      gear(c,handX,pitchRadius,12,inputAngle);
    }else if(view===1)wheel(c,driveX,handRadius*pixelsPerCm,inputAngle);
    else hoop(c,driveX,14,'#384f64',edge,3);
    const pathR=handRadius*pixelsPerCm;
    c.save();c.setLineDash([4,5]);trail(c,handX,pathR,startAngle,startAngle+(geared?gain:-1),'#415f79');c.restore();
    trail(c,handX,pathR,startAngle,a,blue);
    ellipse(c,...onFace(handX,pathR,startAngle),4,4,'#152231',blue,1.5);
    handle(c,handX,pathR,a,view);
    windingDrum(c,driveX,drumAngle,rise);
    // Draw a leader to the drum face so the axle location reads clearly in every view.
    const calloutStart=onFace(driveX,drumRadius*pixelsPerCm-8,-Math.PI/4);
    segment(c,...calloutStart,driveX+75,48,'#d5af76',1.4);
    segment(c,driveX+75,48,driveX+89,48,'#d5af76',1.4);
    ellipse(c,...calloutStart,2.2,2.2,gold,null);
    label(c,driveX+95,48,'Reel on axle',gold,18);
    const textX=550;
    label(c,textX,51,geared?'Gear teeth':'Hand radius',gray,18,500);
    label(c,textX,82,geared?'12 driving '+12*gain:handRadius+' cm',white,24,650);
    label(c,textX,125,'Reel radius',gray,18,500);
    label(c,textX,155,drumRadius+' cm',white,24,650);
    label(c,textX,198,'Ideal hand force',blue,18,500);
    label(c,textX,229,loadForce/gain+' N',white,24,650);
    segment(c,32,266,766,266,grid,1.3);
    measurements(c,handTravel,rise);
    c.restore();
  };
})();
