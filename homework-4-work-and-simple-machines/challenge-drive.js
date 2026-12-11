(() => {
  'use strict';
  const models = window.models ||= {};
  const pi=Math.PI,tau=2*pi;
  const C={ink:'#0c1623', board:'#182738', plate:'#293e54', steel:'#7794ae', rim:'#a9c1d2', muted:'#acc0d1',
    text:'#f2f6fa', blue:'#436c92', cyan:'#79d5ef', gold:'#ffcd71', rust:'#ad794e', red:'#ff9984'};
  const limit=x=>Math.max(0,Math.min(1,Number(x)||0));
  function line(c,pts,col,w=2,dashes=[]){
    c.save();c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dashes);c.stroke();c.restore();
  }
  function poly(c,pts,fill,edge,w=2){
    c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
  }
  function box(c,x,y,w,h,r,fill,edge,lineWidth=1.5){
    c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=lineWidth;c.stroke();}
  }
  function disc(c,x,y,r,fill,edge,w=2){
    c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill();}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
  }
  function text(c,x,y,s,size=19,color=C.text,align='left',weight=600){
    c.save();c.font=weight+' '+size+'px system-ui, sans-serif';c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y);c.restore();
  }
  function arc(c,x,y,r,a,b,ccw,color,width=2,dash=[]){
    if(Math.abs(a-b)<1e-9)return;
    c.save();c.beginPath();c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';
    c.arc(x,y,r,a,b,ccw);c.stroke();c.restore();
  }
  function bolt(c,x,y,r=4){
    disc(c,x,y,r,'#435d73',C.rim,1);line(c,[[x-r*.49,y+r*.49],[x+r*.49,y-r*.49]],C.rim,1);
  }
  function cable(c,x,cy,shift,initial){
    const y=initial-shift;
    line(c,[[x,cy],[x,y]],C.ink,6.6);line(c,[[x,cy],[x,y]],C.cyan,3.6);
    const spacing=15;
    for(let py=y-spacing;py>cy+4;py-=spacing)
      line(c,[[x-1,py],[x+1,py-2.2]],'#39819e',1);
    disc(c,x,y+1,4,null,C.rim,2.2);
    line(c,[[x,y+5],[x-14,y+13],[x+14,y+13],[x,y+5]],C.rim,2.7);
    box(c,x-22,y+13,44,28,4,'#567b9a',C.ink,2.4);
    box(c,x-23,y+12,46,6,2,'#8eacbd',C.ink,1.5);
    for(const dx of [-13,13])line(c,[[x+dx,y+19],[x+dx,y+37]],'#859eaf',2);
  }
  function drum(c,x,y,r,spin){
    // End-on view. Rope pays onto the pitch radius; a material witness mark rotates with the drum.
    disc(c,x,y,r+3,'#355671',C.rim,2.1);
    disc(c,x,y,r,'#467d9b',C.cyan,2.1);disc(c,x,y,r-6,'#2a4e67','#7ba6bb',1.2);
    c.save();c.translate(x,y);c.rotate(spin);
    for(let i=0;i<6;i++){
      c.rotate(pi/3);line(c,[[5,0],[r-8,0]],'#7ca8bc',2.5);
    }
    disc(c,r-4,0,2.5,C.text,C.ink,1);
    c.restore();disc(c,x,y,6,'#93acc0',C.ink,2);disc(c,x,y,2,C.ink);
  }
  function grip(c,x,y){
    // Palm and curled fingers seen face-on around a free-spinning crank knob.
    disc(c,x,y,8,'#41596f',C.ink,2);
    c.save();c.translate(x,y);
    box(c,-5,-14,17,23,6,'#bc9177',C.ink,1.4);
    for(let n=0;n<3;n++)box(c,1,-10+n*5,12,4.8,2.2,'#e8b493',C.ink,.9);
    line(c,[[-3,-8],[-8,-2],[-4,3]],'#e7af8e',4.4);
    poly(c,[[-4,7],[10,6],[16,13],[2,18]],'#628cb5',C.ink,1.3);
    c.restore();
  }
  function crank(c,x,y,r,a){
    const px=x+r*Math.cos(a),py=y+r*Math.sin(a);
    line(c,[[x,y],[px,py]],C.ink,12.5);line(c,[[x,y],[px,py]],'#93a8b9',8.4);
    line(c,[[x,y],[px,py]],'#c1ced5',2);
    bolt(c,x,y,5.4);grip(c,px,py);disc(c,px,py,2.8,C.gold,C.ink,1);
  }

  function distanceValue(factor,t){
    if(t>=1-1e-9)return factor+'π cm';
    if(t===0)return '0 cm';
    return (factor*pi*t).toFixed(1)+' cm';
  }
  function readings(c,t,hand,rope,max,mult){
    const L=483,R=760,W=R-L;
    box(c,L-15,30,W+31,360,13,C.board,'#3b526a',1.7);
    text(c,L,60,'Distance traveled',23);
    text(c,L,86,'Both bars: 0–'+max+'π cm',18,C.muted);
    for(const [y,label,factor,color] of [[124,'Hand',hand,C.gold],[181,'Rope',rope,C.cyan]]){
      text(c,L,y,label,19,color);text(c,R,y,distanceValue(factor,t),19,C.text,'right');
      box(c,L,y+16,W,10,5,'#2d4053');
      const len=W*t*factor/max;
      if(len>.1)box(c,L,y+16,len,10,Math.min(5,len/2),color);
    }
    line(c,[[L,229],[R,229]],'#41556a',1);
    text(c,L,254,'Per 1 cm of rope travel',18,C.muted);
    text(c,L,280,mult+' cm of hand travel',22,C.text);
    line(c,[[L,305],[R,305]],'#41556a',1);
    text(c,L,330,'Ideal force at the rope',18,C.muted);
    text(c,L,356,mult+' N per 1 N at the hand',20,C.text);
  }

  models.crankreel=(c,time,e,v)=>{
    const t=limit(time),multiple=v?4:2,spoolR=26,armR=spoolR*multiple;
    const x=205,y=175,angle=-pi*t,shift=spoolR*pi*t;
    c.save();c.lineCap='round';c.lineJoin='round';
    text(c,x,30,(v?'16':'8')+' cm crank radius',22,C.text,'center');
    box(c,x-48,y-40,96,79,10,C.plate,C.steel,1.6);
    for(const sx of [-37,37]) for(const sy of [-30,30])bolt(c,x+sx,y+sy,3.2);
    arc(c,x,y,armR,0,-pi,true,'#7a8893',1.8,[4,6]);
    arc(c,x,y,armR,0,angle,true,C.gold,3.3);
    cable(c,x+spoolR,y,shift,324);
    drum(c,x,y,spoolR,angle);
    crank(c,x,y,armR,angle);
    // Call out the spool below the axis, clear of the moving hand and the lifting line.
    line(c,[[x-9,y+22],[x-30,y+58],[x-83,y+58]],'#91a7bb',1.5);
    text(c,x-89,y+58,'4 cm spool',18,C.muted,'right');
    line(c,[[76,374],[349,374]],'#41556a',1.3);
    readings(c,t,v?16:8,4,16,multiple);
    c.restore();
  };

  function gear(c,x,y,pitchRadius,teeth,angle,fill){
    const pitch=tau/teeth,module=2*pitchRadius/teeth;
    // Flank widths are symmetric about the pitch circle; addendum and dedendum keep
    // each tooth inside the opposite gap as the two wheels counter-rotate.
    const coords=[];
    for(let n=0;n<teeth;n++){
      const center=angle+n*pitch;
      for(const [k,r] of [[-.5,pitchRadius-1.2*module],[-.38,pitchRadius-1.2*module],[-.25,pitchRadius],[-.14,pitchRadius+module],[.14,pitchRadius+module],[.25,pitchRadius],[.38,pitchRadius-1.2*module]]){
        const a=center+k*pitch;coords.push([x+r*Math.cos(a),y+r*Math.sin(a)]);
      }
    }
    poly(c,coords,fill,C.ink,2);
    disc(c,x,y,pitchRadius-1.8*module,'#264056','#9bb1c0',1);
    c.save();c.translate(x,y);c.rotate(angle);
    const rim=pitchRadius-2.1*module;const spokes=teeth>12?6:4;
    for(let s=0;s<spokes;s++){
      c.rotate(tau/spokes);line(c,[[7,0],[rim-1,0]],'#6687a4',teeth>12?9:5);
    }
    c.restore();
    arc(c,x,y,pitchRadius,0,tau,false,'#aebbc7',.8,[2,8]);
    disc(c,x+pitchRadius*.76*Math.cos(angle),y+pitchRadius*.76*Math.sin(angle),2.8,C.text,C.ink,1.2);
  }
  models.gearreel=(c,time,e,v)=>{
    const t=limit(time),mult=v?3:1,outputTeeth=12*mult;
    const pitch=36,r=24,x=v?120:146,y=163,x2=x+pitch+pitch*mult;
    const inAngle=tau*t, outAngle=-inAngle/mult,shift=-r*outAngle;
    c.save();c.lineCap='round';c.lineJoin='round';
    text(c,123,30,'12-tooth drive',20,C.text,'center');
    text(c,328,30,outputTeeth+'-tooth output',20,C.text,'center');
    // Two bearings on one frame keep the pitch circles tangent.
    box(c,x-45,y-28,x2-x+91,60,9,C.plate,'#5f778c',1.8);
    for(const dx of [x-37,x2+37])for(const dy of [y-18,y+22])bolt(c,dx,dy,3);
    gear(c,x,y,pitch,12,inAngle,'#8fa6b7');
    gear(c,x2,y,pitch*mult,outputTeeth,pi-pi/outputTeeth+outAngle,'#6789a7');
    // The front drum is fixed to the driven gear's shaft. Its rope rises at the right tangent.
    cable(c,x2+r,y,shift,337);
    drum(c,x2,y,r,outAngle-pi/2);
    arc(c,x,y,r,-pi/2,-pi/2+inAngle,false,C.gold,2.3);
    crank(c,x,y,r,-pi/2+inAngle);
    // Both lever radii are physical (3 cm, 24 px). Pitch wheels separately use a shared module.
    line(c,[[x-35,y-17],[x-50,78],[83,61]],'#8299ad',1.3);
    const reach=pitch*mult;
    line(c,[[x2+reach*.49,y-reach*.87],[x2+reach*.66,65],[318,54]],'#8299ad',1.3);
    line(c,[[56,380],[399,380]],'#41556a',1.3);
    text(c,221,400,'Crank radius = drum radius = 3 cm',18,C.muted,'center');
    readings(c,t,6,v?2:6,6,mult);
    c.restore();
  };
})();
