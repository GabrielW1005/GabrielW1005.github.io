// Scenery is derived exclusively from the map seed. No simulation RNG draws,
// saved state, or additional food and animal objects are needed.
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

function random(seed) {
 let a=(seed||7)>>>0;
 return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296;};
}
function canvas(w,h,alpha=true){
 const cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h);
 const c=cv.getContext('2d',{alpha});if(typeof c.canvas==='function'||!c.canvas)c.canvas=cv;c.lineCap='round';c.lineJoin='round';return c;
}
function dot(c,x,y,w,h,col,a=0) {
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
}
function poly(c,col,...points){
 c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 c.closePath();c.fillStyle=col;c.fill();
}
function grad(c,top,bottom,...colors){
 const g=c.createLinearGradient(0,top,0,bottom);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
}
function line(c,col,l,x1,y1,x2,y2){
 c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
}
function twinkle(c,x,y,r,col){
 poly(c,col,x-r*.26,y-r*.2,x,y-r,x+r*.23,y-r*.2,x+r*.77,y,x+r*.23,y+r*.2,x,y+r,x-r*.23,y+r*.2,x-r*.77,y);
}
function leaf(c,x,y,dx,dy,width,col) {
 c.fillStyle=col;c.beginPath();c.moveTo(x,y);
 c.quadraticCurveTo(x+dx*.55+width,y+dy*.92,x+dx,y+dy);
 c.quadraticCurveTo(x+dx*.4-width,y+dy*.55,x,y);
 c.fill();
}
function tuft(c,x,y,r,col,lit) {
 for(let i=-1;i<=1;i++)leaf(c,x+i*r*.13,y,i*r*.86,-r*(i?.68:1.12),r*.23,i===1?lit:col);
}
function stone(c,x,y,r,dark=false){
 dot(c,x+2,y+1,r*1.32,r*.53,'#192e4d2c');
 poly(c,dark?'#5a626f':'#81847e',x-r,y,x-r*.63,y-r*.75,x+r*.2,y-r*.96,x+r*.91,y-r*.34,x+r*.78,y+r*.28,x-r*.4,y+r*.3);
 poly(c,dark?'#9daaae':'#c3c5a9',x-r,y,x-r*.63,y-r*.75,x+r*.2,y-r*.96,x+r*.48,y-r*.5,x-r*.24,y-r*.13);
}
// Sky, moss and mineral washes for each region. Seasonal colors are laid over
// these pigments, keeping shaded forests, scrub and the grotto distinct.
const pigments=[
 ['#8fce68','#176b60','#fff689','#5dae51'],['#68a97f','#104761','#d4f697','#257967'],
 ['#68a164','#153d45','#f6fa99','#297147'],['#b1c788','#37576a','#fff5a4','#718546'],
 ['#e1a667','#94443c','#ffeb92','#c77643'],['#70c47b','#225558','#e0f580','#2b9476'],
 ['#d4edf7','#568ac9','#fffefa','#83bde2'],['#cb735c','#613954','#ffd070','#a95643'],
 ['#338479','#16284f','#65efb9','#13515c'],['#94bd67','#1d5f61','#ffe284','#56914b'],
 ['#80bd5b','#25544c','#fffb90','#3e9142'],['#485997','#101e56','#5dedff','#283577'],
 ['#ecbe5a','#965238','#fff090','#ce8736']
];
function bloom(c,x,y,w,h,col,amount=1){
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=amount;
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function brush(c,x,y,size,r,ink,light){
 for(let i=-3;i<=3;i++){
   const u=i*.26+r()*.22,h=size*(.51+r()*.55)*(1-.36*Math.abs(u));
   const dx=h*(u+.26),w=size*(.122+.07*r()),v=y+r()*2;
   c.beginPath();c.moveTo(x-w+u*size*.42,v);
   c.quadraticCurveTo(x-w+u*size*.44,v-h*.73,x+u*size*.42+dx,v-h);
   c.quadraticCurveTo(x+w+u*size*.44,v-h*.54,x+w+u*size*.42,v);
   c.fillStyle=i%3?ink:light;c.fill();
 }
}
function backdrop(c,s,pal,rand){
 const {w,h}=s.world,ref=s.world.shelters?.[0]||{x:w/2,y:h/2};
 const winter=pal.snow||pal.season===3&&!pal.desert,cave=s.level===11;
 const [ground,umbra,gold,moss]=pigments[winter?6:s.level]||pigments[0];
 c.fillStyle=ground;c.fillRect(0,0,w,h);
 c.fillStyle=pal.ground;c.globalAlpha=pal.season===2&&!pal.snow?.59:pal.season===1?.29:.08;c.fillRect(0,0,w,h);c.globalAlpha=1;
 // Diagonal belts of sunlight, softened and broken up by ground cover.
 for(let i=0;i<280;i++){
   const x=rand()*w,y=rand()*h,r=120+rand()*420;
   bloom(c,x,y,r,r*.62,i%2?umbra:gold,.19+rand()*.28);
 }
 for(let i=0;i<485;i++){
   const x=rand()*w,y=rand()*h,r=48+rand()*144;
   const color=rand()>.4?moss:gold;
   c.globalAlpha=(.046+rand()*.08)*(winter?.75:1);
   c.beginPath();
   for(let j=0;j<8;j++){
     const a=j*tau/8,dx=x+r*cos(a)*.66,dy=y+r*sin(a)*.29;
     c.moveTo(dx+r*.54,dy);c.ellipse(dx,dy,r*.54,r*(.22+rand()*.15),-.08,0,tau);
   }c.fillStyle=color;c.fill();
 }
 c.globalAlpha=1;
 // A warm clearing at the shelter. The opening and first food stay easy to spot.
 for(const o of s.world.shelters){
   bloom(c,o.x+60,o.y-64,465,305,gold,cave?.19:.48);
   bloom(c,o.x+13,o.y+26,191,69,umbra,.44);
 }
 // Irregular worn trails through the clearings.
 for(let i=0;i<2;i++){
   const coords=[];
   for(let x=-40;x<w+50;x+=12){
     const y=ref.y+(i?1020:-132)+(x-ref.x)*(i?.24:-.34)+83*sin((x-ref.x)*.004)+38*cos((x-ref.x)*.009);
     coords.push([x,y,(.7+rand()*.4)*(16+7*cos(x*.01))]);
   }
   c.fillStyle=cave?'#97ccff':winter?'#6eacdb':pal.desert?'#fbde8a':'#f6d680';
   for(const [width,alpha] of [[18,.14],[8,.2],[0,.34]]){
     c.beginPath();c.globalAlpha=alpha;
     for(const [x,y,d] of coords)c.lineTo(x,y-d-width);
     for(let j=coords.length-1;j>=0;j--){const [x,y,d]=coords[j];c.lineTo(x,y+d+width);}
     c.fill();
   }
   for(const [x,y,d] of coords){
     c.globalAlpha=.18;
     for(let k=0;k<3;k++)dot(c,x+rand()*8,y+(rand()-.5)*(d*2+12),rand()*5+1,rand()*2+1,k?gold:umbra);
   }
 }
 c.globalAlpha=1;
 for(const o of [...s.world.trees,...s.world.bushes,...s.world.shelters,...s.world.rocks]){
   const r=(o.r||21)*1.63;
   bloom(c,o.x+11,o.y+6,r*1.67,r*.82,umbra,.48);
   if(o.kind==='lantern'||o.kind==='crystal'||cave&&o.kind==='mushroom')bloom(c,o.x,o.y-9,114,90,o.kind==='crystal'?'#8afffb':'#ffd69b',.48);
 }
 for(const p of s.world.ponds){
   bloom(c,p.x,p.y,p.rx*1.66,p.ry*1.67,umbra,.82);
   dot(c,p.x,p.y,p.rx+14,p.ry+14,'#f2d991');dot(c,p.x,p.y,p.rx,p.ry,'#3eaad0');
 }
}
const tile=384;
function meadow(s,pal,seed){
 const c=canvas(tile*1.5,tile*1.5),r=random(seed),winter=pal.snow||pal.season===3&&!pal.desert,cave=s.level===11,autumn=pal.season===2;
 const ink=cave?'#263b7c':winter?'#82aec2':pal.desert?'#ad6432':autumn?'#927238':'#347747';
 const glow=cave?'#84deff':winter?'#fff':pal.desert?'#ffdc87':autumn?'#ffd868':'#e4fb8a';
 c.scale(1.5,1.5);
 for(let i=0;i<142;i++){
   const x=r()*tile,y=r()*tile,sz=1+r()*4;
   c.globalAlpha=.13+r()*.3;
   dot(c,x,y,sz,sz*.43,i%3?glow:ink,-.1);
 }
 for(let i=0;i<37;i++){
   const x=10+r()*(tile-20),y=10+r()*(tile-20),a=2+r()*7;
   c.globalAlpha=.3+r()*.33;
   if(!winter&&i%4)tuft(c,x,y,a,ink,glow);
   else{dot(c,x,y,a,a*.36,ink);dot(c,x-1,y-1,a*.8,a*.27,glow);}
 }
 c.globalAlpha=1;
 // Motifs are smaller than selectable plants. High-contrast fruit, mushroom
 // caps and tall seed heads are reserved for actual food in the simulation.
 const [,shade,sun,soil]=pigments[winter?6:s.level]||pigments[0];
 for(let i=0;i<25;i++){
   const x=28+r()*(tile-56),y=28+r()*(tile-56),sz=5+r()*11;
   c.save();c.translate(x,y);
   if(winter||cave){
     c.globalAlpha=.16;
     poly(c,shade,-sz*1.5,0,-sz,-sz*.26,sz*1.5,-sz*.4,sz*.75,0,-sz*.2,sz*.2);
     poly(c,sun,-sz*1.55,-1,sz*1.5,-sz*.4,sz*.65,-sz*.3);
     if(i%3===0){
       c.globalAlpha=.63;twinkle(c,0,0,sz*.29,sun);
       twinkle(c,sz*.5,-sz*.35,1.7,sun);
     }
   }else if(pal.desert&&s.level!==12){
     c.globalAlpha=.36;
     if(s.level===7||i%2===1){
       c.lineWidth=1.4;c.strokeStyle=shade;c.beginPath();c.moveTo(-sz,sz*.45);c.lineTo(-4,0);c.lineTo(4,2);c.lineTo(sz,-5);c.moveTo(4,2);c.lineTo(9,6);c.stroke();
     }else{
       for(let k=0;k<3;k++){
         c.beginPath();c.moveTo(-18,k*4);c.bezierCurveTo(-3,8+k*4,5,k*4-7,18,k*4-5);c.lineWidth=1.6;c.strokeStyle=k%2?soil:sun;c.stroke();
       }
     }
   }else{
     dot(c,1,2,sz*.91,sz*.32,shade+'28');
     c.globalAlpha=.5;
     if([1,5,8,10].includes(s.level)&&i%2){
       for(let k=-2;k<=2;k++){
         const a=-1.1+k*.5,dx=cos(a)*sz,dy=sin(a)*sz*.7;
         dot(c,dx*.5,dy*.5,sz*.62,sz*.21,shade,a);
         dot(c,dx*.48-.5,dy*.5-1,sz*.57,sz*.17,k%2?soil:sun,a);
       }
     }else if(s.level===2&&i%2){
       for(let k=0;k<8;k++){
         const q=(r()-.5)*sz,v=(r()-.5)*sz*.6;
         line(c,k%3?'#ab7134':sun,1,q,v,q+sin(k)*10,v+cos(k)*5);
       }
     }else{
       brush(c,0,1,sz,r,soil,sun);
       c.globalAlpha=.53;brush(c,-7,3,sz*.52,r,shade,sun);
     }
   }
   c.restore();
 }
 for(let i=0;i<10;i++){
   const x=22+r()*(tile-44),y=22+r()*(tile-44);
   if(winter||cave){twinkle(c,x,y,1.5+r()*3,glow);continue;}
   if(pal.desert||i%5===3){stone(c,x,y,2+r()*3);stone(c,x+7,y+3,2);continue;}
   if(autumn){dot(c,x,y,5,2.5,'#e6863d',-.23);dot(c,x+8,y+6,5,2,'#f3c456',.38);continue;}
   if(i%2){
     for(let j=0;j<3;j++){
      const q=x+cos(j*2.1)*6,v=y+sin(j*2.1)*4;
      dot(c,q,v,3.7,2.3,'#44954d',j*2.1);dot(c,q-1,v-1,2.8,1.5,'#77c34c',j*2.1);
     }
   }else{
     for(let j=0;j<3;j++){
       const q=x+cos(j*2.1)*9,v=y+sin(j*2.1)*6;
       dot(c,q+1,v+2,4,2,'#527b483b');
       for(let k=0;k<4;k++)dot(c,q+cos(k*1.57)*1.75,v+sin(k*1.57)*1.6,1.64,1.49,i===4?'#ffceb3':'#fffddf');
       dot(c,q,v,1.5,1.5,'#fab638');
     }
   }
 }
 return c.canvas;
}
function lake(p,pal,seed,cave){
 const rx=p.rx,ry=p.ry,r=random(seed),ww=rx+50,hh=ry+52;
 const ice=pal.snow||pal.season===3&&!pal.desert,ratio=Math.min(1.35,660/(ww*2));
 const c=canvas(ww*2*ratio,hh*2*ratio);c.scale(ratio,ratio);c.translate(ww,hh);
 const shore=ice?'#eafff8':cave?'#8db3ce':pal.desert?'#edbc71':'#fbdb8c';
 dot(c,0,3,rx+25,ry+22,ice?'#b5dfe8':cave?'#507a9a':'#3b814336');
 dot(c,0,2,rx+18,ry+16,shore);
 for(let i=0;i<65;i++){
   const a=r()*tau;dot(c,cos(a)*(rx+10),sin(a)*(ry+8),5+r()*15,6+r()*7,shore);
 }
 dot(c,0,-2,rx+6,ry+6,ice?'#95c4de':'#c99454');
 dot(c,0,0,rx+3,ry+3,'#fff2bd');
 const water=ice?['#63b6de','#bde8ed','#74cbdf']:cave?['#31468a','#547add','#5dd5ef']:['#247db9','#2babcb','#69dbc6'];
 dot(c,0,0,rx,ry,grad(c,-ry,ry,...water));
 // Shallows and broken ribbons of reflected light, clipped to the true shore.
 c.save();c.beginPath();c.ellipse(0,0,rx,ry,0,0,tau);c.clip();
 const depth=c.createRadialGradient(-rx*.25,-ry*.4,0,0,0,rx);
 depth.addColorStop(0,cave?'#281d79':ice?'#397ec455':'#124496ad');depth.addColorStop(.7,'#148bb300');depth.addColorStop(1,'#8af6de90');
 dot(c,0,0,rx,ry,depth);
 for(let i=0;i<52;i++){
   const a=r()*tau,x=cos(a)*(rx-8),y=sin(a)*(ry-9);
   dot(c,x,y,r()*19+5,r()*8+4,'#84ffdd36');
   if(i%2)dot(c,x,y,4+r()*5,2+r()*3,'#2b839b4a');
 }
 c.lineCap='round';
 for(let j=0;j<16;j++){
   const x=r()*rx*2-rx,y=(r()*2-1)*ry;
   c.strokeStyle=j%2?'#baffdc42':'#123d902e';
   c.beginPath();c.moveTo(x-80,y-2);c.bezierCurveTo(x-15,y-9,x-35,y+10,x+62,y-2);c.lineWidth=1+r()*4;c.stroke();
 }
 bloom(c,-rx*.62,ry*.34,rx*.56,ry*.63,'#76ffe6',.42);
 c.restore();
 for(let i=0;i<3;i++){
  c.lineWidth=3+i*4;c.strokeStyle=['#bef7dfdb','#91e7d699','#70dac65e'][i];
  c.beginPath();c.ellipse(0,0,rx-(2+i*i*3),ry-(2+i*i*3),0,0,tau);c.stroke();
 }
 for(let i=0;i<70;i++){
   const a=r()*tau,k=Math.sqrt(r())*.87,x=cos(a)*rx*k,y=sin(a)*ry*k;
   dot(c,x,y,1+r()*14,.6+r()*1.2,i%4?'#c2fafa72':'#0c68ba4a');
 }
 if(ice){
   for(let i=0;i<3;i++){
     const x=(i-1)*rx*.45;
     poly(c,'#e7f9ff76',x-55,-15,x+24,-ry*.53,x+60,-ry*.53,x-30,-15);
   }
 }else{
   for(let i=0;i<5;i++){
    const x=rx*(i<3?-.57:.52)+cos(i*2)*15,y=ry*(i<3?-.41:.58)+sin(i*2)*10,sz=6+r()*6;
    dot(c,x+1,y+3,sz,sz*.64,'#16567da6');
    dot(c,x,y,sz,sz*.64,'#468c52');
    dot(c,x-1,y-1,sz*.91,sz*.56,'#95d655');
    poly(c,'#277f88',x,y,x-sz,y+2,x-sz*.76,y-2);
    if(i===2){
      for(let k=-2;k<=2;k++)dot(c,x+k*2.4,y-6,3,5,k%2?'#ff9eb5':'#ffded5',k*.44);
      dot(c,x,y-3,3.5,2,'#ffd650');
    }
   }
 }
 for(let i=0;i<12;i++){
   const a=(i+r()*.6)*tau/12,x=cos(a)*(rx+13),y=sin(a)*(ry+11);
   if(i%3===0||ice){stone(c,x,y,6+r()*6,true);stone(c,x+10,y+5,4+r()*3,true);}
   else{
    for(let k=0;k<4;k++)tuft(c,x+r()*23-11,y+r()*6,9+r()*14,'#327850','#8ab948');
    if(i%3===1)for(let k=0;k<2;k++){
     const dx=x+k*9,h=21+r()*8;
     line(c,'#546f39',1.8,dx,y,dx-3,y-h);line(c,'#9b532e',4,dx-3,y-h,dx-4,y-h-8);
    }
   }
 }
 return c.canvas;
}
function den(pal,cave){
 const c=canvas(388,286),r=random(765),snow=pal.snow||pal.season===3&&!pal.desert;
 c.scale(1.65,1.65);c.translate(114,104);
 const [dark,grass,bright,tips]=snow?['#375985','#8fb5d3','#d6effc','#ffffff']:cave?['#193061','#3a668e','#57b6c3','#79fdf7']:pal.season===2||pal.desert?['#804032','#b46c2c','#f6ad37','#ffe472']:['#154b3d','#398c43','#90ca39','#deef71'];
 const arch=(shape,fill,stroke,w=1.5)=>{
   const p=new Path2D(shape);
   if(fill){c.fillStyle=fill;c.fill(p);}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
 };
 bloom(c,6,13,108,46,'#17324a',.67);
 dot(c,-1,10,76,22,'#975a34');dot(c,-4,13,70,18,grad(c,7,29,'#a36b47','#f0c26c'));
 // Stone vault with an earthen floor, hanging moss and exposed roots.
 arch('M-83 5 Q-83 -43 -44 -59 Q-19 -76 24 -63 Q69 -57 82 5 L43 13 L-51 13Z',grad(c,-57,12,'#ae895f','#735241','#382c36'),'#493237',2);
 arch('M-45 11 C-45 -50 36 -56 47 11Z',grad(c,-39,10,'#141c34','#1c2230','#452c31'));
 arch('M-43 12 Q-13 6 45 11 Q12 16 -43 12','#ba7c42');
 arch('M-52 8 L-50 -14 L-30 -37 L-14 -38 Q-44 -20 -41 11 M45 12 Q38 -27 17 -36 Q50 -33 51 12','#211e2f');
 for(const side of [-1,1]){
   c.save();c.scale(side,1);
   arch('M41 -28 Q61 -19 60 -5 L73 7 L53 0 L55 14 L43 9 Q52 -7 41 -28',grad(c,-24,11,'#62352b','#a26130','#75422e'),'#4a3533');
   arch('M48 -18 Q54 -12 54 -6 M54 -4 L66 4 M48 10 Q52 3 50 -5',null,'#d09951');
   stone(c,72,3,21,true);stone(c,82,10,13);stone(c,54,13,11);
   for(const x of [43,63,83])brush(c,x,17,8+r()*9,r,grass,bright);
   c.restore();
 }
 arch('M-84 -13 C-82 -48 -38 -77 0 -74 C35 -76 82 -51 84 -4 L67 -11 L69 -4 L48 -24 Q0 -53 -48 -22 L-70 -5 L-68 -19Z',grad(c,-66,-9,grass,dark,dark));
 for(let row=0;row<3;row++)for(let i=-6;i<=6;i++){
   const x=i*(11-row*1.05),y=-21-13*row-21*cos(x/38)+r()*5;
   const size=11+r()*5;
   dot(c,x,y+3,size,size*.77,dark);
   dot(c,x,y,size,size*.69,grad(c,y-11,y+9,row===2?tips:bright,grass,dark));
   for(let k=0;k<7;k++){
     const q=x+r()*size*1.2-size*.62;
     dot(c,q,y-r()*9,1+r()*3,1.5,k%2?bright:tips,-.6+r());
   }
   if(row===2)brush(c,x,y-8,4+r()*8,r,bright,tips);
 }
 for(const x of [-59,-45,-28,-16,19,37,54]){
   let y=-43+13*(x/62)**2;
   const n=2+Math.floor(r()*4);
   for(let k=0;k<n;k++){
     const dx=k%2?1:-1;
     y+=4;
     dot(c,x+dx*2,y,4.8,2.9,dark,dx*.77);
     dot(c,x+dx*2,y-1,4.1,2.4,k%2?bright:grass,dx*.77);
   }
 }
 for(let i=0;i<13;i++){
   const x=r()*123-61,y=-72+22*(x/62)**2+r()*17;
   if(snow||cave){twinkle(c,x,y,1+r()*3,tips);continue;}
   for(let k=0;k<5;k++)dot(c,x+cos(k*1.256)*2,y+sin(k*1.256)*2,1.8,1.7,i%3?'#fffad7':'#ffb29c');
   dot(c,x,y,1.6,1.5,'#f69732');
 }
 for(let i=0;i<13;i++)stone(c,-39+78*r(),16+12*r(),1+r()*2.8);
 return c.canvas;
}
function treeSprite(pal,seed,variant){
 const c=canvas(252,244),r=random(seed),snow=pal.snow||pal.season===3&&!pal.desert;
 c.scale(1.5,1.5);c.translate(80,128);
 const layers=snow?['#35566e','#658f98','#b3d4da','#eefcff']:pal.season===2?['#804442','#bb5236','#e77e33','#ffc244']:pal.desert?['#4b6136','#748432','#a8ad39','#e4d246']:variant?['#17554c','#277153','#459949','#9dca49']:['#185548','#307f49','#6cad39','#b9df4a'];
 dot(c,10,12,48,14,'#173a452a');dot(c,4,11,24,8,'#113e3736');
 poly(c,'#633f37',-17,14,-8,1,-10,-62,10,-62,8,4,20,14,6,11,1,16,-5,11);
 poly(c,'#a56338',-12,10,-5,1,-8,-58,0,-47,2,7,-4,5);
 for(let i=-1;i<=1;i+=2){
   line(c,'#714332',7,i*3,-22,i*28,-50);
   line(c,'#ad7741',2,i*3-1,-23,i*28-1,-50);
 }
 for(const [x,y,w] of [[-32,-53,26],[30,-50,27],[-8,-80,33],[13,-69,31],[-5,-48,31]]){
   dot(c,x,y,w,w*.79,layers[0]);
   for(let i=0;i<8;i++){
     const a=i*tau/8,dx=x+cos(a)*w*.64,dy=y+sin(a)*w*.54;
     dot(c,dx,dy,w*.47,w*.38,layers[0]);dot(c,dx-1,dy-4,w*.46,w*.37,layers[1]);
   }
   dot(c,x-3,y-6,w*.89,w*.63,grad(c,y-29,y+15,layers[3],layers[2],layers[1]));
   for(let i=0;i<6;i++)dot(c,x-4+cos(i*.56)*w*.61,y-5-sin(i*.56)*w*.57,w*.36,w*.26,layers[3]);
   for(let i=0;i<33;i++){
     const u=(r()-.5)*w*1.66,v=(r()-.5)*w*.8;
     dot(c,x-2+u,y-8+v,2+r()*3.5,1+r()*1.3,(v<0?i%3?layers[3]:'#fffaa888':i%3?layers[2]:layers[1]),u*.043);
   }
 }
 tuft(c,-14,16,10,layers[1],layers[3]);tuft(c,9,14,6,layers[1],layers[3]);
 return c.canvas;
}
// Cloud silhouettes follow actual discovery edges. Blank sectors remain opaque.
function clouds(seed){
 const c=canvas(120,120),r=random(seed);
 c.fillStyle='#193756';c.fillRect(0,0,120,120);
 for(let i=0;i<4;i++){
   const x=29+r()*62,y=28+r()*64;
   dot(c,x,y,13+r()*15,7+r()*8,'#5083a019');
 }
 for(let i=0;i<18;i++)dot(c,r()*120,r()*120,r()*.9,.6,'#bddfee75');
 twinkle(c,18+r()*84,24+r()*70,2+r()*3,'#bad9ea65');
 return c.canvas;
}
export class Landscape {
 constructor(s,pal){
   this.pal=pal;this.seed=s.world.seed;this.cave=s.level===11;
   const {w,h}=s.world,ratio=Math.min(.6,2200/Math.max(w,h)),c=canvas(w*ratio,h*ratio,false);
   c.scale(ratio,ratio);backdrop(c,s,pal,random(this.seed));this.base=c.canvas;
   this.tiles=Array.from({length:4},(_,i)=>meadow(s,pal,this.seed+77*i));
   this.fog=Array.from({length:3},(_,i)=>clouds(this.seed+279*i));
   this.trees=[treeSprite(pal,this.seed,0),treeSprite(pal,this.seed+1,1)];
   this.den=den(pal,this.cave);this.ponds=new Map();
 }
 grass(c,renderer,z,s){
   if(z<.36)return;
   c.save();c.beginPath();c.rect(0,0,s.world.w,s.world.h);c.clip();
   const startX=Math.max(0,Math.floor(renderer.left/tile)),startY=Math.max(0,Math.floor(renderer.top/tile));
   for(let j=startY;j*tile<Math.min(s.world.h,renderer.bottom);j++)for(let i=startX;i*tile<Math.min(s.world.w,renderer.right);i++){
     c.drawImage(this.tiles[((i*71)^(j*29)^(i*j))&3],i*tile,j*tile,tile,tile);
   }c.restore();
 }
 water(c,p,time,wet,low){
   if(!this.ponds.has(p))this.ponds.set(p,lake(p,this.pal,this.seed+Math.floor(p.x),this.cave));
   c.drawImage(this.ponds.get(p),p.x-p.rx-50,p.y-p.ry-52,2*p.rx+100,2*p.ry+104);
   if(wet<.5||low)return;
   c.save();
   for(let j=0;j<9;j++){
     const phase=time*1.9+j*2.3;
     c.globalAlpha=.53+sin(phase)*.46;
     const x=p.x+p.rx*.74*cos(j*3.7)*wet+sin(phase)*3,y=p.y+p.ry*.56*sin(j*2)*wet;
     twinkle(c,x,y,3+sin(phase)*1.9,'#fffbd6');
   }c.restore();
 }
 mist(c,x,y,cell,z,shade,edges){
   c.drawImage(this.fog[(x+y*7)%3],x*cell,y*cell,cell+1/z,cell+1/z);
   if(!edges||z<.34)return;
   c.save();c.translate((x+.5)*cell,(y+.5)*cell);
   const factor=cell/200;c.scale(factor,factor);
   for(let i=0;i<4;i++){
    if(edges&(1<<i)){
     for(let pass=0;pass<3;pass++){
      const outside=[13,5,-4][pass];
      c.fillStyle=['#1938552e','#2046677a','#224564'][pass];c.beginPath();
      for(let j=0;j<6;j++){
        const r=21+10*(.5+sin(x+y+j*18.3)*.5),dx=-83+j*33;
        c.moveTo(dx+r+outside,-97);
        c.ellipse(dx,-97,r+outside,r*.91+outside,0,0,tau);
      }
      c.fill();
     }
    }c.rotate(Math.PI/2);
   }
   c.restore();
 }
}

// Always draw the displayed stock from the live simulation. Empty bushes
// retain their leaves so the player can find them again after regrowth.
export function fruitBush(c,count,blue,pal){
 const winter=pal.snow||pal.season===3&&!pal.desert;
 const colors=winter?['#2e5861','#55897f','#88b59f','#e9f8fb']:pal.season===2?['#6c5136','#af6f34','#dc9d38','#fcd56b']:['#164f42','#246f3b','#5d9b39','#aacf43'];
 dot(c,1,6,23,7,'#28483438');
 for(const [x,y,r] of [[-12,-1,11],[12,-1,10],[0,-8,14],[-2,2,11]]){
   dot(c,x,y,r,r*.91,colors[0]);dot(c,x-1,y-1,r*.91,r*.81,colors[1]);
   dot(c,x-2,y-3,r*.8,r*.67,grad(c,y-r,y+5,colors[3],colors[2],colors[1]));dot(c,x-3,y-r*.67,r*.54,r*.28,colors[3],-.27);
   dot(c,x+4,y-r*.64,2.7,1.7,colors[3],.45);
 }
 for(const [x,y] of [[-17,4],[6,-13],[10,1],[-1,7],[-9,-6],[17,-4]])dot(c,x,y,3,1.6,colors[1],-.56);
 for(let i=0;i<count;i++){
   const [x,y]=berrySpots[i];
   dot(c,x,y+1,4.16,4.16,blue?'#253978':'#8b2926');
   dot(c,x-.35,y,3.58,3.7,blue?'#5881f1':'#f44435');
   dot(c,x-1.5,y-1.5,1.2,1,blue?'#d0edff':'#fff9bc',-.29);
   if(blue)dot(c,x+1.8,y+.8,1.13,1.05,'#2d438d');
 }
}
const berrySpots=[[-9,-10],[11,0],[1,-16],[-16,-1],[15,-9],[0,-1],[1,-9],[-6,5]];
const appleSpots=[[-23,-54],[15,-42],[0,-81],[34,-57],[-17,-36],[16,-68],[-38,-47],[-4,-55]];
export function appleTree(c,sprite,count){
 c.drawImage(sprite,-58,-94,122,119);
 for(let i=0;i<count;i++){
   const [x,y]=appleSpots[i];
   line(c,'#693c2a',2,x,y,x+2,y-8);dot(c,x+5,y-7,3.9,2,'#25592c',-.53);
   dot(c,x,y+.7,6.4,6.3,'#932929');
   dot(c,x-2,y,4.5,5.7,'#fc5833');dot(c,x+2,y,4.5,5.7,'#f04031');
   dot(c,x-2.8,y-2,1.8,1.2,'#ffe5ad',-.72);
 }
}
export function driftingSeeds(c,s,renderer,z){
 const cave=s.level===11||s.level===8,t=renderer.t;
 if(z<.53||renderer.options.quality==='low'||renderer.options.reducedMotion||s.weather?.type!=='clear'||renderer.palette.snow||renderer.palette.season===3)return;
 const l=renderer.left,r=renderer.right,b=renderer.bottom,top=renderer.top;
 c.save();c.beginPath();c.rect(0,0,s.world.w,s.world.h);c.clip();
 // World anchored drift, so panning doesn't make particles follow the camera.
 for(let j=Math.floor(top/150)-1;j<=Math.floor(b/150)+1;j++)for(let i=Math.floor(l/180)-1;i<=Math.floor(r/180)+1;i++){
   const p=i*13.92+j*105.2,phase=(t*.124+.5+.5*cos(p))%1;
   const x=i*180+80*sin(p)+phase*102+12*cos(p+t),y=j*150+20*cos(p*6)+phase*89;
   c.globalAlpha=.72*sin(phase*Math.PI);
   if(cave){dot(c,x,y,6,6,'#cffa6b41');dot(c,x,y,2.1,2.1,'#fcff9a');}
   else dot(c,x,y,3.2,1.66,renderer.palette.season===2?'#f78f25':'#fff8b0',p+t);
 }
 c.restore();
}
export function boulder(c,o,s){
 const ice=s.level===6||s.season?.index===3,ember=s.level===7;
 const [dark,mid,light,shine]=ice?['#435d83','#7594b5','#c6e1ef','#f9fffc']:ember?['#522f41','#74424c','#ae6057','#ffae6a']:['#404853','#697479','#a2ad95','#d7d9af'];
 c.save();c.translate(o.x,o.y);c.scale(o.r/28,o.r/28);
 dot(c,7,10,34,12,'#18243536');
 poly(c,dark,-29,5,-17,-16,7,-24,23,-14,29,-1,23,12,-9,15);
 poly(c,mid,-27,4,-14,-14,5,-18,24,-9,17,8,-10,12);
 poly(c,light,-26,3,-16,-15,7,-22,17,-16,9,-5,-11,-1,-12,11);
 poly(c,shine,-19,-9,-15,-15,6,-22,12,-17,-9,-13);
 poly(c,mid,-9,-8,-4,-12,7,-15,1,-11);
 poly(c,dark,12,5,15,-3,20,-6,16,-2);
 stone(c,23,11,8,true);stone(c,13,15,5);stone(c,-21,10,6);
 if(!ice&&!ember){tuft(c,-25,11,13,'#246649','#b2ce57');tuft(c,-13,13,8,'#3b8041','#c8da66');}
 c.restore();
}
