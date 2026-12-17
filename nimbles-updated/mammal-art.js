import {morphology} from './morphology.js?v=20261217anatomy';
// Reuse the same local contours in habitat art, family portraits and the field guide.
// Only the head, tail and jointed legs transform as an animal moves.
const outlines = new Map();
const commands = {M:'moveTo', L:'lineTo', Q:'quadraticCurveTo', C:'bezierCurveTo', Z:'closePath'};

function shape(c, outline, fill, stroke, width=1.25) {
 let path = outlines.get(outline);
 if (!path) {
  // The command fallback also runs the art checks on Canvas implementations without Path2D.
  path = typeof Path2D === 'function' ? new Path2D(outline) :
   outline.match(/[MLQCZ][^MLQCZ]*/g).map(part => {
    const coords = part.slice(1).trim();
    return [commands[part[0]], coords ? coords.split(/[ ,]+/).map(Number) : []];
   });
  outlines.set(outline, path);
 }
 const native = !Array.isArray(path);
 if (!native) {
  c.beginPath();
  for (const [method, args] of path) c[method](...args);
 }
 if (fill) {c.fillStyle=fill; if(native)c.fill(path);else c.fill();}
 if (stroke) {
  c.strokeStyle=stroke; c.lineWidth=width;
  if(native)c.stroke(path);else c.stroke();
 }
}

