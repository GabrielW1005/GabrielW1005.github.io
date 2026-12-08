import {growthProfile,METAMORPHOSIS_FRACTION} from './evolution.js?v=20261208growth';

const TAU=Math.PI*2;
const level=(e,k)=>(e.genes?.[k]||[0,0]).reduce((a,b)=>a+b,0);
const el=(c,x,y,rx,ry,fill,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
const poly=(c,points,fill,stroke,close=true)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
function line(c,points,color,width=2){c.strokeStyle=color;c.lineWidth=width;poly(c,points,null,color,false);}
function eye(c,x,y,size=2.8,color='#293a50'){el(c,x,y,size+1,size+1,'#fff3d2');el(c,x+.7,y,size*.62,size*.78,color);el(c,x+1,y-.7,size*.2,size*.2,'#fff');}
function fourLegs(c,p,m,{length=24,spread=16,coat='#bba075',dark='#705c44',width=5,hoof=false}={}){
 for(const side of [-1,1])for(const front of [-1,1]){const x=front*length*.55,y=side*spread,stride=m?Math.sin(p+side*1.8+front)*5:0;line(c,[[x,side*5],[x+stride,y]],dark,width+1);line(c,[[x,side*5],[x+stride,y]],coat,width-1);el(c,x+stride+2,y,hoof?4:5,hoof?2.5:3,hoof?'#465057':coat,dark);}
}
function monkey(c,e,p,m,growth){
 const young=1-(growth?.scale||1),coat=['#9d704b','#9c8260','#bec1a5'][level(e,'coat')],dark='#644c40',climbing=e.action==='climbing',eating=e.eatTime>0||e.action==='eating';
 c.save();if(climbing)c.rotate(-.12);
 c.strokeStyle=dark;c.lineWidth=6;c.beginPath();c.moveTo(-17,1);c.bezierCurveTo(-38,17,-50,-10,-37,-19);c.bezierCurveTo(-24,-27,-21,-10,-31,-10);c.stroke();c.strokeStyle=coat;c.lineWidth=4;c.stroke();
 for(const side of [-1,1]){const reach=climbing?9:0,stride=m?Math.sin(p+side*2)*5:0;line(c,[[-8,side*8],[-18+stride,side*20],[-9+stride,side*23]],dark,6);el(c,-8+stride,side*22,5,3,'#d4b48a',dark);line(c,[[11,side*7],[19+reach,side*(climbing?24:16)],[26+reach,side*(climbing?27:12)]],coat,6);el(c,27+reach,side*(climbing?27:12),4,4,'#d7b391',dark);for(let j=0;j<3;j++)line(c,[[28+reach+j*1.2,side*(climbing?28:13)],[30+reach+j*1.2,side*(climbing?29:15)]],dark,1);}
 el(c,-1,0,22,14,coat,dark);el(c,3,0,12,10,'#c59d73');
 for(const side of [-1,1]){el(c,18,side*12,8,8,coat,dark);el(c,19,side*12,4.5,4.5,'#c49a85');}
 el(c,22-young*2,0,14+young*2,12+young*2,coat,dark);el(c,27,0,10.5,9,'#e5c79f',dark);for(const side of [-1,1])eye(c,27,side*4.5,2.5);el(c,34,0,3,2.3,'#70564d');line(c,[[31,4],[34,5],[37,3]],dark,1.2);
 if(eating){el(c,34,12,5.5,5.5,'#e1ac48','#9e7139');line(c,[[32,8],[35,6]],'#6c8552',2);}c.restore();
}
function bird(c,e,p,m,growth){
 const feathering=growth.ageFraction,hatchling=growth.stage==='newborn',parrot=e.type==='parrot',owl=e.type==='owl',flight=!hatchling&&(m||['flying','swooping','warning','gliding'].includes(e.action)),flap=flight?Math.sin(p*.9):.15;
 const body=owl?'#a18e75':parrot?'#4faaa4':'#789cc6',dark=owl?'#5b625e':'#3e6d80',wing=(owl?39:parrot?31:24)*(.45+.55*feathering);
 c.save();if(e.action==='hunting'||e.eatTime>0)c.rotate(Math.sin(p*1.2)*.045);
 if(flight){for(const side of [-1,1]){const w=wing*(.85+flap*.12);poly(c,[[-10,side*4],[-24,side*w],[0,side*(w+7)],[11,side*7]],body,dark);for(let j=0;j<4;j++)line(c,[[-17+j*6,side*11],[-18+j*6,side*(w+1)]],owl?'#e4d8b6':parrot?'#387dca':'#b5cce2',1.5);}}
 else{for(const side of [-1,1]){el(c,-1,side*7,14,6,parrot?'#438fba':body,dark);line(c,[[-8,side*8],[6,side*9]],'#d6e4da',1.2);}}
 const tail=12+((owl?22:parrot?40:27)-12)*feathering;poly(c,[[-12,-5],[-tail,-9],[-tail+3,0],[-tail,9],[-12,5]],parrot?'#cc6961':owl?'#796d5e':'#4a709f',dark);
 el(c,0,0,owl?21:16,owl?11:8,body,dark);if(hatchling){for(let j=0;j<8;j++){const a=j*TAU/8;line(c,[[Math.cos(a)*13,Math.sin(a)*7],[Math.cos(a)*19,Math.sin(a)*11]],'#d6ceaa',3);}}if(parrot){el(c,1,-2,11,5,'#f0c867');poly(c,[[-9,-6],[-26,-15],[-29,-10],[-12,1]],'#4386ba',dark);}
 if(owl){el(c,17,0,13,13,'#d7c9aa',dark);for(const side of [-1,1]){el(c,20,side*6,6.5,6.5,'#efe5c5','#927e60');eye(c,21,side*6,3.5,'#674c23');poly(c,[[8,side*10],[8,side*20],[19,side*11]],'#89795e',dark);}poly(c,[[27,-3],[34,0],[27,4]],'#d4a64c',dark);}
 else{el(c,14,0,10,9,parrot?'#d6655f':'#a0bfdb',dark);if(parrot){el(c,19,-3,4.7,5.8,'#f7e7bd');eye(c,20,-3,2.1);poly(c,[[21,1],[33,3],[28,10],[24,8]],'#d3ad5a',dark);}else{eye(c,18,-3,2.3);poly(c,[[21,-2],[31,1],[21,4]],'#dab254',dark);}}
 if(!flight)for(const side of [-1,1])line(c,[[0,side*7],[2,side*14],[7,side*14]],'#ad8a4c',1.8);
 c.restore();
}
function ungulate(c,e,p,m,growth){
 const boar=e.type==='boar',coat=boar?['#90735f','#8a8966','#bec5b8'][level(e,'coat')]:['#be9868','#9d9f6d','#d2d5c0'][level(e,'coat')],dark=boar?'#614d42':'#71664b';
 fourLegs(c,p,m,{length:boar?27:28,spread:boar?16:24,coat,dark,width:boar?6:4,hoof:true});
 c.strokeStyle=dark;c.lineWidth=3;c.beginPath();c.moveTo(-24,0);if(boar){c.bezierCurveTo(-35,-8,-36,9,-29,7);c.bezierCurveTo(-21,5,-29,-6,-32,0);}else c.lineTo(-35,-2);c.stroke();
 el(c,-2,0,boar?29:27,boar?17:13,coat,dark);el(c,1,-5,17,5,'#ead4a331');
 if(boar){for(let j=0;j<7;j++)line(c,[[-23+j*6,-12],[-25+j*6,-20]],dark,2);el(c,23,0,17,12,coat,dark);el(c,36,0,8,9,'#bc927c',dark);for(const y of [-3,3])el(c,39,y,1.5,2,'#72574f');for(const side of [-1,1]){poly(c,[[22,side*7],[17,side*19],[32,side*12]],coat,dark);if(growth.ageFraction>.55)poly(c,[[32,side*7],[40,side*14],[42,side*6],[37,side*10]],'#f8e4af',dark);eye(c,29,side*7,2.6);}}
 else{el(c,22,0,14,9,coat,dark);poly(c,[[29,-6],[42,0],[29,6]],'#dbc3a1',dark);el(c,41,0,2.7,2.7,'#3d4f4c');for(const side of [-1,1]){el(c,21,side*12,8,4,coat,dark);eye(c,29,side*5.4,2.5);if(e.sex==='M'&&growth.ageFraction>.6){const antler=(growth.ageFraction-.6)/.4;c.save();c.translate(18,side*6);c.scale(antler,antler);line(c,[[0,0],[-7,side*14],[-2,side*25]],'#8d7554',3);line(c,[[-6,side*14],[-15,side*18]],'#8d7554',2.4);line(c,[[-4,side*21],[5,side*24]],'#8d7554',2.4);c.restore();}}for(let j=0;j<5;j++)el(c,-17+j*7,Math.sin(j*3)*6,2,1.7,'#eee4bf');}
}
function pollinator(c,e,p,m){
 const bee=e.type==='bee',flap=.55+Math.sin(p*1.7)*.35,spread=m?flap: .62;
 c.save();c.globalAlpha*=.75;
 if(bee){for(const side of [-1,1]){c.save();c.rotate(side*.1);el(c,-2,side*(8+spread*6),10,5+spread*3,'#e2f0f4','#98b4c7');c.restore();}}
 else{for(const side of [-1,1]){c.save();c.translate(-3,side*2);c.rotate(side*.24);el(c,0,side*11,12,8+spread*6,'#8579c8','#514a86');el(c,-10,side*7,9,7+spread*3,'#dd9975','#514a86');el(c,0,side*13,5,3+spread*4,'#9ccdde');el(c,-10,side*9,3.4,3.2,'#f3d880');for(let j=0;j<3;j++)el(c,3+j*3,side*(14-j*3),1,1,'#f5e5ca');c.restore();}}
 c.restore();
 el(c,0,0,bee?10:9,bee?5.5:3,bee?'#e5b94d':'#65598b','#514e48');
 if(bee){for(let x=-7;x<=5;x+=5)poly(c,[[x,-4.5],[x+3,-5],[x+3,5],[x,4.5]],'#5b5451');poly(c,[[-9,-2],[-15,0],[-9,2]],'#5b5451');}
 el(c,9,0,bee?4.5:3.3,bee?4:3,bee?'#746743':'#6a648c','#4d5155');eye(c,11,-1,1.2);
 for(const side of [-1,1]){line(c,[[10,side*2],[15,side*8]],'#5d6160',1);for(let j=0;j<2;j++)line(c,[[-3+j*5,side*3],[-5+j*5,side*8]],'#5d6160',1);}
 if(e.action==='pollinating'){for(let j=0;j<3;j++){const f=(p*.13+j/3)%1;el(c,-5-j*4,-9-f*10,1.1,1.1,'#f9df80');}}
}
function tiger(c,e,p,m){
 const coat=['#cc8e4d','#c5a06a','#d7dbd3'][level(e,'coat')],dark='#675445';
 fourLegs(c,p,m,{length:33,spread:19,coat,dark,width:7});
 c.strokeStyle=dark;c.lineWidth=6;c.beginPath();c.moveTo(-26,2);c.bezierCurveTo(-45,4,-47,-11,-58,-5+Math.sin(p)*6);c.stroke();c.strokeStyle=coat;c.lineWidth=4;c.stroke();
 el(c,-3,0,34,16,coat,dark);el(c,22,0,18,15,coat,dark);el(c,33,0,10,9,'#efdbb2',dark);for(const side of [-1,1]){el(c,20,side*13,6,6,dark);el(c,21,side*13,3,3,'#e5c697');eye(c,29,side*7,3);for(let j=0;j<4;j++)poly(c,[[-23+j*11,side*14],[-17+j*11,side*4],[-13+j*11,side*14]],'#685442');line(c,[[26,side*11],[30,side*13]],dark,2);}
 el(c,40,0,3,3,'#6e514a');for(const side of [-1,1])for(let j=0;j<2;j++)line(c,[[34,side*(3+j*2)],[45,side*(7+j*2)]],'#efe3c3',1);
}
function thornback(c,e,p,m){
 const coat=['#989b66','#7b9f79','#aebcb4'][level(e,'coat')],dark='#526858';
 fourLegs(c,p,m,{length:25,spread:18,coat,dark,width:6});
 poly(c,[[-23,-5],[-42,-2],[-48,3],[-24,7]],coat,dark);el(c,0,0,29,19,coat,dark);for(let j=0;j<5;j++){const x=-21+j*10;poly(c,[[x-6,-10],[x,-15],[x+6,-10],[x+6,8],[x,13],[x-6,8]],'#6c8370','#4c675b');}
 for(const side of [-1,1])for(let j=0;j<6;j++){const x=-24+j*9,h=10+(j%2)*5;poly(c,[[x-4,side*12],[x,side*(17+h)],[x+5,side*12]],'#e5d69d','#817a52');}
 el(c,28,0,12,9,'#adba80',dark);eye(c,33,-4,2.8);el(c,39,1,2,2,'#4d6058');
}
function gloamhound(c,e,p,m){
 const coat=['#786b94','#647c91','#b3c2d1'][level(e,'coat')],dark='#454c70',mark='#a1e0d2';
 fourLegs(c,p,m,{length:29,spread:25,coat,dark,width:4});
 c.strokeStyle=dark;c.lineWidth=7;c.beginPath();c.moveTo(-24,0);c.bezierCurveTo(-43,-15,-52,17,-60,Math.sin(p)*6);c.stroke();c.strokeStyle=mark;c.lineWidth=3;c.stroke();
 el(c,-2,0,31,12,coat,dark);el(c,19,0,17,11,coat,dark);poly(c,[[25,-8],[44,0],[25,8]],'#9f9fb6',dark);el(c,44,0,3,2.8,'#3d4b5e');
 for(const side of [-1,1]){poly(c,[[15,side*6],[4,side*28],[25,side*14]],coat,dark);line(c,[[12,side*13],[9,side*22]],mark,2);eye(c,28,side*6,2.5,'#437f7e');for(let j=0;j<3;j++)el(c,-15+j*10,side*(5+j%2),2.6,1.8,mark);}
 line(c,[[-21,0],[-8,-3],[1,1],[13,-2]],'#a2d8cd',2);
}
function glowtoad(c,e,p,m){
 const glow=e.flashTime>0||e.action==='flashing',pulse=glow?.65: .18+(Math.sin(p*.45)+1)*.06,coat=['#83a49a','#72a38d','#b7d2d1'][level(e,'coat')];
 c.save();c.globalAlpha*=pulse;el(c,0,0,glow?34:23,glow?27:18,'#b9e4ae');c.restore();
 for(const side of [-1,1]){el(c,-8,side*12,11,5,coat,'#50776d');poly(c,[[3,side*6],[13,side*15],[21,side*12],[14,side*6]],'#b1c7a1','#50776d');}
 el(c,0,0,16,12,coat,'#50776d');el(c,12,0,12,9,'#b6caa5','#50776d');for(const side of [-1,1]){el(c,16,side*7,5,4,'#e0ddb4','#50776d');eye(c,17,side*7,2.8,'#32615e');}
 for(let j=0;j<5;j++){const x=-11+j*5,y=Math.sin(j*3)*6;el(c,x,y,3,2.5,j%2?'#d3edb0':'#9edbce','#79ac91');el(c,x-1,y-.5,1,1,'#f0f7d0');}
}

function immature(c,e,p,growth){
 const progress=growth.ageFraction;
 if((e.type==='bee'||e.type==='butterfly')&&(growth.development==='larva'||growth.development==='pupa')){
  if(growth.development==='pupa'){
   // A distinct resting pupa/chrysalis sits between larva and winged adult.
   const butterfly=e.type==='butterfly';el(c,0,0,15,9,butterfly?'#91ad79':'#ceb98f','#6c7961');for(let j=0;j<4;j++)line(c,[[-9+j*6,-7],[-8+j*6,7]],'#6f805d',1);if(butterfly){line(c,[[-13,0],[-20,0]],'#8b8060',2);line(c,[[-20,-5],[-20,6]],'#8b8060',2);}return true;
  }
  const color=e.type==='butterfly'?'#98b777':'#dfd1ac';for(let j=0;j<6;j++){const x=-10+j*4,y=Math.sin(p*.35+j*.4)*1.2;el(c,x,y,4,5,color,'#788365');if(e.type==='butterfly'){el(c,x,y-2,1.2,1.2,'#d9dca1');line(c,[[x,y+3],[x+1,y+7]],'#6a7b5c',1);}}el(c,13,0,4.5,4.3,'#bba777','#71805e');el(c,15,-1,1,1,'#354b56');return true;
 }
 if(e.type==='glowtoad'&&growth.development==='tadpole'){
  const tailLength=37*(1-progress/METAMORPHOSIS_FRACTION);c.strokeStyle='#6f9b87';c.lineWidth=4;c.beginPath();c.moveTo(-4,0);c.bezierCurveTo(-tailLength*.4,7,-tailLength*.7,-9,-tailLength,Math.sin(p)*5);c.stroke();if(progress>.27)for(const side of [-1,1]){const leg=Math.min(1,(progress-.27)/.25);el(c,-3,side*10*leg,8*leg,4*leg,'#a9c29b','#597c6b');if(progress>.44)poly(c,[[7,side*5],[13,side*13],[18,side*11],[12,side*6]],'#a9c29b','#597c6b');}el(c,7,0,13,10,'#a9c29b','#597c6b');for(const side of [-1,1])eye(c,13,side*5,2.3);el(c,0,-3,2,2,'#cee8a5');return true;
 }
 return false;
}

export const WILDLIFE_RADII={monkey:34,songbird:23,parrot:30,deer:35,boar:33,butterfly:23,bee:18,tiger:39,owl:34,thornback:39,gloamhound:36,glowtoad:25};
export function drawWildlife(c,e,phase=0,moving=false,growth=growthProfile(e)){
 if(immature(c,e,phase,growth))return true;
 switch(e.type){case'monkey':monkey(c,e,phase,moving,growth);break;case'songbird':case'parrot':case'owl':bird(c,e,phase,moving,growth);break;case'deer':case'boar':ungulate(c,e,phase,moving,growth);break;case'butterfly':case'bee':pollinator(c,e,phase,moving);break;case'tiger':tiger(c,e,phase,moving);break;case'thornback':thornback(c,e,phase,moving);break;case'gloamhound':gloamhound(c,e,phase,moving);break;case'glowtoad':glowtoad(c,e,phase,moving);break;default:return false;}
 return true;
}
