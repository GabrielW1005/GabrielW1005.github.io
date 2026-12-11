(() => {
  'use strict';
  const models = window.models ||= {};
  const C={ink:'#0a1421',bg:'#121b2a',navy:'#233a52',blue:'#46729e',steel:'#7693af',pale:'#adbfce',text:'#f3f7fa',dim:'#a8bacf',cyan:'#78d8f5',amber:'#ffcb68',red:'#ff947f'};
  const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
  function line(c,pts,color,width=2,dash=[]){
    c.save();c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dash);c.lineJoin='round';c.lineCap='round';
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
    c.stroke();c.restore();
  }
  function polygon(c,pts,fill,stroke,w=2){
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
    c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  }
  function box(c,x,y,w,h,r,fill,edge,width=2){
    c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  }
  function circle(c,x,y,r,fill,edge,width=2){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  }
  function label(c,x,y,text,col=C.text,align='left'){
    c.save();c.font='600 19px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';
    c.fillStyle=col;c.fillText(text,x,y);c.restore();
  }
  function arrow(c,x1,y1,x2,y2,col){
    const a=Math.atan2(y2-y1,x2-x1);
    line(c,[[x1,y1],[x2,y2]],col,3.5);
    polygon(c,[[x2,y2],[x2-12*Math.cos(a-.47),y2-12*Math.sin(a-.47)],
      [x2-12*Math.cos(a+.47),y2-12*Math.sin(a+.47)]],col);
  }
  function ring(c,x,y,r,t){
    c.save();c.setLineDash([4,5]);c.lineDashOffset=-4*t;circle(c,x,y,r,null,C.cyan,2);c.restore();
  }
  function wall(c,x,y,w){
    box(c,x,y,w,24,1,'#30455b','#75889e',2);
    c.save();c.beginPath();c.rect(x+2,y+2,w-4,20);c.clip();
    for(let k=x-22;k<x+w;k+=16)line(c,[[k,y+24],[k+18,y]],'#4c637a',1.5);
    c.restore();line(c,[[x,y+24],[x+w,y+24]],'#182637',3);
  }
  models.door=(c,time,e,v)=>{
    const t=clamp(time),x=248,y=287,L=266,maxAngle=-Math.PI*0.371;
    const theta=t*maxAngle,r=v?81:243,forceLen=v?99:33; // Equal torque at each push point.
    const cs=Math.cos(theta),sn=Math.sin(theta);
    const xy=(u,z)=>[x+cs*u-sn*z,y+sn*u+cs*z];
    c.save();c.lineCap='round';c.lineJoin='round';
    // Swing sector and closed-door guide are on the floor.
    c.beginPath();c.moveTo(x,y);c.arc(x,y,L,0,maxAngle,true);c.closePath();
    c.fillStyle='rgba(82,137,183,.075)';c.fill();
    c.save();c.setLineDash([4,7]);c.strokeStyle='#59728d';c.lineWidth=1.5;
    c.beginPath();c.arc(x,y,L,0,maxAngle,true);c.stroke();c.restore();
    line(c,[[x,y],[x+L,y]],'#7891a7',1.3,[4,6]);
    line(c,[[x,y],xy(L,0)],'#456788',1,[2,6]);
    wall(c,64,y-10,177);wall(c,x+L+5,y-10,205);
    box(c,x-11,y-16,11,30,2,'#94a9bd',C.ink,1.8);
    box(c,x+L+1,y-16,8,30,2,'#94a9bd',C.ink,1.8);
    c.save();c.translate(x,y);c.rotate(theta);
    // Architectural plan view: visible edge of the door and its two lever handles.
    box(c,0,-8,L,16,2,'#5981a6',C.ink,2.8);
    line(c,[[6,-6],[L-4,-6]],'#b6cee0',2.4);
    line(c,[[6,4],[L-4,4]],'#375a7a',1.5);
    box(c,L-35,-10,17,20,2,'#a0afbb',C.ink,1.6);
    for(const sign of [-1,1]){
      line(c,[[L-26,sign*9],[L-26,sign*17],[L-47,sign*17]],C.ink,7);
      line(c,[[L-26,sign*9],[L-26,sign*17],[L-47,sign*17]],'#c6d3db',3.7);
    }
    c.restore();
    circle(c,x,y,8,'#627e99',C.ink,2.7);
    circle(c,x,y,3.5,C.amber,C.ink,1);
    // Arrowhead always ends at the back face, perpendicular to the panel.
    const face=xy(r,8),tail=xy(r,8+forceLen),middle=xy(r,8+forceLen*.57);
    arrow(c,...tail,...face,C.amber);
    circle(c,face[0],face[1],3.1,C.amber,C.ink,1);
    ring(c,face[0],face[1],12,t);
    label(c,middle[0]+16,middle[1]+3,'Push',C.amber);
    line(c,[[x-4,y+8],[x-30,y+45],[x-62,y+45]],'#7c94ad',1.6);
    label(c,x-70,y+45,'Hinge',C.dim,'right');
    c.restore();
  };
  function fixedPulley(c,x,y,r,rotation){
    circle(c,x,y,r,'#314b67',C.ink,3);circle(c,x,y,r-4,'#335875','#91abc0',2);
    circle(c,x,y,r-10,'#192d42','#788fa4',1.4);
    c.save();c.translate(x,y);c.rotate(rotation);
    for(let i=0;i<6;i++){
      c.rotate(Math.PI/3);
      polygon(c,[[-3,-3],[-4,-r+10],[2,-r+10],[4,-3]],'#91a6b8',C.navy,1);
    }
    c.restore();circle(c,x,y,7,'#c4d2df',C.ink,2);circle(c,x,y,2.7,C.steel);
  }
  function ropePath(c,x,y,r,flagBottom,freeEnd){
    c.beginPath();c.moveTo(x-r,flagBottom);c.lineTo(x-r,y);
    c.arc(x,y,r,Math.PI,2*Math.PI);c.lineTo(x+r,freeEnd);
  }
  function banner(c,ropeX,top,t){
    c.save();c.translate(ropeX-5,top);
    const s=Math.sin(2*Math.PI*t),offset=4*s;
    // Cloth shape with a fixed hoist edge and slight movement along its free edge.
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-45,-9,-74,19,-105,11);
    c.quadraticCurveTo(-125,6+offset,-149,13+offset);
    c.quadraticCurveTo(-143,42+offset,-153,74+offset);
    c.bezierCurveTo(-124,60+offset,-106,81,-84,75);
    c.bezierCurveTo(-48,66,-23,58,0,62);c.closePath();
    c.fillStyle='#638fbd';c.strokeStyle=C.ink;c.lineWidth=2.8;c.fill();c.stroke();c.clip();
    polygon(c,[[-177,71],[-117,20],[-73,19],[-127,77]],'#405f87');
    polygon(c,[[-157,76],[-110,35],[-91,33],[-141,82]],'#eda96f');
    // Embroidered compass emblem positioned away from folded edge.
    const cx=-53,cy=34;
    circle(c,cx,cy,14,'#d6dfe7','#385774',1.2);
    polygon(c,[[cx,cy-12],[cx+3,cy-3],[cx+12,cy],[cx+3,cy+3],[cx,cy+12],[cx-3,cy+3],[cx-12,cy],[cx-3,cy-3]],'#435f81');
    circle(c,cx,cy,2.2,C.amber);
    c.beginPath();c.moveTo(-146,17+offset);c.bezierCurveTo(-118,8+offset,-103,18,-87,17);
    c.strokeStyle='#a7bfd3';c.lineWidth=1.7;c.stroke();
    c.beginPath();c.moveTo(-122,59+offset);c.bezierCurveTo(-95,65,-96,45,-78,53);
    c.strokeStyle='#4a7399';c.lineWidth=2;c.stroke();
    box(c,-4,-3,5,72,1,'#b8c9d9');c.restore();
    for(const yy of [top+6,top+56]){
      line(c,[[ropeX-6,yy],[ropeX+1,yy]],'#cbd7e1',3);
      circle(c,ropeX-8,yy,2,'#465c71',C.ink,1);
    }
  }
  models.flag=(c,time,e,v)=>{
    const t=clamp(time),x=403,y=89,r=31,l=x-r,h=x+r;
    const move=104*t,top=242-move,bottom=top+61,free=154+move;
    c.save();c.lineCap='round';c.lineJoin='round';
    line(c,[[145,372],[659,372]],'#40556b',1.6);
    box(c,550,50,12,318,4,'#627e98','#233549',2);
    line(c,[[552,58],[552,362]],'#b2c2d0',2);
    circle(c,556,46,10,'#c6ab72',C.ink,2);
    polygon(c,[[538,369],[573,369],[581,377],[531,377]],'#49617b',C.ink);
    polygon(c,[[x-3,66],[551,66],[551,75],[x+9,75],[x+5,94],[x-1,94]],'#7990a8',C.ink,2);
    polygon(c,[[477,75],[551,115],[551,121],[463,75]],'#46617b',C.ink,1.4);
    fixedPulley(c,x,y,r,move/r);
    ropePath(c,x,y,r,bottom,free);c.strokeStyle=C.ink;c.lineWidth=7.5;c.stroke();
    ropePath(c,x,y,r,bottom,free);c.strokeStyle='#eabd75';c.lineWidth=3.6;c.stroke();
    c.save();ropePath(c,x,y,r,bottom,free);
    c.setLineDash([1,8]);c.strokeStyle='#ab8356';c.lineWidth=2;c.stroke();c.restore();
    banner(c,l,top,t);
    box(c,h-4,free-4,8,15,4,v?'#829ab2':C.cyan,C.ink,1.5);
    if(v){
      circle(c,l,top+6,3.1,C.cyan,C.ink,1);ring(c,l,top+6,11,t);
      line(c,[[l-160,top+34],[l-175,top+34]],'#88a9c0',1.5);
      label(c,l-182,top+34,'Flag',C.cyan,'right');
    }else{
      ring(c,h,free+2,12,t);
      label(c,h+21,free+1,'Free end',C.cyan);
    }
    line(c,[[x-6,y],[x-65,52],[x-94,52]],'#8099af',1.4);
    label(c,x-101,52,'Fixed axle',C.dim,'right');
    c.restore();
  };
})();
