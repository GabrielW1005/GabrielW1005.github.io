/* Tool motion and material motion, in the shared 800 × 420 laboratory view. */
(() => {
  'use strict';
  const models = window.models || (window.models = {});
  const ink='#152438', steel='#c7d9e6', mid='#829ab1', blue='#71bce8';
  const amber='#ffd073', coral='#ff9783', quiet='#b0c1d0', floor='#607489';
  const limit=x=>Math.max(0,Math.min(1,x));
  function shape(c,points,fill,stroke=null,width=2,closed=true){
    c.beginPath();c.moveTo(...points[0]);
    for(const p of points.slice(1))c.lineTo(...p);
    if(closed)c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  const line=(c,points,color,width=2)=>shape(c,points,null,color,width,false);
  function disc(c,x,y,r,fill,stroke=null,width=2){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function rect(c,x,y,w,h,fill,r=0,stroke=null){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
  }
  function label(c,x,y,s,color=quiet,align='left'){
    c.font='600 20px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';
    c.fillStyle=color;c.fillText(s,x,y);
  }
  function arrow(c,x1,y1,x2,y2,color){
    const a=Math.atan2(y2-y1,x2-x1);
    line(c,[[x1,y1],[x2,y2]],color,3.5);
    line(c,[[x2-12*Math.cos(a-.48),y2-12*Math.sin(a-.48)],[x2,y2],[x2-12*Math.cos(a+.48),y2-12*Math.sin(a+.48)]],color,3.5);
  }
  function leader(c,points,color){
    line(c,points,color,1.5);disc(c,...points.at(-1),3,color);
  }
  function ground(c,y){
    line(c,[[82,y],[721,y]],floor,2);
    for(let x=90;x<717;x+=23)line(c,[[x,y+2],[x-7,y+8]],'#384c61',1.4);
  }
  function halfBlock(c,x,side){
    c.save();c.translate(x,212);c.scale(side,1);
    // Inner corners contact the sloping face. The split extends through the sample.
    shape(c,[[0,0],[108,0],[114,7],[114,104],[109,110],[0,110],[2,94],[-1,80],[2,56],[0,39],[2,24],[0,12]],
      '#ae7951','#e1b48b',2.4);
    shape(c,[[0,0],[9,-8],[110,-8],[114,-1],[108,1]],'#ca956b','#dfb892',1.2);
    shape(c,[[108,0],[114,7],[114,104],[109,110],[105,110],[106,72]],'#835e45',null);
    // Short tracks suggest end grain and make horizontal movement easy to follow.
    c.strokeStyle='#815b41';c.lineWidth=1.8;
    [[16,8,17,38],[33,13,43,71],[63,9,62,47],[91,10,82,83],[13,63,19,100],[55,72,49,102]].forEach(([a,b,d,e])=>{
      c.beginPath();c.moveTo(a,b);c.bezierCurveTo(a-8,b+9,d+6,e-13,d,e);c.stroke();
    });
    line(c,[[3,3],[6,20],[3,37],[5,53]],'#e5b890',1.5);c.restore();
  }
  models.wedgeblock=(c,t,e,v)=>{
    c.save();c.lineCap='round';c.lineJoin='round';
    const p=limit(t),surface=212,tip=220+78*p;
    const halfWidth=43,toolHeight=120,opening=(tip-surface)*halfWidth/toolHeight;
    const center=401,top=tip-toolHeight;
    ground(c,323);
    halfBlock(c,center-opening,-1);halfBlock(c,center+opening,1);
    // Both faces have the same slope. Horizontal block separation follows that slope.
    shape(c,[[center-halfWidth,top],[center+halfWidth,top],[center,tip]],'#8197af',steel,2.3);
    shape(c,[[center-6,top],[center+halfWidth,top],[center,tip]],'#526a83',null);
    line(c,[[center-halfWidth+2,top+3],[center,tip-1]],'#e6f1f6',2);
    line(c,[[center,tip-1],[center+halfWidth-1,top+2]],'#9eb6c8',2);
    rect(c,center-halfWidth-2,top-7,2*halfWidth+4,11,'#b2c7d6',3,steel);
    if(v===0){
      arrow(c,center,top-72,center,top-16,amber);
      label(c,center-73,top-55,'Tool',amber,'right');
      leader(c,[[575,130],[548,130],[center+21,(top+tip)/2-9]],mid);
      label(c,580,131,'Sloping face',quiet);
    }else{
      const y=272;arrow(c,center-opening-50,y,center-opening-95,y,amber);
      arrow(c,center+opening+50,y,center+opening+95,y,amber);
      label(c,160,153,'Wood',amber);
      leader(c,[[188,168],[226,168],[center-opening-75,219]],amber);
      label(c,548,124,'Contact point',blue);
      leader(c,[[544,141],[513,141],[center+opening,surface]],blue);
    }
    c.restore();
  };
  function wheel(c,x,y,r,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    disc(c,0,0,r,'#263646','#8294a5',2);
    disc(c,0,0,r-7,'#182739','#a1b7c7',2);
    for(let i=0;i<20;i++){
      c.save();c.rotate(i*Math.PI/10);
      line(c,[[1,-r+2],[4,-r+5]],'#65778b',1.8);c.restore();
    }
    for(let i=0;i<8;i++){
      c.save();c.rotate(i*Math.PI/4);
      line(c,[[1,-7],[-2,-r+9]],'#88a6bb',2.7);c.restore();
    }
    line(c,[[1,-8],[-2,-r+8]],amber,3);
    disc(c,0,0,10,'#789bb5',steel,1.8);c.restore();
  }
  function pose(x,y,angle,lx,ly){
    return [x+lx*Math.cos(angle)-ly*Math.sin(angle),y+lx*Math.sin(angle)+ly*Math.cos(angle)];
  }
  function barrowBody(c){
    // Tray frame, rear legs, wooden handles and load share the same rigid rotation.
    line(c,[[-208,-57],[-188,41],[-171,41],[-134,-49]],ink,12);
    line(c,[[-208,-57],[-188,41],[-171,41],[-134,-49]],mid,7);
    line(c,[[-106,-53],[-3,-2]],ink,14);
    line(c,[[-106,-53],[-3,-2]],'#9eb5c7',8);
    shape(c,[[-278,-112],[-260,-125],[-46,-125],[20,-110],[-42,-44],[-171,-42],[-210,-58]],
      '#507d98',steel,2.4);
    shape(c,[[-278,-112],[-260,-125],[-46,-125],[20,-110],[-18,-105],[-240,-106]],
      '#819fac',steel,1.6);
    shape(c,[[-239,-110],[-252,-125],[-244,-150],[-228,-158],[-157,-158],[-149,-166],[-121,-162],[-119,-155],[-99,-150],[-86,-130],[-94,-112]],
      '#ae875b','#e6bc84',2);
    line(c,[[-246,-146],[-199,-145],[-175,-152]],'#dfb888',2);
    line(c,[[-140,-155],[-129,-142],[-129,-126]],'#836747',2);
    line(c,[[-230,-118],[-196,-125],[-178,-122]],'#8d714f',1.7);
    line(c,[[-277,-111],[-241,-106],[-21,-106],[20,-110]],'#c5d7df',4);
    line(c,[[-226,-91],[-196,-66],[-166,-55],[-52,-55],[-26,-80]],'#78a2b9',2.5);
    shape(c,[[-359,-75],[-347,-79],[-73,-37],[3,-5],[4,3],[-7,4],[-78,-25],[-347,-63],[-363,-66]],'#b88958','#e0b282',2.2);
    shape(c,[[-367,-77],[-325,-73],[-324,-58],[-365,-63],[-371,-69]],'#405466','#9db0bc',2);
    for(let i=0;i<5;i++)line(c,[[-358+i*6,-73],[-359+i*6,-64]],'#778998',1.2);
    // A gloved hand supports the near grip. Only the hand is shown.
    shape(c,[[-395,-57],[-378,-63],[-372,-70],[-359,-71],[-350,-68],[-344,-72],[-339,-69],[-337,-64],[-342,-57],[-355,-53],[-367,-52],[-385,-44]],
      '#d6a36c','#f0c28a',2);
    shape(c,[[-409,-54],[-390,-62],[-381,-46],[-402,-35]],'#41647b','#91aec1',2);
    line(c,[[-362,-60],[-354,-59],[-345,-62]],'#a6774c',1.3);
    disc(c,0,0,6,steel,ink,1.6);
  }
  models.barrow=(c,t,e,v)=>{
    c.save();c.lineCap='round';c.lineJoin='round';
    const p=limit(t),roll=v===1,travel=roll?132*p:0;
    const x=(roll?474:531)+travel,y=281,r=44;
    const tilt=(roll?10:11*p)*Math.PI/180;
    ground(c,y+r);
    wheel(c,x,y,r,travel/r);
    c.save();c.translate(x,y);c.rotate(tilt);barrowBody(c);c.restore();
    if(roll){
      const bag=pose(x,y,tilt,-173,-151);
      label(c,136,67,'Bag',quiet);
      leader(c,[[142,84],[175,84],bag],mid);
      label(c,683,244,'Axle',blue);leader(c,[[687,262],[663,278],[x+7,y]],blue);
      arrow(c,205,368,284,368,amber);label(c,299,369,'Travel',amber);
    }else{
      const hand=pose(x,y,tilt,-345,-65);
      label(c,85,105,'Handles',amber);
      leader(c,[[107,125],[141,125],[hand[0]-4,hand[1]-9]],amber);
      const bag=pose(x,y,tilt,-172,-151);
      label(c,421,60,'Bag',quiet);leader(c,[[430,79],[422,94],bag],mid);
      label(c,627,271,'Axle',blue);leader(c,[[625,291],[575,294],[x+7,y]],blue);
    }
    c.restore();
  };
})();
