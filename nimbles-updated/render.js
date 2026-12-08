import {camouflageStrength} from './ecology.js?v=20261208growth';
import {isExplored,visibleToColony} from './expedition.js?v=20261208growth';
import {traitStats,growthProfile,lifeStageLabel,METAMORPHOSIS_FRACTION} from './evolution.js?v=20261208growth';
import {ANIMALS,PLANTS,TREE_TYPES} from './data.js?v=20261208growth';
import {drawWildlife,WILDLIFE_RADII} from './wildlife-art.js?v=20261208growth';
import {drawPlant,drawTree} from './flora-art.js?v=20261203pages';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const trait = (e, k) => Array.isArray(e.genes?.[k]) ? clamp(Number(e.genes[k][0]) + Number(e.genes[k][1]), 0, 2) : 0;
// Trunk lengths exclude tails, horns and wings. One modeled centimetre is 1.45
// world units, so all animals share the same ruler instead of arbitrary sprites.
const ART_LENGTHS={nimble:53,fox:70,wolf:80,rabbit:47,hawk:37,snake:75,croc:81,beetle:23,grasshopper:28,fish:26,frog:30,monkey:59,songbird:43,parrot:44,deer:72,boar:73,butterfly:25,bee:25,tiger:78,owl:55,thornback:70,gloamhound:78,glowtoad:45};
const WORLD_UNITS_PER_CM=1.45;
const bodyScale = (e,growth=growthProfile(e)) => growth.bodyLengthCm*WORLD_UNITS_PER_CM/(ART_LENGTHS[e.type]||53);
const mix = (a,b,f) => { const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);return '#'+[16,8,0].map(k=>Math.round(((x>>k)&255)*(1-f)+((y>>k)&255)*f).toString(16).padStart(2,'0')).join(''); };
function heart(c,x,y,size,color,broken=false){c.save();c.translate(x,y);c.scale(size/12,size/12);c.fillStyle=color;c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-19,-3,-10,-15,0,-6);c.bezierCurveTo(10,-15,19,-3,0,8);c.fill();if(broken){c.strokeStyle='#fff6e6';c.lineWidth=2;c.beginPath();c.moveTo(1,-8);c.lineTo(-3,-2);c.lineTo(2,1);c.lineTo(-2,7);c.stroke();}c.restore();}
function seasonalPalette(s){const h=s.habitat||{},season=s.season?.index??0,desert=(h.temp??20)>=31,snow=(h.temp??20)<0;const blend=desert?.16:snow?.25:.46;const t=[{ground:'#b0c684',grass:'#6d925c',leaf:'#80a35d',leaf2:'#a5bb72',water:'#76b8bd'}, {ground:'#8eac70',grass:'#4d7952',leaf:'#5e854c',leaf2:'#89a761',water:'#65a8b3'}, {ground:'#c1ac79',grass:'#96854f',leaf:'#be7448',leaf2:'#deaa60',water:'#84a7ae'}, {ground:'#e1e6dd',grass:'#b2c1b6',leaf:'#a8bcb2',leaf2:'#e4e9dc',water:'#a2c6ce'}][season];return {...t,season,desert,snow,ground:mix(h.ground||'#8ca773',t.ground,season===3&&!desert?.72:blend),grass:mix(h.grass||'#577752',t.grass,.55),water:mix(h.water||'#6da4b4',t.water,.5)};}
const predators = new Set(Object.keys(ANIMALS).filter(type=>ANIMALS[type].role==='predator'));
const names = Object.fromEntries(Object.entries(ANIMALS).map(([type,spec])=>[type,spec.name]));
function rng(seed) { let a = (Number(seed) || 17) >>> 0; return () => { a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ellipse(c,x,y,rx,ry,fill,stroke) { c.beginPath(); c.ellipse(x,y,rx,ry,0,0,TAU); if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.strokeStyle=stroke;c.stroke();} }
function path(c, pts, fill, stroke, close=true) {c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}

export class Renderer {
  constructor(canvas) {
    this.canvas=canvas; this.ctx=canvas.getContext('2d',{alpha:false}); this.cache=null; this.cacheKey=''; this.w=1;this.h=1;this.dpr=1;
    this.options={};this.t=0;this.positionsMap=new Map();this.liveObjects=[];this.seenIds=new Set();this.staticObjects=[];this.berrySprites=new Map();this.nimbleBodies=new Map();this.objectWorld=null;this.palette=null;this.paletteKey='';this.floraOptions={};this.plantView={};this.resize(); this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);
  }
  resize(){const b=this.canvas.getBoundingClientRect();this.w=Math.max(1,b.width);this.h=Math.max(1,b.height);this.dpr=Math.min(window.devicePixelRatio||1,this.options.quality==='low'?1:1.25);this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);}
  screenToWorld(clientX,clientY,camera){const b=this.canvas.getBoundingClientRect();return{x:(clientX-b.left-this.w/2)/camera.zoom+camera.x,y:(clientY-b.top-this.h/2)/camera.zoom+camera.y};}
  worldToScreen(x,y,camera){return{x:(x-camera.x)*camera.zoom+this.w/2,y:(y-camera.y)*camera.zoom+this.h/2};}
  visible(x,y,r=90){return x+r>this.left&&x-r<this.right&&y+r>this.top&&y-r<this.bottom;}
  terrain(s){
    const w=s.world,h=s.habitat||{},paletteKey=[h.name,h.temp,s.season?.index||0].join(':');if(this.paletteKey!==paletteKey){this.paletteKey=paletteKey;this.palette=seasonalPalette(s);this.berrySprites.clear();}const pal=this.palette;
    if(this.objectWorld!==w){this.objectWorld=w;this.nimbleBodies.clear();this.staticObjects=[];for(const [kind,list] of [['rock',w.rocks],['bush',w.bushes],['shelter',w.shelters],['tree',w.trees]])for(const o of list||[])this.staticObjects.push({y:o.y+(kind==='tree'||kind==='bush'&&PLANTS[o.kind]?.tree?15:0),kind,o});this.staticObjects.sort((a,b)=>a.y-b.y);}
    const key=[w.seed,h.name,w.w,w.h,pal.season].join(':');if(key===this.cacheKey)return;this.cacheKey=key;
    const resolution=Math.min(.6,2300/Math.max(w.w,w.h));const cv=document.createElement('canvas');cv.width=Math.ceil(w.w*resolution);cv.height=Math.ceil(w.h*resolution);const c=cv.getContext('2d');c.scale(resolution,resolution);const rand=rng(w.seed),snow=pal.snow||pal.season===3&&!pal.desert,desert=pal.desert;
    c.fillStyle=pal.ground;c.fillRect(0,0,w.w,w.h);
    for(let i=0;i<85;i++){c.globalAlpha=.025+rand()*.04;ellipse(c,rand()*w.w,rand()*w.h,65+rand()*170,35+rand()*100,rand()>.55?'#214d39':'#fff8cf');}c.globalAlpha=1;
    c.lineCap='round';c.strokeStyle=desert?'#c1a87d':snow?'#d2ddd9':mix(pal.ground,'#e1d0a5',.3);c.lineWidth=68;c.beginPath();c.moveTo(0,w.h*.55);c.bezierCurveTo(w.w*.23,w.h*.4,w.w*.4,w.h*.8,w.w*.7,w.h*.48);c.bezierCurveTo(w.w*.86,w.h*.3,w.w*.9,w.h*.6,w.w,w.h*.52);c.stroke();
    for(let i=0;i<2300;i++){const x=rand()*w.w,y=rand()*w.h,r=rand();c.globalAlpha=.16+rand()*.22;c.strokeStyle=pal.grass;c.lineWidth=1.5;c.beginPath();c.moveTo(x-3,y+3);c.lineTo(x-1,y-2-rand()*4);c.moveTo(x,y+3);c.lineTo(x+2,y-1-rand()*5);c.stroke();if(pal.season===0&&!desert&&r<.095){c.globalAlpha=.7;const color=['#f6e5b2','#edc3c4','#f9f2d2'][i%3];ellipse(c,x,y,3,2.8,color);ellipse(c,x,y,1,1,'#dbad55');}if(pal.season===2&&r<.06){c.globalAlpha=.5;ellipse(c,x,y,4,2,['#bb6e43','#dbac5b','#9b794c'][i%3]);}}c.globalAlpha=1;
    for(const p of w.ponds||[]){
      ellipse(c,p.x+3,p.y+5,p.rx+21,p.ry+18,mix(pal.ground,'#657d68',.25));ellipse(c,p.x,p.y,p.rx+12,p.ry+12,desert?'#d4c39c':mix(pal.ground,'#e0d9ae',.35));ellipse(c,p.x,p.y,p.rx,p.ry,pal.water);
      c.save();c.beginPath();c.ellipse(p.x,p.y,p.rx,p.ry,0,0,TAU);c.clip();for(let j=0;j<9;j++){c.strokeStyle=j%2?'#d4e6dc':'#4a8f9c';c.globalAlpha=.13;c.lineWidth=3;c.beginPath();c.moveTo(p.x-p.rx,p.y-p.ry+j*p.ry/4);c.bezierCurveTo(p.x-p.rx*.5,p.y-p.ry+j*p.ry/4+12,p.x+p.rx*.5,p.y-p.ry+j*p.ry/4-12,p.x+p.rx,p.y-p.ry+j*p.ry/4);c.stroke();}
      if(snow){c.globalAlpha=.37;ellipse(c,p.x-p.rx*.22,p.y-p.ry*.14,p.rx*.86,p.ry*.8,'#e4f1ea');c.globalAlpha=.45;c.strokeStyle='#f6faf1';c.lineWidth=2;path(c,[[p.x-p.rx*.6,p.y],[p.x-p.rx*.16,p.y+p.ry*.2],[p.x+p.rx*.1,p.y-p.ry*.3]],null,'#f6faf1',false);}c.restore();c.globalAlpha=1;
      for(let j=0;j<26;j++){const a=rand()*TAU,x=p.x+Math.cos(a)*(p.rx+10),y=p.y+Math.sin(a)*(p.ry+8);c.strokeStyle=snow?'#a5b8a9':pal.season===2?'#8c8956':'#637e4d';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y-12-rand()*9);c.moveTo(x,y);c.lineTo(x+3,y-15);c.stroke();if(j%5===0){c.fillStyle='#817452';c.fillRect(x-4,y-24,3,9);}}
    }
    for(let i=0;i<18;i++){const x=rand()*w.w,y=rand()*w.h;c.strokeStyle='#8e8569';c.lineWidth=7;c.beginPath();c.moveTo(x,y);c.lineTo(x+18,y-4);c.stroke();c.strokeStyle='#baaa8d';c.lineWidth=2;c.stroke();}
    for(let i=0;i<24;i++){const x=i*w.w/23,y=14+rand()*50;path(c,[[x-90,y+40],[x-20,y-20-rand()*80],[x+70,y+50]],snow?'#b3c2bf':mix(pal.ground,'#73886b',.35));path(c,[[x-48,y+14],[x-20,y-20-rand()*40],[x+9,y+15]],snow?'#eff2e9':mix(pal.ground,'#dedbb6',.35));}this.cache=cv;
  }
  visualRecord(e){
    let rec=this.positionsMap.get(e.id);
    if(!rec){const pose=Object.create(e);pose.x=e.x;pose.y=e.y;pose.angle=e.angle||0;rec={entity:e,pose,growth:{},growthAge:NaN,growthGenes:null,record:{y:e.y,kind:'animal',o:pose}};this.positionsMap.set(e.id,rec);}
    if(rec.entity!==e&&rec.pose!==e){rec.entity=e;Object.setPrototypeOf(rec.pose,e);rec.growthAge=NaN;}
    return rec;
  }
  profileFor(e){
    const rec=this.visualRecord(e);if(rec.growthAge!==e.age||rec.growthGenes!==e.genes){growthProfile(e,rec.growth);rec.growthAge=e.age;rec.growthGenes=e.genes;}return rec.growth;
  }
  position(e,options){
    const rec=this.visualRecord(e),p=rec.pose,dt=clamp(options.frameDt||1/60,1/240,.08),snap=options.reducedMotion||Math.hypot(e.x-p.x,e.y-p.y)>170;
    const f=snap?1:1-Math.exp(-34*dt);p.x+=(e.x-p.x)*f;p.y+=(e.y-p.y)*f;let da=(e.angle||0)-p.angle;da=Math.atan2(Math.sin(da),Math.cos(da));p.angle+=da*f;
    return p;
  }
  draw(s,camera,selectedId,options={}){
    if(!s?.world)return;this.simState=s;this.ponds=s.world.ponds||[];this.options=options;const desiredDpr=Math.min(window.devicePixelRatio||1,options.quality==='low'?1:1.25);if(this.dpr!==desiredDpr)this.resize();this.terrain(s);const c=this.ctx,t=s.time||0,z=camera.zoom||.65;this.t=options.reducedMotion?0:t;
    c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle='#345570';c.fillRect(0,0,this.w,this.h);this.left=camera.x-this.w/2/z;this.right=camera.x+this.w/2/z;this.top=camera.y-this.h/2/z;this.bottom=camera.y+this.h/2/z;
    c.save();c.translate(this.w/2,this.h/2);c.scale(z,z);c.translate(-camera.x,-camera.y);c.drawImage(this.cache,0,0,s.world.w,s.world.h);
    const winter=this.palette.season===3||this.palette.snow;
    // Resources change independently of the cached ground: only a few ellipses per pond.
    for(const p of s.world.ponds||[]){
      if(!this.visible(p.x,p.y,Math.max(p.rx,p.ry))||!this.explored(s,p.x,p.y))continue;
      const fullness=clamp((p.water??p.waterCapacity??100)/Math.max(1,p.waterCapacity??100),0,1),wet=Math.sqrt(fullness);
      if(fullness<.94){c.save();c.fillStyle=this.palette.desert?'#bda875':'#9ca17b';c.globalAlpha=.8;c.beginPath();c.ellipse(p.x,p.y,p.rx,p.ry,0,0,TAU);c.ellipse(p.x,p.y,p.rx*wet,p.ry*wet,0,0,TAU,true);c.fill('evenodd');c.globalAlpha=.7;c.lineWidth=1.5;ellipse(c,p.x,p.y,p.rx*wet,p.ry*wet,null,'#d8dbc0');c.restore();}
      if(!winter&&fullness>.01){const count=this.options.quality==='low'?1:3;for(let j=0;j<count;j++){const phase=(this.t*.22+j*.31)%1;c.globalAlpha=(1-phase)*.22;c.lineWidth=1.4;ellipse(c,p.x+Math.sin(j*7)*p.rx*.5*wet,p.y+Math.cos(j*5)*p.ry*.5*wet,7+phase*23,2+phase*7,null,'#daeee0');}c.globalAlpha=1;}
      if(fullness<.22){c.save();c.font='bold 12px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#ede5c5';c.fillStyle='#8d4d3b';const label=fullness<.01?'DRY POND':'LOW WATER';c.strokeText(label,p.x,p.y+p.ry*.6);c.fillText(label,p.x,p.y+p.ry*.6);c.restore();}
    }
    const live=this.liveObjects,ids=this.seenIds;live.length=0;ids.clear();
    for(const e of s.entities||[]){
      ids.add(e.id);if(!this.visible(e.x,e.y,110)||!this.inSight(s,e.x,e.y))continue;
      const rec=this.visualRecord(e).record;
      if(e.hp<=0){if(s.time-(e.deathAt??s.time)<5){rec.y=e.y;rec.kind='fallen';rec.o=e;live.push(rec);}continue;}
      const v=this.position(e,options);rec.y=v.y;rec.kind='animal';rec.o=v;live.push(rec);
      if((e.type==='hawk'||e.type==='owl')&&['warning','swooping'].includes(e.action)&&e.target&&Number.isFinite(e.target.x)&&Number.isFinite(e.target.y)&&this.visible(e.target.x,e.target.y,110)&&this.inSight(s,e.target.x,e.target.y))this.hawkWarning(c,e,e.target,z);
    }
    for(const id of this.positionsMap.keys())if(!ids.has(id))this.positionsMap.delete(id);
    live.sort((a,b)=>a.y-b.y);let a=0,b=0;const fixed=this.staticObjects;
    while(a<fixed.length||b<live.length){let ob;if(b>=live.length||a<fixed.length&&fixed[a].y<=live[b].y)ob=fixed[a++];else ob=live[b++];if(ob.kind==='animal')this.animal(c,ob.o,ob.o.id===selectedId,z);else if(ob.kind==='fallen')this.fallen(c,ob.o,z);else if(this.visible(ob.o.x,ob.o.y,(ob.o.r||40)+90)&&this.explored(s,ob.o.x,ob.o.y))this[ob.kind](c,ob.o,s);}
    for(const landmark of s.expedition?.landmarks||[])if(this.visible(landmark.x,landmark.y,100)&&this.explored(s,landmark.x,landmark.y))this.landmark(c,landmark,(s.expedition.discovered||[]).includes(landmark.id),z);

    if(s.beacon&&this.explored(s,s.beacon.x,s.beacon.y)){const q=s.beacon;c.save();c.translate(q.x,q.y);c.lineWidth=2.5/z;c.setLineDash([5/z,7/z]);ellipse(c,0,0,30,19,null,'#4f91da');c.setLineDash([]);c.strokeStyle='#365779';c.lineWidth=3;c.beginPath();c.moveTo(0,5);c.lineTo(0,-45);c.stroke();path(c,[[0,-45],[23,-38],[0,-29]],'#f2cb57','#91722e');c.restore();}
    const effects=s.effects||[];for(let effectIndex=Math.max(0,effects.length-24);effectIndex<effects.length;effectIndex++){const e=effects[effectIndex];if(!this.visible(e.x,e.y,100)||!this.inSight(s,e.x,e.y))continue;c.save();c.globalAlpha=clamp(e.life,0,1);c.fillStyle=e.color||'#fff0bb';c.strokeStyle='#304a5a';c.lineWidth=3;c.font='bold 15px system-ui';c.textAlign='center';c.strokeText(e.text||'',e.x,e.y);c.fillText(e.text||'',e.x,e.y);c.restore();}
    this.worldWeather(c,s,options);this.fog(c,s,z);c.restore();this.screenWeather(c,s,options);this.drawScale(c,z);
  }
  explored(s,x,y){return !s.exploration||isExplored(s,x,y);}
  inSight(s,x,y){return !s.exploration||visibleToColony(s,x,y);}
  fog(c,s,z){
    const fog=s.exploration;if(!fog?.cells||!fog.cols||!fog.rows)return;
    const cell=fog.cellSize||200,startX=Math.max(0,Math.floor(this.left/cell)),endX=Math.min(fog.cols-1,Math.floor(this.right/cell)),startY=Math.max(0,Math.floor(this.top/cell)),endY=Math.min(fog.rows-1,Math.floor(this.bottom/cell));
    c.save();
    for(let y=startY;y<=endY;y++)for(let x=startX;x<=endX;x++){
      const i=y*fog.cols+x,known=fog.cells[i]===1;if(known&&fog.visible?.[i]===1)continue;
      c.fillStyle=known?'rgba(17,36,62,.48)':'#152b48';c.fillRect(x*cell,y*cell,cell+1/z,cell+1/z);
      if(!known&&this.options.quality!=='low'&&z>.5&&(x+y)%4===0){c.fillStyle='#7187a52d';ellipse(c,x*cell+cell*.5,y*cell+cell*.5,cell*.22,cell*.08,c.fillStyle);}
    }
    const centerX=(this.left+this.right)/2,centerY=(this.top+this.bottom)/2;
    if(!this.explored(s,centerX,centerY)&&z>.4){c.font=`600 ${14/z}px system-ui`;c.textAlign='center';c.fillStyle='#b9cce4';c.fillText('Unexplored · send a Nimble to discover this area',centerX,centerY);}
    c.restore();
  }
  landmark(c,p,found,z){
    c.save();c.translate(p.x,p.y);c.lineWidth=2/z;const color=found?'#edc94d':'#91bdf0';
    ellipse(c,0,7,38,23,'#26475c15',color);c.lineWidth=2;c.lineCap='round';
    if(p.kind==='spring'){path(c,[[0,-33],[-14,-8],[-12,3],[0,10],[12,3],[14,-8]],'#68bed4','#3a819f');ellipse(c,-3,-6,5,9,'#ddf6ed');}
    else if(p.kind==='grove'){for(const [x,y] of [[-12,-7],[8,-16],[17,-2]]){c.strokeStyle='#80634b';c.lineWidth=4;c.beginPath();c.moveTo(x,12);c.lineTo(x,y);c.stroke();ellipse(c,x,y,14,13,'#67975d','#426c54');}for(let j=0;j<5;j++)ellipse(c,-22+j*11,9,3,3,j%2?'#eac36d':'#e8b1ba');}
    else if(p.kind==='refuge'){path(c,[[-28,10],[-23,-12],[-2,-30],[24,-15],[30,10]],'#a5ac9c','#626e66');ellipse(c,1,5,17,13,'#304c47');}
    else if(p.kind==='ridge'){path(c,[[-30,10],[-8,-28],[8,-5],[20,-22],[35,10]],'#9caba8','#657f82');path(c,[[-16,-14],[-8,-28],[-1,-16],[3,-7]],'#e3e7db');}
    else {for(let j=0;j<3;j++){c.fillStyle=j===1?'#aeb9ac':'#859c99';c.fillRect(-23+j*18,-13-(j%2)*13,12,29+(j%2)*13);c.fillStyle='#d1d8bc';c.fillRect(-25+j*18,-16-(j%2)*13,16,5);}ellipse(c,0,18,34,8,'#68826830');}
    c.textAlign='center';c.font='bold 12px system-ui';c.strokeStyle='#f4f2dc';c.lineWidth=3;c.fillStyle='#33597e';c.strokeText(found?'✓ '+p.name:p.name,0,51);c.fillText(found?'✓ '+p.name:p.name,0,51);c.restore();
  }
  fallen(c,e,z){
    const age=Math.max(0,(this.simState.time||0)-(e.deathAt??this.simState.time)),alpha=clamp(1-age/5,0,1)*.65;
    c.save();c.translate(e.x,e.y);c.globalAlpha=alpha;c.rotate((e.angle||0)+.35);const scale=bodyScale(e,this.profileFor(e));c.scale(scale,scale*.55);c.lineWidth=1.5;c.lineCap='round';c.lineJoin='round';this.species(c,e,0,false);c.restore();
    if(age<2.5){c.save();c.globalAlpha=alpha;c.font='bold 10px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#f8edd7';c.fillStyle=['venom','poison'].includes(e.causeOfDeath)?'#567e47':'#815856';const cause=e.causeOfDeath||'',label=cause==='predation'?'CAUGHT':cause==='old age'?'OLD AGE':cause==='overheating'?'OVERHEATED':cause==='cold'?'COLD':cause==='dehydration'?'THIRST':cause==='starvation'?'STARVED':cause==='venom'||cause==='poison'?'VENOM':'FALLEN';c.strokeText(label,e.x,e.y-24);c.fillText(label,e.x,e.y-24);c.restore();}
  }
  drawPortrait(canvas,entity,options={}){
    if(!canvas||!entity)return;
    // A portrait can be painted before its page opens. Its drawing coordinates
    // stay the same when CSS fits it into a wide card or a narrow preview.
    const w=288,h=176,dpr=options.quality==='low'||window.devicePixelRatio<=1?1:1.25;
    const width=w*dpr,height=h*dpr;
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    canvas.classList?.add('animal-portrait');
    const c=canvas.getContext('2d');
    c.setTransform(dpr,0,0,dpr,0,0);
    c.clearRect(0,0,w,h);

    const growth=this.profileFor(entity),nimble=entity.type==='nimble';
    const wide=['tiger','gloamhound','monkey','thornback','croc'].includes(entity.type)?140:116;
    const tall=entity.type==='rabbit'?115:entity.type==='hawk'?104:86;
    // Magnify young Nimbles in thumbnails while keeping their relative sizes
    // and developmental features visible. Habitat animals use the full ruler.
    const scale=nimble?2*bodyScale(entity,growth)/Math.sqrt(growth.scale):Math.min(w/wide,h/tall)*growth.scale;
    const phase=options.reducedMotion?0:(options.time||0)*2.5;
    c.save();
    c.translate(w*(nimble?.52:.5),h*(entity.type==='rabbit'?.64:.5));
    c.scale(scale,scale);
    ellipse(c,-2,16,29,4.5,'#395e7820');
    c.rotate(-.18);
    c.lineCap='round';c.lineJoin='round';c.lineWidth=1.5;
    this.species(c,entity,phase,false);
    if(entity.pregnancy)this.pregnancy(c,phase);
    c.restore();
  }
  hawkWarning(c,e,q,z){
    const diving=e.action==='swooping',progress=1-clamp((e.phaseTime??1.6)/1.6,0,1),pulse=this.options.reducedMotion?0:Math.sin(this.t*9)*3;
    c.save();c.translate(q.x,q.y);c.fillStyle=diving?'#dc725d22':'#efb95925';ellipse(c,0,0,42,27,c.fillStyle);c.lineWidth=2.5/z;c.setLineDash([6/z,5/z]);ellipse(c,0,0,42+pulse,27+pulse*.6,null,diving?'#dc795f':'#f4cb73');c.setLineDash([]);c.lineWidth=2/z;c.beginPath();c.ellipse(0,0,35,22,0,-Math.PI/2,-Math.PI/2+TAU*progress);c.strokeStyle='#fff0bc';c.stroke();
    const drift=this.options.reducedMotion?0:Math.sin(this.t*3)*8;c.translate(drift,-8);c.rotate((e.angle||0)+.1);c.globalAlpha=diving?.43:.27;path(c,[[-19,0],[-9,-6],[-20,-25],[1,-13],[10,-5],[21,-3],[26,0],[21,3],[10,5],[1,13],[-20,25],[-9,6]],'#203d35');c.globalAlpha=1;c.rotate(-(e.angle||0)-.1);c.translate(-drift,8);c.font='bold 15px system-ui';c.textAlign='center';c.lineWidth=3/z;c.strokeStyle='#32453a';c.fillStyle=diving?'#ffd1a1':'#fff0be';const bird=e.type==='owl'?'OWL':'HAWK',text=diving?bird+' DIVING':bird+' DIVE';c.strokeText(text,0,-38);c.fillText(text,0,-38);c.restore();
  }
  rock(c,o){if(o.kind==='crystal'){c.save();c.translate(o.x,o.y);const r=o.r||22;ellipse(c,3,8,r,7,'#364a6b25');for(let j=0;j<3;j++){const x=(j-1)*r*.55,h=r*(.9+(j%2)*.7);path(c,[[x-r*.23,7],[x-r*.2,-h*.55],[x,-h],[x+r*.23,-h*.57],[x+r*.27,7]],j%2?'#a5b8d7':'#8da5bf','#607b9c');path(c,[[x,-h],[x+r*.23,-h*.57],[x+r*.27,7],[x,5]],'#cfdbdf55');}c.restore();return;}const r=o.r||20;c.save();c.translate(o.x,o.y);ellipse(c,5,8,r*1.15,r*.55,'#334b3e30');path(c,[[-r,2],[-r*.65,-r*.6],[r*.3,-r*.8],[r,-r*.2],[r*.8,r*.5],[-r*.4,r*.6]],'#8d9a91','#63776b');path(c,[[-r*.65,-r*.6],[r*.3,-r*.8],[r*.3,-r*.15],[-r*.6,0]],'#b9c2ae');c.restore();}
  vegetationOptions(s){const p=this.palette||seasonalPalette(s),v=this.floraOptions;v.time=this.t;v.reducedMotion=!!this.options.reducedMotion;v.quality=this.options.quality;v.season=p.season;v.desert=p.desert;v.storm=s.weather?.type==='storm';return v;}
  drawBerrySprite(c,plant,options){
    // Two species and nine visible fruit counts bound the cache to 18 small images per palette.
    const count=Math.ceil(clamp(plant.food/plant.capacity,0,1)*8);
    const key=(plant.kind==='blueberry'?9:0)+count;
    let sprite=this.berrySprites.get(key);
    if(!sprite){
      sprite=document.createElement('canvas');
      sprite.width=112;
      sprite.height=80;
      const ctx=sprite.getContext('2d');
      ctx.setTransform(2,0,0,2,56,48);
      drawPlant(ctx,{...plant,x:0,food:count*plant.capacity/8},{...options,reducedMotion:true,time:0});
      this.berrySprites.set(key,sprite);
    }
    const sway=options.reducedMotion?0:Math.sin(this.t*1.9+plant.x*.01)*.8;
    c.drawImage(sprite,sway-28,-24,56,40);
  }
  bush(c,o,s){
    c.save();
    c.translate(o.x,o.y);
    const view=this.plantView;
    view.kind=PLANTS[o.kind]?o.kind:'berry';
    view.food=o.food;
    view.capacity=PLANTS[view.kind].capacity;
    view.x=o.x;
    const options=this.vegetationOptions(s);
    if(options.quality==='low'&&(view.kind==='berry'||view.kind==='blueberry'))this.drawBerrySprite(c,view,options);
    else drawPlant(c,view,options);
    if((o.pollination||0)>.1&&options.quality!=='low'){
      c.save();c.globalAlpha=.6;
      for(let j=0;j<2;j++){
        const a=options.reducedMotion?j*2:this.t*.9+j*2;
        ellipse(c,Math.cos(a)*25,-8+Math.sin(a)*12,1.6,1.6,'#f6d478');
      }
      c.restore();
    }
    c.restore();
  }
  shelter(c,o){const r=o.r||65;c.save();c.translate(o.x,o.y);ellipse(c,3,8,r,r*.55,'#34544630');path(c,[[-r,5],[-r*.84,-r*.48],[-r*.3,-r*.8],[r*.45,-r*.7],[r*.95,-r*.28],[r,10]],'#89948b','#596f64');path(c,[[-r*.84,-r*.48],[-r*.3,-r*.8],[r*.45,-r*.7],[r*.6,-r*.35],[-r*.35,-r*.4]],'#bec6b0');ellipse(c,0,0,r*.55,r*.4,'#33483c');ellipse(c,0,5,r*.45,r*.25,'#203c32');c.strokeStyle='#96b16f';c.lineWidth=6;c.beginPath();c.moveTo(-r,-3);c.lineTo(-r*.75,-r*.4);c.moveTo(r*.6,-r*.45);c.lineTo(r*.85,-r*.23);c.stroke();if(this.options.labels){c.font='bold 14px system-ui';c.textAlign='center';c.fillStyle='#edf5d4';c.fillText('SHELTER',0,r*.58);}c.restore();}
  tree(c,o,s){c.save();c.translate(o.x,o.y);const kind=TREE_TYPES[o.kind]?o.kind:s.habitat?.name?.match(/Pine|Snow|Highland/)?'pine':'oak';const view=this.plantView;view.kind=kind;view.r=o.r;view.x=o.x;view.edible=false;drawTree(c,view,this.vegetationOptions(s));c.restore();}
  species(c,e,p,m,cacheBody=false){
    const type=e.type,growth=this.profileFor(e);
    if(!drawWildlife(c,e,p,m,growth)){
      if(type==='nimble')this.nimble(c,e,p,m,growth,cacheBody);else if(type==='wolf'||type==='fox'||type==='rabbit')this.mammal(c,e,p,m,growth);else if(type==='hawk')this.hawk(c,e,p,growth);else if(type==='snake')this.snake(c,e,p);else if(type==='croc')this.croc(c,e,p);else if(type==='fish')this.fish(c,e,p);else if(type==='frog')this.frog(c,e,p,growth);else if(type==='beetle'||type==='grasshopper')this.bug(c,e,p,growth);
    }
    this.inheritedExtras(c,e,p);
  }
  inheritedExtras(c,e,p){
    const spines=trait(e,'spines'),sail=trait(e,'sail'),venom=trait(e,'venom'),flare=(e.defendTime||0)>0?4:0,breathe=this.options.reducedMotion?0:Math.sin(p*.5)*1.1;
    if(['frog','glowtoad'].includes(e.type)&&(e.action==='hunting'||(e.attack||0)>0)){c.save();const reach=this.options.reducedMotion?25:13+(Math.sin(this.t*13)+1)*10;c.strokeStyle='#d78d96';c.lineWidth=2.6;c.beginPath();c.moveTo(21,1);c.quadraticCurveTo(29,Math.sin(this.t*5)*2,21+reach,0);c.stroke();ellipse(c,22+reach,0,2.4,1.8,'#e7b0ab');c.restore();}
    if(sail){c.save();c.globalAlpha*=.9;path(c,[[-19,-5],[-15,-16-sail*4],[-8,-21-sail*4+breathe],[-1,-17-sail*3-breathe],[7,-11],[12,-4]],'#e3ab68','#ad7c58');c.strokeStyle='#f9d992';c.lineWidth=1;for(let j=0;j<4;j++){c.beginPath();c.moveTo(-16+j*7,-5);c.lineTo(-15+j*5,-14-sail*3+(j%2)*3);c.stroke();}c.restore();}
    if(spines){c.save();c.lineWidth=1.1;for(const side of [-1,1])for(let j=0;j<4+spines;j++){const x=-18+j*6;path(c,[[x-2,side*8],[x-3,side*(16+spines*4+flare)],[x+4,side*8]],'#ece0b0','#817d5b');}c.restore();}
    if(venom){c.save();for(const side of [-1,1]){ellipse(c,23,side*6.5,3.5+venom*.5,2.5,'#91bd75','#5c825e');path(c,[[27,side*5],[30+venom*1.5,side*7],[28,side*2]],'#cbe1a2','#75915e');}if((e.attack||0)>0){const f=this.options.reducedMotion?.4:(this.t*2)%1;c.globalAlpha*=1-f;ellipse(c,33+f*5,7+f*8,1.6,2.4,'#9dd67e');}c.restore();}
  }
  drawPlantPortrait(canvas,kind,options={}){
    if(!canvas)return;const bounds=canvas.getBoundingClientRect(),w=bounds.width||canvas.width||180,h=bounds.height||canvas.height||130,dpr=Math.min(window.devicePixelRatio||1,options.quality==='low'?1:1.25);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.fillStyle='#eef3e9';c.fillRect(0,0,w,h);const tree=String(kind).startsWith('tree:'),id=tree?String(kind).slice(5):PLANTS[kind]?kind:'berry',tall=tree||PLANTS[id]?.tree,fit=tall?Math.min(w/150,h/120):Math.min(w/85,h/70)*.9;c.save();c.translate(w*.5,h*(tall?.87:.7));c.scale(fit,fit);const view={time:0,reducedMotion:true,quality:options.quality||'auto',season:options.season||0,desert:false};if(tree)drawTree(c,{kind:id,r:36},view);else drawPlant(c,{kind:id,food:PLANTS[id]?.capacity||9,capacity:PLANTS[id]?.capacity||9},view);c.restore();
  }
  pregnancy(c,p,opacity=1){c.save();c.globalAlpha=(.15+Math.sin(p)*.025)*opacity;ellipse(c,-3,4,15,11,'#ffe07c');c.globalAlpha=.85*opacity;ellipse(c,1,8,5.5,6.5,'#f8e9be','#c8a45d');ellipse(c,0,6,1.2,1.4,'#fff7df');c.restore();}
  animal(c,e,selected,z){
    const type=e.type,n=type==='nimble',moving=Math.hypot(e.vx||0,e.vy||0)>4,action=e.action||'',courting=action==='courting',quiet=this.options.reducedMotion;
    const growth=this.profileFor(e),phase=quiet?0:this.t*(moving?10:2)+(Number(e.id)||e.x)*.1,scale=bodyScale(e,growth),radius=(WILDLIFE_RADII[type]||(n?26:type==='wolf'?32:type==='croc'?42:type==='fox'?29:type==='rabbit'?41:type==='hawk'?31:15))*scale;
    const seekingSoilPrey=n&&action==='hunting soil invertebrates',eatingSoilPrey=n&&action==='eating soil invertebrates';
    const concealed=camouflageStrength(e,this.simState),opacity=1-concealed*.82,defending=(e.defendTime||0)>0,attacking=(e.attack||0)>0,feeding=eatingSoilPrey||(e.eatTime||0)>0||['feeding','eating','grazing'].includes(action),drinking=(e.drinkTime||0)>0||action==='drinking',leaping=(e.leapTime||0)>0,burrowing=(e.burrowTime||0)>0,calling=(e.alarmTime||0)>0,poisoned=(e.poisonTime||0)>0,flashing=(e.flashTime||0)>0;
    const angle=Number.isFinite(e.angle)?e.angle:Math.atan2(e.vy||0,e.vx||1),fast=moving&&((e.dashTime||0)>0||['hunting','chasing','fleeing','lunging','swooping','repelled','pouncing','gliding','leaping','flying'].includes(action));
    c.save();c.translate(e.x,e.y);c.globalAlpha=opacity;ellipse(c,3,8,radius*(leaping?.57:.8),radius*(leaping?.2:.3),'#1f41442a');c.globalAlpha=1;
    if(burrowing){c.save();ellipse(c,0,3,radius*.82,radius*.43,'#796449','#b9a177');c.strokeStyle='#d7c39b';c.lineWidth=2;for(let j=0;j<4;j++){const a=j*1.7+(quiet?0:this.t*.7);c.beginPath();c.moveTo(Math.cos(a)*(radius*.8),Math.sin(a)*(radius*.4));c.lineTo(Math.cos(a)*(radius+5),Math.sin(a)*(radius*.6));c.stroke();}c.restore();}
    if(calling||flashing){c.save();const color=flashing?'#caf4c7':'#b6dbff';c.lineWidth=2;for(let j=0;j<(this.options.quality==='low'?1:2);j++){const f=quiet?.55:(this.t*1.8+j*.5)%1;c.globalAlpha=(1-f)*.7;ellipse(c,0,0,radius+12+f*45,(radius+12+f*45)*.72,null,color);}c.restore();}
    if(poisoned){c.save();for(let j=0;j<(this.options.quality==='low'?1:3);j++){const f=quiet?.5:(this.t*.8+j*.33)%1;c.globalAlpha=(1-f)*.75;ellipse(c,-radius*.6+j*radius*.6,-radius-f*18,2.5,2.5,'#91ce85');}c.restore();}
    if(selected){c.lineWidth=2.5/z;ellipse(c,0,3,radius+9,(radius+9)*.66,null,'#3785dd');c.lineWidth=1.4/z;c.beginPath();c.ellipse(0,3,radius+13,(radius+13)*.66,0,-.5,.45);c.strokeStyle='#f4cb53';c.stroke();}
    if(e.origin==='born'&&e.age<2.5){c.save();c.globalAlpha=(1-e.age/2.5)*.75;c.lineWidth=1.6/z;ellipse(c,0,2,radius+9,(radius+9)*.7,null,'#fff0a4');for(let j=0;j<(this.options.quality==='low'?1:3);j++){const a=j*TAU/3+(quiet?0:this.t*.7);ellipse(c,Math.cos(a)*(radius+10),Math.sin(a)*(radius+10),2,2,'#ffe89c');}c.restore();}
    if(defending){const pulse=quiet?0:Math.sin(phase*2)*2;c.save();c.lineWidth=2.8/z;c.strokeStyle='#ffe389';c.globalAlpha=.85;ellipse(c,0,1,radius+15+pulse,(radius+15+pulse)*.72,null,'#ffe389');c.rotate(angle);path(c,[[radius+10,-13],[radius+23,-9],[radius+21,4],[radius+15,11],[radius+9,4]],'#467ddac9','#ffe6a1');c.restore();}
    if(fast&&!quiet){c.save();c.rotate(Math.atan2(e.vy||0,e.vx||1));c.lineWidth=(e.dashTime||0)>0?2.5:1.7;c.lineCap='round';c.strokeStyle=action==='fleeing'||action==='repelled'?'#d6edff':'#ffe5b3';c.globalAlpha=.6*opacity;for(let j=0;j<(this.options.quality==='low'?1:3);j++){const offset=(j-1)*9,run=(Math.sin(this.t*9+j)+1)*4;c.beginPath();c.moveTo(-radius-4-run,offset);c.lineTo(-radius-14-run,offset);c.stroke();}c.restore();}
    const water=action==='swimming'||n&&(this.ponds||[]).some(q=>Math.pow((e.x-q.x)/q.rx,2)+Math.pow((e.y-q.y)/q.ry,2)<.95);
    if(water){c.save();c.lineWidth=1.2/z;c.globalAlpha=.45*opacity;for(let j=0;j<(this.options.quality==='low'?1:2);j++){const f=(this.t*.8+j*.5)%1;ellipse(c,-6-f*10,6,16+f*16,6+f*8,null,'#e5f1e4');}c.restore();}
    c.save();const hop=leaping&&!quiet?Math.sin(clamp((e.leapTime||0)/1.6,0,1)*Math.PI)*23:0,hover=ANIMALS[type]?.bird&&growth.stage!=='newborn'&&moving&&!quiet?3+Math.sin(phase*.5)*2:0;c.translate(0,-hop-hover);c.rotate(angle+(courting?Math.sin(phase*2)*.13:0));c.scale(scale,burrowing?scale*.45:scale);c.globalAlpha=opacity;
    const lunge=!quiet&&attacking?Math.sin(clamp((e.attack||0)/.5,0,1)*Math.PI)*7:0,chew=!quiet&&feeding?Math.sin(this.t*16)*.7:0;
    c.translate(lunge,chew);if(seekingSoilPrey)c.rotate(.045+(quiet?0:Math.sin(phase)*.035));if(drinking&&!quiet)c.rotate(Math.sin(this.t*7)*.035);
    if(moving&&['rabbit','frog','grasshopper','glowtoad'].includes(type))c.translate(0,-Math.max(0,Math.sin(phase))*(type==='grasshopper'?3:1.8));c.lineWidth=1.5;c.lineCap='round';c.lineJoin='round';this.species(c,e,phase,moving,this.options.quality==='low'&&z<=1.25&&opacity===1);if(n&&e.pregnancy)this.pregnancy(c,phase,opacity);
    if(e.flash>0){c.globalAlpha=clamp(e.flash,0,.5);ellipse(c,0,0,radius/scale,(radius/scale)*.7,'#fff0c4');}
    c.globalAlpha=1;
    if(attacking){const reach=type==='croc'?46:type==='wolf'?40:32;c.strokeStyle=defending?'#ffe98f':'#fff0c3';c.lineWidth=2.8;c.beginPath();c.arc(12,0,reach,-.8,.8);c.stroke();c.strokeStyle=trait(e,'venom')>0||ANIMALS[type]?.venom?'#8fc77f':'#df8465';c.lineWidth=1.5;c.beginPath();c.arc(15,0,reach+5,-.5,.5);c.stroke();if(trait(e,'claws')>0)for(let j=0;j<3;j++){c.beginPath();c.moveTo(reach-2+j*4,-11);c.quadraticCurveTo(reach-7+j*4,0,reach-1+j*4,11);c.stroke();}}
    const mouth=({croc:44,wolf:40,fox:36,monkey:36,parrot:31,songbird:28,owl:33,tiger:42,deer:43,boar:43,gloamhound:46,thornback:42,bee:14,butterfly:13,glowtoad:24})[type]||(['beetle','grasshopper','fish','frog'].includes(type)?14:30);
    if(eatingSoilPrey){
      // The small animal wriggles across the snout as the Nimble pulls it from the soil.
      const wriggle=quiet?0:Math.sin(this.t*10)*1.4;
      c.beginPath();c.moveTo(mouth-1,2);c.bezierCurveTo(mouth+4,8+wriggle,mouth+7,-2+wriggle,mouth+11,4-wriggle);
      c.strokeStyle='#7d5140';c.lineWidth=3.6;c.stroke();
      c.strokeStyle='#dba58b';c.lineWidth=1.9;c.stroke();
      ellipse(c,mouth+10,8,2.2,.9,'#8d7158');
    }else if(feeding){c.strokeStyle='#765447';c.lineWidth=2;c.beginPath();c.moveTo(mouth-3,-2);c.lineTo(mouth+1,quiet?1:2+Math.sin(this.t*15)*1.3);c.lineTo(mouth-3,3);c.stroke();const count=this.options.quality==='low'?1:3;for(let j=0;j<count;j++){const f=quiet?.4:(this.t*1.7+j/count)%1;ellipse(c,mouth+3+f*9,(j-1)*4-f*7,1.8*(1-f)+.5,1.8*(1-f)+.5,(e.diet||ANIMALS[type]?.diet)==='carnivore'?'#e4b19a':e.foodKind==='grass'?'#a8c97c':e.foodKind==='blueberry'?'#9fb6d9':'#ecd28b');}}
    if(drinking){c.save();c.lineWidth=1.5;c.strokeStyle='#d9f4ff';for(let j=0;j<(this.options.quality==='low'?1:2);j++){const f=quiet?.4:(this.t*.9+j*.5)%1;c.globalAlpha=1-f;ellipse(c,mouth+5,4,4+f*10,2+f*4,null,'#e0f5ff');}c.globalAlpha=.9;path(c,[[mouth,0],[mouth-2,-5],[mouth+1,-10],[mouth+4,-5],[mouth+3,0]],'#79caf0','#e1f7ff');c.restore();}c.restore();
    if(courting){for(let j=0;j<2;j++){const a=quiet?j*Math.PI:phase*.7+j*Math.PI;heart(c,Math.cos(a)*(radius+10),-radius-12+Math.sin(a)*5,6.5,'#d96768');}}else if(action==='rejected')heart(c,2,-radius-16,9,'#c67478',true);
    const heat=Math.max(0,e.heatStress||0),cold=Math.max(0,e.coldStress||0),elderly=growth.stage==='elder';
    if(heat>0){c.save();c.strokeStyle='#df8157';c.lineWidth=1.8;c.globalAlpha=.8;for(let j=0;j<(this.options.quality==='low'?1:3);j++){const x=-12+j*12,wave=quiet?0:Math.sin(this.t*4+j)*3;c.beginPath();c.moveTo(x,-radius-3);c.bezierCurveTo(x-4+wave,-radius-11,x+4+wave,-radius-19,x,-radius-28);c.stroke();}c.restore();}
    if(cold>0){c.save();c.strokeStyle='#d6eeff';c.lineWidth=1.6;c.globalAlpha=.85;const x=radius+11,y=-radius*.4;for(let j=0;j<3;j++){const a=j*Math.PI/3;c.beginPath();c.moveTo(x-Math.cos(a)*7,y-Math.sin(a)*7);c.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7);c.stroke();}c.restore();}
    if(elderly){c.save();c.strokeStyle='#cfb77d';c.lineWidth=1.3;ellipse(c,-radius-7,-radius*.4,6,6,'#f9edcb','#a28a63');c.beginPath();c.moveTo(-radius-7,-radius*.4-4);c.lineTo(-radius-7,-radius*.4);c.lineTo(-radius-4,-radius*.4+2);c.stroke();c.restore();}
    if((e.hydration??100)<25){c.save();c.translate(radius+9,-radius*.6);path(c,[[0,-8],[-5,1],[-4,5],[0,7],[4,5],[5,1]],'#69bfe5','#e9f8ff');c.restore();}c.restore();
    if(this.options.labels||selected&&this.options.selectedLabel){c.save();c.translate(e.x,e.y);c.textAlign='center';c.font=(selected?'bold ':'')+'13px system-ui';const speciesName=n?(e.name||`Nimble ${String(e.id).slice(-2)}`):names[type]||type,label=(selected||this.options.labels)&&growth.stage!=='adult'?`${speciesName} · ${lifeStageLabel(growth.stage)}`:speciesName;c.lineWidth=3;c.strokeStyle='#fff5df';c.fillStyle='#2b526d';c.strokeText(label,0,-radius-14);c.fillText(label,0,-radius-14);c.restore();}
    const activeLabel=selected?(burrowing?'BURROWING':leaping?'LEAPING':calling?'ALARM CALL':poisoned?'POISONED':flashing?'GLOW FLASH':action==='pollinating'?'POLLINATING':action==='climbing'?'CLIMBING':defending?'DEFENDING':heat>0?'OVERHEATING':cold>0?'TOO COLD':drinking?'DRINKING':eatingSoilPrey?'EATING SOIL PREY':seekingSoilPrey?'HUNTING SOIL PREY':feeding?'EATING':attacking?'STRIKING':action==='hunting'||action==='chasing'?'HUNTING':action==='fleeing'?'FLEEING':concealed>.12?'CAMOUFLAGED':elderly?'ELDER':''):'';
    if(activeLabel){c.save();c.font='bold 11px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff5df';c.fillStyle=drinking?'#256aab':defending?'#9d621b':'#315f80';c.strokeText(activeLabel,e.x,e.y+radius+23);c.fillText(activeLabel,e.x,e.y+radius+23);c.restore();}
    if(e.flash>0||attacking||selected){const maxHp=traitStats(e,this.simState).maxHp,ratio=clamp(e.hp/Math.max(1,maxHp),0,1);if(ratio<.99||e.flash>0){c.save();c.translate(e.x,e.y-radius-12);c.fillStyle='#17344edb';c.fillRect(-20,-3,40,5);c.fillStyle=ratio<.3?'#e77566':'#efbf5c';c.fillRect(-20,-3,40*ratio,5);c.restore();}}
    if(selected&&this.options.traitLabels){const text=['size','horns','claws','armor','fur','webbing','camo','spines','venom','sail'].filter(k=>trait(e,k)>0).join(' · ');if(text){c.save();c.font='12px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff3d2';c.fillStyle='#285b8e';c.strokeText(text,e.x,e.y+radius+(activeLabel?40:22));c.fillText(text,e.x,e.y+radius+(activeLabel?40:22));c.restore();}}
  }
  drawScale(c,z){
    if(this.w<650||this.h<340)return;
    const choices=[10,20,35,50,100,200,500],target=115/(WORLD_UNITS_PER_CM*z);let cm=choices[0];for(const n of choices)if(n<=target)cm=n;
    const length=cm*WORLD_UNITS_PER_CM*z,x=this.w-205,y=this.h-90;
    c.save();c.fillStyle='#f5f8f2e8';c.fillRect(x-12,y-27,197,66);c.strokeStyle='#315779';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+length,y);c.moveTo(x,y-5);c.lineTo(x,y+5);c.moveTo(x+length,y-5);c.lineTo(x+length,y+5);c.stroke();
    c.fillStyle='#284a6e';c.font='600 12px system-ui';c.textAlign='left';c.fillText(`${cm} cm · model scale`,x,y-12);c.font='11px system-ui';c.fillText('Base adult Nimble: 35 cm',x,y+23);c.restore();
  }
  larva(c,e,p,kind='grub',growth){
    const tadpole=kind==='tadpole',coat=trait(e,'coat')===1?'#719a76':'#bda77c',dark='#526c5c';
    if(kind==='pupa'){ellipse(c,0,0,16,9,'#c7b58c',dark);for(let j=0;j<5;j++){c.strokeStyle='#92846a';c.lineWidth=1;c.beginPath();c.moveTo(-10+j*5,-7);c.lineTo(-9+j*5,7);c.stroke();}ellipse(c,13,0,4,6,'#b5a278',dark);return;}
    if(tadpole){const progress=growth.ageFraction,tail=Math.max(0,1-progress/METAMORPHOSIS_FRACTION);c.strokeStyle=dark;c.lineWidth=5*tail+.5;c.beginPath();c.moveTo(-3,0);c.bezierCurveTo(-20*tail,-13*tail,-26*tail,14*tail,-40*tail,Math.sin(p)*9*tail);c.stroke();c.strokeStyle='#a5b8a0';c.lineWidth=2.5;c.stroke();if(progress>.27)for(const side of [-1,1]){const leg=Math.min(1,(progress-.27)/.25);ellipse(c,-3,side*10*leg,8*leg,4*leg,coat,dark);if(progress>.44)path(c,[[7,side*5],[13,side*13],[18,side*11],[12,side*6]],coat,dark);}
      ellipse(c,7,0,13,10,coat,dark);for(const side of [-1,1]){ellipse(c,13,side*5,3.2,3,'#e7e5be');ellipse(c,14,side*5,1.5,1.8,'#314c51');}return;}
    for(let j=0;j<7;j++){const x=-20+j*6,y=Math.sin(p*.6+j*.45)*2;ellipse(c,x,y,5.5,6+(j%2),j%2?'#c5b58d':'#d4c6a1',dark);c.strokeStyle=dark;c.lineWidth=1;c.beginPath();c.moveTo(x,y+4);c.lineTo(x+1,y+8);c.stroke();}ellipse(c,20,0,7.5,7,'#b0906d',dark);ellipse(c,23,-3,1.6,1.8,'#31464f');
  }
  rabbit(c,e,p,m,growth){
    const g=k=>trait(e,k),young=1-(growth?.scale||1),coat=['#ae9985','#b5b79b','#e4e8e0'][g('coat')],dark='#796d65',light='#efe6d6',hop=m?Math.max(0,Math.sin(p))*4:0,chew=(e.eatTime||0)>0||e.action==='grazing';
    // A three-quarter silhouette keeps both upright ears, a round haunch,
    // long hind foot and powderpuff tail readable on a classroom screen.
    ellipse(c,-27,2,7,7,light,dark);
    ellipse(c,-8,3,20,14+g('fat'),coat,dark);
    ellipse(c,-13,8,12,11,coat,dark);ellipse(c,-8-hop,16,15+g('legs')*2,4.8,light,dark);
    ellipse(c,14+hop,12,7,3.6,coat,dark);ellipse(c,21-hop,10,6,3,light,dark);
    for(let j=0;j<2;j++){c.save();c.translate(11+j*9,-5);c.rotate(j===0?-.27:-.03);ellipse(c,0,-18,5.5+g('ears')*.4,21+g('ears')*3-young*5,coat,dark);ellipse(c,0,-19,2.7,15+g('ears')*2-young*4,'#d6aaa6');c.restore();}
    ellipse(c,16-young,-1,12+young*2,10+young,coat,dark);ellipse(c,26,1,5,6,light,dark);path(c,[[28,-1],[32,1],[28,4]],'#c99492',dark);
    ellipse(c,21,-4,3.2,3.8,'#e9dec8');ellipse(c,22,-4,1.9,2.8,'#354451');ellipse(c,22.7,-4.7,.65,.9,'#fff');
    c.strokeStyle='#75675e';c.lineWidth=.9;for(let j=0;j<3;j++){c.beginPath();c.moveTo(25,1+j);c.lineTo(37,-3+j*5+(chew?Math.sin(p*2)*.5:0));c.stroke();}
    c.fillStyle='#faf5de';c.fillRect(28,4,2,3);c.fillRect(30.5,4,2,3);if(g('coat')===1){ellipse(c,-12,-3,9,4,'#7b927830');ellipse(c,-1,6,5,3,'#7b927830');}
  }
  nimble(c,e,p,m,growth,cacheBody=false){
    const g=k=>trait(e,k),color=g('coat'),coat=['#d9a866','#91b68a','#ccdadd'][color],dark=['#87683e','#497758','#78979e'][color],fur=g('fur'),legs=g('legs'),claws=g('claws'),tail=g('tail'),web=g('webbing');
    // Individual silhouette components are deliberately oversized for classroom boards.
    c.strokeStyle=dark;c.lineWidth=5+fur;c.beginPath();c.moveTo(-14,1);c.quadraticCurveTo(-27,5+Math.sin(p)*3,-29-tail*7,Math.sin(p*.7)*(3+tail*3));c.stroke();c.strokeStyle=coat;c.lineWidth=3+fur;c.stroke();
    for(const side of [-1,1])for(const front of [-1,1]){const x=front*11+(m?Math.sin(p+side*2+front)*3:0),y=side*(10+legs*3);c.strokeStyle=dark;c.lineWidth=5;c.beginPath();c.moveTo(front*9,side*7);c.lineTo(x,y);c.stroke();ellipse(c,x+3,y,5+web*2,3+web,coat,dark);if(claws){c.strokeStyle='#f8edd0';c.lineWidth=1.8;for(let k=0;k<3;k++){c.beginPath();c.moveTo(x+6,y-3+k*2.5);c.lineTo(x+9+claws*2,y-3+k*2.5);c.stroke();}}}
    // Only the adult trunk is static. The gait, tail, actions and age-dependent features stay live.
    if(cacheBody&&growth?.scale===1){
      const key=[color,fur,g('fat'),g('horns'),g('ears'),g('armor'),!!claws,e.diet].join('/');
      let sprite=this.nimbleBodies.get(key);
      if(!sprite&&this.nimbleBodies.size<32){
        sprite=document.createElement('canvas');
        sprite.width=160;sprite.height=128;
        const ctx=sprite.getContext('2d');
        ctx.setTransform(2,0,0,2,80,64);
        ctx.lineCap='round';ctx.lineJoin='round';
        this.nimbleTrunk(ctx,e,0,coat,dark,fur);
        this.nimbleBodies.set(key,sprite);
      }
      if(sprite){
        c.drawImage(sprite,-40,-32,80,64);
        c.lineWidth=claws&&!fur?1.8:5;
        return;
      }
    }
    this.nimbleTrunk(c,e,1-(growth?.scale||1),coat,dark,fur);
  }
  nimbleTrunk(c,e,young,coat,dark,fur){
    const g=k=>trait(e,k),fat=g('fat'),horns=g('horns'),ears=g('ears'),armor=g('armor');
    // Body outlines historically follow the last paw or claw brush.
    c.lineWidth=g('claws')?1.8:5;
    if(fur){c.strokeStyle=coat;c.lineWidth=5;for(let i=0;i<18;i++){const a=i*TAU/18;c.beginPath();c.moveTo(Math.cos(a)*(17+fat*2),Math.sin(a)*12);c.lineTo(Math.cos(a)*(20+fat*2+fur*2),Math.sin(a)*(13+fur*2));c.stroke();}}
    ellipse(c,-2,0,20+fat*2,13+fat*1.5,coat,dark);ellipse(c,-6,-4,12,5,'#ffffff22');
    if(armor){for(let i=0;i<3+armor;i++){const x=-15+i*7;path(c,[[x-4,-8],[x,-12-armor],[x+4,-8],[x+4,7],[x,9],[x-4,7]],'#738d85','#48675e');c.strokeStyle='#bcc6ae';c.beginPath();c.moveTo(x-2,-8);c.lineTo(x+1,-9);c.stroke();}}
    for(const side of [-1,1]){ellipse(c,12,side*(9+ears*2),5+ears,5+ears*3,coat,dark);ellipse(c,13,side*(9+ears*2),2+ears*.6,2+ears*1.5,'#c58778');}
    ellipse(c,17-young*2,0,12+young*3,11+young*2,coat,dark);ellipse(c,25,0,5,6,'#e9d5ae',dark);ellipse(c,29,0,2,2.4,'#324942');if(e.diet==='carnivore'){for(const side of [-1,1])path(c,[[28,side*3],[33,side*6],[31,side]],'#f9e7bb','#9b8b66');}else if(e.diet==='herbivore'){c.fillStyle='#f4e9c9';c.fillRect(27,2,2.4,3);c.fillRect(30,2,2.4,3);}
    for(const side of [-1,1]){ellipse(c,21,side*5.8,3.6+young*1.6,3.6+young*1.6,'#fff2d4');ellipse(c,22.1,side*5.8,1.8+young*.7,2.3+young*.7,'#263e36');ellipse(c,22.8,side*5.2,.7,.8,'#fff');}
    if(horns)for(const side of [-1,1]){c.save();c.translate(16,side*8);if(young>0)c.scale(1-young,1-young);path(c,[[0,2*side],[7,-2*side],[8+horns*4,-(8+horns*4)*side],[1+horns*3,-(5+horns*2)*side],[-3,-side]],'#f6e5b5','#887b59');c.restore();}
    if(g('coat')===1){c.fillStyle='#476c513b';for(let i=0;i<5;i++)ellipse(c,-15+i*6,Math.sin(i*4)*6,2.3,2.3,'#476c5160');}
  }
  mammal(c,e,p,m,growth){
    if(e.type==='rabbit'){this.rabbit(c,e,p,m,growth);return;}
    const fox=e.type==='fox',rabbit=e.type==='rabbit',g=k=>trait(e,k),coat=(fox?['#bb7545','#d5a671','#d4d6ca']:rabbit?['#a28c6f','#bcb599','#e4e7dc']:['#687a79','#99977f','#ced9d7'])[g('coat')],dark=fox?'#7f4d39':'#536970',len=rabbit?17:fox?24:29,fur=g('fur'),legs=g('legs'),tail=g('tail'),ears=g('ears');
    c.strokeStyle=coat;c.lineWidth=rabbit?7:9+fur*2;c.beginPath();c.moveTo(-len*.7,0);c.quadraticCurveTo(-len-12,Math.sin(p)*4,-len-18-tail*4,rabbit?2:8);c.stroke();if(fox){c.strokeStyle='#f1e5c9';c.lineWidth=7+fur;c.beginPath();c.moveTo(-len-10-tail*2,6);c.lineTo(-len-18-tail*4,8);c.stroke();}
    for(let i=0;i<4;i++){const x=i<2?-len*.5:len*.5,y=(i%2?1:-1)*(10+legs*3);c.strokeStyle=dark;c.lineWidth=4.5;c.beginPath();c.moveTo(x,y*.4);c.lineTo(x+(m?Math.sin(p+i*2)*4:0),y);c.stroke();ellipse(c,x+2,y,4.5,2.6,coat,dark);if(!rabbit&&g('claws')){c.strokeStyle='#ead9b5';c.lineWidth=1.2;for(let j=0;j<2;j++){c.beginPath();c.moveTo(x+5,y-1.5+j*3);c.lineTo(x+8+g('claws'),y-1.5+j*3);c.stroke();}}}
    if(fur){c.strokeStyle=coat;c.lineWidth=4;for(let j=0;j<12;j++){const a=j*TAU/12;c.beginPath();c.moveTo(Math.cos(a)*len*.88,Math.sin(a)*10);c.lineTo(Math.cos(a)*(len+2+fur*2),Math.sin(a)*(12+fur*2));c.stroke();}}
    ellipse(c,0,0,len,12+g('fat'),coat,dark);ellipse(c,-3,-4,len*.6,4,'#fff4d326');ellipse(c,12,0,len*.6,10,coat,dark);if(rabbit){for(const side of [-1,1]){ellipse(c,12,side*(9+ears),4.5+ears*.5,13+ears*3,coat,dark);ellipse(c,13,side*(11+ears),2,7+ears*2,'#d1a49a');}}else for(const side of [-1,1])path(c,[[12,side*7],[10,side*(18+ears*2)],[24,side*10]],coat,dark);
    path(c,[[len-1,-7],[len+12,0],[len-1,7]],fox?'#e9c399':mix(coat,'#e7e4cd',.4),dark);ellipse(c,len+10,0,2.5,2.7,'#2d4650');for(const side of [-1,1]){ellipse(c,len-1,side*6,2.9,2.9,'#faebc2');ellipse(c,len,side*6,1.5,2,'#293f4d');}if(g('coat')===1){c.strokeStyle='#55696b55';c.lineWidth=2;for(let j=0;j<3;j++){c.beginPath();c.moveTo(-12+j*8,-8);c.lineTo(-9+j*8,7);c.stroke();}}
  }
  hawk(c,e,p,growth){
    const feathering=growth.ageFraction,g=k=>trait(e,k),coat=['#8d795c','#b29668','#c5c9bd'][g('coat')],dark='#53616a',flap=Math.sin(p*.7)*(2+feathering*6),wing=(32+g('legs')*4)*(.4+.6*feathering);
    ellipse(c,-2,1,15,7,coat,dark);for(const side of [-1,1]){path(c,[[-9,side*3],[-19,side*(wing-7+flap)],[1,side*(wing+flap)],[7,side*7]],coat,dark);c.strokeStyle='#e3d7b7';c.lineWidth=1.5;for(let j=0;j<4;j++){c.beginPath();c.moveTo(-12+j*5,side*12);c.lineTo(-14+j*5,side*(wing-7+flap));c.stroke();}if(g('claws')){c.strokeStyle='#e0bd6d';c.beginPath();c.moveTo(0,side*6);c.lineTo(4,side*(11+g('claws')*2));c.lineTo(8,side*11);c.stroke();}}
    path(c,[[-13,-5],[-27-g('tail')*4,-11],[-27-g('tail')*4,11],[-13,5]],mix(coat,'#4e5662',.3),dark);ellipse(c,12,0,8,7,'#e8dfc2',dark);path(c,[[17,-3],[26,0],[17,4]],'#dfae50');ellipse(c,15,-3,1.8,1.8,'#2d4452');
  }
  snake(c,e,p){
    const g=k=>trait(e,k),coat=['#968862','#84906a','#bdc4b4'][g('coat')],dark='#516c5e',thick=9+g('fat')*1.5;c.strokeStyle=dark;c.lineWidth=thick+2;c.beginPath();c.moveTo(-35-g('tail')*4,Math.sin(p)*5);for(let i=0;i<10;i++)c.lineTo(-32+i*5.4,Math.sin(p+i*.7)*6);c.stroke();c.strokeStyle=coat;c.lineWidth=thick-2;c.stroke();for(let i=0;i<5;i++)ellipse(c,-27+i*9,Math.sin(p+(i*1.6))*.7,2,thick*.32,mix(coat,'#344e51',.35));ellipse(c,22,Math.sin(p+6.3)*3,10,7,coat,dark);for(const side of [-1,1]){ellipse(c,25,side*3,2,1.7,'#e6cf76');ellipse(c,25.8,side*3,.7,1.3,'#3a4750');}c.strokeStyle='#cf7b71';c.lineWidth=1.3;c.beginPath();c.moveTo(31,0);c.lineTo(36,0);c.lineTo(39,-3);c.moveTo(36,0);c.lineTo(39,3);c.stroke();
  }
  croc(c,e,p){
    const g=k=>trait(e,k),coat=['#8c936a','#769276','#a7b7aa'][g('coat')],dark='#48665e';c.strokeStyle=dark;c.lineWidth=12;c.beginPath();c.moveTo(-18,0);c.quadraticCurveTo(-42,Math.sin(p)*7,-53-g('tail')*5,Math.sin(p+1)*9);c.stroke();c.strokeStyle=coat;c.lineWidth=8;c.stroke();for(const side of [-1,1])for(const x of [-15,12]){const y=side*(17+g('legs')*2);path(c,[[x-5,side*6],[x-7,y],[x+4,y],[x+8,side*7]],coat,dark);if(g('claws'))for(let j=0;j<2;j++){c.strokeStyle='#e2dab5';c.lineWidth=1.3;c.beginPath();c.moveTo(x+4+j*3,y);c.lineTo(x+7+j*3,y+side*2);c.stroke();}}
    ellipse(c,-6,0,30,13+g('fat'),coat,dark);path(c,[[10,-10],[39,-7],[45,0],[39,7],[10,10]],mix(coat,'#d9d4a5',.2),dark);for(let x=-24;x<16;x+=7)path(c,[[x-3,-4],[x,-8-g('armor')*1.4],[x+3,-4],[x+3,4],[x,7+g('armor')],[x-3,4]],mix(coat,'#2d5454',.38));for(const side of [-1,1]){ellipse(c,20,side*8,4,3,'#c9d09f');ellipse(c,22,side*8,1.8,1.8,'#2c4650');}c.strokeStyle='#e2dfb7';c.beginPath();c.moveTo(27,0);c.lineTo(43,0);c.stroke();
  }
  fish(c,e,p){
    const g=k=>trait(e,k),coat=['#d7bc79','#82b6bc','#c3d9de'][g('coat')],dark='#527f90',tail=9+g('tail')*3;path(c,[[-7,0],[-17,-tail-Math.sin(p)*3],[-17,tail+Math.sin(p)*3]],mix(coat,'#83b8c7',.3),dark);ellipse(c,2,0,13,6+g('fat'),coat,dark);path(c,[[0,-5],[4,-11-g('legs')*2],[8,-5]],mix(coat,'#68a3b3',.3),dark);ellipse(c,10,-1,2.1,2.1,'#fff2cf');ellipse(c,10.6,-1,1.2,1.4,'#2c4d64');c.strokeStyle='#e4eddb';c.lineWidth=1.3;c.beginPath();c.moveTo(4,-4);c.lineTo(4,4);c.stroke();if(g('armor')){c.strokeStyle=mix(coat,'#41677a',.3);c.lineWidth=.9;for(let x=-7;x<4;x+=4)for(const side of [-1,1]){c.beginPath();c.arc(x,side*3,2.5,-1,1);c.stroke();}}
  }
  frog(c,e,p,growth){
    if(growth.development==='tadpole'){this.larva(c,e,p,'tadpole',growth);return;}
    const g=k=>trait(e,k),coat=['#9caa60','#7ca88b','#b5c8b3'][g('coat')],dark='#4b785e';for(const side of [-1,1]){ellipse(c,-6,side*(8+g('legs')*2),8+g('legs'),4,coat,dark);const y=side*(11+g('webbing'));path(c,[[0,side*6],[10,y],[15+g('webbing')*2,side*10],[11,side*6]],mix(coat,'#e2d9a5',.2),dark);}ellipse(c,0,0,11+g('fat'),8,coat,dark);ellipse(c,8,0,8,7,mix(coat,'#e4d7a2',.2),dark);for(const side of [-1,1]){ellipse(c,10,side*5,3.8,3.3,'#d8dfa8');ellipse(c,11,side*5,1.7,2,'#2a4955');}if(g('coat')===1)for(let j=0;j<3;j++)ellipse(c,-6+j*4,Math.sin(j*4)*4,1.7,1.5,'#4a765d');
  }
  bug(c,e,p,growth){
    if(e.type==='beetle'&&(growth.development==='larva'||growth.development==='pupa')){this.larva(c,e,p,growth.development==='larva'?'grub':'pupa',growth);return;}
    const beetle=e.type==='beetle',g=k=>trait(e,k),coat=(beetle?['#a28d58','#6f9290','#a8b8b2']:['#b8ac59','#91b26a','#bdccaa'])[g('coat')],dark='#557062',leg=9+g('legs')*2;
    for(let i=0;i<3;i++)for(const side of [-1,1]){c.strokeStyle=dark;c.lineWidth=1.6;c.beginPath();c.moveTo(-5+i*5,side*3);c.lineTo(-7+i*5+Math.sin(p+i)*1.4,side*(beetle?leg:leg+3));c.stroke();}ellipse(c,0,0,beetle?9:12,beetle?6.5:4.5,coat,dark);if(beetle){c.strokeStyle=mix(coat,'#e7dcad',.5);c.lineWidth=1.3;c.beginPath();c.moveTo(-7,0);c.lineTo(6,0);c.stroke();if(g('armor'))for(const side of [-1,1])for(let j=0;j<3;j++)path(c,[[-6+j*4,side*2],[-4+j*4,side*(6+g('armor'))],[-2+j*4,side*2]],mix(coat,'#415d60',.3));}else{for(const side of [-1,1]){c.strokeStyle=dark;c.lineWidth=2.5;c.beginPath();c.moveTo(-6,side*2);c.lineTo(-14,side*(12+g('legs')*2));c.lineTo(-24,side*15);c.stroke();}if(growth.development==='adult-form')path(c,[[-11,-3],[7,-3],[3,3],[-12,2]],mix(coat,'#e7dea8',.24),dark);}ellipse(c,9,0,4,3,mix(coat,'#a9be73',.2),dark);c.strokeStyle=dark;c.lineWidth=1;c.beginPath();c.moveTo(11,-2);c.lineTo(17,-6);c.moveTo(11,2);c.lineTo(17,6);c.stroke();ellipse(c,11,-1,1,1,'#2c4b59');
  }
  worldWeather(c,s,options){const type=s.weather?.type;if(type==='rain'||type==='storm'){for(const p of s.world.ponds||[]){if(!this.visible(p.x,p.y,p.rx)||!this.explored(s,p.x,p.y))continue;for(let j=0;j<4;j++){const phase=(this.t*.7+j*.139)%1;c.globalAlpha=(1-phase)*.3;ellipse(c,p.x+Math.sin(j*88)*p.rx*.8,p.y+Math.cos(j*24)*p.ry*.8,phase*15+1,phase*5+1,null,'#d6f0dd');}c.globalAlpha=1;}}
    if(type==='storm'){c.fillStyle='#1c3545';for(let i=0;i<3;i++){c.globalAlpha=.04;ellipse(c,((this.t*23+i*900)%((s.world.w||3200)+1000))-500,300+(i%3)*700,480,190,'#183447');}c.globalAlpha=1;}
  }
  screenWeather(c,s,options){const type=s.weather?.type||'clear',t=options.reducedMotion?0:this.t,int=clamp(s.weather?.intensity??1,.2,1);c.save();
    if(type==='rain'||type==='storm'){c.fillStyle=type==='storm'?'rgba(27,46,66,.22)':'rgba(50,85,99,.1)';c.fillRect(0,0,this.w,this.h);c.strokeStyle='#cee4e6';c.lineWidth=type==='storm'?1.5:1;c.globalAlpha=.35*int;const num=options.quality==='low'?20:50;for(let i=0;i<num;i++){const x=((i*137.53+t*(type==='storm'?-110:-45))%(this.w+80)+this.w+80)%(this.w+80)-40,y=((i*83.71+t*420)%(this.h+80));c.beginPath();c.moveTo(x,y);c.lineTo(x-7-(type==='storm'?10:0),y+18);c.stroke();}c.globalAlpha=1;if(type==='storm'&&!options.reducedMotion){const cycle=t%17;if(cycle>12.7&&cycle<12.92){c.globalAlpha=Math.sin((cycle-12.7)/.22*Math.PI)*.16;c.fillStyle='#e5edf0';c.fillRect(0,0,this.w,this.h);c.globalAlpha=.6;const x=this.w*.76;c.strokeStyle='#f1ecca';c.lineWidth=2;c.beginPath();c.moveTo(x,-5);c.lineTo(x-20,27);c.lineTo(x+4,25);c.lineTo(x-18,64);c.stroke();}c.globalAlpha=.12;c.strokeStyle='#d9e8df';c.lineWidth=2;for(let i=0;i<4;i++){const x=((i*340+t*130)%(this.w+450))-250,y=70+i*120;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+50,y+15,x+100,y-15,x+180,y);c.stroke();}}}
    if(type==='snow'){c.fillStyle='#abc6cf18';c.fillRect(0,0,this.w,this.h);const num=options.quality==='low'?20:50;for(let i=0;i<num;i++){const x=((i*131.13+Math.sin(t*.6+i)*30+t*12)%(this.w+20)+this.w+20)%(this.w+20),y=(i*73.79+t*(28+i%22))%(this.h+20);c.globalAlpha=.4+(i%4)*.13;ellipse(c,x,y,1.5+i%3*.5,1.5+i%3*.5,'#eff5ed');}}
    if(type==='heat'){c.fillStyle='#edb14718';c.fillRect(0,0,this.w,this.h);c.strokeStyle='#f8deb0';c.globalAlpha=.1;c.lineWidth=2;for(let i=0;i<(options.quality==='low'?4:8);i++){const x=i*157+Math.sin(t+i)*10,y=this.h-(t*35+i*73)%this.h;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-8,y-12,x+8,y-24,x,y-38);c.stroke();}}
    if(type==='fog'){for(let i=0;i<3;i++){const x=((i*470+t*10)%(this.w+500))-250,y=80+(i%3)*this.h/3;const g=c.createRadialGradient(x,y,0,x,y,340);g.addColorStop(0,'rgba(218,228,213,.19)');g.addColorStop(1,'rgba(218,228,213,0)');c.fillStyle=g;c.fillRect(x-340,y-340,680,680);}}
    c.restore();
  }
}
