(() => {
  'use strict';
  window.models = window.models || {};

  const C = {
    ink: '#111c2b', frame: '#879eb9', muted: '#a5b7cc', white: '#e4ecf9',
    blue: '#85ccff', blueDark: '#36577b', amber: '#ffd07a', coral: '#ff927d',
    steel: '#a8bacd', shade: '#344a60'
  };
  const clamp = n => Math.max(0, Math.min(1, Number(n) || 0));

  function line(c,x1,y1,x2,y2,stroke,width=2) {
    c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.strokeStyle=stroke; c.lineWidth=width; c.stroke();
  }
  function shape(c,points,fill,stroke,width=2,close=true) {
    c.beginPath();
    points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    if (close) c.closePath();
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function rect(c,x,y,w,h,r,fill,stroke,width=2) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function oval(c,x,y,rx,ry,fill,stroke,width=1.5) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function text(c,x,y,value,color=C.white,size=20,align='left',weight=600) {
    c.font=weight+' '+size+'px system-ui, sans-serif'; c.textAlign=align;
    c.textBaseline='middle'; c.fillStyle=color; c.fillText(value,x,y);
  }
  function arrow(c,x1,y1,x2,y2,color,width=3.2) {
    const a=Math.atan2(y2-y1,x2-x1);
    const hx=x2-12*Math.cos(a), hy=y2-12*Math.sin(a);
    line(c,x1,y1,x2-3*Math.cos(a),y2-3*Math.sin(a),color,width);
    shape(c,[[x2,y2],[hx-5*Math.sin(a),hy+5*Math.cos(a)],[hx+5*Math.sin(a),hy-5*Math.cos(a)]],color);
  }
  function dashed(c,x1,y1,x2,y2) {
    c.save(); c.setLineDash([3,6]); line(c,x1,y1,x2,y2,'#67819b',1.3); c.restore();
  }

  function platform(c,rough) {
    // The front edge and the braces make this read as a stage deck.
    shape(c,[[52,293],[713,293],[746,276],[85,276]],rough?'#48485b':'#35485c','#607b98',1.6);
    shape(c,[[52,293],[713,293],[713,307],[52,307]],'#243447','#6a829a',1.5);
    shape(c,[[713,293],[746,276],[746,290],[713,307]],'#1b293a','#536b85',1.4);
    if (rough) {
      for (let i=0;i<65;i++) {
        const x=77+((i*53)%619), y=279+((i*31)%12);
        line(c,x,y,x+5+(i%5),y-1.4,'#8992a0',1.3);
      }
    } else {
      for (let i=0;i<14;i++) {
        const x=83+48*i,y=283+(i%3)*2;
        line(c,x,y,x+11+(i%3)*4,y,'#617a8d',1);
      }
    }
    for (const x of [79,240,407,568,695]) oval(c,x,300,2.2,2.2,'#99a8b7');
    for (const x of [66,674]) {
      shape(c,[[x,308],[x+8,308],[x+8,327],[x,327]],'#34465b','#566c82',1);
      line(c,x+8,320,x+26,307,'#566c82',2);
    }
  }

  function runner(c,x,y) {
    rect(c,x,y,29,7,2,'#8ca3b6','#233344',1.4);
    rect(c,x-3,y+6,35,4,2,'#b8cada','#5d7691',1);
  }
  function caseBody(c,x,y) {
    c.save(); c.translate(x,y);
    oval(c,73,96,86,7,'rgba(7,15,26,.38)');
    runner(c,9,87); runner(c,99,87);
    // Extruded instrument road case with reinforced aluminum extrusions and latch plates.
    shape(c,[[0,16],[132,16],[153,3],[21,3]],'#416580','#b2cadc',2.1);
    shape(c,[[132,16],[153,3],[153,75],[132,89]],'#233a52','#a3bbce',2.1);
    rect(c,0,16,132,73,3,'#355775','#b4ccd9',2.2);
    rect(c,5,21,122,14,1,'#446785',null);
    rect(c,6,40,120,42,3,'#304e69',null);
    for(let j=0;j<7;j++) line(c,8,43+j*5,125,43+j*5,'#395973',.75);
    rect(c,0,34,132,6,1,'#a1b5c3','#50687c',1);
    shape(c,[[132,34],[153,21],[153,26],[132,40]],'#819aa9','#50687c',1);
    shape(c,[[132,82],[153,68],[153,74],[132,89]],'#829aab');
    rect(c,0,81,132,7,1,'#9db4c5','#607c91',1);
    for (const k of [0,121]) {
      rect(c,k,16,11,72,2,'#7f9bae','#3c566b',1);
      for(const b of [20,79]) {
        rect(c,k-1,b-3,14,12,2,'#c1d2da','#5b7285',1);
        oval(c,k+5.2,b+3,1.9,1.9,'#5b7180');
      }
    }
    for(const k of [24,95]) {
      rect(c,k-4,27,15,18,2,'#24384c','#91aaba',1.3);
      rect(c,k,28,7,11,1.5,'#b9c9d2','#607786',1);
      line(c,k+1,34,k+6,34,'#617888',1.6);
    }
    rect(c,47,49,37,21,4,'#223a50','#688298',1.6);
    rect(c,53,54,25,7,2,'#98b0be','#3f586a',1);
    shape(c,[[135,49],[148,41],[148,52],[135,60]],'#273a4b','#a8bfca',1.4);
    shape(c,[[138,50],[145,45],[145,48],[138,53]],'#b9c9d4');
    rect(c,13,59,11,15,1,'#e5b96f');
    line(c,16,63,22,63,'#6a5538',1.4); line(c,16,66,22,66,'#6a5538',1.4);
    c.restore();
  }

  function stagehand(c,cx,progress) {
    const wave=Math.sin(progress*6*Math.PI);
    const lead=13*wave, lift=Math.abs(wave);
    c.save(); c.translate(cx,0);
    // Far leg and the near leg take opposite steps as the hand keeps the rope horizontal.
    function leg(hip,knee,ankle,color,boot){
      c.beginPath(); c.moveTo(...hip); c.lineTo(...knee); c.lineTo(...ankle);
      c.strokeStyle=color; c.lineWidth=12; c.stroke();
      shape(c,[[ankle[0]-4,ankle[1]-2],[ankle[0]+4,ankle[1]-2],[ankle[0]+12,ankle[1]+2],[ankle[0]+13,ankle[1]+5],[ankle[0]-5,ankle[1]+5]],boot,'#253448',1.4);
    }
    leg([2,227],[10-lead*.7,254],[9-lead,278-(wave>0?lift*5:0)],'#455c78','#8092a3');
    leg([-2,228],[-1+lead*.8,252],[-10+lead,279-(wave<0?lift*5:0)],'#667f99','#a3b1be');
    // Work jacket, high-visibility shoulder yoke, cap and gloved hands.
    shape(c,[[-1,174],[12,171],[20,177],[13,197],[7,224],[-6,230],[-15,221],[-10,194]],'#587b92','#19283c',2);
    shape(c,[[-7,178],[8,171],[17,174],[16,181],[6,181],[-7,188]],'#ecc16f','#415367',1);
    shape(c,[[-14,216],[8,214],[7,220],[-12,222]],'#304859','#253849',1.4);
    line(c,1,185,-2,212,'#7e9aab',1.4);
    shape(c,[[5,168],[6,158],[18,158],[15,174],[8,177]],'#bc8772','#293b4e',1);
    shape(c,[[3,149],[18,146],[23,151],[23,157],[27,161],[22,163],[21,168],[16,171],[8,169],[4,160]],'#e3b09a','#324152',1.5);
    oval(c,8,159,3.7,4.6,'#cc9781');
    shape(c,[[0,153],[1,147],[7,143],[17,142],[22,147],[30,149],[30,151],[20,152],[6,153],[2,156]],'#a1bbce','#324458',1.8);
    line(c,2,151,19,149,'#6986a0',1.1);
    line(c,15,185,23,200,'#415b76',9);
    line(c,23,200,35,203,'#d1aa94',6);
    line(c,-5,186,-15,209,'#7897ad',11);
    line(c,-15,209,-30,231,'#b58b79',7);
    line(c,-27,227,-34,233,'#d8bb9d',7);
    c.restore();
  }

  function course(c,a,b,label) {
    dashed(c,a,304,a,347); dashed(c,b,304,b,347);
    line(c,a,350,b,350,'#adc5df',1.6);
    for(const x of [a,b]) line(c,x,344,x,356,'#adc5df',1.8);
    text(c,(a+b)/2,375,label,C.white,21,'center',600);
  }

  window.models.casework=function(c,t,e,v) {
    const progress=clamp(t), id=e.id;
    const surfaces=id==='surfaces', rough=surfaces && Number(v)===1;
    const force=surfaces?(rough?27:12):(id==='distance'?24:18);
    const drive=198, sourceX=143, x=sourceX+progress*drive, center=x+70;
    const forceSpan=surfaces?(rough?110:110*12/27):93;
    c.save(); c.lineCap='round'; c.lineJoin='round';
    platform(c,rough);
    course(c,sourceX+70,sourceX+70+drive,id==='distance'?'Unknown distance':(surfaces?'5 m':'6 m'));
    const handX=x+270;
    line(c,x+145,233,handX-33,233,'#f0ce91',2);
    caseBody(c,x,187);
    stagehand(c,handX,progress);
    // Both vectors originate at a shared point in the comparison view.
    if (surfaces) {
      dashed(c,center,151,center,188);
      arrow(c,center,146,center-forceSpan,146,C.coral);
      arrow(c,center,146,center+forceSpan,146,C.blue);
      oval(c,center,146,4,4,C.white);
      text(c,center-11,117,'Friction',C.coral,19,'right');
      text(c,center+11,117,'Pull · '+force+' N',C.blue,19,'left');
      text(c,605,317,rough?'Rough deck':'Smooth deck',C.muted,18,'center',500);
    } else {
      dashed(c,center,153,center,188);
      arrow(c,center,148,center+forceSpan,148,C.blue);
      oval(c,center,148,3.5,3.5,C.white);
      text(c,center+forceSpan/2,119,'Pull · '+force+' N',C.blue,20,'center');
      if (id==='distance') text(c,204,58,'Work · 168 J',C.amber,20,'center');
    }
    c.restore();
  };

  function glove(c,x,y) {
    c.save(); c.translate(x,y);
    // A bent forearm and palm support the lamp from below.
    shape(c,[[-174,69],[-163,45],[-91,33],[-43,13],[-34,23],[-82,49],[-138,71]],'#426181','#a1bacf',2);
    shape(c,[[-81,32],[-45,15],[-39,23],[-75,42]],'#7795ac');
    shape(c,[[-62,21],[-52,17],[-45,27],[-56,32]],'#f1c476','#806c53',1.1);
    shape(c,[[-44,14],[-30,7],[-27,-1],[-18,-1],[-20,7],[-10,5],[13,1],[26,0],[31,4],[26,8],[16,10],[2,13],[-7,18],[-21,22],[-35,24]],'#d6b398','#3f4e5f',1.8);
    line(c,-12,11,18,5,'#9a7768',1.2);
    line(c,-7,15,15,9,'#a18070',1.1);
    c.restore();
  }

  function lantern(c,x,y) {
    c.save(); c.translate(x,y);
    const halo=c.createRadialGradient(0,-31,5,0,-31,90);
    halo.addColorStop(0,'rgba(255,193,95,.18)'); halo.addColorStop(.54,'rgba(245,155,58,.085)'); halo.addColorStop(1,'rgba(255,190,100,0)');
    oval(c,0,-31,90,90,halo);
    // Wire bail, vent cap, reflector, ribbed diffuser, guards and stable base.
    c.beginPath(); c.moveTo(-21,-63); c.bezierCurveTo(-30,-105,30,-105,21,-63);
    c.lineWidth=3; c.strokeStyle='#96afc5'; c.stroke();
    line(c,-10,-94,10,-94,'#cbd5dd',3.8);
    rect(c,-24,-67,48,8,3,'#7b96ab','#c5d1d8',1.8);
    shape(c,[[-30,-57],[-21,-65],[20,-65],[31,-57],[29,-53],[-28,-53]],'#516d83','#bad0db',2);
    rect(c,-19,-63,38,3,1,'#20364a');
    const glass=c.createLinearGradient(-22,0,23,0);
    glass.addColorStop(0,'#a66c37'); glass.addColorStop(.19,'#e9ae62'); glass.addColorStop(.52,'#ffe6a6'); glass.addColorStop(.78,'#efbc78'); glass.addColorStop(1,'#ac7947');
    shape(c,[[-22,-50],[22,-50],[26,-17],[22,-8],[-22,-8],[-26,-17]],glass,'#dcc695',2);
    for(let j=0;j<7;j++) line(c,-19+j*6,-46,-20+j*6.5,-15,'rgba(255,239,186,.4)',1);
    for(const k of [-1,1]) {
      shape(c,[[k*25,-56],[k*32,-50],[k*32,-16],[k*25,-4]],null,'#7c99ae',4,false);
      line(c,k*26,-52,k*27,-13,'#b8c9cc',1.6);
    }
    shape(c,[[-28,-11],[28,-11],[33,-5],[31,2],[-31,2],[-33,-5]],'#4a667d','#b6c8d2',2);
    rect(c,-28,0,56,6,2,'#243a4c','#8da8bd',1.8);
    oval(c,0,-5,3.5,1.8,'#ffd17f');
    c.restore();
  }

  window.models.beacon=function(c,t,e,v) {
    const lift=Number(v)===1, progress=clamp(t);
    const x=388, base=267, rise=122, y=base-(lift?rise*progress:0);
    c.save(); c.lineCap='round'; c.lineJoin='round';
    // Height is measured from the supporting palm at the base of the lamp.
    dashed(c,x+45,base+6,624,base+6);
    if(lift) {
      dashed(c,x+45,base-rise+6,624,base-rise+6);
      line(c,619,base-rise+6,619,base+6,'#b4cbe0',1.6);
      for(const yy of [base+6,base-rise+6]) line(c,613,yy,625,yy,'#b4cbe0',1.8);
      text(c,644,base-rise/2+6,'2 m',C.white,21);
    } else {
      text(c,626,base+6,'Start height',C.muted,18);
    }
    const shadow=c.createRadialGradient(x,365,2,x,365,95);
    shadow.addColorStop(0,'rgba(116,147,173,.17)'); shadow.addColorStop(1,'rgba(116,147,173,0)');
    oval(c,x,365,94,7,shadow);
    glove(c,x,y+5); lantern(c,x,y);
    const wx=x-83,fx=x+72;
    dashed(c,x-30,y-30,wx,y-30);
    arrow(c,wx,y-30,wx,y+33,C.coral);
    text(c,wx-10,y+1,'Weight · 30 N',C.coral,19,'right');
    dashed(c,x+28,y+5,fx,y+5);
    arrow(c,fx,y+5,fx,y-58,C.blue);
    text(c,fx+12,y-33,'Hand force',C.blue,19);
    c.restore();
  };
})();
