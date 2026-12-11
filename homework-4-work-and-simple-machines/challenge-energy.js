(() => {
  'use strict';
  const models=window.models||(window.models={});
  const ink='#0d1828',navy='#1c3045',steel='#658499',blue='#a8d4e7',frost='#eaf3f7';
  const gray='#b3c3d0',gold='#f4bd69',amber='#ffe0a2',coral='#f5947d',silver='#d4e4dc',slate='#354d62',pi=Math.PI;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const readable=n=>Number(n.toFixed(1)).toString();
  function line(c,x,y,u,v,col,width=2,dash=[]) {
    c.save();c.beginPath();c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=width;
    c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.restore();
  }
  function shape(c,pts,fill,stroke,width=2){
    c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function disk(c,x,y,r,fill,stroke,width=2){
    c.beginPath();c.arc(x,y,r,0,pi*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function box(c,x,y,w,h,r,fill,stroke,width=2){
    c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function text(c,s,x,y,col=frost,size=20,align='left',bold=false){
    c.fillStyle=col;c.textAlign=align;c.textBaseline='alphabetic';
    c.font=(bold?'bold ':'normal ')+size+'px Arial, sans-serif';c.fillText(s,x,y);
  }
  function limb(c,pts,col,w){
    c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);
    c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function foot(phase,theta){
    // During stance, rearward motion in the frame of the hiker matches the
    // hiker's forward motion, so the planted boot stays still on the slope.
    const swing=phase>=.5,dist=swing?-8+32*(phase-.5):8-32*phase;
    const lift=swing?6*Math.sin((phase-.5)*2*pi):0;
    return [dist*Math.cos(theta),-dist*Math.sin(theta)-lift];
  }
  function hiker(c,x,y,theta,along) {
    const phase=(.25+along/32)%1,bob=-1.7*Math.sin(phase*2*pi)**2;
    c.save();c.translate(x,y);const hip=[0,-25+bob],near=foot(phase,theta),far=foot((phase+.5)%1,theta);
    function leg(f,b,col){
      const knee=[hip[0]+(f[0]-hip[0])*.55+4.3,hip[1]+12];
      limb(c,[hip,knee,[f[0],f[1]-3]],col,b);
      line(c,f[0]-2,f[1]-1,f[0]+4.8*Math.cos(theta),f[1]-4.8*Math.sin(theta)-1,'#c5a17b',3.5);
    }
    leg(far,4.8,'#47637b');
    const poleHand=[15,-31+bob], poleGround=[18+2*Math.cos(phase*pi*2),0];
    poleGround[1]=-poleGround[0]*Math.tan(theta);
    line(c,poleHand[0]+1,poleHand[1]-6,...poleGround,gray,1.6);
    // Pack, jacket, legs, face and bent arm all share the same moving torso.
    c.save();c.translate(0,bob);
    box(c,-13,-47,14,23,5,'#577a87',blue,1.3);
    box(c,-15,-40,6,10,2,'#344c65',blue,1);
    shape(c,[[-2,-49],[6,-49],[11,-38],[8,-27],[2,-23],[-5,-26],[-3,-40]],gold,'#251c1a',1.5);
    line(c,-1,-46,4,-33,'#786346',1.5);
    line(c,7,-38,4,-30,'#ffe0a7',1.2);
    disk(c,6,-56,6,'#d69c77','#263144',1.3);
    shape(c,[[0,-56],[0,-61],[3,-64],[9,-64],[13,-60],[14,-57]],coral,'#613e3d',1.1);
    line(c,1,-57,14,-57,'#ffb19b',1.8);c.restore();
    leg(near,5.4,'#83a7c1');
    limb(c,[[5,-44+bob],[10,-34+bob],poleHand],gold,4.8);
    disk(c,poleHand[0],poleHand[1],2.6,'#e6ac84');c.restore();
  }
  function readout(c,x,y,name,current,maximum,full,col,w){
    text(c,name,x,y,gray,18);text(c,readable(current)+' / '+maximum+' m',x,y+30,frost,24,'left',true);
    box(c,x,y+41,w,5,2.5,'#33495b');
    if(current>0)box(c,x,y+41,w*current/full,5,2.5,col);
    const limit=x+w*maximum/full;
    line(c,limit,y+38,limit,y+49,col,1.2);
  }
  models.hike=(c,t,e,v)=>{
    const p=clamp(t),long=Number(v)===1,route=long?20:10,rise=6,scale=23;
    const run=Math.sqrt(route*route-rise*rise),theta=Math.atan2(rise,run);
    const summX=517,summY=172,baseY=summY+scale*rise,startX=summX-run*scale;
    const x=startX+p*run*scale,y=baseY-p*rise*scale;
    c.save();c.lineJoin='round';c.lineCap='round';
    // Distant mountains indicate the landscape without changing either plotted route.
    shape(c,[[29,269],[65,233],[86,243],[148,181],[193,218],[218,199],[258,237],[315,176],[354,216],[396,188],[431,210],[495,159],[551,200],[551,311],[29,311]],'#1a3042');
    shape(c,[[29,289],[91,251],[134,267],[170,236],[216,275],[271,224],[314,242],[348,221],[395,253],[457,204],[505,234],[551,205],[551,311],[29,311]],'#243a47');
    shape(c,[[29,baseY],[startX,baseY],[summX,summY],[549,summY],[549,333],[29,333]],'#354744');
    shape(c,[[29,baseY+10],[startX,baseY+10],[summX,summY+10],[549,summY+10],[549,333],[29,333]],'#253b3c');
    line(c,29,baseY,startX,baseY,'#83a38e',2.3);
    line(c,startX,baseY,summX,summY,'#baac82',3.4);
    line(c,summX,summY,548,summY,'#9fa78a',2.8);
    // Equal vertical scale and common summit for both selectable routes.
    line(c,29,baseY,557,baseY,'#628077',1,[4,6]);
    for(let n=1;n<route;n++){
      const tx=startX+(n/route)*scale*run,ty=baseY-(n/route)*scale*rise;
      line(c,tx,ty+5,tx-3*Math.sin(theta),ty+5-3*Math.cos(theta),'#839381',1);
    }
    line(c,startX,baseY,x,y,gold,4);
    disk(c,startX,baseY,4.5,ink,gold,2);
    line(c,summX,summY,summX,summY-33,silver,2.2);
    shape(c,[[summX,summY-34],[summX+20,summY-31],[summX+12,summY-22],[summX,summY-23]],coral,'#ffb7a6',1.3);
    disk(c,summX,summY,3.6,coral);
    hiker(c,x,y,theta,route*scale*p);
    text(c,'Start',Math.max(34,startX-10),baseY+47,gray,18);
    text(c,'Summit',summX-3,summY-49,gray,18,'right');
    box(c,573,34,202,343,13,'#182737','#3b5266',1.5);
    text(c,long?'Long route':'Short route',591,71,frost,24,'left',true);
    line(c,591,86,757,86,steel,1);
    readout(c,591,117,'Path traveled',route*p,route,20,gold,161);
    readout(c,591,188,'Vertical gain',rise*p,rise,6,coral,161);
    line(c,591,248,757,248,steel,1);
    text(c,'Combined weight',591,275,gray,18);text(c,'600 N',591,300,frost,22,'left',true);
    text(c,'Model uphill force',591,333,gray,18);text(c,(600*rise/route)+' N',591,359,amber,22,'left',true);
    c.restore();
  };

  function motor(c,x,y,t) {
    c.save();c.translate(x,y);
    polyMotor(c);
    const gr=c.createLinearGradient(0,-17,0,15);gr.addColorStop(0,'#7091a0');gr.addColorStop(.45,'#39566b');gr.addColorStop(1,'#253c50');
    box(c,-33,-17,57,34,6,gr,blue,1.8);
    for(let i=0;i<7;i++)line(c,-27+i*6,-10,-27+i*6,10,'#a0b8c0',1.6);
    circleFan(c,25,0,15,t);
    box(c,-22,-25,17,8,2,navy,steel,1.5);line(c,-8,-25,-8,-32,steel,1.7);
    c.restore();
  }
  function polyMotor(c){
    shape(c,[[-34,-16],[-27,-22],[24,-22],[31,-16]],'#597689',steel,1.6);
    box(c,-30,17,58,5,2,steel);
  }
  function circleFan(c,x,y,r,t){
    disk(c,x,y,r,navy,blue,2);disk(c,x,y,r*.7,'#3b5265',steel,1);
    for(let i=0;i<4;i++){
      const a=i*pi/2+4*pi*t;
      line(c,x+3*Math.cos(a),y+3*Math.sin(a),x+r*.56*Math.cos(a+.2),y+r*.56*Math.sin(a+.2),gold,2.1);
    }
    disk(c,x,y,2.2,silver);
  }
  function clockGraph(c,x,y,w,h,p,seconds){
    const base=y+h,dx=w/4,dy=h/4;
    for(let i=0;i<=4;i++){
      if(i>0)line(c,x,base-i*dy,x+w,base-i*dy,'#33495c',1,[2,4]);
      if(i>0)line(c,x+i*dx,y,x+i*dx,base,'#33495c',1,[2,4]);
    }
    line(c,x,y,x,base,steel,1.6);line(c,x,base,x+w,base,steel,1.6);
    text(c,'4 m',x-6,y+5,gray,18,'right');
    text(c,'0',x-6,base+6,gray,18,'right');
    text(c,'2 s',x+2*dx,base+22,gray,18,'center');
    text(c,'4 s',x+w,base+22,gray,18,'center');
    line(c,x,base,x+p*seconds*dx,base-p*h,gold,3.2);
    disk(c,x+p*seconds*dx,base-p*h,4.1,amber);
  }
  models.engines=(c,t,e,v)=>{
    const p=clamp(t),two=Number(v)===1,secs=two?2:4,loadHeight=4*p;
    const cy=303-136*p,ropeX=332;
    c.save();c.lineCap='round';c.lineJoin='round';
    // Fixed headframe with two drive positions feeding one drum and one cable.
    shape(c,[[29,345],[465,345],[493,360],[48,360]],'#1c2e40','#344b5d',1.4);
    for(const xx of [63,437]){
      box(c,xx,81,12,258,2,'#253e52',steel,1.9);
      for(let i=0;i<6;i++)line(c,xx+2,110+i*36,xx+10,99+i*36,'#537489',1.5);
      shape(c,[[xx-6,337],[xx+17,337],[xx+22,345],[xx-13,345]],slate,steel,1.6);
    }
    box(c,49,92,412,13,3,'#375368',blue,2.1);
    for(let i=0;i<11;i++)line(c,58+i*36,102,77+i*36,95,'#81a3b6',1.2);
    line(c,two?143:229,68,ropeX,68,steel,6);
    if(two)motor(c,137,69,p);motor(c,224,69,p);
    const drumColor=c.createLinearGradient(0,55,0,84);drumColor.addColorStop(0,'#ad8551');drumColor.addColorStop(.5,'#795533');drumColor.addColorStop(1,'#503f37');
    box(c,299,52,38,30,3,drumColor,gold,1.7);
    for(let i=0;i<6;i++)line(c,301+i*6,54,306+i*6,80,amber,1.1);
    circleFan(c,338,67,15,p);
    line(c,ropeX,83,ropeX,cy-20,gold,2.7);
    disk(c,ropeX,cy-18,4.1,ink,amber,1.7);
    for(const s of [-1,1])line(c,ropeX,cy-13,ropeX+s*25,cy+1,blue,1.9);
    shape(c,[[ropeX-47,cy+4],[ropeX-39,cy-2],[ropeX+47,cy-2],[ropeX+56,cy+4]],'#95b0be',blue,1.6);
    box(c,ropeX-47,cy+4,103,36,4,'#48657a',blue,2);
    for(const xx of [ropeX-41,ropeX+49]){line(c,xx,cy+7,xx,cy+36,'#7893a5',2)}
    text(c,'600 N',ropeX+3,cy+30,frost,21,'center',true);
    line(c,407,167,407,303,steel,1.7);
    for(let m=0;m<=4;m++)line(c,402,303-34*m,412,303-34*m,blue,1.7);
    text(c,'4 m',416,163,gray,18);
    line(c,385,cy,407,cy,coral,1.5,[3,4]);
    line(c,407,303,407,cy,coral,2.8);
    text(c,'600 W per engine',51,396,gray,18);
    box(c,501,32,277,360,13,'#182737','#3b5266',1.5);
    text(c,two?'Two engines':'One engine',520,67,frost,24,'left',true);
    line(c,520,81,759,81,steel,1);
    text(c,'Total power',520,108,gray,18);
    text(c,two?'1,200 W':'600 W',520,138,amber,25,'left',true);
    text(c,'Time',683,108,gray,18);
    text(c,readable(p*secs)+' s',683,138,frost,24,'left',true);
    text(c,'Height over time',520,181,gray,18);
    clockGraph(c,561,199,183,78,p,secs);
    line(c,520,312,759,312,steel,1);
    text(c,'Useful lifting work',520,341,gray,18);
    text(c,'600 N × '+readable(loadHeight)+' m',520,372,frost,24,'left',true);
    c.restore();
  };
})();