function oval(c,x,y,rx,ry,fill,tilt=0) {
 c.beginPath();c.ellipse(x,y,rx,ry,tilt,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
function eye(c,x,y,r=1.6) {
 oval(c,x,y,r*1.18,r,'#292825');
 oval(c,x+r*.32,y-r*.32,r*.3,r*.3,'#fff5d8');
}
const level=(e,key)=>(e.genes?.[key]?.[0]||0)+(e.genes?.[key]?.[1]||0);

// The hock folds back on the hind limb. Far limbs stand higher and further
// apart from their near partners, so four legs can be read at classroom scale.
function legs(c, phase, moving, config, far, lift=0, legsGene=0, claws=0) {
 const {hip,shoulder,legLength,legWidth,hoof,paw,shadow,coat}=config;
 const color=far?shadow:coat;
 const pairs=config.sixFeet?3:2;
 for(let i=0;i<pairs;i++){
  const hind=i===0,step=moving?Math.sin(phase+i*(2*Math.PI/pairs)+(far?Math.PI:0)):0;
  const x=hip+(shoulder-hip)*i/(pairs-1)+(far?4:0),y=far?-1:3;
  const reach=legLength+(legsGene*1.4)-(far?3:0);
  const foot=x+(far?1:-1)+step*reach*.38;
  const ground=y+reach-Math.max(0,step)*3-lift;
  const knee=x+(hind?3:-1)+step*3;
  const hock=x+(hind?-4:0)+step*4;
  const w=legWidth;
  c.beginPath();c.moveTo(x-w,y-2);c.quadraticCurveTo(x-w*1.5,y+reach*.22,knee-w*.7,y+reach*.44);
  c.lineTo(hock-w*.48,y+reach*.69);c.lineTo(foot-w*.34,ground);
  c.lineTo(foot+w*.48,ground);c.lineTo(hock+w*.65,y+reach*.69);c.lineTo(knee+w*.68,y+reach*.45);
  c.quadraticCurveTo(x+w,y+reach*.25,x+w,y-2);c.closePath();
  c.fillStyle=color;c.fill();c.lineWidth=.7;c.strokeStyle=shadow;c.stroke();
  c.save();c.translate(foot,ground);
  if(hoof) {
   shape(c,'M -1.9 -1.8 L 1 -1.8 L 3.7 1.3 L 1.4 1.6 L .6 .5 L .5 1.7 L -2.2 1.5 Z','#423e39');
  } else {
   oval(c,.8,.4,paw,1.9,far?shadow:config.foot||coat);
   if(claws)shape(c,'M 2 .8 L 4.7 1.6 M 2.4 -.3 L 4.8 .2',null,'#ded2c1',.65);
  }
  c.restore();
 }
}

const DEER={hip:-17,shoulder:12,legLength:23,legWidth:2.7,hoof:true,shadow:'#79523e',coat:'#ae7953'};
const deerCoats=['#bc8151','#aa8862','#cbbdaf'];
const fawnSpots=[[-21,-5],[-15,-6],[-9,-6],[-3,-6],[1,-4],[-17,-2],[-11,-1],[-5,-2]];
function deer(c,e,p,m,g){
 const coat=deerCoats[level(e,'coat')],ink='#674b39',dark='#815b41',fawn=Math.max(0,1-g.ageFraction*1.55);
 const feeding=(e.eatTime||0)>0||(e.drinkTime||0)>0||e.action==='grazing'||e.action==='eating';
 const raised=e.action==='fleeing';
 const long=level(e,'legs');
 legs(c,p,m,DEER,true,0,long);
 // A little white flag distinguishes the deer even when the head is turned away.
 c.save();c.translate(-23,-4);c.rotate(raised?.31:-.32);
 shape(c,'M 0 0 Q -5 -5 -10 -6 Q -8 -1 -4 2 Q -1 3 0 0 Z','#faf2df',ink);
 shape(c,'M 0 0 Q -5 -5 -10 -6 Q -6 -6 -1 -3 Z',coat);c.restore();
 shape(c,'M -24 -5 C -22 -12 -14 -13 -4 -11 Q 4 -9 12 -12 Q 19 -11 19 -5 C 19 3 13 10 9 8 Q 4 6 -5 5 Q -13 7 -16 9 Q -22 9 -25 3 Q -27 -1 -24 -5 Z',coat,ink);
 shape(c,'M -23 -3 Q -24 3 -18 7 Q -14 8 -15 4 Q -20 2 -19 -2 Z','#e4c6a3');
 shape(c,'M -11 4 Q 1 5 11 2 Q 12 7 9 8 Q 1 5 -8 6 Z','#f0dcbd');
 if(fawn>0){
  c.save();c.globalAlpha*=fawn;
  for(const [x,y] of fawnSpots)oval(c,x,y,1.65,1.05,'#fff0ce',-.12);
  c.restore();
 }
 legs(c,p,m,DEER,false,0,long);
 // The feeding neck pivots at the shoulder, with the head, muzzle and rack attached.
 c.save();c.translate(10,-5);c.rotate(feeding?1.26+Math.sin(p)*.035:m?Math.sin(p)*.035:0);
 const neck=1+(morphology(e).neckFactor-1)*.48;
 c.save();c.scale(1,neck);
 shape(c,'M -3 -2 Q 3 -7 9 -19 Q 11 -23 14 -23 L 17 -18 Q 12 -11 10 -2 Q 7 6 0 10 L 1 3 Z',coat,ink);
 shape(c,'M 15 -17 Q 11 -9 10 -3 Q 8 3 4 5 Q 7 -3 9 -10 Z','#edd5ad');
 c.restore();c.translate(13,-21*neck);c.scale(1+fawn*.15,1+fawn*.15);
 const rack=e.sex==='M'?Math.max(0,Math.min(1,(g.ageFraction-.58)/.42)):0;
 if(rack){
  c.save();c.translate(-1,-3);c.scale(rack,rack);
  const shaft='M 1 2 Q -5 -3 -8 -11 Q -11 -17 -9 -23 M -6 -7 Q -3 -10 -3 -15 M -9 -15 Q -14 -16 -16 -21 M -9 -18 Q -6 -20 -5 -24';
  c.save();c.translate(4,-.5);c.scale(.72,.86);shape(c,shaft,null,'#987958',2.25);c.restore();
  shape(c,shaft,null,'#69503d',2.7);shape(c,shaft,null,'#d2b58e',1.25);c.restore();
 }
 shape(c,'M 0 -1 C -3 -8 -7 -13 -13 -12 Q -12 -6 -4 0 Z',coat,ink);
 shape(c,'M -2 -1 Q -6 -7 -10 -9 Q -8 -4 -4 -2 Z','#d5a58b');
 shape(c,'M 3 -2 Q 4 -10 9 -12 Q 11 -6 6 -1 Z',coat,ink);
 shape(c,'M -3 0 Q -2 -5 4 -5 Q 9 -4 12 0 L 20 3 Q 20 6 16 7 Q 8 8 3 5 Q -1 5 -3 0 Z',coat,ink);
 shape(c,'M 6 4 Q 11 6 18 4 Q 18 8 10 7 Z','#f9e7c8');
 oval(c,19,3.6,2.4,1.65,'#383732',.12);eye(c,6,-.9,1.55);c.restore();
}

const BOAR={hip:-16,shoulder:13,legLength:13,legWidth:4,hoof:true,shadow:'#5e4940',coat:'#775848'};
function boar(c,e,p,m,g){
 const coat=['#886853','#847461','#ada89d'][level(e,'coat')],ink='#51433b';
 legs(c,p,m,BOAR,true);
 shape(c,'M -22 -2 Q -33 -3 -33 -11 Q -34 -14 -36 -12',null,ink,1.8);
 oval(c,-35.7,-12.2,2.1,2.3,ink);
 shape(c,'M -25 -3 C -25 -10 -17 -14 -7 -15 L -9 -18 L -1 -16 L 2 -21 L 4 -17 L 9 -20 L 9 -16 L 16 -18 L 15 -14 Q 22 -13 27 -7 L 34 -1 L 40 0 L 39 7 L 31 8 L 19 4 Q 13 12 3 10 L -14 8 Q -27 7 -25 -3 Z',coat,ink,1.55);
 shape(c,'M -19 -6 Q -7 -15 10 -14 L 7 -10 L 0 -10 L -4 -7 L -7 -9 Z','#5e493e');
 legs(c,p,m,BOAR,false);
 if(g.ageFraction<.6){
  c.save();c.globalAlpha*=1-g.ageFraction/.6;
  shape(c,'M -21 -4 Q -13 -8 -5 -6 Q 0 -5 6 -7 M -19 .3 Q -10 -3 -5 -.3 Q -2 .8 2 -.8',null,'#ead4a6',1.8);
  c.restore();
 }
 shape(c,'M 14 -9 L 12 -20 Q 18 -19 22 -13 L 23 -8 Z',coat,ink);
 shape(c,'M 16 -16 L 20 -12 L 16 -11 Z','#bd927e');
 shape(c,'M 26 -5 Q 31 -2 37 -.6 L 38 5 L 30 5 Z','#aa8470');
 oval(c,39,2.8,3.4,4.5,'#c59782',-.1);
 oval(c,40.1,1.4,.8,1.25,'#664d43');oval(c,40.1,4.5,.8,1,'#664d43');
 eye(c,24,-5,1.8);
 const tusk=Math.max(0,(g.ageFraction-.38)/.62)*(e.sex==='F'?.63:1);
 if(tusk){c.save();c.translate(31,6);c.scale(tusk,tusk);
  shape(c,'M -1 0 Q 4 0 5 -7 Q 7 -1 4 2 Q 1 5 -1 2 Z','#fff0cd',ink,.85);c.restore();}
}

const FOX={hip:-14,shoulder:10,legLength:15,legWidth:2.8,paw:2.9,shadow:'#674130',coat:'#ad6238',foot:'#3f342f'};
const WOLF={hip:-18,shoulder:14,legLength:19,legWidth:3.6,paw:3.7,shadow:'#485052',coat:'#858782',foot:'#5d6261'};
const HOUND={hip:-18,shoulder:13,legLength:22,legWidth:2.8,paw:3.5,shadow:'#4e405e',coat:'#756283',foot:'#6e7d8b'};
const CAT={hip:-17,shoulder:13,legLength:16,legWidth:4.4,paw:4.2,shadow:'#785032',coat:'#bf793c',foot:'#e1af70'};
function canid(c,e,p,m,g){
 const fox=e.type==='fox',hound=e.type==='gloamhound',frame=fox?FOX:hound?HOUND:WOLF;
 const coat=(fox?['#cc7135','#bc945c','#d6d5c7']:hound?['#706386','#5e758a','#a5b5c5']:['#858986','#998f79','#c9ceca'])[level(e,'coat')];
 const ink=frame.shadow,cream=hound?'#c0bed0':fox?'#f7e2bd':'#c9c5af';
 const long=level(e,'legs'),claws=level(e,'claws'),pup=1-g.ageFraction;
 legs(c,p,m,frame,true,0,long,claws);
 c.save();c.translate(-18,-2);c.rotate(m?Math.sin(p)*.11:0);
 const tail=1+level(e,'tail')*.07;c.scale(tail,1);
 if(fox){
  shape(c,'M 2 -1 Q -7 -8 -19 -5 Q -28 -4 -34 -11 Q -31 2 -21 5 Q -12 10 -2 6 Z',coat,ink);
  shape(c,'M -20 -5 Q -28 -4 -34 -11 Q -32 -1 -24 3 L -20 4 L -22 1 L -17 1 Z','#f9eacb');
 }else if(hound){
  shape(c,'M 4 0 Q -6 7 -18 8 Q -29 8 -39 -1 Q -29 14 -17 13 Q -6 12 2 6 Z',coat,ink);
  shape(c,'M -18 10 Q -29 11 -35 4',null,'#90d9ce',2);
 }else{
  shape(c,'M 5 -1 Q -5 -3 -11 4 Q -21 12 -30 11 L -26 14 L -30 16 Q -14 18 -7 12 L -9 16 Q 3 11 6 4 Z',coat,ink);
  shape(c,'M -12 8 Q -18 13 -26 14',null,'#555d5c',2.5);
 }
 c.restore();
 shape(c,'M -22 -4 Q -21 -13 -9 -12 Q 4 -10 11 -13 Q 16 -16 22 -13 L 23 -1 Q 19 8 12 7 Q 3 3 -3 5 Q -11 10 -17 8 Q -24 5 -22 -4 Z',coat,ink,1.45);
 if(!fox){
  shape(c,'M -19 -7 Q -7 -13 4 -9 L 15 -12 L 7 -6 L 9 -5 L 2 -4 L 3 -2 L -3 -3 L -8 -1 L -9 -4 L -16 -3 Z',hound?'#535371':'#555f60');
 }
 const pattern=morphology(e).pattern;
 if(pattern){
  const markings=['','M -10 -5 L -9 -5 M -5 -1 L -4 -1 M 1 -4 L 2 -4','M -11 -8 L -7 0 M -5 -8 L -2 -2 M 2 -9 L 4 -4','M -12 -7 Q -2 0 5 -8','M -10 -3 Q -11 -8 -6 -6 M -3 -1 Q 0 -6 2 -3'][pattern];
  c.save();c.globalAlpha*=.52;
  shape(c,markings,null,hound?'#9de0df':fox?'#ffd7a0':'#c5c7c2',pattern===3?5:2.1);c.restore();
 }
 legs(c,p,m,frame,false,0,long,claws);
 c.save();c.translate(12,-6);c.rotate((e.eatTime||e.drinkTime)>.05?.29:m?Math.sin(p)*.035:0);
 c.scale(1+pup*.13,1+pup*.13);
 const ears=level(e,'ears'),fur=level(e,'fur');
 c.save();c.translate(5,-6);c.scale(hound?1.32:1,(hound?1.85:1)*(1+ears*.1));
 shape(c,'M -2 1 L -3 -12 Q 2 -10 6 -3 L 10 -11 L 12 1 Z',coat,ink);
 if(hound)shape(c,'M -1 -9 L 1 -4 M 8 -5 L 10 -8',null,'#94dbcf',1);
 shape(c,'M -.8 -7 L 3 -2 L -.2 -2 Z',fox?'#573d36':'#625b5c');c.restore();
 if(!fox){
  c.save();c.translate(-6,-2);c.scale(1+fur*.1,1+fur*.08);
  shape(c,'M -2 -3 L 4 -8 L 18 -7 L 17 4 L 12 11 L 9 8 L 7 13 L 1 8 L 2 12 L -3 6 L -7 7 L -3 1 L -6 1 Z',coat,ink);
  c.restore();
 }
 shape(c,fox?'M 1 -5 Q 6 -10 12 -7 L 17 -4 L 26 -1 L 23 2 L 15 4 L 10 7 L 9 5 L 5 9 L 4 6 L -1 7 L 1 3 L -3 2 Z':'M 1 -4 Q 6 -10 13 -8 L 18 -3 L 27 -2 L 27 3 L 22 5 L 13 5 L 9 9 L 3 7 L -1 9 Z',coat,ink);
 shape(c,'M 3 1 Q 9 4 14 1 L 23 1 L 21 3 L 13 4 L 8 8 L 8 5 L 3 6 Z',cream);
 oval(c,fox?25:26,fox?-1:-.7,2.35,1.7,hound?'#453f57':'#36383a');eye(c,13,-3.7,1.5+pup*.35);
 if(hound){
  shape(c,'M 11 -5 L 15 -5',null,'#a5f0d6',1.75);
  shape(c,'M -26 -1 L -20 -4 L -15 -1 L -9 -3',null,'#94dace',1.9);
 }
 c.restore();
}

function tiger(c,e,p,m,g){
 const coat=['#d48b3e','#c4a066','#d8d9cf'][level(e,'coat')],ink='#513e33',mark='#493c32';
 legs(c,p,m,CAT,true,0,level(e,'legs'),level(e,'claws'));
 c.save();c.translate(-22,-1);c.rotate(Math.sin(p*.7)*.12);c.scale(1+level(e,'tail')*.08,1);
 const tail='M 3 0 Q -7 7 -15 7 Q -27 8 -30 -3 Q -31 -9 -35 -8';
 shape(c,tail,null,ink,5.8);shape(c,tail,null,coat,4.1);
 shape(c,'M -8 4 L -7 9 M -18 5 L -17 10 M -27 1 L -31 3 M -31 -5 L -35 -8',null,mark,2.7);c.restore();
 shape(c,'M -25 -4 C -21 -15 -11 -14 -4 -12 Q 4 -11 10 -14 Q 20 -16 23 -6 Q 24 2 16 7 Q 8 8 -2 6 Q -15 11 -21 8 Q -26 4 -25 -4 Z',coat,ink,1.4);
 shape(c,'M -18 4 Q -4 7 8 3 Q 12 2 15 3 Q 8 9 -2 7 Q -15 10 -18 6 Z','#f6d6ac');
 shape(c,'M -21 -9 L -17 -5 L -16 1 L -13 -4 L -16 -11 Z M -9 -12 Q -6 -8 -9 -3 L -3 -8 L -4 -12 Z M 2 -11 L 7 -5 L 6 1 Q 11 -4 10 -12 Z M 13 -13 L 18 -6 L 19 -10 Z',mark);
 legs(c,p,m,CAT,false,0,level(e,'legs'),level(e,'claws'));
 c.save();c.translate(23,-6);c.rotate(e.eatTime>0?.22:0);c.scale(1+(1-g.ageFraction)*.14,1+(1-g.ageFraction)*.14);
 oval(c,-4,-8,4,4.8,mark,-.35);oval(c,5,-9,4,4.2,mark,.25);
 oval(c,-4,-8,1.7,2,'#eac8a8');oval(c,5,-9,1.8,1.8,'#eac8a8');
 shape(c,'M -10 -2 Q -11 -10 -2 -10 Q 6 -12 10 -5 L 15 -1 L 18 1 L 16 5 L 12 6 L 9 7 L 3 9 L 3 7 L -5 9 L -4 7 L -12 6 L -9 2 Z',coat,ink);
 shape(c,'M -9 -3 L -2 0 L -7 0 L -3 4 L -10 3 Z M 0 -9 L 6 -8 L 2 -5 Z M 8 -6 L 12 -4 L 8 -3 Z',mark);
 shape(c,'M 0 2 Q 4 3 7 1 L 13 0 Q 18 1 17 4 L 13 6 L 8 5 L 3 8 L 3 5 L -1 5 Z','#fae7c8');
 oval(c,15,.9,2.6,1.55,'#83594a');eye(c,7,-2.5,1.65);
 shape(c,'M 10 3 L 21 4 M 8 5 L 18 8',null,'#6b594d',.65);c.restore();
}

const MONKEY={hip:-11,shoulder:9,legLength:14,legWidth:3,paw:3,shadow:'#695040',coat:'#9c744c'};
function monkey(c,e,p,m,g){
 const coat=['#a4784a','#968267','#c3bda4'][level(e,'coat')],ink='#634836';
 const climb=e.action==='climbing',stride=m?Math.sin(p):0;
 c.save();c.rotate(climb?-.18:0);
 const curl='M -13 1 C -25 12 -41 12 -44 -1 C -48 -15 -32 -24 -27 -15 Q -24 -7 -32 -8';
 shape(c,curl,null,ink,5.8);shape(c,curl,null,coat,4.1);
 legs(c,p,m,MONKEY,true);
 shape(c,'M -18 -6 Q -13 -15 -1 -12 Q 8 -15 16 -7 L 13 6 Q 7 11 -1 7 L -7 9 Q -16 10 -19 4 Q -20 -2 -18 -6 Z',coat,ink);
 legs(c,p,m,MONKEY,false);
 c.save();c.translate(8,-3);c.rotate((climb?-.7:0)+stride*.21);
 const arm='M 0 0 Q -1 8 4 13 L 15 16';shape(c,arm,null,ink,5.2);shape(c,arm,null,coat,3.7);
 oval(c,15,15,3.8,2.2,'#c3a17c',-.2);
 shape(c,'M 15 15 L 20 14 M 15 16 L 20 16',null,ink,.85);c.restore();
 c.save();c.translate(16,-7);c.scale(1+(1-g.ageFraction)*.12,1+(1-g.ageFraction)*.12);
 oval(c,-4,-1,5.6,6,ink);oval(c,-4,-1,4.1,4.6,'#cc9d74');
 shape(c,'M -5 -3 Q -4 -13 4 -15 Q 8 -16 10 -13 Q 19 -13 20 -5 L 17 1 Q 16 9 9 10 Q 1 10 -1 5 L -3 7 Z',coat,ink);
 shape(c,'M 0 -5 Q 3 -10 8 -7 Q 12 -10 16 -5 Q 18 -2 14 1 Q 21 1 20 5 Q 19 10 10 9 Q 2 10 1 5 L 3 2 Q -1 .5 0 -5 Z','#e0bd90',ink,.85);
 eye(c,5,-3,1.5);eye(c,12,-4,1.4);oval(c,15,2,1.9,1.35,ink);
 shape(c,'M 12 6 Q 16 7 18 5',null,ink,.75);c.restore();
 if(e.eatTime>0){oval(c,22,11,3.6,3.4,'#dd934d');shape(c,'M 21 8 L 23 6',null,'#658651',1.5);}
 c.restore();
}

const SHELL={sixFeet:true,hip:-15,shoulder:11,legLength:10,legWidth:3.7,paw:3.8,shadow:'#52624f',coat:'#8c9a72'};
function thornback(c,e,p,m){
 const coat=['#89996a','#81a17d','#afbcac'][level(e,'coat')],ink='#4b6557';
 legs(c,p,m,SHELL,true);
 shape(c,'M -21 -4 Q -31 -1 -46 8 Q -32 9 -19 4 Z',coat,ink);
 shape(c,'M -27 0 Q -21 -23 -4 -21 Q 14 -21 22 -4 L 20 4 Q -9 13 -26 5 Z',coat,ink,1.6);
 for(let j=0;j<5;j++){
  c.save();c.translate(-17+j*7,-9-Math.sin(j*Math.PI/4)*6);
  shape(c,'M -2 2 L -4 -11 L 0 -8 L 3 -2 L 5 3 L 1 7 Z','#e1ce97',ink,.9);
  shape(c,'M -4 6 L 0 11 L -1 15 M 0 11 L 5 8',null,ink,1.2);c.restore();
 }
 legs(c,p,m,SHELL,false);
 shape(c,'M 16 -5 Q 24 -12 32 -7 L 41 -.5 L 38 4 L 25 5 L 19 4 Z',coat,ink);
 eye(c,29,-4,1.7);oval(c,38.5,.2,1.35,.9,ink);
}

const painters={deer,boar,fox:canid,wolf:canid,gloamhound:canid,tiger,monkey,thornback};
export function drawMammal(c,e,phase,moving,growth) {
 const paint=painters[e.type];
 if(!paint)return false;
 paint(c,e,phase,moving,growth);
 return true;
}
