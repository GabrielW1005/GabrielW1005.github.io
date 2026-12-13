// Transient marks live only in the renderer. A stamp requires an observed
// movement, never a predicted destination or an animal under the fog.
const tau=Math.PI*2,pi=Math.PI;
const walkers=new Set(['nimble','wolf','fox','tiger','rabbit','deer','boar','thornback','gloamhound','monkey']);
const lamps=new Set(['crystal','lantern','mushroom']);
const winged=new Set(['owl','hawk']);
const soft=(v)=>v*v*(3-2*v);
function ellipse(c,x,y,w,h,col,a=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
}
function sprite(width,height){
 const cv=document.createElement('canvas');cv.width=width;cv.height=height;
 return [cv,cv.getContext('2d')];
}
function lightStamp(color){
 const [cv,c]=sprite(192,192),g=c.createRadialGradient(96,96,0,96,96,96);
 g.addColorStop(0,color);g.addColorStop(.35,color+'91');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(0,0,192,192);return cv;
}
function paw(c,x,y,col){
 ellipse(c,x,y+1.45,4.3,3.2,col);
 ellipse(c,x-4.8,y-1.55,1.56,2.03,col,-.55);
 ellipse(c,x+4.8,y-1.55,1.56,2.03,col,.55);
 ellipse(c,x-1.74,y-3.7,1.48,2.13,col,-.22);
 ellipse(c,x+1.74,y-3.7,1.48,2.13,col,.22);
}
function trackStamp(hoof,snow){
 const [cv,c]=sprite(36,36);c.translate(18,18);c.scale(2.2,2.2);
 for(const col of [snow?'#ffffff':'#fff3c0',snow?'#4473a8':'#3e4034']){
   if(hoof){
     for(const side of [-1,1])ellipse(c,side*2.47,0,1.9,5.4,col,side*-.22);
   }else paw(c,0,0,col);
   c.translate(-.28,-.9);
 }
 return cv;
}
export class FieldEffects {
 constructor(s,pal){
   this.world=s.world;
   this.ice=pal.snow||pal.season===3&&!pal.desert;
   this.cave=s.level===11;this.jungle=s.level===8;
   this.prints=[trackStamp(false,this.ice),trackStamp(true,this.ice)];
   this.marks=Array.from({length:84},()=>({end:0}));
   this.last=new Map();this.index=0;
   this.halo=lightStamp('#fffbb5');this.crystal=lightStamp('#74fffe');
   this.shade=lightStamp('#113252');
   this.lights=[...s.world.rocks,...s.world.bushes,...s.world.trees].filter(p=>lamps.has(p.kind));
 }
 // Each season's 120 simulation seconds span a cycle of ambient color. Uses
 // the simulation clock so pause and resume never advance the light.
 prepare(renderer,s,z){
   this.low=renderer.options.quality==='low'||z<.5;
   this.still=!!renderer.options.reducedMotion;
   this.t=renderer.t;
   const angle=(this.t%120-32)*tau/120;
   const sky=Math.cos(angle);
   this.night=this.cave?.34:this.jungle?.49:soft(Math.min(1,Math.max(0,(-sky-.18)*1.63)));
   this.amber=this.cave||this.jungle?0:Math.max(0,1-Math.abs(sky-.02)*2.38);
   this.sun=(!this.cave&&!this.jungle&&s.weather?.type==='clear')?1-this.night:0;
   this.dx=this.still?1:-Math.sin(angle);
 }
 ground(c,r,s,z,live){
   const t=this.t;
   if(this.low||this.still){
     if(this.last.size)this.last.clear();
     return;
   }
   const rain=s.weather?.type==='rain'||s.weather?.type==='storm';
   const seen=this.last;
   for(const ob of live){
     const e=ob.o;
     if(ob.kind!=='animal')continue;
     if(winged.has(e.type)&&Math.hypot(e.vx,e.vy)>8&&r.profileFor(e).stage!=='newborn'){
       // Height contracts as the predator closes the distance.
       const h=e.action==='swooping'?Math.min(1,(e.phaseTime||0)*1.5):1;
       c.save();c.translate(e.x+28*h*this.dx,e.y+42*h);c.rotate(e.angle);
       c.globalAlpha=.16;ellipse(c,1,0,19,6,'#20274a');
       for(const side of [-1,1])ellipse(c,-3,side*12,6,17+3*Math.sin(t*5),'#20274a',side*.34);
       c.restore();
     }
     if(!walkers.has(e.type))continue;
     let last=seen.get(e.id);
     if(!last){last={x:e.x,y:e.y,time:t,side:1};seen.set(e.id,last);}
     const dx=e.x-last.x,dy=e.y-last.y,d=Math.hypot(dx,dy),size=r.profileFor(e).scale;
     if(t-last.time>.26||d>64||e.burrowTime>0||e.leapTime>0){
       last.x=e.x;last.y=e.y;
     }else if(d>13+size*6){
       let wet=false;
       for(const p of r.ponds)if(((e.x-p.x)/p.rx)**2+((e.y-p.y)/p.ry)**2<.99){wet=true;break;}
       const mark=this.marks[this.index];this.index=(this.index+1)%this.marks.length;
       mark.x=last.x-dy/d*last.side*4;mark.y=last.y+dx/d*last.side*4+(wet?5:10*size);
       mark.angle=Math.atan2(dy,dx)+pi/2;
       mark.stamp=this.prints[e.type==='deer'||e.type==='boar'?1:0];
       mark.size=size*(e.type==='nimble'?8:9);mark.wet=wet;
       mark.life=wet?.95:rain?1.08:this.ice?5:2.85;mark.end=t+mark.life;
       last.side*=-1;last.x=e.x;last.y=e.y;
     }
     last.time=t;
   }
   for(const [id,record] of seen)if(t-record.time>.25)seen.delete(id);
   for(const p of this.marks){
     if(p.end<=t||!r.visible(p.x,p.y,28)||!r.inSight(s,p.x,p.y))continue;
     const f=(p.end-t)/p.life;
     c.save();c.translate(p.x,p.y);
     if(p.wet){
       c.lineWidth=1.5;c.strokeStyle='#dcfffc';c.globalAlpha=.78*f;
       c.beginPath();c.ellipse(0,0,24-f*21,9-f*7,0,0,tau);c.stroke();
     }else{
       c.rotate(p.angle);c.globalAlpha=(this.ice?.46:.33)*f;
       c.drawImage(p.stamp,-p.size,-p.size,p.size*2,p.size*2);
     }
     c.restore();
   }
 }
 light(c,r,s,z){
   const {t,sun,night,amber}=this;
   const w=r.right-r.left,h=r.bottom-r.top;
   c.save();c.beginPath();c.rect(0,0,s.world.w,s.world.h);c.clip();
   if(night>0){
     c.fillStyle='#17265e';c.globalAlpha=night*.42;c.fillRect(r.left,r.top,w,h);
   }
   if(amber>0){
     c.fillStyle='#ffaf51';c.globalAlpha=amber*.11;c.fillRect(r.left,r.top,w,h);
   }
   if(!this.low&&sun>0){
     // Light shafts drift past the camera in world space. Feathered edges
     // are built into a single gradient for the visible screen.
     const dx=t*6.4;
     const start=Math.floor((r.left-r.bottom*.5-dx)/670)-1;
     const end=Math.ceil((r.right-r.top*.5-dx)/670)+1;
     for(let i=start;i<=end;i++){
       const x=i*670+dx+r.top*.5+48*Math.sin(i*3.77+t*.09);
       const g=c.createLinearGradient(x,r.top,x+226,r.top-113);
       for(const [p,a] of [[0,0],[.15,.38],[.19,.16],[.24,.08],[.31,.61],[.33,.32],[.45,.32],[.55,.91],[.82,.12],[1,0]])g.addColorStop(p,'rgba(255,253,191,'+a+')');
       c.globalAlpha=(.18+amber*.13)*sun;c.fillStyle=g;c.fillRect(x,r.top,300+h*.5,h);
       c.globalAlpha=.14*sun;
       const y=Math.floor((r.top-300)/400)*400;
       for(let j=y;j<r.bottom+300;j+=400){
         const q=x+(j-r.top)*.5+204+56*Math.cos(j);
         c.drawImage(this.shade,q,j-120,421,272);
       }
     }
   }
   if(!this.low&&(this.cave||this.jungle||night>.01)){
     for(const p of this.lights){
       if(!r.visible(p.x,p.y,100)||!r.explored(s,p.x,p.y))continue;
       const y=p.y-(p.kind==='lantern'?42:13);
       c.globalAlpha=(.29+.04*Math.sin(t*2+p.x))*(this.cave||this.jungle?1:night);
       if(p.kind!=='mushroom'||p.food>0&&this.cave)c.drawImage(p.kind==='crystal'?this.crystal:this.halo,p.x-69,y-60,138,120);
     }
     if(!this.cave&&!this.jungle&&s.weather?.type==='clear'){
       for(let j=Math.floor(r.top/140);j<=Math.ceil(r.bottom/140);j++)for(let i=Math.floor(r.left/160);i<=Math.ceil(r.right/160);i++){
         const a=i*4.71+j*2.98;
         const x=i*160+53*Math.sin(a+t*.54),y=j*140+43*Math.cos(a*4+t*.68);
         c.globalAlpha=night*(.53+.45*Math.sin(t*2.17+a));
         c.drawImage(this.halo,x-12,y-12,24,24);ellipse(c,x,y,1.5,1.5,'#fffec2');
       }
     }
   }
   c.restore();
 }
}
export function rallyFlag(c,p,z,time,quiet){
 const unit=Math.min(3,Math.max(.8,1/z)),wave=quiet?0:Math.sin(time*4.1);
 c.save();c.translate(p.x,p.y);c.scale(unit,unit);c.lineCap='round';c.lineJoin='round';
 ellipse(c,3,1,19,6,'#17385355');
 c.strokeStyle='#fff3aa';c.lineWidth=1.9;c.beginPath();c.ellipse(0,0,18+wave,6.7,0,0,tau);c.stroke();
 c.strokeStyle='#592b39';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-51);c.stroke();
 c.strokeStyle='#fff0af';c.lineWidth=2;c.stroke();
 c.beginPath();c.moveTo(0,-48);c.quadraticCurveTo(12,-53,34,-44+wave*2);
 c.lineTo(26,-35+wave*2);c.lineTo(35,-24+wave*2);c.quadraticCurveTo(12,-31,0,-25);c.closePath();
 c.fillStyle='#e64037';c.fill();c.strokeStyle='#812e36';c.lineWidth=2.5;c.stroke();
 c.strokeStyle='#ffd462';c.lineWidth=1.1;c.stroke();
 paw(c,14,-37,'#ffe676');ellipse(c,0,-51,4,4,'#713d32');ellipse(c,-.5,-51.6,3,3,'#ffda58');
 c.restore();
}
