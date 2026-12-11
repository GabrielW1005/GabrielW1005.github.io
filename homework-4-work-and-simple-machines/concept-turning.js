(() => {
  'use strict';
  const models = window.models || (window.models = {});
  const pi=Math.PI, tau=2*pi;
  const ink='#0c1727', slate='#263d53', steel='#7393a9', light='#a9d5eb';
  const gray='#adbfcc', white='#edf4f8', bronze='#986c41', gold='#f9bd67', coral='#f39382';
  const clamp=t=>Math.max(0,Math.min(1,t));
  function line(c,x,y,x2,y2,color,width=2,dash=[]) {
    c.save();c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);
    c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();c.restore();
  }
  function circle(c,x,y,r,fill,stroke,width=2) {
    c.beginPath();c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function round(c,x,y,w,h,r,fill,stroke,width=2) {
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function poly(c,pts,fill,stroke=null,width=2) {
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function arc(c,x,y,r,a,b,col,width=2,dash=[]) {
    if(b-a<=0)return;
    c.save();c.beginPath();c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=width;
    c.arc(x,y,r,a,b);c.stroke();c.restore();
  }
  function label(c,s,x,y,col=white,size=20,align='center',bold=false){
    c.fillStyle=col;c.font=(bold?'bold ':'normal ')+size+'px Arial, sans-serif';
    c.textAlign=align;c.textBaseline='alphabetic';c.fillText(s,x,y);
  }
  function fastener(c,x,y,r=4.5) {
    circle(c,x,y,r,'#314a60',steel,1.3);
    line(c,x-r/2,y+r/2,x+r/2,y-r/2,light,1.2);
  }
  function hex(c,x,y,r,a,fill,stroke,sw=2){
    poly(c,Array.from({length:6},(_,i)=>[x+r*Math.cos(a+i*tau/6),y+r*Math.sin(a+i*tau/6)]),fill,stroke,sw);
  }
  function pathFinger(c,x,y,a) {
    // A radial pointer always places the pad on the actual circumference.
    c.save();c.translate(x,y);c.rotate(a);
    c.beginPath();c.moveTo(55,-11);c.lineTo(36,-11);c.lineTo(18,-7);
    c.quadraticCurveTo(13,-8,7,-7);c.quadraticCurveTo(-.3,-6,0,0);
    c.quadraticCurveTo(.2,5,9,6);c.lineTo(25,6);c.lineTo(20,13);
    c.quadraticCurveTo(17,18,23,21);c.lineTo(37,21);c.lineTo(46,15);c.lineTo(57,14);
    c.closePath();c.fillStyle='#446887';c.fill();c.strokeStyle=light;c.lineWidth=2;c.stroke();
    line(c,16,-3,7,-3,light,1.2);
    poly(c,[[52,-12],[66,-12],[66,15],[54,15]],slate,steel,1.7);
    c.restore();
  }
  models.knob=(c,t,e,v)=>{
    const large=Number(v)===1,progress=clamp(t),delta=progress*pi/2;
    const cx=225,cy=221,r=large?96:59,rx=581,ry=220;
    const start=-pi/2,a=start+delta;
    c.save();c.lineCap='round';c.lineJoin='round';
    label(c,large?'Large knob':'Small knob',cx,46,white,23,'center',true);
    label(c,'Axle and latch',rx,46,white,23,'center',true);
    // Two aligned schematic views of the same assembly. The cabinet and plate stay fixed.
    round(c,55,65,341,304,16,'#172537','#354b60',2);
    round(c,426,65,315,304,16,'#172537','#354b60',2);
    for(const [x,y] of [[71,81],[380,81],[71,353],[380,353],[442,81],[725,81],[442,353],[725,353]])fastener(c,x,y);
    circle(c,cx,cy,107,'#1c2c3c','#32495c',2);
    // Recess behind the knob face, then a short molded sidewall.
    circle(c,cx+2,cy+4,r+4,'#101b28','#425b70',2);
    const body=c.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
    body.addColorStop(0,'#476983');body.addColorStop(.45,'#35546d');body.addColorStop(1,'#243d55');
    circle(c,cx,cy,r,body,light,2.6);
    circle(c,cx,cy,r-8,null,'#587892',1.4);
    for(let i=0;i<28;i++){
      const h=tau*i/28+delta,rr=r-3.8;
      line(c,cx+(rr-5)*Math.cos(h),cy+(rr-5)*Math.sin(h),cx+rr*Math.cos(h),cy+rr*Math.sin(h),'#7799ab',1.7);
    }
    line(c,cx,cy,cx+(r-9)*Math.cos(a),cy+(r-9)*Math.sin(a),gold,2.8);
    hex(c,cx,cy,17,pi/6+delta,slate,light,2.1);
    circle(c,cx,cy,4.5,steel,light,1.1);
    arc(c,cx,cy,r,start,0,'#be995f',1.6,[3,5]);
    arc(c,cx,cy,r,start,a,gold,4.7);
    circle(c,cx,cy-r,4.5,ink,gold,1.8);
    const px=cx+r*Math.cos(a),py=cy+r*Math.sin(a);
    pathFinger(c,px,py,a);
    circle(c,px,py,4.3,gold,'#fff1c7',1.5);
    // Fixed latch plate, bushing and a torsion spring anchored to the housing.
    round(c,476,112,211,213,17,'#25394b',steel,2.3);
    for(const [x,y] of [[489,126],[673,126],[489,311],[673,311]])fastener(c,x,y);
    circle(c,rx,ry,70,'#192b3b','#465e72',2);
    arc(c,rx,ry,41,pi*.54,pi*2.38,bronze,4);
    arc(c,rx,ry,36,pi*.54,pi*2.38,gold,2);
    line(c,rx-5,ry+41,rx-20,ry+64,bronze,3);
    circle(c,rx-20,ry+65,4.2,steel,light,1.4);
    arc(c,rx,ry,71,start,0,'#6f879b',1.5,[3,5]);
    c.save();c.translate(rx,ry);c.rotate(delta);
    round(c,-10,-85,20,87,7,'#879eae',light,2);
    round(c,-3,-70,6,47,2,'#557186');
    circle(c,0,-73,6.5,'#d4e4e9','#7090a4',2);
    circle(c,0,0,23,slate,steel,2);
    hex(c,0,0,15,pi/6,'#3d5c70',light,1.8);
    line(c,0,-5,0,-13,gold,3.1);c.restore();
    label(c,'Rim contact',cx,345,gray,18);
    label(c,'Same latch',rx,345,gray,18);
    c.restore();
  };

  // Draw the visible half-turn of each cylindrical helix. Successive ridge
  // crossings at the same azimuth differ by exactly the pitch.
  function helicalFace(c,base,cy,r,pitch,offset,col,width){
    c.beginPath();
    for(let i=0;i<=20;i++){
      const u=-pi/2+pi*i/20;
      const x=base+pitch*u/tau+offset,y=cy+r*Math.sin(u);
      if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
    }
    c.lineWidth=width;c.strokeStyle=col;c.stroke();
  }
  function nutBase(c,x,y){
    poly(c,[[x-57,y+89],[x+54,y+89],[x+70,y+97],[x-43,y+97]],'#354d62',steel,1.6);
    poly(c,[[x-45,y+42],[x-26,y+33],[x+32,y+33],[x+46,y+89],[x-44,y+89]],'#294055',steel,1.9);
    line(c,x-35,y+83,x+34,y+83,light,1.4);
    fastener(c,x-28,y+72);fastener(c,x+29,y+72);
  }
  function fixedNut(c,x,y){
    poly(c,[[x-42,y-25],[x-24,y-45],[x+26,y-45],[x+40,y-26],[x+40,y+28],[x+24,y+46],[x-25,y+46],[x-42,y+26]],'#44627a',light,2.2);
    poly(c,[[x-42,y-25],[x-24,y-45],[x+26,y-45],[x+40,y-26]],'#7893a2',light,1.6);
    poly(c,[[x-40,y+25],[x+40,y+25],[x+24,y+46],[x-25,y+46]],'#31485e',steel,1.6);
    line(c,x-32,y-15,x+30,y-15,'#66859b',1.4);
    fastener(c,x-22,y+6,3);fastener(c,x+21,y+6,3);
  }
  models.threads=(c,t,e,v)=>{
    const coarse=Number(v)===1,p=clamp(t),pitch=coarse?48:24,rotation=tau*p,run=pitch*p;
    const cy=214,r=17,start=253,tip=640,head=start+run,nose=tip+run;
    const fx=480,ix=125,iy=207;
    c.save();c.lineCap='round';c.lineJoin='round';
    label(c,'End view',ix,66,white,22,'center',true);
    label(c,coarse?'Coarse thread':'Fine thread',461,66,white,23,'center',true);
    // The input phase is viewed from the left end of a right-handed rod.
    round(c,35,93,180,225,12,'#152335','#344a60',1.7);
    circle(c,ix,iy,61,'#203345',steel,2.2);
    circle(c,ix,iy,49,'#1b2a3b','#506a80',1.5);
    arc(c,ix,iy,54,-pi/2,-pi/2+rotation,gold,3.1);
    hex(c,ix,iy,36,rotation+pi/6,'#5e7382',light,2.2);
    const a=-pi/2+rotation;
    line(c,ix,iy,ix+28*Math.cos(a),iy+28*Math.sin(a),gold,3.5);
    circle(c,ix+29*Math.cos(a),iy+29*Math.sin(a),4.2,gold);
    for(let i=0;i<4;i++){
      const b=-pi/2+i*pi/2;line(c,ix+58*Math.cos(b),iy+58*Math.sin(b),ix+61*Math.cos(b),iy+61*Math.sin(b),gray,1.4);
    }
    label(c,'Input turn',ix,293,gray,18);
    // Fixed support with the nut in front of the rod. The translation and
    // rotational phase cancel at a fixed viewing azimuth as an ideal screw advances.
    poly(c,[[227,309],[700,309],[744,322],[253,322]],'#192a3a','#35485d',1.6);
    nutBase(c,fx,cy);
    line(c,tip,112,tip,283,steel,1.8,[4,5]);
    label(c,'Starting tip',tip,101,gray,18);
    const metal=c.createLinearGradient(0,cy-r,0,cy+r);
    metal.addColorStop(0,'#7899aa');metal.addColorStop(.4,'#4f6e82');metal.addColorStop(1,'#2d455b');
    c.save();c.beginPath();c.moveTo(head,cy-r);c.lineTo(nose-9,cy-r);c.lineTo(nose,cy-5);
    c.lineTo(nose,cy+5);c.lineTo(nose-9,cy+r);c.lineTo(head,cy+r);c.closePath();
    c.fillStyle=metal;c.fill();c.strokeStyle=light;c.lineWidth=1.8;c.stroke();c.clip();
    const phase=pitch*rotation/tau;
    for(let i=-2;i<=Math.ceil((tip-start)/pitch)+2;i++){
      const ridge=head+i*pitch-phase;
      helicalFace(c,ridge,cy,r,pitch,-1.7,'#20384a',5);
      helicalFace(c,ridge,cy,r,pitch,1,light,2.2);
    }
    c.restore();
    // The side of the turning head shows a material index moving around it.
    poly(c,[[head-16,cy-25],[head+5,cy-25],[head+12,cy-16],[head+12,cy+17],[head+4,cy+25],[head-16,cy+25],[head-23,cy+16],[head-23,cy-15]],'#586f80',light,2);
    line(c,head-16,cy-22,head+2,cy-22,'#bad7e2',2);
    line(c,head-21,cy+19,head+4,cy+19,steel,1.7);
    if(Math.cos(rotation)>=0)line(c,head-20,cy+17*Math.sin(rotation),head+6,cy+17*Math.sin(rotation),gold,2.8);
    fixedNut(c,fx,cy);
    const ridgeStart=start+Math.ceil((335-start)/pitch)*pitch;
    for(const x of [ridgeStart,ridgeStart+pitch]) {
      line(c,x,154,x,cy-22,steel,1,[3,4]);line(c,x,148,x,158,gold,1.8);
    }
    line(c,ridgeStart,153,ridgeStart+pitch,153,gold,1.8);
    label(c,'Thread spacing',ridgeStart+pitch/2,136,gray,18);
    // End marker and displacement dimension refer to the same physical tip.
    circle(c,nose,cy,3.4,coral);
    line(c,nose,cy+23,nose,280,coral,1.3,[2,4]);
    line(c,tip,278,nose,278,coral,2.1);
    line(c,tip,274,tip,282,coral,2);line(c,nose,274,nose,282,coral,2);
    label(c,'Tip travel',tip+15,305,gray,18);
    label(c,'Fixed nut',fx,356,gray,18);
    c.restore();
  };
})();
