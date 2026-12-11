/* Bench models for the hand tools. Coordinates are in the 800 × 420 stage. */
(() => {
  'use strict';
  const models = window.models || (window.models = {});
  const ink = '#122035', steel = '#c7d8e5', silver = '#8ea8c1', edge = '#e5eff5';
  const navy = '#314e6a', blue = '#68b8f0', amber = '#ffd073', coral = '#ff917f', quiet = '#aabed2';
  const radians = Math.PI / 180;
  const clamp = x => Math.min(1, Math.max(0,x));
  function path(c, points, fill, stroke, width=2, close=false) {
    c.beginPath(); c.moveTo(points[0][0],points[0][1]);
    for (const p of points.slice(1)) c.lineTo(p[0],p[1]);
    if (close) c.closePath();
    if(fill){c.fillStyle=fill; c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function curve(c, coords, stroke, width, fill) {
    c.beginPath();
    for(const [kind,...args] of coords) c[kind](...args);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function ellipse(c,x,y,rx,ry,fill,stroke=null,w=1.5){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  }
  function box(c,x,y,w,h,fill,stroke=null,r=0){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke();}
  }
  function note(c,x,y,s,color=quiet,align='left'){
    c.font='600 20px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';
    c.fillStyle=color;c.fillText(s,x,y);
  }
  function leader(c,p,color){
    path(c,p,null,color,1.4);ellipse(c,p.at(-1)[0],p.at(-1)[1],3.4,3.4,color);
  }
  function arrow(c,x1,y1,x2,y2,color){
    const a=Math.atan2(y2-y1,x2-x1);
    path(c,[[x1,y1],[x2,y2]],null,color,3.5);
    path(c,[[x2-12*Math.cos(a-.48),y2-12*Math.sin(a-.48)],[x2,y2],[x2-12*Math.cos(a+.48),y2-12*Math.sin(a+.48)]],null,color,3.5);
  }
  function bolt(c,x,y,r){
    ellipse(c,x,y,r+2,r+2,ink,silver,1.4);
    const poly=Array.from({length:6},(_,i)=>[x+Math.cos(i*Math.PI/3)*r,y+Math.sin(i*Math.PI/3)*r]);
    path(c,poly,steel,navy,1.3,true);
    path(c,[[x-r*.43,y+r*.18],[x+r*.43,y-r*.18]],null,navy,2);
  }
  function leaf(c,x,y,s,flip=false){
    c.save();c.translate(x,y);c.scale(flip?-s:s,s);
    curve(c,[['moveTo',0,0],['quadraticCurveTo',20,-27,64,-29],['quadraticCurveTo',47,-5,0,0]],'#80b9aa',1.5,'#3a796e');
    path(c,[[4,-2],[52,-25]],null,'#afcbbb',1.3);c.restore();
  }
  function drawBlade(c,angle,gripSelected,cutSelected,far){
    c.save();c.translate(370,212);c.rotate(angle);
    // Opposed bevels meet at the cut; the grips stay separated when the blades close.
    if(!far)c.scale(1,-1);
    // The cutting portion and grip are one continuous arm on opposite sides of the pin.
    const blade=far?'#678299':'#98b3c6';
    path(c,[[-20,-8],[5,-15],[62,-14],[201,-9],[229,-3],[213,0],[49,9],[11,17],[-23,11]],blade,ink,2.6,true);
    path(c,[[20,9],[212,-1],[229,-3],[204,-6],[36,3]],cutSelected?amber:edge,null,1,true);
    path(c,[[18,-7],[168,-8]],null,far?silver:steel,1.4);
    path(c,[[-187,5],[-86,3],[-45,-7],[-22,-12],[0,-11],[5,-3],[-15,7],[-46,7],[-90,16],[-187,18]],far?navy:'#799ab5',ink,2.5,true);
    path(c,[[-58,-8],[-26,-11],[-16,-7]],null,steel,1.5);
    c.translate(0,12);
    curve(c,[['moveTo',-234,-11],['quadraticCurveTo',-247,-9,-244,2],['quadraticCurveTo',-242,11,-227,11],
      ['lineTo',-112,9],['quadraticCurveTo',-101,8,-99,1],['lineTo',-98,-6],['quadraticCurveTo',-103,-12,-115,-12],['closePath']],
      gripSelected?amber:'#8aaec9',2.2,far?'#304e68':'#426884');
    for(let x=-218;x<-115;x+=14)path(c,[[x,-6],[x-3,6]],null,far?'#55758e':'#7694aa',2);
    c.restore();
  }
  models.shears = (c,t,e,v) => {
    c.save();c.lineCap='round';c.lineJoin='round';
    const p=clamp(t), travel=(1-Math.cos(Math.PI*clamp(p/.8)))/2;
    const angle=(22-23*travel)*radians;
    const cut=clamp((p-.72)/.28);
    path(c,[[518,342],[519,277],[526,212]],null,'#79a793',6);
    leaf(c,520,289,.92,true);
    c.save();c.translate(526+11*cut,212+36*cut*cut);c.rotate(.32*cut);
    curve(c,[['moveTo',0,0],['quadraticCurveTo',7,-46,-8,-90]],'#86b79d',5);
    leaf(c,1,-28,.84);leaf(c,-2,-60,.62,true);c.restore();
    drawBlade(c,-angle,v===0,v===1,true);drawBlade(c,angle,v===0,v===1,false);
    bolt(c,370,212,12);
    if(v===0){
      const xx=370-200*Math.cos(angle)+12*Math.sin(angle),yy=212-200*Math.sin(angle)-12*Math.cos(angle);
      note(c,71,62,'Handle movement',amber);leader(c,[[74,80],[124,80],[xx,yy-11]],amber);
      note(c,339,347,'Hinge pin',quiet);leader(c,[[370,327],[370,265],[370,229]],quiet);
    }else{
      note(c,532,64,'Cutting edges',amber);leader(c,[[540,82],[563,82],[561,212-191*Math.sin(angle)-5]],amber);
      note(c,325,347,'Hinge pin',quiet);leader(c,[[367,327],[367,260],[370,229]],quiet);
    }
    c.restore();
  };

  function sharpener(c,t){
    const spin=t*2*Math.PI, cy=212;
    ellipse(c,386,335,244,13,'rgba(4,9,18,.55)');
    box(c,263,296,211,30,'#42617d',silver,5);box(c,250,321,239,9,'#6c8499',ink,3);
    for(const x of [275,465])ellipse(c,x,324,5,2.5,steel);
    // Pencil enters coaxially from the left.
    path(c,[[89,201],[97,196],[283,207],[284,219],[95,210]],amber,ink,2,true);
    path(c,[[96,201],[263,210]],null,'#cf8a46',2);
    path(c,[[79,200],[89,200],[95,210],[83,209]],coral,ink,1.5,true);
    curve(c,[['moveTo',271,277],['lineTo',267,194],['quadraticCurveTo',266,138,315,122],['quadraticCurveTo',368,103,415,127],
      ['lineTo',455,149],['quadraticCurveTo',474,162,475,187],['lineTo',475,268],['lineTo',454,299],['lineTo',302,301],['closePath']],
      steel,2.5,'#527c9a');
    curve(c,[['moveTo',289,171],['quadraticCurveTo',304,131,349,129],['quadraticCurveTo',400,124,438,155]],'#a6c9df',2);
    box(c,297,218,144,66,'#2b4257','#92acc1',6);
    for(let i=0;i<7;i++)path(c,[[307+i*18,233],[307+i*18,263]],null,'#506c83',4);
    box(c,342,271,50,4,silver);
    ellipse(c,272,205,12,18,'#2e455b',steel,2);ellipse(c,266,205,6,10,'#142b3d',silver,1.5);
    path(c,[[439,174],[475,174],[497,189],[497,232],[474,248],[439,248]],'#324f68',silver,2,true);
    ellipse(c,481,cy,14,24,'#59748a',steel,2);
    box(c,483,cy-6,53,12,silver,ink,3);
    ellipse(c,524,cy,9,15,navy,edge,2);
    const hx=524+18*Math.sin(spin),hy=cy-65*Math.cos(spin);
    c.setLineDash([4,6]);ellipse(c,524,cy,18,65,null,'#708698',1.4);c.setLineDash([]);
    path(c,[[524,cy],[hx,hy]],null,ink,14);path(c,[[524,cy],[hx,hy]],null,steel,9);
    ellipse(c,hx,hy,7,8,'#c69e55',ink,2);
    box(c,hx,hy-7,45,14,amber,'#a47938',6);ellipse(c,hx+43,hy,4,7,'#ffe4a7','#b38442',1.4);
    ellipse(c,524,cy,5,5,'#c9dde8');
    note(c,75,126,'Pencil',quiet);leader(c,[[77,145],[126,145],[148,199]],silver);
    note(c,571,72,'Turning grip',amber);leader(c,[[575,92],[599,92],[hx+27,hy-10]],amber);
    note(c,509,351,'Drive shaft',blue);leader(c,[[529,331],[495,310],[504,221]],blue);
  }
  function clampMechanism(c,t){
    const x=367-45*t, y=222, a=2*Math.PI*5*t,tip=x+233;
    ellipse(c,385,331,229,13,'rgba(4,9,18,.55)');
    // Two prongs of a rigid C-shaped casting hold the stationary jaw and threaded boss.
    curve(c,[['moveTo',211,245],['lineTo',184,239],['lineTo',170,207],['lineTo',179,141],
      ['quadraticCurveTo',186,99,232,99],['lineTo',467,99],['quadraticCurveTo',505,99,512,134],
      ['lineTo',522,206],['lineTo',484,215],['lineTo',465,161],['quadraticCurveTo',461,146,443,146],
      ['lineTo',249,146],['quadraticCurveTo',232,146,228,160],['lineTo',218,201],['lineTo',227,207],['closePath']],
      steel,2.7,'#527c9a');
    curve(c,[['moveTo',187,193],['lineTo',197,146],['quadraticCurveTo',204,116,233,115],['lineTo',462,115],
      ['quadraticCurveTo',484,115,491,140],['lineTo',506,189]],'#7da5bf',4);
    box(c,207,196,21,53,'#8aabbe',steel,3);box(c,223,193,7,59,steel,ink,2);
    // Block of wood seated against the stationary jaw.
    path(c,[[230,181],[318,181],[322,187],[322,258],[230,258]],'#bb8350',ink,2,true);
    path(c,[[230,181],[239,174],[321,174],[322,181]],'#d4a172',ink,1.5,true);
    for(const yy of [198,220,243])curve(c,[['moveTo',237,yy],['bezierCurveTo',259,yy-7,278,yy+7,311,yy-2]],'#946239',1.6);
    box(c,x+7,y-7,219,14,'#889fae',steel,2);
    for(let xx=x+15;xx<x+221;xx+=9){
      // Advancing the actual shaft shifts each thread crest with the material.
      path(c,[[xx,y-7],[xx-4,y+7]],null,ink,2);
      path(c,[[xx+2,y-6],[xx-2,y+5]],null,edge,1);
    }
    box(c,x,y-23,9,46,steel,ink,3);
    path(c,[[x+7,y-18],[x+17,y-9],[x+17,y+9],[x+7,y+18]],navy,steel,1.4,true);
    box(c,478,195,60,51,'#527c9a',steel,5);ellipse(c,536,220,5,23,'#47637a',silver,1.5);
    box(c,tip-11,y-13,24,26,'#5d788c',steel,4);
    const dx=9*Math.sin(a),dy=49*Math.cos(a);
    path(c,[[tip-dx,y-dy],[tip+dx,y+dy]],null,ink,8);
    path(c,[[tip-dx,y-dy],[tip+dx,y+dy]],null,steel,4);
    ellipse(c,tip+dx,y+dy,6,6,amber,'#b88b48',1.5);
    ellipse(c,tip-dx,y-dy,5,5,steel,navy,1.5);
    note(c,71,315,'Fixed jaw',quiet);leader(c,[[105,294],[151,275],[220,246]],silver);
    note(c,422,334,'Sliding pad',blue);leader(c,[[445,312],[395,281],[x+5,249]],blue);
    note(c,559,98,'Turning grip',amber);leader(c,[[575,117],[616,141],[tip+dx+3,y+dy-5]],amber);
  }
  models.drive=(c,t,e,v)=>{
    c.save();c.lineCap='round';c.lineJoin='round';
    if(v===1)clampMechanism(c,clamp(t));else sharpener(c,clamp(t));
    c.restore();
  };

  models.pry=(c,t,e,v)=>{
    c.save();c.lineCap='round';c.lineJoin='round';
    const x=504,y=255,a=(7-18*clamp(t))*radians;
    const input={x:x-350*Math.cos(a),y:y-350*Math.sin(a)};
    const output={x:x+70*Math.cos(a),y:y+70*Math.sin(a)};
    path(c,[[69,345],[729,345]],null,'#697e92',2);
    for(let gx=76;gx<730;gx+=21)path(c,[[gx,346],[gx-7,353]],null,'#425568',1.4);
    path(c,[[x-54,342],[x-45,325],[x-13,257],[x+13,257],[x+45,325],[x+54,342]],'#41617a',silver,2,true);
    path(c,[[x-33,326],[x,274],[x+32,326]],ink,silver,1.2,true);
    box(c,x-58,338,116,7,'#93a9b8',ink,2);
    // The support pin is stationary; each moving end follows a circular arc.
    c.save();c.translate(x,y);c.rotate(a);
    path(c,[[-359,-3],[-353,-8],[-315,-8],[62,-6],[77,-2],[77,3],[59,8],[-347,8]],steel,'#e0eef5',1.6,true);
    path(c,[[-315,3],[64,2],[75,0]],null,'#5f798a',2.2);
    box(c,-365,-10,61,20,'#b87a43',amber,7);
    for(let px=-352;px<-308;px+=8)path(c,[[px,-6],[px-1,6]],null,'#ebbd7b',1.4);
    c.restore();
    bolt(c,x,y,10);
    box(c,output.x-18,output.y-13,36,7,'#8da5b4',ink,1);
    const bottom=output.y-12;
    path(c,[[output.x-32,bottom],[output.x-32,bottom-43],[output.x-21,bottom-54],[output.x+31,bottom-54],
      [output.x+38,bottom-47],[output.x+38,bottom-2]],'#688ea7',steel,2,true);
    path(c,[[output.x-31,bottom-43],[output.x+23,bottom-43],[output.x+38,bottom-49]],null,'#c5d7df',1.4);
    path(c,[[output.x+23,bottom-42],[output.x+23,bottom-3]],null,navy,1.6);
    arrow(c,input.x,input.y-72,input.x,input.y-14,amber);
    note(c,input.x,input.y-99,'14 N input',amber,'center');
    leader(c,[[656,147],[639,147],[output.x+29,bottom-37]],blue);
    note(c,643,119,'Load',blue);
    note(c,377,365,'Pivot',quiet);leader(c,[[425,363],[446,357],[497,268]],quiet);
    c.restore();
  };
})();
