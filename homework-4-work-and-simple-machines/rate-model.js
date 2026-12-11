(() => {
  'use strict';
  const models=window.models||(window.models={});
  const ink='#0b1423', navy='#17263a', slate='#263c55', steel='#52738b', blue='#90c5e3';
  const bright='#e8f2f8', quiet='#adbed0', gold='#f0bd63', amber='#ffda85', coral='#fc927d';
  const PI=Math.PI;
  const clamp=t=>Math.max(0,Math.min(1,t));
  function line(c,x1,y1,x2,y2,col,w=2,dash=[]) {
    c.save();c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.lineCap='round';
    c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore();
  }
  function poly(c,pts,fill,stroke,w=2) {
    c.beginPath();c.moveTo(...pts[0]);for(const point of pts.slice(1))c.lineTo(...point);c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke()}
  }
  function box(c,x,y,w,h,r,fill,stroke,sw=2) {
    c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke()}
  }
  function circle(c,x,y,r,fill,stroke,w=2) {
    c.beginPath();c.arc(x,y,r,0,PI*2);if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function label(c,s,x,y,col=bright,size=18,align='left',weight=550){
    c.save();c.fillStyle=col;c.font=`${weight>=650?'bold':'normal'} ${size}px Arial, sans-serif`;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(s,x,y);c.restore();
  }
  function arrow(c,x,y,len,col,w=3) {
    const end=y+len,head=len>0?-8:8;
    line(c,x,y,x,end,col,w);line(c,x-5,end+head,x,end,col,w);line(c,x+5,end+head,x,end,col,w);
  }
  // A reusable triangular stage truss. For uprights the same section is rotated 90°.
  function truss(c,x,y,length,rotation) {
    c.save();c.translate(x,y);c.rotate(rotation);
    const divisions=Math.ceil(length/36),step=length/divisions;
    c.fillStyle='#162436';c.fillRect(0,0,length,16);
    for(let a=0;a<divisions;a++) {
      line(c,a*step,14,(a+1)*step,2,steel,2.1);line(c,a*step,2,(a+1)*step,14,'#354c63',1.5);
    }
    line(c,0,0,length,0,blue,3);line(c,0,16,length,16,steel,3);
    for(let a=0;a<=divisions;a++) circle(c,a*step,1,1.6,bright);
    c.restore();
  }
  function lamp(c,x,y,on=true) {
    c.save();c.translate(x,y);c.rotate(.13);
    // Light cone and lens are aligned with the body of the lantern.
    if(on) {
      const g=c.createLinearGradient(0,14,0,61);g.addColorStop(0,'rgba(255,215,137,.13)');g.addColorStop(1,'rgba(255,215,137,0)');
      poly(c,[[-10,20],[12,20],[28,63],[-28,63]],g);
    }
    box(c,-13,-10,26,26,4,slate,blue,1.8);
    poly(c,[[-13,8],[-18,15],[-14,21],[15,21],[19,14],[13,8]],'#33475a',blue,1.5);
    line(c,-11,19,12,19,amber,3);
    line(c,-18,-12,-18,0,steel,3);line(c,-18,0,-12,3,steel,3);
    line(c,18,-12,18,0,steel,3);line(c,18,0,12,3,steel,3);
    line(c,-18,-12,18,-12,steel,3);
    for(let i=0;i<3;i++)line(c,-8+i*6,-7,-8+i*6,4,'#192637',1.3);
    c.restore();
  }
  function drum(c,x,y,t) {
    // Cable drum and gearbox sit together on the top stage rail.
    box(c,x-55,y-26,77,43,5,slate,blue,2);
    poly(c,[[x-55,y-26],[x-46,y-34],[x+32,y-34],[x+22,y-26]],'#4b6680',blue,1.6);
    poly(c,[[x+22,y-26],[x+32,y-34],[x+32,y+8],[x+22,y+17]],'#1a2d41',steel,1.8);
    for(let i=0;i<5;i++) line(c,x-45+5*i,y-18,x-45+5*i,y+8,'#7494a9',2);
    box(c,x-40,y+16,66,5,1,steel);
    box(c,x-4,y-14,41,28,3,'#986f37',amber,1.8);
    for(let i=0;i<7;i++)line(c,x+i*5,y-13,x+i*5+2.5,y+13,gold,1.3);
    circle(c,x+37,y,15,slate,amber,2);circle(c,x+37,y,10,'#775e3d',gold,1.5);
    const angle=-t*PI*3;
    for(let a=0;a<3;a++)line(c,x+37,y,x+37+7*Math.cos(angle+a*PI*2/3),y+7*Math.sin(angle+a*PI*2/3),amber,1.9);
    circle(c,x+37,y,2.2,bright);
    circle(c,x+10,y-18,2,coral);
  }
  function trace(c,x,y,w,h,p,seconds,maximum,height){
    // Axes have the same ranges for both trial selections.
    const x0=x+23,y0=y+h-30,dx=w-43,dy=h-60,endX=x0+dx*seconds/maximum;
    line(c,x0,y0,x0+dx,y0,steel,1.7);line(c,x0,y0,x0,y0-dy,steel,1.7);
    line(c,x0,y0-dy,x0+dx,y0-dy,steel,.9,[3,4]);
    line(c,endX,y0,endX,y0-dy,steel,.9,[3,4]);
    line(c,x0,y0,x0+(endX-x0)*p,y0-dy*p,gold,3);
    circle(c,x0+(endX-x0)*p,y0-dy*p,3.5,amber);
    label(c,height+' m',x0,y0-dy-7,quiet,18);
    label(c,seconds+' s',endX,y0+22,bright,18,'center');
  }
  models.hoist=(c,t,e,v)=>{
    const p=clamp(t),id=e.id,single=id==='motor',graph=id==='rateclaim',trialB=Number(v)===1;
    const sec=graph?(trialB?6:4):(trialB?18:12), height=graph?3:4;
    c.save();c.lineCap='round';c.lineJoin='round';
    const cableX=283,travel=graph?87:116,barY=310-travel*p;
    poly(c,[[41,367],[500,367],[549,384],[64,384]],'#152235','#35485c',1);
    truss(c,86,76,284,PI/2);truss(c,491,76,284,PI/2);
    truss(c,68,62,424,0);
    for(const x of [75,480]){
      poly(c,[[x-14,359],[x+15,359],[x+26,367],[x-20,367]],slate,steel,1.5);
      line(c,x-18,368,x+27,368,blue,1.8);
    }
    line(c,cableX,83,cableX,barY-33,gold,2.5);
    drum(c,cableX-36,84,p);
    // Short sling keeps the lighting bar horizontal.
    circle(c,cableX,barY-32,4,navy,amber,2);
    line(c,cableX-2,barY-28,cableX-52,barY-3,steel,2.5);
    line(c,cableX+2,barY-28,cableX+52,barY-3,steel,2.5);
    box(c,cableX-91,barY-5,182,9,3,'#647b8d',blue,1.7);
    for(const off of (graph && !trialB?[-45,45]:[-60,0,60])){
      line(c,cableX+off,barY+2,cableX+off,barY+10,steel,3);
      lamp(c,cableX+off,barY+21);
    }
    if(!single){
      // Full lift distance remains visible throughout the travel.
      for(const y of [310-travel,310])line(c,389,y,427,y,steel,1.2,[4,4]);
      line(c,422,310-travel,422,310,blue,1.7);
      line(c,417,310-travel,427,310-travel,blue,2);line(c,417,310,427,310,blue,2);
      label(c,height+' m',432,316-travel/2,bright,20);
    }
    const bx=527,bw=235;
    box(c,bx,65,bw,graph?262:254,11,'#152336','#344b62',1.6);
    label(c,single?'Motor readings':graph?(trialB?'Heavy load':'Light load'):('Motor '+(trialB?'B':'A')),bx+19,100,bright,23,'left',700);
    line(c,bx+19,115,bx+bw-19,115,steel,1);
    if(graph){
      label(c,(trialB?'144 N':'96 N')+' load',bx+19,147,blue,19);
      trace(c,bx+15,158,bw-30,133,p,sec,6,height);
      label(c,'Height over time',bx+19,313,quiet,18);
    }else{
      label(c,single?'Work done':'Bar weight',bx+19,151,quiet,19);
      label(c,single?'4,320 J':'180 N',bx+19,186,amber,30,'left',710);
      label(c,'Elapsed time',bx+19,240,quiet,19);
      label(c,single?'2 min':(sec+' s'),bx+19,277,bright,30,'left',710);
    }
    c.restore();
  };

  function spring(c,x,endY,force){
    // Cylindrical scale and lower hook move together at the end of the beam.
    const y=endY-144;
    c.save();c.translate(x,y);
    c.beginPath();c.strokeStyle=blue;c.lineWidth=2.7;c.moveTo(0,20);c.lineTo(0,9);
    c.bezierCurveTo(0,-2,14,-2,14,9);c.stroke();
    box(c,-16,19,32,79,7,slate,blue,2.3);
    box(c,-11,29,14,56,3,'#101b29',steel,1.2);
    let lastX=-4,lastY=32;
    for(let i=0;i<=9;i++){
      const xx=-4+(i%2===0?-3.5:3.5),yy=35+3.4*i;
      line(c,lastX,lastY,xx,yy,blue,1.4);lastX=xx;lastY=yy;
    }
    line(c,lastX,lastY,-4,78,blue,1.4);
    for(let i=0;i<6;i++)line(c,7,35+i*7,11,35+i*7,quiet,1);
    const pointer=force===8?63:49;
    line(c,2,pointer,12,pointer,coral,2);
    line(c,0,98,0,130,blue,2.2);
    c.beginPath();c.strokeStyle=blue;c.lineWidth=2.2;c.moveTo(0,130);c.bezierCurveTo(0,137,8,136,6,142);
    c.bezierCurveTo(4,146,-3,145,-4,140);c.stroke();
    arrow(c,31,83,-44,blue,2.7);
    label(c,'Pull',44,49,quiet,18);
    label(c,force+' N',44,79,bright,26,'left',700);
    c.restore();
  }
  models.arm=(c,t,e,v)=>{
    const p=clamp(t);
    const mark=e.id==='moveweight'&&Number(v)===1?10:20,force=mark===10?4:8;
    const x0=118,y0=251,L=478;
    const angle=-.115*Math.sin(PI*p),cx=Math.cos(angle),sy=Math.sin(angle);
    const point=(d,a=0)=>[x0+cx*d-sy*a,y0+sy*d+cx*a];
    const [loadX,loadY]=point(L*mark/60,9),[endX,endY]=point(L,0);
    c.save();c.lineCap='round';c.lineJoin='round';
    // Fixed bench, stand and hinge. An indexed ruler provides the moment-arm scale.
    poly(c,[[35,349],[668,349],[705,366],[67,366]],'#152338','#30465c',1.5);
    poly(c,[[52,339],[169,339],[184,349],[61,349]],slate,steel,1.8);
    poly(c,[[64,334],[166,334],[177,340],[70,340]],'#516d84',blue,1.4);
    poly(c,[[79,334],[103,260],[119,252],[133,261],[157,334]],'#2b4159',blue,2);
    poly(c,[[102,316],[117,271],[136,316]],navy,steel,1.5);
    line(c,90,332,107,271,steel,3.2);
    c.save();c.translate(x0,y0);c.rotate(angle);
    poly(c,[[-10,-2],[L,-2],[L+6,-7],[-5,-7]],'#ffe1a2',gold,1.5);
    poly(c,[[-10,-2],[L,-2],[L,13],[-10,13]],'#bf944e',gold,1.6);
    poly(c,[[L,-2],[L+6,-7],[L+6,8],[L,13]],'#7e653f',gold,1.4);
    for(let i=0;i<=60;i++){
      const x=L*i/60;
      line(c,x,0,x,i%10===0?9:i%5===0?7:3.5,'#553e28',i%10===0?1.9:1);
    }
    c.restore();
    circle(c,x0,y0+2,8,slate,blue,2.2);circle(c,x0,y0+2,2.6,bright);
    // A freely hanging weight remains vertical while its attachment point rises.
    line(c,loadX,loadY,loadX,loadY+18,coral,2.5);
    c.beginPath();c.strokeStyle=coral;c.lineWidth=2.2;c.arc(loadX,loadY+25,7,PI,2*PI);c.stroke();
    poly(c,[[loadX-32,loadY+30],[loadX-24,loadY+25],[loadX+30,loadY+25],[loadX+37,loadY+30]],'#df967d',coral,1.6);
    box(c,loadX-33,loadY+30,70,36,4,'#84524c',coral,2);
    label(c,'24 N',loadX+2,loadY+55,bright,20,'center',700);
    arrow(c,loadX+53,loadY+23,34,coral,2.5);
    for(const [cm,title] of [[0,'0 cm'],[mark,mark+' cm'],[60,'60 cm']]) {
      const [x,y]=point(cm*L/60,-8);
      if(cm===60){
        line(c,x-47,y+34,x-3,y+8,steel,1.2);
        label(c,title,x-46,y+55,bright,18,'center');
      }else{
        line(c,x,y-2,x,y-15,steel,1.2);
        label(c,title,x,y-22,bright,18,'center');
      }
    }
    spring(c,endX,endY,force);
    label(c,'Pivot',x0,384,quiet,18,'center');
    label(c,'Hanging load',loadX-26,384,quiet,18);
    c.restore();
  };
})();
