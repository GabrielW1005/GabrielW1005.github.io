// Scenery is derived exclusively from the map seed. No simulation RNG draws,
// saved state, or additional food and animal objects are needed.
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
const grounds=['#9fce69','#71ad78','#76ae68','#afba7e','#ddac65','#83bf74','#d4edf2','#da8760','#388471','#8cb974','#91c762','#526ba0','#e2bf60'];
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
function backdrop(c,s,pal,rand){
 const {w,h}=s.world;
 const winter=pal.snow||pal.season===3&&!pal.desert,cave=s.level===11;
 const ground=grounds[s.level]||pal.ground;
 c.fillStyle=ground;c.fillRect(0,0,w,h);
 c.fillStyle=pal.ground;c.globalAlpha=winter?(pal.snow?.16:.83):pal.season===2?.67:pal.season===1?.36:.14;c.fillRect(0,0,w,h);c.globalAlpha=1;
 // Irregular patchwork of sunny clearings, shade and low grass banks.
 for(let i=0;i<685;i++){
   const x=rand()*w,y=rand()*h,r=50+rand()*225;
   const color=rand()>.45?(cave?'#13213d':'#165542'):(cave?'#9fdccc':'#ffef94');
   c.globalAlpha=(.042+rand()*.075)*(winter?.4:1);
   c.beginPath();
   for(let j=0;j<12;j++){
     const a=j*tau/12,dx=x+r*cos(a)*.66,dy=y+r*sin(a)*.32;
     c.moveTo(dx+r*.54,dy);c.ellipse(dx,dy,r*.54,r*(.22+rand()*.15),0,0,tau);
   }c.fillStyle=color;c.fill();
 }
 c.globalAlpha=1;
 // Two worn trails through each habitat, with softer shoulders.
 const ref=s.world.shelters?.[0]||{x:w/2,y:h/2};
 for(let i=0;i<2;i++){
   c.beginPath();
   for(let x=-40;x<w+50;x+=30){
     const y=ref.y+160+(i?900:-255)+(x-ref.x)*(i?.24:-.34)+100*sin((x-ref.x)*.004)+38*cos((x-ref.x)*.009);
     if(x===-40)c.moveTo(x,y);else c.lineTo(x,y);
   }
   c.strokeStyle=cave?'#b5c4e8':winter?'#85b3ce':pal.desert?'#e0934e':'#f6db8e';
   for(const [lw,alpha] of [[65,.11],[44,.17],[32,.24]]){c.lineWidth=lw;c.globalAlpha=alpha;c.stroke();}
 }
 c.globalAlpha=1;
 for(const o of [...s.world.trees,...s.world.bushes,...s.world.shelters]){
   const r=(o.r||24)*1.42;
   dot(c,o.x+10,o.y+8,r*1.17,r*.6,'#13333e0d',-.16);
   dot(c,o.x+5,o.y+6,r*.94,r*.46,'#183b450d',-.08);
 }
 for(const p of s.world.ponds){
   dot(c,p.x,p.y,p.rx+14,p.ry+14,'#f2d991');
   dot(c,p.x,p.y,p.rx,p.ry,'#3eaad0');
 }
}
const tile=384;
function meadow(s,pal,seed){
 const c=canvas(tile,tile),r=random(seed),winter=pal.snow||pal.season===3&&!pal.desert,cave=s.level===11,autumn=pal.season===2;
 const ink=cave?'#263b7c':winter?'#82aec2':pal.desert?'#ad6432':autumn?'#927238':'#347747';
 const glow=cave?'#84deff':winter?'#fff':pal.desert?'#ffdc87':autumn?'#ffd868':'#e4fb8a';
 for(let i=0;i<210;i++){
   const x=r()*tile,y=r()*tile,sz=1+r()*4;
   c.globalAlpha=.13+r()*.3;
   dot(c,x,y,sz,sz*.43,i%3?glow:ink,-.1);
 }
 for(let i=0;i<65;i++){
   const x=10+r()*(tile-20),y=10+r()*(tile-20),a=2+r()*7;
   c.globalAlpha=.3+r()*.33;
   if(!winter&&i%4)tuft(c,x,y,a,ink,glow);
   else{dot(c,x,y,a,a*.36,ink);dot(c,x-1,y-1,a*.8,a*.27,glow);}
 }
 c.globalAlpha=1;
 for(let i=0;i<9;i++){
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
 const grass=snow?'#d6effc':pal.season===2?'#e0a745':pal.desert?'#deb754':cave?'#6593d1':'#81bc3e';
 const bright=snow?'#ffffff':pal.season===2?'#ffdd80':pal.desert?'#ffe398':cave?'#7edfff':'#bbde56';
 dot(c,10,13,98,29,'#1330412a');
 dot(c,0,8,84,24,'#18333842');
 dot(c,0,9,55,16,'#d1a164');
 // Angular rock face and arched opening
 poly(c,'#59616a',-83,4,-73,-38,-39,-62,19,-64,63,-46,84,4,54,15,-53,15);
 poly(c,'#8c9287',-80,1,-62,-38,-32,-54,22,-50,54,-38,70,-7,52,6,-50,8);
 poly(c,'#babc9d',-76,-7,-65,-37,-30,-53,9,-52,-29,-37,-53,-27);
 poly(c,'#646b65',22,-44,44,-39,57,-24,65,2,42,2);
 c.beginPath();c.moveTo(-47,10);c.bezierCurveTo(-39,-57,28,-59,45,10);c.fillStyle=grad(c,-33,13,'#192936','#2f3d42','#514137');c.fill();
 dot(c,0,10,43,5,'#78543c');
 for(const side of [-1,1]){
   stone(c,side*67,3,21,true);stone(c,side*81,11,13);stone(c,side*52,13,11);
   tuft(c,side*73,16,17,'#40844b',grass);tuft(c,side*89,13,10,'#58954a',grass);
 }
 for(let i=0;i<11;i++){
  const x=-59+i*11.2,y=-47-14*cos(x/44);
  dot(c,x,y+8,17,11,'#305e46');
 }
 for(let i=0;i<11;i++){
  const x=-59+i*11.2,y=-47-14*cos(x/44)+r()*4;
  dot(c,x,y+2,16,12,grass);
 }
 for(let i=0;i<11;i++){
  const x=-59+i*11.2,y=-47-14*cos(x/44)+r()*4;
  dot(c,x-3,y-6,13,7,bright);
  dot(c,x+1,y+4,3,2,bright);
  if(i%3===0)tuft(c,x-1,y-10,7+r()*6,grass,bright);
  if(i%3===1&&!snow)for(let j=0;j<3;j++)dot(c,x-6+r()*15,y-10+r()*9,2,2,'#fff1ac');
 }
 for(let i=0;i<6;i++)stone(c,-32+66*r(),18+7*r(),2+r()*3);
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
   dot(c,x-3,y-6,w*.89,w*.63,layers[2]);
   for(let i=0;i<6;i++)dot(c,x-4+cos(i*.56)*w*.61,y-5-sin(i*.56)*w*.57,w*.36,w*.26,layers[3]);
   for(let i=0;i<7;i++)dot(c,x-4+(r()-.5)*w*1.55,y+(r()-.5)*w*.7,3.3,1.7,i%2?layers[1]:layers[3],-.46);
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
     c.drawImage(this.tiles[((i*71)^(j*29)^(i*j))&3],i*tile,j*tile);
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
   dot(c,x-2,y-3,r*.8,r*.67,colors[2]);dot(c,x-3,y-r*.67,r*.54,r*.28,colors[3],-.27);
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
