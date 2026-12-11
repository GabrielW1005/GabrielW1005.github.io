/* Compare four ideal mechanisms with matched tangential path lengths. */
(() => {
 const sky='#85ccf1',amber='#f2c16f',ink='#eaf2f9',dim='#a7bacf',metal='#415875',rim='#8fa8c0';
 const tau=Math.PI*2;
 function line(c,x,y,ex,ey,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.strokeStyle=col;c.lineWidth=w;c.stroke();}
 function circle(c,x,y,r,fill,stroke,w=2){c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
 function label(c,x,y,s,colour=ink,size=19,align='left'){c.font='600 '+size+'px Arial, sans-serif';c.fillStyle=colour;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
 function arc(c,x,y,r,a,b,col){if(Math.abs(b-a)<0.00001)return;c.beginPath();c.arc(x,y,r,a,b,b<a);c.strokeStyle=col;c.lineWidth=4;c.stroke();}
 function hub(c,x,y,r,angle){circle(c,x,y,r,'#213245',rim,3);for(let k=0;k<6;k++){const a=angle+k*tau/6;line(c,x,y,x+(r-5)*Math.cos(a),y+(r-5)*Math.sin(a),metal,5);}circle(c,x,y,6,dim);}
 function gear(c,x,y,r,n,a){const pts=n*4;c.beginPath();for(let i=0;i<pts;i++){const angle=a+(i/pts)*tau,rad=r+(i%4===1||i%4===2?3.5:-3.5);const xx=x+rad*Math.cos(angle),yy=y+rad*Math.sin(angle);if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);}c.closePath();c.fillStyle='#304966';c.fill();c.strokeStyle=rim;c.lineWidth=2;c.stroke();hub(c,x,y,r*.69,a);}
 function rope(c,x,y,t,l){const end=y+113-l*t;line(c,x,y,x,end,amber,3);c.fillStyle='#504333';c.strokeStyle=amber;c.lineWidth=2;c.fillRect(x-19,end,38,24);c.strokeRect(x-19,end,38,24);line(c,x-8,end+7,x+8,end+7,amber);}
 function dot(c,x,y,col){circle(c,x,y,7,col,'#17283a');}
 function points(c,x,y,r,a,start,end,color){arc(c,x,y,r,start,end,color);const px=x+r*Math.cos(a),py=y+r*Math.sin(a);dot(c,px,py,color);return [px,py];}
 function lever(c,t){
  const x=316,y=150,rin=166,rout=rin/3,a=-.4*t;
  c.fillStyle='#364a61';c.beginPath();c.moveTo(x,y);c.lineTo(x-23,y+38);c.lineTo(x+23,y+38);c.closePath();c.fill();
  line(c,x-rin*Math.cos(a),y-rin*Math.sin(a),x+rout*Math.cos(a),y+rout*Math.sin(a),rim,15);
  circle(c,x,y,8,'#101923',dim);points(c,x,y,rin,Math.PI+a,Math.PI,Math.PI+a,sky);points(c,x,y,rout,a,0,a,amber);
  label(c,115,97,'Handle',sky);label(c,376,106,'Output tip',amber);label(c,319,213,'Pivot',dim,17,'center');
 }
 function shaft(c,t,reel){
  const x=257,y=149,rin=96,rout=32,angle=.4*t;
  if(reel){line(c,x-80,y+57,x-44,y+14,metal,12);line(c,x+74,y+57,x+44,y+14,metal,12);line(c,x-100,y+57,x+94,y+57,metal,10);circle(c,x,y,46,'#273c52',rim,3);}
  else hub(c,x,y,rin,angle);
  hub(c,x,y,rout,angle);
  for(let i=0;i<3;i++)circle(c,x,y,rout-3*i,null,'#647d95',1);
  rope(c,x-rout,y,t,rout*.4);const ax=-Math.PI/2+angle;line(c,x,y,x+rin*Math.cos(ax),y+rin*Math.sin(ax),rim,reel?13:5);
  points(c,x,y,rin,ax,-Math.PI/2,ax,sky);
  label(c,395,105,reel?'Crank handle':'Wheel rim',sky);label(c,395,145,reel?'Rope on spool':'Rope on axle',amber);dot(c,x-rout,y,amber);
 }
 function gears(c,t){
  const x=170,y=145,r=34,ox=x+4*r,a=1.2*t,o=-.4*t;
  gear(c,x,y,r,12,a);gear(c,ox,y,r*3,36,o+Math.PI/36);
  const ax=-Math.PI/2+a;
  hub(c,ox,y,r,o);rope(c,ox+r,y,t,r*.4);dot(c,ox+r,y,amber);
  line(c,x,y,x+r*Math.cos(ax),y+r*Math.sin(ax),sky,5);points(c,x,y,r,ax,-Math.PI/2,ax,sky);
  label(c,99,84,'12 teeth',sky,18);label(c,451,91,'36 teeth',amber,18);label(c,451,132,'Equal crank and',dim,17);label(c,451,154,'drum radii',dim,17);
 }
 window.models.tradebridge=(c,t,e,v)=>{
  c.save();c.lineCap='round';c.lineJoin='round';const val=Math.max(0,Math.min(1,t));const view=Number(v)||0;
  if(view===0)lever(c,val);else if(view===2)gears(c,val);else shaft(c,val,view===3);
  line(c,55,273,745,273,'#324356',1);
  const start=205,max=354;
  [[306,'Hand path',12,sky],[348,view===0?'Output-tip path':'Rope travel',4,amber]].forEach(([y,txt,n,color])=>{
    label(c,61,y,txt,color,18);line(c,start,y,start+max,y,'#26374a',8);if(val>.001)line(c,start,y,start+max*(n/12)*val,y,color,8);
    label(c,584,y,(n*val).toFixed(1)+' cm',ink,20);
  });
  label(c,61,392,'Same distance scale',dim,16);label(c,739,392,'Ideal forces: hand 10 N  ·  load 30 N',ink,17,'right');c.restore();
 };
})();
