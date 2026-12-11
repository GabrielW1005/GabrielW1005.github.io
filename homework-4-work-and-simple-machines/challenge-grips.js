/* Hand-tool close-ups. The colored travel strips share one motion scale within each model. */
(() => {
  'use strict';
  const models = window.models || (window.models = {});
  const ink='#142237', dark='#31485c', light='#d7e5ed', steel='#9fb9c9';
  const blue='#71c5f0', amber='#ffcf75', coral='#ff9685', grey='#b0c3d2';
  const rad=Math.PI/180;
  const ease=t=>(1-Math.cos(Math.PI*Math.max(0,Math.min(1,t))))/2;
  function paths(c,points,fill,stroke=null,width=2,close=true){
    c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
    if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  const line=(c,pts,color,width=2)=>paths(c,pts,null,color,width,false);
  function shape(c,commands,fill,stroke,width=2){
    c.beginPath();for(const [cmd,...args] of commands)c[cmd](...args);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function disk(c,x,y,r,fill,stroke=null,w=1.6){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  }
  function label(c,x,y,s,color=grey,align='left',size=20){
    c.font='600 '+size+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
  }
  function lead(c,points,color){
    line(c,points,color,1.4);disk(c,...points.at(-1),3.2,color);
  }
  function arrow(c,x,y,toY,color){
    const dir=toY>y?1:-1;
    line(c,[[x,y],[x,toY]],color,3.2);line(c,[[x-5,toY-dir*8],[x,toY],[x+5,toY-dir*8]],color,2.8);
  }
  function pose(x,y,a,dx,dy=0){
    return [x+Math.cos(a)*dx-Math.sin(a)*dy,y+Math.sin(a)*dx+Math.cos(a)*dy];
  }
  function stripes(c,a,b,yA,yB,color){
    for(let x=a;x<b;x+=10)line(c,[[x,yA],[x+3,yB]],color,1.6);
  }
  function travels(c,names,lengths,gain){
    // Each strip starts in the same column. Their drawn lengths measure distance, not force.
    const x0=246;
    label(c,x0,316,'Distance moved',grey,'left',18);
    for(let k=0;k<2;k++){
      const y=344+32*k,col=k===0?amber:blue;
      label(c,x0-18,y,names[k],col,'right',19);
      line(c,[[x0,y],[x0+266,y]],'#35465a',2);
      line(c,[[x0,y-5],[x0,y+5]],grey,1.5);
      const dx=lengths[k]*gain;
      if(dx>1)line(c,[[x0,y],[x0+dx,y]],col,5);
      disk(c,x0+dx,y,3.5,col);
    }
  }
  function nutArm(c,x,y,a,upper,position){
    c.save();c.translate(x,y);c.rotate(a);if(!upper)c.scale(1,-1);
    shape(c,[['moveTo',-10,-7],['quadraticCurveTo',-17,0,-8,8],['lineTo',231,8],
      ['quadraticCurveTo',248,5,266,3],['lineTo',410,4],['quadraticCurveTo',428,4,425,-8],
      ['quadraticCurveTo',423,-16,406,-15],['lineTo',255,-14],['lineTo',224,-12],['closePath']],
      upper?'#7f9cae':'#516a80',light,2.2);
    for(const station of [100,200]){
      line(c,[[station-17,4],[station+17,4]],station===position?blue:steel,2);
      for(let px=station-15;px<station+15;px+=5)line(c,[[px,4],[px+1,8]],dark,1.4);
    }
    shape(c,[['moveTo',265,-14],['quadraticCurveTo',271,-20,287,-17],['lineTo',411,-17],['quadraticCurveTo',432,-17,432,-5],
      ['quadraticCurveTo',432,7,416,8],['lineTo',285,8],['quadraticCurveTo',263,9,262,-3],['closePath']],
      upper?'#75593d':'#584835',upper?amber:'#b6a38a',2);
    stripes(c,281,409,-10,2,upper?'#b68c59':'#846d50');c.restore();
  }
  function walnut(c,x,top,bottom,p){
    const cy=(top+bottom)/2, h=(bottom-top)/2, w=19+1.7*p;
    c.save();c.translate(x,cy);c.scale(w/20,h/20);
    shape(c,[['moveTo',0,-20],['bezierCurveTo',10,-20,15,-17,17,-10],['quadraticCurveTo',23,-4,18,2],
      ['quadraticCurveTo',20,12,12,15],['quadraticCurveTo',6,21,0,19],['quadraticCurveTo',-10,21,-15,14],
      ['quadraticCurveTo',-22,11,-18,2],['quadraticCurveTo',-21,-4,-16,-11],['quadraticCurveTo',-12,-18,-4,-18],['closePath']],
      '#ae7950','#e4b081',2);
    shape(c,[['moveTo',-2,-18],['bezierCurveTo',7,-9,-7,-1,1,8],['quadraticCurveTo',6,14,0,18]],null,'#765138',2.1);
    for(const side of [-1,1]){
      shape(c,[['moveTo',side*11,-11],['quadraticCurveTo',side*8,-5,side*12,-2],
        ['quadraticCurveTo',side*15,2,side*10,8]],null,'#d2a077',1.5);
    }
    if(p>.79)line(c,[[2,-9],[7,-6],[5,-2],[10,2]],'#5c4434',1.6);
    c.restore();
  }
  models.nutcracker=(c,t,e,v)=>{
    c.save();c.lineCap='round';c.lineJoin='round';
    const p=ease(t),x=147,y=254,station=v?200:100,handle=400;
    const start=Math.asin(45/station), finish=Math.asin(37/station);
    const angle=-(start+(finish-start)*p);
    const hand=pose(x,y,angle,handle), jaw=pose(x,y,angle,station,8);
    nutArm(c,x,y,0,false,station);walnut(c,jaw[0],jaw[1],y-8,p);nutArm(c,x,y,angle,true,station);
    disk(c,x,y,13,ink,light);disk(c,x,y,8,steel,dark);line(c,[[x-3,y+3],[x+3,y-3]],dark,2);
    disk(c,...hand,4,amber,ink);arrow(c,hand[0],hand[1]-36,hand[1]-16,amber);
    label(c,hand[0]+13,hand[1]-39,'Press',amber);
    label(c,74,304,'Hinge',grey);lead(c,[[106,293],[130,285],[144,268]],grey);
    label(c,307,295,'Nut',blue);lead(c,[[316,282],[311,274],[jaw[0]+12,y-11]],blue);
    travels(c,['One handle','Jaw at nut'],[handle*(start+angle),station*(start+angle)],6);
    c.restore();
  };
  function tweezerArm(c,x,y,angle,upper){
    c.save();c.translate(x,y);c.rotate(angle);if(!upper)c.scale(1,-1);
    shape(c,[['moveTo',1,-2],['quadraticCurveTo',34,-11,101,-11],['lineTo',300,-10],
      ['quadraticCurveTo',340,-9,367,-5],['lineTo',397,-3],['quadraticCurveTo',409,-3,411,1],
      ['lineTo',398,5],['quadraticCurveTo',381,7,357,4],['lineTo',104,4],['quadraticCurveTo',49,4,1,2],['closePath']],
      upper?'#93aebf':'#678499',light,2);
    line(c,[[29,-3],[80,-7],[295,-7]],upper?'#d5e4ed':'#9ab1c4',1.6);
    for(const from of [191,289])stripes(c,from,from+26,-6,1,dark);
    line(c,[[357,2],[381,4],[403,2]],blue,2.2);
    c.restore();
  }
  function finger(c,x,y,lower){
    c.save();c.translate(x,y);if(lower)c.scale(1,-1);
    shape(c,[['moveTo',-24,-24],['lineTo',-10,-34],['quadraticCurveTo',-4,-35,2,-28],
      ['lineTo',14,-14],['quadraticCurveTo',21,-3,12,0],['quadraticCurveTo',2,5,-7,-2],['lineTo',-24,-17],['closePath']],
      '#af815d','#e2b289',1.7);
    shape(c,[['moveTo',5,-20],['quadraticCurveTo',13,-15,15,-9],['quadraticCurveTo',11,-7,5,-11]],
      null,'#e7bd97',1.3);c.restore();
  }
  models.tweezers=(c,t,e,v)=>{
    c.save();c.lineCap='round';c.lineJoin='round';
    const p=ease(t),x=132,y=202,tipR=400,gripR=v?300:200;
    const theta0=8*rad, theta1=2.05*rad, theta=theta0+(theta1-theta0)*p;
    tweezerArm(c,x,y,theta,false);tweezerArm(c,x,y,-theta,true);
    // Welded end. These flexible arms are represented by two straight moving sections.
    shape(c,[['moveTo',x+16,y-4],['quadraticCurveTo',x-9,y-13,x-18,y-4],['quadraticCurveTo',x-23,y+2,x-17,y+6],
      ['quadraticCurveTo',x-5,y+12,x+16,y+4]],'#75899d',light,2);
    const upper=pose(x,y,-theta,gripR,-10), lower=pose(x,y,theta,gripR,10);
    finger(c,upper[0],upper[1]-1,false);finger(c,lower[0],lower[1]+1,true);
    const tip=pose(x,y,-theta,tipR,4);
    disk(c,x+tipR,y,10,'#d49073','#f5bd9b',2);disk(c,x+tipR+1,y-1,3.4,'#654b46');
    label(c,72,111,'Joined end',grey);lead(c,[[97,129],[103,154],[x-12,y-8]],grey);
    label(c,upper[0]-49,79,'Finger contact',amber);lead(c,[[upper[0]-10,96],[upper[0]+10,107],[upper[0]+5,upper[1]-1]],amber);
    label(c,605,154,'Tip',blue);lead(c,[[599,173],[577,174],[tip[0]+4,tip[1]-3]],blue);
    travels(c,['One finger','Tweezer tip'],[gripR*(theta0-theta),tipR*(theta0-theta)],5);
    c.restore();
  };
  function clipperUpper(c,xPivot,yPivot){
    // The upper spring blade is the reference body for this side view.
    shape(c,[['moveTo',163,247],['quadraticCurveTo',202,236,284,214],
      ['quadraticCurveTo',393,184,470,yPivot+1],['quadraticCurveTo',527,yPivot-2,593,182],
      ['quadraticCurveTo',619,185,630,200],['lineTo',644,218],['lineTo',631,218],
      ['lineTo',606,199],['quadraticCurveTo',589,189,500,191],['quadraticCurveTo',424,191,321,216],
      ['quadraticCurveTo',247,239,206,249],['lineTo',168,256],['closePath']],
      '#8199ab',light,2.1);
    line(c,[[276,224],[374,199],[444,187]],'#bfced9',1.6);
    paths(c,[[606,196],[628,205],[644,218],[631,218]],'#c8dbe4','#e0ecf2',1.2);
  }
  function clipperLower(c,delta,tipY){
    shape(c,[['moveTo',165,251],['quadraticCurveTo',248,259,364,252+delta*.42],
      ['quadraticCurveTo',484,245+delta*.78,573,245+delta],['lineTo',605,243+delta*1.08],
      ['lineTo',634,tipY],['lineTo',645,tipY],['lineTo',628,tipY+13],
      ['quadraticCurveTo',619,tipY+18,588,tipY+18],['quadraticCurveTo',425,tipY+24-delta*.68,295,265+delta*.33],
      ['quadraticCurveTo',203,266,164,259],['closePath']],
      '#66859c',light,2.1);
    paths(c,[[607,244+delta*1.08],[634,tipY],[644,tipY],[620,tipY+10]],'#c5d7e2',light,1.1);
    shape(c,[['moveTo',185,257],['quadraticCurveTo',284,262,382,255+delta*.48]],null,steel,1.5);
    return tipY;
  }
  models.nailclipper=(c,t,e,v)=>{
    c.save();c.lineCap='round';c.lineJoin='round';
    const p=ease(t),cx=493,cy=178,near=v===1;
    const theta0=15*rad, theta1=-.5*rad, theta=theta0+(theta1-theta0)*p;
    const pinLocal=[69,-12],pinStart=pose(cx,cy,theta0,...pinLocal),pin=pose(cx,cy,theta,...pinLocal);
    const dy=pin[1]-pinStart[1], pressRadius=near?155:292;
    const press=pose(cx,cy,theta,-pressRadius,-10);
    const pinEnd=pose(cx,cy,theta1,...pinLocal);
    const tipY=clipperLower(c,dy,241-23*dy/(pinEnd[1]-pinStart[1]));
    clipperUpper(c,cx,cy);
    // The pin passes through a clearance slot in the upper blade and catches the lower blade.
    line(c,[[pin[0],pin[1]],[pin[0],246+dy]],ink,12);
    line(c,[[pin[0],pin[1]],[pin[0],246+dy]],steel,7);
    line(c,[[pin[0]-8,247+dy],[pin[0]+8,247+dy]],'#d0dfe7',5);
    c.save();c.translate(cx,cy);c.rotate(theta);
    shape(c,[['moveTo',-316,-12],['quadraticCurveTo',-323,-4,-313,-1],['quadraticCurveTo',-213,1,-113,-4],
      ['lineTo',-15,-8],['lineTo',-5,-1],['quadraticCurveTo',0,2,6,-2],['lineTo',17,-10],['lineTo',63,-5],
      ['quadraticCurveTo',76,-3,78,-13],['quadraticCurveTo',78,-19,69,-20],['lineTo',9,-22],
      ['quadraticCurveTo',-135,-19,-268,-16],['closePath']],
      '#8da7bb',light,2.2);
    line(c,[[-293,-10],[-251,-9],[-86,-14]],'#d4e2ea',1.7);
    for(const at of [-292,-155])stripes(c,at-11,at+9,-13,-5,dark);
    disk(c,...pinLocal,6,ink,steel);c.restore();
    disk(c,cx,cy,3.4,blue);disk(c,...press,3.4,amber);
    arrow(c,press[0],press[1]-38,press[0],press[1]-14,amber);
    label(c,press[0]-17,press[1]-43,'Press',amber,'right');
    label(c,419,73,'Contact fulcrum',blue);
    lead(c,[[479,90],[468,104],[cx-2,cy-2]],blue);
    label(c,609,97,'Pull pin',grey);
    lead(c,[[625,114],[597,130],[pin[0]+2,pin[1]+11]],grey);
    label(c,650,274,'Edges',coral);
    lead(c,[[666,256],[655,245],[642,(218+tipY)/2]],coral);
    const deltaTheta=theta0-theta;
    travels(c,['Press point','Pin travel'],[Math.hypot(pressRadius,10)*deltaTheta,Math.hypot(...pinLocal)*deltaTheta],2.8);
    c.restore();
  };
})();
