(() => {
  'use strict';
  const models=window.models||(window.models={});
  const col={blue:'#91d4ff',amber:'#ffd082',ink:'#132237',quiet:'#adc0d1',white:'#e2edf6',edge:'#9cb4c7',case:'#3f586d',red:'#f9a592'};
  const tau=Math.PI*2;
  const clamp=n=>Math.max(0,Math.min(1,Number(n)||0));
  function line(c,x,y,x2,y2,color,w=2,dash=[]) {
    c.save();c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(x2,y2);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();c.restore();
  }
  function arc(c,x,y,r,a,b,color,w=2,dash=[]) {
    if(Math.abs(b-a)<.00001)return;
    c.save();c.beginPath();c.setLineDash(dash);c.arc(x,y,r,a,b,b<a);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();c.restore();
  }
  function oval(c,x,y,rx,ry,color,stroke,w=2) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
    if(color){c.fillStyle=color;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function rect(c,x,y,w,h,r,color,stroke,lw=1.5) {
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(color){c.fillStyle=color;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
  }
  function poly(c,ps,fill,stroke,w=1.5) {
    c.beginPath();c.moveTo(...ps[0]);for(const pt of ps.slice(1))c.lineTo(...pt);
    c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function text(c,s,x,y,color=col.white,size=20,center='left',bold=true) {
    c.save();c.font=(bold?'bold':'normal')+' '+size+'px Arial, sans-serif';c.fillStyle=color;c.textAlign=center;c.textBaseline='middle';
    c.fillText(s,x,y);c.restore();
  }
  function meters(c,x,s,n,color) {
    text(c,s,x,348,col.quiet,18,'center',false);
    text(c,n,x,377,color,27,'center');
  }
  function top(c,t) {
    const x=222,y=186,r=84,a=-Math.PI/2-t*tau;
    text(c,'Handle viewed from above',x,44,col.white,21,'center');
    // Handle radius is 4 cm; this same linear scale is used in the side elevation.
    const hx=x+r*Math.cos(a),hy=y+r*Math.sin(a);
    oval(c,x,y,42,42,'#24374b','#466077',1.6);
    oval(c,x,y,35,35,'#334c60','#718b9e',1.2);
    for(let i=0;i<6;i++){
      const z=(i+.5)*tau/6;
      oval(c,x+29*Math.cos(z),y+29*Math.sin(z),2.2,2.2,'#a2b8c6');
    }
    arc(c,x,y,r,0,tau,'#7391a9',1.6,[3,7]);
    arc(c,x,y,r,-Math.PI/2,a,col.blue,4.6);
    // Small fixed index and fixed-radius measurement separate the orbit from the arm itself.
    line(c,x,y-r-14,x,y-r-4,col.amber,2.5);
    const oppositeX=x-14*Math.cos(a),oppositeY=y-14*Math.sin(a);
    line(c,oppositeX,oppositeY,hx,hy,'#435d74',12);
    line(c,oppositeX,oppositeY,hx,hy,'#abc0ce',5.2);
    oval(c,x,y,13,13,'#3d576c','#c6d1d8',2);
    oval(c,x,y,4.5,4.5,'#a9bed0');
    oval(c,hx,hy,12,12,'#447694',col.blue,2.5);
    oval(c,hx-2,hy-3,5,4,'#9bcce7');
    text(c,'Handle radius  4 cm',x,303,col.quiet,18,'center');
  }
  function side(c,t,lead) {
    const x=551,start=164,scale=84/4,lift=scale*lead*t,yy=start-lift,pitch=scale*lead;
    text(c,'Jack viewed from the side',x+21,44,col.white,21,'center');
    // The fixed nut is part of the base. The threaded shaft and the load rise together.
    const rod=c.createLinearGradient(x-19,0,x+19,0);
    rod.addColorStop(0,'#3c5368');rod.addColorStop(.37,'#b6c5ce');rod.addColorStop(.65,'#869ba9');rod.addColorStop(1,'#364a5b');
    rect(c,x-19,yy+7,38,251-(yy+7),3,rod,'#b0c3ce');
    c.save();c.beginPath();c.rect(x-19,yy+8,38,250-(yy+8));c.clip();
    // At the front of a right-handed rotating helix, one rotation's phase
    // offsets its translation by one lead; the thread mates with the fixed nut.
    const exposedTop=yy+6,p0=exposedTop+t*pitch;
    for(let a=p0-2*pitch;a<257+pitch;a+=pitch) {
      line(c,x-19,a+pitch*.5,x+19,a,'#32475c',3.4);
      line(c,x-19,a+pitch*.5-1.7,x+19,a-1.7,'#cbe1e8',1.4);
    }
    c.restore();
    // A saddle bearing carries the load without requiring it to rotate with the rod.
    rect(c,x-57,yy-7,114,10,3,'#658198','#b2c8d6',1.7);
    rect(c,x-35,yy+3,70,8,2,'#738c99','#b4c6cd',1.4);
    poly(c,[[x-48,yy-7],[x-48,yy-59],[x+36,yy-59],[x+48,yy-65],[x+48,yy-15],[x+36,yy-7]],'#8b6746','#cba777');
    poly(c,[[x-48,yy-59],[x-37,yy-65],[x+48,yy-65],[x+36,yy-59]],'#dbb582','#e2be90');
    rect(c,x-48,yy-59,84,52,2,'#bc925f','#d5ad7e');
    for(const dx of [-33,20]) rect(c,x+dx,yy-59,7,52,0,'#6a6255','#7e7763',.7);
    text(c,'Load',x-6,yy-33,'#2d2b2b',18,'center');
    // Housing, fixed nut and foot plates.
    poly(c,[[x-27,235],[x+27,235],[x+45,280],[x-45,280]],'#425c71','#99b2c2',2);
    poly(c,[[x+21,241],[x+25,241],[x+38,272],[x+31,272]],'#688296');
    rect(c,x-33,228,66,15,3,'#718a9c','#adbfcc',2);
    rect(c,x-51,279,102,12,3,'#688296','#b0c5d4',1.8);
    rect(c,x-64,290,128,6,2,'#354d61','#91a9bc',1.5);
    // Show the actual vertical displacement rather than an enlarged one.
    const gx=x+93;
    line(c,x+57,start,gx+9,start,'#7691a5',1.3,[3,5]);
    line(c,x+57,yy,gx+9,yy,col.amber,1.5);
    line(c,gx,yy,gx,start,col.amber,2.8);
    if(lift>4){line(c,gx-3,yy+3,gx,yy,col.amber,1.8);line(c,gx+3,yy+3,gx,yy,col.amber,1.8)}
    text(c,'Start',gx+14,start+15,col.quiet,17);
    text(c,'Fixed nut',x+70,236,col.quiet,18);
    line(c,x+33,234,x+60,234,'#8ba2b6',1.2);
    text(c,'Lead  '+lead+' cm / turn',x+11,315,col.quiet,18,'center');
  }
  models.screwdriverLift=function(c,t,e,v){
    const n=clamp(t),lead=Number(v)===1?1:.5;
    c.save();c.lineCap='round';c.lineJoin='round';
    top(c,n);side(c,n,lead);
    // These are instrument readings for each input/output distance, not an MA readout.
    meters(c,222,'Handle travel',(n*4*tau).toFixed(1)+' cm',col.blue);
    const rise=(n*lead).toFixed(2);
    meters(c,562,'Load rise',rise+' cm',col.amber);
    c.restore();
  };
})();
