import {contactPose,reactionCue,attackCue,mealCue,wildlifeMuzzle} from './combat-art.js?v=20261217anatomy';
import {hatches,drawEggSite,heart,incubation,bondAge,bondCue,developmentBadge,arrivalPose,drawArrival,familyLabel} from './life-art.js?v=20261217anatomy';
import {morphology} from './morphology.js?v=20261217anatomy';
import {drawOrderRoute} from './field-orders.js?v=20261217anatomy';
import {drawMissionMarker} from './missions.js?v=20261217anatomy';
import {paintGround,pondArt,paintShelter,paintRock,updateMist} from './scenery.js?v=20261213valley';
import {camouflageStrength} from './ecology.js?v=20261217anatomy';
import {isExplored,visibleToColony} from './expedition.js?v=20261217anatomy';
import {traitStats,growthProfile,lifeStageLabel} from './evolution.js?v=20261217anatomy';
import {ANIMALS,PLANTS,TREE_TYPES} from './data.js?v=20261213orders';
import {birdInFlight,drawWildlife,WILDLIFE_RADII} from './wildlife-art.js?v=20261217anatomy';
import {drawPlant,drawTree} from './flora-art.js?v=20261213valley';
import {visibleCoat} from './appearance-genetics.js?v=20261217anatomy';
import {drawNimble,nimbleMouth,nimbleTop,LEG_EXTENSION,TORSO_RISE,PAW_DROP,strideReach} from './nimble-art.js?v=20261217anatomy';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const trait = (e, k) => Array.isArray(e.genes?.[k]) ? clamp(Number(e.genes[k][0]) + Number(e.genes[k][1]), 0, 2) : 0;
// Trunk lengths exclude tails, horns and wings. One modeled centimetre is 1.45
// world units, so all animals share the same ruler instead of arbitrary sprites.
const ART_LENGTHS={nimble:53,fox:70,wolf:80,rabbit:47,hawk:37,snake:75,croc:81,beetle:23,grasshopper:28,fish:26,frog:30,monkey:59,songbird:43,parrot:44,deer:72,boar:73,butterfly:25,bee:25,tiger:78,owl:55,thornback:70,gloamhound:78,glowtoad:45};
const WORLD_UNITS_PER_CM=1.45;
const profileSpecies=new Set(['nimble','deer','boar','fox','wolf','gloamhound','tiger','monkey','thornback','rabbit','songbird','parrot','fish','grasshopper']);
// Relative trunk and neck dimensions are articulated in the drawing. The
// frame scale only adds age and overall body size, including dimorphism.
export const bodyScale = (e,growth=growthProfile(e)) => (growth.frameLengthCm??growth.bodyLengthCm)*WORLD_UNITS_PER_CM/(ART_LENGTHS[e.type]||53);
const mix = (a,b,f) => { const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);return '#'+[16,8,0].map(k=>Math.round(((x>>k)&255)*(1-f)+((y>>k)&255)*f).toString(16).padStart(2,'0')).join(''); };
function seasonalPalette(s){const h=s.habitat||{},season=s.season?.index??0,desert=(h.temp??20)>=31,snow=(h.temp??20)<0;const blend=desert?.16:snow?.25:.46;const t=[{ground:'#b0c684',grass:'#6d925c',leaf:'#80a35d',leaf2:'#a5bb72',water:'#76b8bd'}, {ground:'#8eac70',grass:'#4d7952',leaf:'#5e854c',leaf2:'#89a761',water:'#65a8b3'}, {ground:'#c1ac79',grass:'#96854f',leaf:'#be7448',leaf2:'#deaa60',water:'#84a7ae'}, {ground:'#e1e6dd',grass:'#b2c1b6',leaf:'#a8bcb2',leaf2:'#e4e9dc',water:'#a2c6ce'}][season];return {...t,season,desert,snow,ground:mix(h.ground||'#8ca773',t.ground,season===3&&!desert?.72:blend),grass:mix(h.grass||'#577752',t.grass,.55),water:mix(h.water||'#6da4b4',t.water,.5)};}
const predators = new Set(Object.keys(ANIMALS).filter(type=>ANIMALS[type].role==='predator'));
const names = Object.fromEntries(Object.entries(ANIMALS).map(([type,spec])=>[type,spec.name]));
function rng(seed) { let a = (Number(seed) || 17) >>> 0; return () => { a += 0x6D2B79F5; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ellipse(c,x,y,rx,ry,fill,stroke) { c.beginPath(); c.ellipse(x,y,rx,ry,0,0,TAU); if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.strokeStyle=stroke;c.stroke();} }
function path(c, pts, fill, stroke, close=true) {c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}

// A cached pose is one frame of a walk cycle, shared by animals with the same appearance.
// Keep the same 15.5 MiB pixel budget across both fidelity levels. On
// slow devices, fit a complete gait for every adult in a full colony.
const POSE_BYTES = 144*144*196*4;
const POSE_KEYS = ['coat', 'fat', 'horns', 'ears', 'legs', 'tail', 'camo', 'fur',
  'armor', 'webbing', 'claws', 'display', 'spines', 'venom', 'sail'];
function poseKey(e, growth, moving, frame, state) {
  let phenotype=0;
  for (const key of POSE_KEYS) phenotype=phenotype*3+trait(e,key);
  const pigment=e.type==='nimble'?visibleCoat(e,state).id:0;
  // Physical scale is always applied live. Refresh proportions of growing
  // offspring at regular intervals and at each developmental transition.
  const stage=Math.floor(growth.ageFraction*12);
  return e.type+'/'+e.sex+'/'+e.diet+'/'+phenotype+'/'+pigment+'/'+morphology(e).key+'/'+stage+
    '/'+growth.development+'/'+growth.stage+'/'+Number(moving)+'/'+frame;
}

// One lens for both founders. Reserve room for the longest legs so changing
// a leg or body-size allele never compresses the corresponding portrait.
function portraitFrame(e,w,h,founder) {
  const form=morphology(e),neck=form.neckFactor-.5;
  const legs=trait(e,'legs'),ears=trait(e,'ears');
  const display=e.sex==='M'?form.ornament:-1;
  const feeding=e.eatTime>0||e.drinkTime>0||['drinking','eating','feeding','grazing','eating soil invertebrates'].includes(e.action);
  const top=nimbleTop(e);
  const bottom=Math.max(23+legs*LEG_EXTENSION,feeding?33+5.2*legs:0);
  const left=18*form.lengthFactor+Math.max(17+7.5*trait(e,'tail'),display===3?32:display===0?28:0);
  const right=12.5*form.lengthFactor+5.9*neck+Math.max(23+4*ears,display===1?26:0)+(feeding?16:0);
  // Fit the maximum size allele, independent of the current size slider.
  // When building founders, leave headroom for both sex-size controls too.
  const largest={...e,age:growthProfile(e).maturity,genes:{...e.genes,size:[1,1]}};
  const scale=bodyScale(largest)*(founder?1.14/form.sizeFactor:1);
  const zoom=Math.min(3.7,w*.94/(scale*(left+right)),h*.95/(scale*(top+Math.max(bottom,39))));
  return {top,bottom,left,right,zoom};
}

export class Renderer {
  constructor(canvas) {
    this.canvas=canvas; this.ctx=canvas.getContext('2d',{alpha:false}); this.cache=null; this.w=1;this.h=1;this.dpr=1;
    this.options={};this.t=0;this.positionsMap=new Map();this.liveObjects=[];this.seenIds=new Set();this.staticObjects=[];this.vegetationSprites=new Map();this.poseSlots=new Map();this.objectWorld=null;this.palette=null;this.floraOptions={};this.plantView={};this.resize(); this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);
  }
  resize(){
    const bounds=this.canvas.getBoundingClientRect();
    this.w=Math.max(1,bounds.width);this.h=Math.max(1,bounds.height);
    this.dpr=Math.min(window.devicePixelRatio||1,this.options.quality==='low'?1:1.25)*(this.options.renderScale||1);
    const width=Math.round(this.w*this.dpr),height=Math.round(this.h*this.dpr);
    // Reassigning even an identical width clears the just-painted canvas.
    if(this.canvas.width!==width)this.canvas.width=width;
    if(this.canvas.height!==height)this.canvas.height=height;
  }
  screenToWorld(clientX,clientY,camera){const b=this.canvas.getBoundingClientRect();return{x:(clientX-b.left-this.w/2)/camera.zoom+camera.x,y:(clientY-b.top-this.h/2)/camera.zoom+camera.y};}
  worldToScreen(x,y,camera){return{x:(x-camera.x)*camera.zoom+this.w/2,y:(y-camera.y)*camera.zoom+this.h/2};}
  visible(x,y,r=90){return x+r>this.left&&x-r<this.right&&y+r>this.top&&y-r<this.bottom;}
  terrain(s){
    const world=s.world,season=s.season?.index||0;
    if(this.objectWorld!==world){
      this.objectWorld=world;
      this.poseSlots.clear();
      this.staticObjects=[];
      const groups=[['rock',world.rocks],['bush',world.bushes],['shelter',world.shelters],['tree',world.trees]];
      for(const [kind,list] of groups)for(const o of list||[]){
        const tall=kind==='tree'||kind==='bush'&&PLANTS[o.kind]?.tree;
        // Depth and approximate silhouette for fading foreground scenery.
        const cave=kind==='shelter',wide=cave?(o.r||65)*1.18:tall?48:25;
        this.staticObjects.push({y:o.y+(tall?15:0),kind,o,wide,high:cave?wide:tall?108:38});
      }
      this.staticObjects.sort((a,b)=>a.y-b.y);
      this.cache=null;
    }
    if(this.cache&&this.palette.season===season)return;
    this.palette=seasonalPalette(s);
    this.vegetationSprites.clear();
    const ground=paintGround(world,this.palette,s.level,rng(world.seed));
    this.cache=ground.canvas;
    this.fieldDetails=ground.texture;
    this.shoreline=pondArt(this.palette,s.level,rng(world.seed^0x58e9));
    this.shelterSprite=document.createElement('canvas');
    this.shelterSprite.width=300;this.shelterSprite.height=183;
    const c=this.shelterSprite.getContext('2d');
    c.setTransform(1.5,0,0,1.5,150,120);
    paintShelter(c,86,this.palette);
  }
  visualRecord(e){
    let rec=this.positionsMap.get(e.id);
    if(!rec){const pose=Object.create(e);pose.x=e.x;pose.y=e.y;pose.angle=e.angle||0;rec={entity:e,pose,growth:{},growthAge:NaN,growthGenes:null,record:{y:e.y,kind:'animal',o:pose}};this.positionsMap.set(e.id,rec);}
    if(rec.entity!==e&&rec.pose!==e){rec.entity=e;Object.setPrototypeOf(rec.pose,e);rec.growthAge=NaN;}
    return rec;
  }
  profileFor(e){
    const rec=this.visualRecord(e);if(rec.growthAge!==e.age||rec.growthGenes!==e.genes||rec.growthDNA!==e.bodyDNA||rec.growthSex!==e.sex){growthProfile(e,rec.growth);rec.growthDNA=e.bodyDNA;rec.growthSex=e.sex;rec.growthAge=e.age;rec.growthGenes=e.genes;}return rec.growth;
  }
  position(e,options){
    const rec=this.visualRecord(e),p=rec.pose,dt=clamp(options.frameDt||1/60,1/240,.08),snap=options.reducedMotion||Math.hypot(e.x-p.x,e.y-p.y)>170;
    const f=snap?1:1-Math.exp(-34*dt),dx=(e.x-p.x)*f,dy=(e.y-p.y)*f;
    // Distance, not wall time, drives the Nimble gait. Each half-cycle
    // carries the body twice the paw reach. Keep this out of saved state.
    if(e.type==='nimble'&&!snap&&(dx||dy)){
      const span=2*strideReach(trait(e,'legs'))*bodyScale(e,this.profileFor(e));
      p.walkPhase=((p.walkPhase||0)+Math.min(.94,Math.PI*Math.hypot(dx,dy)/span))%TAU;
    }
    p.x+=dx;p.y+=dy;let da=(e.angle||0)-p.angle;da=Math.atan2(Math.sin(da),Math.cos(da));p.angle+=da*f;
    return p;
  }
  draw(s,camera,selectedId,options={}){
    if(!s?.world)return;this.simState=s;this.ponds=s.world.ponds||[];this.options=options;const desiredDpr=Math.min(window.devicePixelRatio||1,options.quality==='low'?1:1.25)*(options.renderScale||1);if(this.dpr!==desiredDpr)this.resize();this.terrain(s);const c=this.ctx,t=s.time||0,z=camera.zoom||.65;this.t=options.reducedMotion?0:t;
    c.setTransform(this.dpr,0,0,this.dpr,0,0);c.fillStyle='#142940';c.fillRect(0,0,this.w,this.h);this.left=camera.x-this.w/2/z;this.right=camera.x+this.w/2/z;this.top=camera.y-this.h/2/z;this.bottom=camera.y+this.h/2/z;
    c.save();c.translate(this.w/2,this.h/2);c.scale(z,z);c.translate(-camera.x,-camera.y);c.drawImage(this.cache,0,0,s.world.w,s.world.h);
    if(z>.48&&options.quality!=='low'){
      c.save();
      c.beginPath();c.rect(0,0,s.world.w,s.world.h);c.clip();
      c.globalAlpha=clamp((z-.48)*3,0,1);
      const row=Math.max(0,Math.floor(this.top/448)),column=Math.max(0,Math.floor(this.left/512));
      for(let y=row*448;y<Math.min(this.bottom,s.world.h);y+=448){
        for(let x=column*512;x<Math.min(this.right,s.world.w);x+=512)c.drawImage(this.fieldDetails,x,y,512,448);
      }
      c.restore();
    }
    const winter=this.palette.season===3&&!this.palette.desert||this.palette.snow;
    this.zoom=z;
    // Resources change independently of the cached ground: only a few ellipses per pond.
    for(const p of s.world.ponds||[]){
      if(!this.visible(p.x,p.y,Math.max(p.rx,p.ry)*1.5))continue;
      const dx=229*p.rx/175,dy=164*p.ry/110;
      c.drawImage(this.shoreline,p.x-dx,p.y-dy,dx*2,dy*2);
      if(!this.explored(s,p.x,p.y))continue;
      const fullness=clamp((p.water??p.waterCapacity??100)/Math.max(1,p.waterCapacity??100),0,1),wet=Math.sqrt(fullness);
      if(fullness<.94){c.save();c.fillStyle=this.palette.desert?'#bda875':'#9ca17b';c.globalAlpha=.8;c.beginPath();c.ellipse(p.x,p.y,p.rx,p.ry,0,0,TAU);c.ellipse(p.x,p.y,p.rx*wet,p.ry*wet,0,0,TAU,true);c.fill('evenodd');c.globalAlpha=.7;c.lineWidth=1.5;ellipse(c,p.x,p.y,p.rx*wet,p.ry*wet,null,'#d8dbc0');c.restore();}
      if(!winter&&fullness>.01){const count=this.options.quality==='low'?1:3;for(let j=0;j<count;j++){const phase=(this.t*.22+j*.31)%1;c.globalAlpha=(1-phase)*.22;c.lineWidth=1.4;ellipse(c,p.x+Math.sin(j*7)*p.rx*.5*wet,p.y+Math.cos(j*5)*p.ry*.5*wet,7+phase*23,2+phase*7,null,'#daeee0');}c.globalAlpha=1;}
      if(fullness<.22){c.save();c.font='bold 12px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#ede5c5';c.fillStyle='#8d4d3b';const label=fullness<.01?'DRY POND':'LOW WATER';c.strokeText(label,p.x,p.y+p.ry*.6);c.fillText(label,p.x,p.y+p.ry*.6);c.restore();}
    }
    if(options.commandTo)drawOrderRoute(c,options.commandFrom,options.commandTo,z,this.t,options.reducedMotion);
    const live=this.liveObjects,ids=this.seenIds;live.length=0;ids.clear();
    // The partner lookup contains only visible living animals in this frame.
    const pairs=this.pairPoses??=new Map();pairs.clear();
    for(const e of s.entities||[]){
      if(e.hp>0&&e.wildPregnancy&&hatches(e)){
        const site=e.wildPregnancy.child;
        if(site&&this.visible(site.x,site.y,25)&&this.inSight(s,site.x,site.y))
          drawEggSite(c,e.wildPregnancy,z,options.reducedMotion,options.quality==='low');
      }
      ids.add(e.id);if(!this.visible(e.x,e.y,110)||!this.inSight(s,e.x,e.y))continue;
      const rec=this.visualRecord(e).record;
      if(e.hp<=0){if(s.time-(e.deathAt??s.time)<5){rec.y=e.y;rec.kind='fallen';rec.o=e;live.push(rec);}continue;}
      const v=this.position(e,options);rec.y=v.y;rec.kind='animal';rec.o=v;live.push(rec);
      if(e.courtPartner)pairs.set(e.id,v);
      const clutch=e.pregnancy||e.wildPregnancy;
      if(clutch&&bondAge(e,clutch)<1.65)pairs.set(-clutch.fatherId,v);
      if((e.type==='hawk'||e.type==='owl')&&['warning','swooping'].includes(e.action)&&e.target&&Number.isFinite(e.target.x)&&Number.isFinite(e.target.y)&&this.visible(e.target.x,e.target.y,110)&&this.inSight(s,e.target.x,e.target.y))this.hawkWarning(c,e,e.target,z);
    }
    for(const id of this.positionsMap.keys())if(!ids.has(id))this.positionsMap.delete(id);
    if(pairs.size)for(const obj of live)if(obj.kind==='animal'&&pairs.has(-obj.o.id))pairs.set(obj.o.id,obj.o);
    live.sort((a,b)=>a.y-b.y);let a=0,b=0;const fixed=this.staticObjects;
    // Fade only scenery in front of a nearby colony member or the animal
    // under inspection. The sorted list limits the search to a narrow strip.
    while(a<fixed.length||b<live.length){
      const ob=b>=live.length||a<fixed.length&&fixed[a].y<=live[b].y?fixed[a++]:live[b++];
      if(ob.kind==='animal'){this.animal(c,ob.o,ob.o.id===selectedId,z);continue;}
      if(ob.kind==='fallen'){this.fallen(c,ob.o,z);continue;}
      const o=ob.o;
      if(!this.visible(o.x,o.y,(o.r||40)+90)||!this.explored(s,o.x,o.y))continue;
      let alpha=1;
      if(z>.42)for(let i=b-1;i>=0;i--){
        const item=live[i],dy=ob.y-item.y;
        if(dy>ob.high)break;
        if(item.kind!=='animal'||item.o.type!=='nimble'&&item.o.id!==selectedId)continue;
        const dx=Math.abs(o.x-item.o.x);
        if(dx>ob.wide)continue;
        // Feather the outer edge so distant branches stay opaque.
        const edge=Math.min(ob.wide-dx,ob.high-dy);
        alpha=Math.min(alpha,1-.21*Math.min(1,edge/18));
        if(alpha<=.791)break;
      }
      if(alpha<1)c.globalAlpha=alpha;
      this[ob.kind](c,o,s);
      if(alpha<1)c.globalAlpha=1;
    }
    for(const landmark of s.expedition?.landmarks||[])if(this.visible(landmark.x,landmark.y,100)&&this.explored(s,landmark.x,landmark.y))this.landmark(c,landmark,(s.expedition.discovered||[]).includes(landmark.id),z);

    if(s.beacon&&this.explored(s,s.beacon.x,s.beacon.y)){const q=s.beacon;c.save();c.translate(q.x,q.y);c.lineWidth=2.5/z;c.setLineDash([5/z,7/z]);ellipse(c,0,0,30,19,null,'#4f91da');c.setLineDash([]);c.strokeStyle='#365779';c.lineWidth=3;c.beginPath();c.moveTo(0,5);c.lineTo(0,-45);c.stroke();path(c,[[0,-45],[23,-38],[0,-29]],'#f2cb57','#91722e');c.restore();}
    const effects=s.effects||[];for(let effectIndex=Math.max(0,effects.length-24);effectIndex<effects.length;effectIndex++){const e=effects[effectIndex];if(!this.visible(e.x,e.y,100)||!this.inSight(s,e.x,e.y))continue;c.save();c.globalAlpha=clamp(e.life,0,1);c.fillStyle=e.color||'#fff0bb';c.strokeStyle='#304a5a';c.lineWidth=3;c.font='bold 15px system-ui';c.textAlign='center';c.strokeText(e.text||'',e.x,e.y);c.fillText(e.text||'',e.x,e.y);c.restore();}
    this.worldWeather(c,s,options);this.fog(c,s,z);drawMissionMarker(c,s,z,this.t);c.restore();this.screenWeather(c,s,options);this.drawScale(c,z);
  }
  explored(s,x,y){return !s.exploration||isExplored(s,x,y);}
  inSight(s,x,y){return !s.exploration||visibleToColony(s,x,y);}
  fog(c,s,z){
    const fog=s.exploration;
    if(!fog?.cells||!fog.cols||!fog.rows)return;
    if(this.fogSource!==fog||this.fogVersion!==fog.revision){
      this.fogMask=updateMist(this.fogMask,fog);
      this.fogVersion=fog.revision;
      this.fogSource=fog;
    }
    const cell=fog.cellSize||200;
    if(this.fogMask)c.drawImage(this.fogMask,0,0,fog.cols*cell,fog.rows*cell);
    const x=(this.left+this.right)/2,y=(this.top+this.bottom)/2;
    if(!this.explored(s,x,y)&&z>.4){
      c.save();c.font=`600 ${14/z}px system-ui`;c.textAlign='center';c.fillStyle='#d5ebfc';
      c.fillText('Unexplored · send a Nimble here',x,y);
      c.restore();
    }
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
  faceCreature(c,e,angle,moving=false){
    const perchedOwl=e.type==='owl'&&!birdInFlight(e,moving,this.profileFor(e));
    if(!perchedOwl&&!profileSpecies.has(e.type)){c.rotate(angle);return;}
    // Keep side profiles right side up. A short dead band near vertical
    // prevents a small steering correction from flipping the animal's body.
    const facing=Math.cos(angle),record=this.visualRecord(e);
    if(record.profileSide===undefined||Math.abs(facing)>.16)record.profileSide=facing<0?-1:1;
    c.scale(record.profileSide,1);
    c.rotate(Math.sin(angle)*(e.type==='nimble'?.13:.48));
  }
  fallen(c,e,z){
    const age=Math.max(0,(this.simState.time||0)-(e.deathAt??this.simState.time)),alpha=clamp(1-age/5,0,1)*.65;
    c.save();c.translate(e.x,e.y);c.globalAlpha=alpha;this.faceCreature(c,e,(e.angle||0)+.35);const scale=bodyScale(e,this.profileFor(e));c.scale(scale,scale*.55);c.lineWidth=1.5;c.lineCap='round';c.lineJoin='round';this.species(c,e,0,false);c.restore();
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
    const tall=entity.type==='rabbit'?115:entity.type==='deer'||entity.type==='hawk'?104:86;
    // Magnify young Nimbles in thumbnails while keeping their relative sizes
    // and developmental features visible. Habitat animals use the full ruler.
    const scale=nimble?bodyScale(entity,growth)/Math.sqrt(growth.scale):Math.min(w/wide,h/tall)*growth.scale;
    let portraitZoom=1,bodyY=h*.5,bodyX=w*.5;
    if(nimble){
      const frame=portraitFrame(entity,w,h,options.founderPreview);
      portraitZoom=frame.zoom;
      const other=options.paired;
      if(other?.type==='nimble'){
        const peer=portraitFrame(other,w,h,options.founderPreview);
        portraitZoom=Math.min(peer.zoom,frame.zoom);
      }
      bodyY+=(frame.top-frame.bottom)*.5*scale*portraitZoom;
      bodyX+=(frame.left-frame.right)*.5*scale*portraitZoom;
    }
    const phase=options.reducedMotion?0:(options.time||0)*2.5;
    c.save();
    c.translate(bodyX,nimble?bodyY:h*(entity.type==='rabbit'?.64:entity.type==='deer'?.62:.5));
    c.scale(scale*portraitZoom,scale*portraitZoom);
    if(nimble){
      ellipse(c,-3,19+LEG_EXTENSION*trait(entity,'legs'),25,3.3,'#19374d26');
    }else{
      ellipse(c,-2,16,29,4.5,'#395e7820');
      c.rotate(-.18);
    }
    c.lineCap='round';c.lineJoin='round';c.lineWidth=1.5;
    // Identification portraits and previews always show opaque pigments.
    if(nimble)drawNimble(c,entity,phase,false,growth,!!options.reducedMotion,visibleCoat(entity,options.habitatState||this.simState));
    else this.species(c,entity,phase,false);
    c.restore();
  }
  hawkWarning(c,e,q,z){
    const diving=e.action==='swooping',progress=1-clamp((e.phaseTime??1.6)/1.6,0,1),pulse=this.options.reducedMotion?0:Math.sin(this.t*9)*3;
    c.save();c.translate(q.x,q.y);c.fillStyle=diving?'#dc725d22':'#efb95925';ellipse(c,0,0,42,27,c.fillStyle);c.lineWidth=2.5/z;c.setLineDash([6/z,5/z]);ellipse(c,0,0,42+pulse,27+pulse*.6,null,diving?'#dc795f':'#f4cb73');c.setLineDash([]);c.lineWidth=2/z;c.beginPath();c.ellipse(0,0,35,22,0,-Math.PI/2,-Math.PI/2+TAU*progress);c.strokeStyle='#fff0bc';c.stroke();
    const drift=this.options.reducedMotion?0:Math.sin(this.t*3)*8;c.translate(drift,-8);c.rotate((e.angle||0)+.1);c.globalAlpha=diving?.43:.27;path(c,[[-19,0],[-9,-6],[-20,-25],[1,-13],[10,-5],[21,-3],[26,0],[21,3],[10,5],[1,13],[-20,25],[-9,6]],'#203d35');c.globalAlpha=1;c.rotate(-(e.angle||0)-.1);c.translate(-drift,8);c.font='bold 15px system-ui';c.textAlign='center';c.lineWidth=3/z;c.strokeStyle='#32453a';c.fillStyle=diving?'#ffd1a1':'#fff0be';const bird=e.type==='owl'?'OWL':'HAWK',text=diving?bird+' DIVING':bird+' DIVE';c.strokeText(text,0,-38);c.fillText(text,0,-38);c.restore();
  }
  rock(c,o){if(o.kind==='crystal'){c.save();c.translate(o.x,o.y);const r=o.r||22;ellipse(c,3,8,r,7,'#364a6b25');for(let j=0;j<3;j++){const x=(j-1)*r*.55,h=r*(.9+(j%2)*.7);path(c,[[x-r*.23,7],[x-r*.2,-h*.55],[x,-h],[x+r*.23,-h*.57],[x+r*.27,7]],j%2?'#a5b8d7':'#8da5bf','#607b9c');path(c,[[x,-h],[x+r*.23,-h*.57],[x+r*.27,7],[x,5]],'#cfdbdf55');}c.restore();return;}paintRock(c,o.x,o.y,o.r||20,this.palette.snow||this.palette.season===3&&!this.palette.desert);}
  vegetationOptions(s){const p=this.palette||seasonalPalette(s),v=this.floraOptions;v.time=this.t;v.reducedMotion=!!this.options.reducedMotion;v.quality=this.options.quality;v.season=p.season;v.desert=p.desert;v.snow=p.snow;v.level=s.level;v.storm=s.weather?.type==='storm';return v;}
  vegetationSprite(c,view,options,tree=false){
    const tall=tree||PLANTS[view.kind]?.tree;
    const kind=view.kind;
    const count=tree?0:Math.ceil(clamp(view.food/view.capacity,0,1)*8);
    const key=tree?'tree-'+kind:kind+count;
    let sprite=this.vegetationSprites.get(key);
    const width=tall?148:72,height=tall?128:66,baseline=tall?100:46;
    if(!sprite){
      sprite=document.createElement('canvas');
      sprite.width=width*1.5;sprite.height=height*1.5;
      const ctx=sprite.getContext('2d');
      ctx.setTransform(1.5,0,0,1.5,width*.75,baseline*1.5);
      const source=tree?{kind,r:36,edible:false}:{kind,food:count*view.capacity/8,capacity:view.capacity};
      const still={...options,reducedMotion:true,time:0,quality:'auto'};
      if(tree)drawTree(ctx,source,still);
      else drawPlant(ctx,source,still);
      this.vegetationSprites.set(key,sprite);
    }
    const scale=tree?view.r/36:1;
    const sway=options.reducedMotion||options.quality==='low'||this.zoom<.5?0:
      Math.sin(this.t*1.6+view.x*.012)*(options.storm?.065:.018);
    if(sway)c.transform(1,0,sway,1,0,0);
    c.drawImage(sprite,-width*.5*scale,-baseline*scale,width*scale,height*scale);
  }
  bush(c,o,s){
    c.save();c.translate(o.x,o.y);
    const view=this.plantView;
    view.kind=PLANTS[o.kind]?o.kind:'berry';
    view.food=o.food;view.capacity=PLANTS[view.kind].capacity;view.x=o.x;
    const options=this.vegetationOptions(s);
    this.vegetationSprite(c,view,options);
    if((o.pollination||0)>.1&&options.quality!=='low'){
      c.globalAlpha=.65;
      for(let j=0;j<2;j++){
        const a=options.reducedMotion?j*2:this.t*.9+j*2;
        ellipse(c,Math.cos(a)*25,-8+Math.sin(a)*12,1.6,1.6,'#fff27e');
      }
    }
    c.restore();
  }
  shelter(c,o){
    const scale=(o.r||65)/86;
    c.drawImage(this.shelterSprite,o.x-100*scale,o.y-80*scale,200*scale,122*scale);
    if(this.options.labels){
      c.save();c.font='bold 13px system-ui';c.textAlign='center';c.fillStyle='#f3f8df';
      c.strokeStyle='#1c3449';c.lineWidth=3;
      c.strokeText('Shelter',o.x,o.y+42*scale);c.fillText('Shelter',o.x,o.y+42*scale);c.restore();
    }
  }
  tree(c,o,s){
    c.save();c.translate(o.x,o.y);
    const view=this.plantView;
    view.kind=TREE_TYPES[o.kind]?o.kind:s.habitat?.name?.match(/Pine|Snow|Highland/)?'pine':'oak';
    view.r=o.r||36;view.x=o.x;
    this.vegetationSprite(c,view,this.vegetationOptions(s),true);
    c.restore();
  }
  species(c,e,p,m){
    const type=e.type,growth=this.profileFor(e);
    if(type==='nimble'){drawNimble(c,e,p,m,growth,!!this.options.reducedMotion,visibleCoat(e,this.simState));return;}
    const shape=morphology(e);
    c.save();
    // Apply species-specific proportions inside the common adult ruler.
    // The deer neck articulates at the shoulder in mammal-art.
    c.scale(e.type==='deer'?1+.78*(shape.lengthFactor-1):shape.bodyLengthFactor,shape.depthFactor);
    if(!drawWildlife(c,e,p,m,growth)){
      if(type==='rabbit')this.rabbit(c,e,p,m,growth);else if(type==='hawk')this.hawk(c,e,p,growth);else if(type==='snake')this.snake(c,e,p);else if(type==='croc')this.croc(c,e,p);else if(type==='fish')this.fish(c,e,p);else if(type==='frog')this.frog(c,e,p,growth);else if(type==='beetle'||type==='grasshopper')this.bug(c,e,p,growth);
    }
    this.inheritedExtras(c,e,p);c.restore();
  }
  inheritedExtras(c,e,p){
    const spines=trait(e,'spines'),sail=trait(e,'sail'),venom=trait(e,'venom'),flare=(e.defendTime||0)>0?4:0,breathe=this.options.reducedMotion?0:Math.sin(p*.5)*1.1;
    if(['frog','glowtoad'].includes(e.type)&&this.profileFor(e).development!=='tadpole'&&(e.action==='hunting'||(e.attack||0)>0)){c.save();const reach=this.options.reducedMotion?25:13+(Math.sin(this.t*13)+1)*10;c.strokeStyle='#d78d96';c.lineWidth=2.6;c.beginPath();c.moveTo(21,1);c.quadraticCurveTo(29,Math.sin(this.t*5)*2,21+reach,0);c.stroke();ellipse(c,22+reach,0,2.4,1.8,'#e7b0ab');c.restore();}
    if(!sail&&!spines&&!venom)return;
    if(this.profileFor(e).development!=='adult-form')return;
    // Fins attach in the fish outline. Dorsal scutes sit on the middle of
    // top views. Anchoring them on the flanks would resemble extra legs.
    const type=e.type;
    if((type==='croc'||type==='glowtoad'||type==='beetle')&&(sail||spines)){
      c.save();c.lineWidth=1;
      c.translate(type==='croc'?-6:-4,0);
      const w=type==='croc'?16:type==='glowtoad'?11:6;
      if(sail){
       c.beginPath();c.moveTo(-w,1);c.quadraticCurveTo(-w*.48,-4-sail*1.6+breathe*.45,w,0);
       c.quadraticCurveTo(0,3,-w,1);c.fillStyle='#df9d59';c.fill();c.strokeStyle='#794f34';c.stroke();
      }
      if(spines)for(let i=-2;i<=2;i++)for(const sign of [-1,1]){
       const x=w*.35*i,y=sign*w*.33;
       path(c,[[x+2.1,y],[x-1,y+1.65],[x-3-spines-flare*.45,y+sign*1.3],[x-1,y-1.65]],'#efe3af','#705d41');
      }
      c.restore();
    }
    if((type==='gloamhound'||type==='thornback')&&(spines||sail)){
     const thorn=type==='thornback';
     c.save();c.translate(-4,thorn?-17:-9);c.lineWidth=1;
     if(sail){
      path(c,[[-12,1],[-9,-4],[-5,-7-sail*2+breathe*.35],[3,-6-sail*2],[11,-2],[13,1],[1,0]],'#d99963','#724937');
     }
     if(spines)for(let i=-2;i<=2;i++){
      const x=i*5.8,y=thorn?i*i*.9:0;
      path(c,[[x-2.4,y],[x-4.4,y-5-spines*2-flare],[x+.4,y-3],[x+2.4,y+.6]],'#e5dab9','#6b5d50');
     }
     c.restore();
    }
    if(venom&&type==='snake'&&e.attack>0){
      const y=-5+Math.sin(p*.7)*3;
      for(const side of [-1,1])path(c,[[29,y+side*3.8],[35+venom,y+side*3.1],[31,y+side*1.6]],'#fcf5d9','#6a5942');
    }
    if(venom&&(type==='glowtoad'||type==='gloamhound')){
      for(let i=0;i<3;i++)ellipse(c,-10+i*5,type==='glowtoad'?5:-4,1.8,1.25,'#d7f675','#50743c');
    }
  }
  drawPlantPortrait(canvas,kind,options={}){
    if(!canvas)return;const bounds=canvas.getBoundingClientRect(),w=bounds.width||canvas.width||180,h=bounds.height||canvas.height||130,dpr=Math.min(window.devicePixelRatio||1,options.quality==='low'?1:1.25);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.fillStyle='#eef3e9';c.fillRect(0,0,w,h);const tree=String(kind).startsWith('tree:'),id=tree?String(kind).slice(5):PLANTS[kind]?kind:'berry',tall=tree||PLANTS[id]?.tree,fit=tall?Math.min(w/150,h/120):Math.min(w/85,h/70)*.9;c.save();c.translate(w*.5,h*(tall?.87:.7));c.scale(fit,fit);const view={time:0,reducedMotion:true,quality:options.quality||'auto',season:options.season||0,desert:false};if(tree)drawTree(c,{kind:id,r:36},view);else drawPlant(c,{kind:id,food:PLANTS[id]?.capacity||9,capacity:PLANTS[id]?.capacity||9},view);c.restore();
  }
  // One gentle fade on entering concealment. Stalking, fleeing, and hiding
  // cannot leave a sprite translucent, even during a prolonged encounter.
  hidingOpacity(e,concealed,quiet){
    if(quiet||!(e.hideTime>0||e.chameleonTime>0||trait(e,'camo')))return 1;
    const rec=this.visualRecord(e),now=this.simState.time;
    const active=e.hideTime>0||e.chameleonTime>0||e.action==='fleeing'||e.action==='stalking';
    if(!active){rec.concealing=false;return 1;}
    if(!rec.concealing&&concealed>0){
      rec.concealing=true;
      if(rec.pulseStart==null||now<rec.pulseStart||now-rec.pulseStart>4)rec.pulseStart=now;
    }
    const elapsed=now-rec.pulseStart;
    return concealed>0&&elapsed>=0&&elapsed<1.2?1-Math.sin(elapsed*Math.PI/1.2)*(.18+.12*concealed):1;
  }
  animal(c,e,selected,z){
    const type=e.type,n=type==='nimble',moving=Math.hypot(e.vx||0,e.vy||0)>4,action=e.action||'',courting=action==='courting',quiet=this.options.reducedMotion;
    const growth=this.profileFor(e),phase=quiet?0:this.t*(moving?10:2)+(Number(e.id)||e.x)*.1,scale=bodyScale(e,growth),radius=(WILDLIFE_RADII[type]||(n?26:type==='wolf'?32:type==='croc'?42:type==='fox'?29:type==='rabbit'?41:type==='hawk'?31:15))*scale;
    const legTier=n?trait(e,'legs'):0, torsoRise=legTier*TORSO_RISE;
    const seekingSoilPrey=n&&action==='hunting soil invertebrates',eatingSoilPrey=n&&action==='eating soil invertebrates';
    const hiding=e.hideTime>0||e.chameleonTime>0||action==='fleeing'||action==='stalking';
    const concealed=hiding?camouflageStrength(e,this.simState):0,opacity=this.hidingOpacity(e,concealed,quiet),defending=(e.defendTime||0)>0,attacking=(e.attack||0)>0,feeding=eatingSoilPrey||(e.eatTime||0)>0||['feeding','eating','grazing'].includes(action),drinking=(e.drinkTime||0)>0||action==='drinking',leaping=(e.leapTime||0)>0,burrowing=(e.burrowTime||0)>0,calling=(e.alarmTime||0)>0,poisoned=(e.poisonTime||0)>0,flashing=(e.flashTime||0)>0;
    const angle=Number.isFinite(e.angle)?e.angle:Math.atan2(e.vy||0,e.vx||1),fast=moving&&((e.dashTime||0)>0||['hunting','chasing','fleeing','lunging','swooping','repelled','pouncing','gliding','leaping','flying'].includes(action));
    c.save();c.translate(e.x,e.y);c.globalAlpha=opacity;ellipse(c,3,n?(18+legTier*PAW_DROP)*scale:8,radius*(leaping?.57:.8),radius*(n?.17:leaping?.2:.3),'#1f41442a');c.globalAlpha=1;
    if(burrowing){c.save();ellipse(c,0,3,radius*.82,radius*.43,'#796449','#b9a177');c.strokeStyle='#d7c39b';c.lineWidth=2;for(let j=0;j<4;j++){const a=j*1.7+(quiet?0:this.t*.7);c.beginPath();c.moveTo(Math.cos(a)*(radius*.8),Math.sin(a)*(radius*.4));c.lineTo(Math.cos(a)*(radius+5),Math.sin(a)*(radius*.6));c.stroke();}c.restore();}
    if(calling||flashing){c.save();const color=flashing?'#caf4c7':'#b6dbff';c.lineWidth=2;for(let j=0;j<(this.options.quality==='low'?1:2);j++){const f=quiet?.55:(this.t*1.8+j*.5)%1;c.globalAlpha=(1-f)*.7;ellipse(c,0,0,radius+12+f*45,(radius+12+f*45)*.72,null,color);}c.restore();}
    if(poisoned){c.save();for(let j=0;j<(this.options.quality==='low'?1:3);j++){const f=quiet?.5:(this.t*.8+j*.33)%1;c.globalAlpha=(1-f)*.75;ellipse(c,-radius*.6+j*radius*.6,-radius-f*18,2.5,2.5,'#91ce85');}c.restore();}
    if(selected){
      const rx=radius+8,ry=n?rx*.4:rx*.66;
      const floor=n?(16+legTier*PAW_DROP)*scale:3;
      c.save();
      c.lineWidth=4/z;
      ellipse(c,0,floor,rx,ry,'#ffe88738','#243e62bb');
      c.lineWidth=2/z;
      ellipse(c,0,floor,rx,ry,null,'#ffdb62');
      c.lineCap='round';c.lineWidth=2.4/z;c.strokeStyle='#fff9e6';
      const spin=quiet?0:this.t*.65;
      c.beginPath();c.ellipse(0,floor,rx,ry,0,spin,spin+.51);
      c.moveTo(-rx*Math.cos(spin),floor-ry*Math.sin(spin));
      c.ellipse(0,floor,rx,ry,0,spin+Math.PI,spin+Math.PI+.51);c.stroke();
      c.restore();
    }
    const arriving=e.origin==='born'&&e.age<2.5;
    if(arriving)drawArrival(c,e,radius,z,quiet,this.options.quality==='low');
    const dodging=e.evading&&e.hitCooldown>0;
    const contactAngle=Number.isFinite(e.contactAngle)?e.contactAngle:angle;
    if(defending){
      const pulse=quiet?0:Math.sin(phase*2)*2;
      c.save();c.lineWidth=2/z;c.globalAlpha=.87;
      ellipse(c,0,1,radius+8+pulse,(radius+8+pulse)*.72,null,'#ffe389');
      // Keep the shield above the defending body even during counterattacks.
      c.translate(Math.cos(contactAngle)*radius*.58,-radius*.69);
      c.lineWidth=1.45;
      path(c,[[-7,-6],[0,-9],[7,-6],[6,2],[0,8],[-6,2]],'#336dbe','#fff2b4');
      path(c,[[0,-7],[5,-5],[4,1],[0,5]],'#62affe');
      c.restore();
    }
    if(fast&&!quiet){c.save();c.rotate(Math.atan2(e.vy||0,e.vx||1));c.lineWidth=(e.dashTime||0)>0?2.5:1.7;c.lineCap='round';c.strokeStyle=action==='fleeing'||action==='repelled'?'#d6edff':'#ffe5b3';c.globalAlpha=.6*opacity;for(let j=0;j<(this.options.quality==='low'?1:3);j++){const offset=(j-1)*9,run=(Math.sin(this.t*9+j)+1)*4;c.beginPath();c.moveTo(-radius-4-run,offset);c.lineTo(-radius-14-run,offset);c.stroke();}c.restore();}
    const water=action==='swimming'||n&&(this.ponds||[]).some(q=>Math.pow((e.x-q.x)/q.rx,2)+Math.pow((e.y-q.y)/q.ry,2)<.95);
    if(water){c.save();c.lineWidth=1.2/z;c.globalAlpha=.45*opacity;for(let j=0;j<(this.options.quality==='low'?1:2);j++){const f=(this.t*.8+j*.5)%1;ellipse(c,-6-f*10,6,16+f*16,6+f*8,null,'#e5f1e4');}c.restore();}
    const clutch=e.pregnancy||e.wildPregnancy,paired=clutch&&bondAge(e,clutch)<1.65;
    const mate=e.courtPartner?this.pairPoses?.get(e.courtPartner):paired?this.pairPoses?.get(clutch.fatherId):this.pairPoses?.get(-e.id);
    const ritual=mate&&!attacking&&!defending&&!fast&&!drinking&&!feeding&&!e.target&&Math.hypot(mate.x-e.x,mate.y-e.y)<130;
    const courtAngle=ritual?Math.atan2(mate.y-e.y,mate.x-e.x):angle;
    c.save();
    if(arriving)arrivalPose(c,e,radius,quiet);
    if(attacking||e.flash>0||dodging)contactPose(c,e,contactAngle,radius,quiet);
    const hop=leaping&&!quiet?Math.sin(clamp((e.leapTime||0)/1.6,0,1)*Math.PI)*23:0,hover=ANIMALS[type]?.bird&&growth.stage!=='newborn'&&moving&&!quiet?3+Math.sin(phase*.5)*2:0;c.translate(0,-hop-hover);this.faceCreature(c,e,attacking?contactAngle:courtAngle,moving);c.scale(scale,burrowing?scale*.45:scale);c.globalAlpha=opacity;
    const chew=!quiet&&feeding?Math.sin(this.t*16)*.7:0;
    c.translate(0,chew-torsoRise);if(seekingSoilPrey)c.rotate(.045+(quiet?0:Math.sin(phase)*.035));if(drinking&&!quiet)c.rotate(Math.sin(this.t*7)*.035);
    if(ritual&&!e.courtPartner&&!quiet){
      // A short reciprocal bow after mutual acceptance, including wild pairs.
      const elapsed=bondAge(paired?e:mate)-(e.sex==='M'?0:.35);
      const bow=Math.sin(Math.PI*clamp(elapsed/.85,0,1));
      c.translate(bow*1.3,bow*1.7);c.rotate(.1*bow);
    }
    if(moving&&['rabbit','frog','grasshopper','glowtoad'].includes(type))c.translate(0,-Math.max(0,Math.sin(phase))*(type==='grasshopper'?3:1.8));c.lineWidth=1.5;c.lineCap='round';c.lineJoin='round';this.drawFieldPose(c,e,n&&moving&&!quiet?(e.walkPhase??phase):phase,moving,growth,z,selected);
    if(e.flash>0){c.globalAlpha=clamp(e.flash,0,.5);ellipse(c,0,0,radius/scale,(radius/scale)*.7,'#fff0c4');}
    c.globalAlpha=1;
    if(attacking||feeding||drinking){
      if(n){
        const tip=nimbleMouth(e);
        c.translate(tip.x,tip.y);
      }else wildlifeMuzzle(c,e,feeding||drinking,type==='owl'&&birdInFlight(e,moving,growth),morphology(e));
      if(attacking)attackCue(c,e,trait(e,'claws'),trait(e,'venom')||ANIMALS[type]?.venom,quiet);
    }
    const mouth=0;
    if(eatingSoilPrey){
      // The small animal wriggles across the snout as the Nimble pulls it from the soil.
      const wriggle=quiet?0:Math.sin(this.t*10)*1.4;
      c.beginPath();c.moveTo(mouth-1,2);c.bezierCurveTo(mouth+4,8+wriggle,mouth+7,-2+wriggle,mouth+11,4-wriggle);
      c.strokeStyle='#7d5140';c.lineWidth=3.6;c.stroke();
      c.strokeStyle='#dba58b';c.lineWidth=1.9;c.stroke();
      ellipse(c,mouth+10,8,2.2,.9,'#8d7158');
    }else if(feeding&&!attacking)mealCue(c,e,this.t,quiet,this.options.quality==='low');
    if(drinking){c.save();c.lineWidth=1.5;c.strokeStyle='#d9f4ff';for(let j=0;j<(this.options.quality==='low'?1:2);j++){const f=quiet?.4:(this.t*.9+j*.5)%1;c.globalAlpha=1-f;ellipse(c,mouth+5,4,4+f*10,2+f*4,null,'#e0f5ff');}c.globalAlpha=.9;path(c,[[mouth,0],[mouth-2,-5],[mouth+1,-10],[mouth+4,-5],[mouth+3,0]],'#79caf0','#e1f7ff');c.restore();}c.restore();
    if(dodging||e.flash>0)reactionCue(c,e,radius,z,quiet,this.options.quality==='low');
    const labelRoom=this.options.labels||selected&&this.options.selectedLabel?18:0;
    // Keep text and health bars clear of the neck, horns and ear tips.
    const headroom=n?(nimbleTop(e)+torsoRise)*scale+hop:
      type==='rabbit'?(46+3*trait(e,'ears'))*scale:radius+hover;
    if(paired||courting)bondCue(c,e,mate,headroom+labelRoom,z,quiet);
    else if(clutch){
      const unit=Math.max(.64,Math.min(1.7,1/z))*(n||selected?1:.77);
      developmentBadge(c,e,-radius-8*unit,-radius*.66,unit,1-clutch.remaining/incubation(e),quiet);
    }else if(e.rejectionCooldown>5.75){
      const rise=quiet?0:8*(8-e.rejectionCooldown);
      heart(c,2,-radius-torsoRise*scale-15-rise,9,'#d95857',true);
    }
    const heat=Math.max(0,e.heatStress||0),cold=Math.max(0,e.coldStress||0),elderly=growth.stage==='elder';
    if(heat>0){c.save();c.strokeStyle='#df8157';c.lineWidth=1.8;c.globalAlpha=.8;for(let j=0;j<(this.options.quality==='low'?1:3);j++){const x=-12+j*12,wave=quiet?0:Math.sin(this.t*4+j)*3;c.beginPath();c.moveTo(x,-radius-3);c.bezierCurveTo(x-4+wave,-radius-11,x+4+wave,-radius-19,x,-radius-28);c.stroke();}c.restore();}
    if(cold>0){c.save();c.strokeStyle='#d6eeff';c.lineWidth=1.6;c.globalAlpha=.85;const x=radius+11,y=-radius*.4;for(let j=0;j<3;j++){const a=j*Math.PI/3;c.beginPath();c.moveTo(x-Math.cos(a)*7,y-Math.sin(a)*7);c.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7);c.stroke();}c.restore();}
    if(elderly){c.save();c.strokeStyle='#cfb77d';c.lineWidth=1.3;ellipse(c,-radius-7,-radius*.4,6,6,'#f9edcb','#a28a63');c.beginPath();c.moveTo(-radius-7,-radius*.4-4);c.lineTo(-radius-7,-radius*.4);c.lineTo(-radius-4,-radius*.4+2);c.stroke();c.restore();}
    if((e.hydration??100)<25){c.save();c.translate(radius+9,-radius*.6);path(c,[[0,-8],[-5,1],[-4,5],[0,7],[4,5],[5,1]],'#69bfe5','#e9f8ff');c.restore();}c.restore();
    if(this.options.labels||selected&&this.options.selectedLabel){c.save();c.translate(e.x,e.y);c.textAlign='center';c.font=(selected?'bold ':'')+'13px system-ui';const speciesName=n?(e.name||`Nimble ${String(e.id).slice(-2)}`):names[type]||type,label=(selected||this.options.labels)&&growth.stage!=='adult'?`${speciesName} · ${lifeStageLabel(growth.stage)}`:speciesName;c.lineWidth=3;c.strokeStyle='#fff5df';c.fillStyle='#2b526d';c.strokeText(label,0,-headroom-15);c.fillText(label,0,-headroom-15);c.restore();}
    const activeLabel=selected?(burrowing?'BURROWING':leaping?'LEAPING':calling?'ALARM CALL':poisoned?'POISONED':flashing?'GLOW FLASH':action==='pollinating'?'POLLINATING':action==='climbing'?'CLIMBING':dodging?'DODGING':defending?'DEFENDING':heat>0?'OVERHEATING':cold>0?'TOO COLD':drinking?'DRINKING':eatingSoilPrey?'EATING SOIL PREY':seekingSoilPrey?'HUNTING SOIL PREY':feeding?'EATING':attacking?'STRIKING':action==='hunting'||action==='chasing'?'HUNTING':action==='fleeing'?'FLEEING':e.chameleonTime>0?'CHAMELEON':e.hideTime>0?'HIDING':familyLabel(e)||(elderly?'ELDER':'')):'';
    if(activeLabel){c.save();c.lineJoin='round';c.font='bold 11px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff5df';c.fillStyle=drinking?'#256aab':defending?'#9d621b':'#315f80';c.strokeText(activeLabel,e.x,e.y+radius+23);c.fillText(activeLabel,e.x,e.y+radius+23);c.restore();}
    if(e.flash>0||attacking||selected){const maxHp=traitStats(e,this.simState).maxHp,ratio=clamp(e.hp/Math.max(1,maxHp),0,1);if(ratio<.99||e.flash>0){c.save();c.translate(e.x,e.y-headroom-7);c.fillStyle='#17344edb';c.fillRect(-20,-3,40,5);c.fillStyle=ratio<.3?'#e77566':'#efbf5c';c.fillRect(-20,-3,40*ratio,5);c.restore();}}
    if(selected&&this.options.traitLabels){const text=['size','horns','claws','armor','fur','webbing','camo','spines','venom','sail'].filter(k=>trait(e,k)>0).join(' · ');if(text){c.save();c.font='12px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff3d2';c.fillStyle='#285b8e';c.strokeText(text,e.x,e.y+radius+(activeLabel?40:22));c.fillText(text,e.x,e.y+radius+(activeLabel?40:22));c.restore();}}
  }
  drawScale(c,z){
    if(this.w<650||this.h<340)return;
    const target=78/(WORLD_UNITS_PER_CM*z);
    let cm=10;
    for(const value of [20,35,50,100,200,350,500])if(value<=target)cm=value;
    const length=cm*WORLD_UNITS_PER_CM*z,x=this.w-length-66,y=this.h-30;
    c.save();c.fillStyle='#102540e0';
    c.beginPath();c.roundRect(x-10,y-15,length+66,30,12);c.fill();
    c.strokeStyle='#cde5fb';c.lineWidth=1.5;c.beginPath();
    c.moveTo(x,y+3);c.lineTo(x+length,y+3);
    for(let i=0;i<=4;i++){
      const tick=x+i*length/4;
      c.moveTo(tick,y+3);c.lineTo(tick,y-(i%4?1:5));
    }
    c.stroke();c.fillStyle='#ffffff';c.font='600 12px system-ui';c.textAlign='left';c.textBaseline='middle';
    c.fillText(`${cm} cm`,x+length+7,y);c.restore();
  }
  beetleYoung(c,e,p,form){
    const ink='#7e6a52';
    if(form==='pupa'){
      ellipse(c,-2,0,13,6.5,'#c8aa7c',ink);
      for(const x of [-10,-7,-4])path(c,[[x,-4.8],[x-1,4.8]],null,'#a88a62',false);
      ellipse(c,5,0,7,7.5,'#d4b986',ink);ellipse(c,12,0,5.3,5.5,'#b49a6c',ink);
      for(const s of [-1,1])path(c,[[6,s*3],[0,s*6],[-4,s*4]],null,'#ac8f65',false);
      return;
    }
    // A C-shaped grub has six legs together just behind its brown head.
    for(let j=0;j<8;j++){
      const a=1.05+j*.59,y=Math.sin(a)*8+Math.sin(p*.4+j*.35)*.55;
      ellipse(c,Math.cos(a)*13,y,5,4.8+(j===0?.85:0),j%2?'#d3c6ac':'#decfb0','#a79980');
    }
    for(const x of [1,4,7])path(c,[[x,-5],[x+1,-1],[x+3,0]],null,ink,false);
    ellipse(c,9,-7,6,5.5,'#a37750',ink);ellipse(c,11.7,-8.5,1.1,1,'#3f4136');
  }
  rabbit(c,e,p,m,growth){
    const g=k=>trait(e,k),young=1-(growth?.scale||1),coat=['#ae9985','#b5b79b','#e4e8e0'][g('coat')],dark='#796d65',light='#efe6d6',hop=m?Math.max(0,Math.sin(p))*4:0,chew=(e.eatTime||0)>0||e.action==='grazing';
    // A three-quarter silhouette keeps both upright ears, a round haunch,
    // long hind foot and powderpuff tail readable on a classroom screen.
    ellipse(c,-27,2,7,7,light,dark);
    ellipse(c,-8,3,20,14+g('fat'),coat,dark);
    ellipse(c,-13,8,12,11,coat,dark);ellipse(c,-8-hop,16,15+g('legs')*2,4.8,light,dark);
    ellipse(c,14+hop,12,7,3.6,coat,dark);ellipse(c,21-hop,10,6,3,light,dark);
    for(let j=0;j<2;j++){c.save();c.translate(11+j*9,-5);c.rotate((j===0?-.34:.045)+(m?Math.sin(p+j*.5)*.085:0));ellipse(c,0,-18,5.5+g('ears')*.4,21+g('ears')*3-young*5,coat,dark);ellipse(c,0,-19,2.7,15+g('ears')*2-young*4,'#d6aaa6');c.restore();}
    ellipse(c,16-young,-1,12+young*2,10+young,coat,dark);ellipse(c,26,1,5,6,light,dark);path(c,[[28,-1],[32,1],[28,4]],'#c99492',dark);
    ellipse(c,21,-4,3.2,3.8,'#e9dec8');ellipse(c,22,-4,1.9,2.8,'#354451');ellipse(c,22.7,-4.7,.65,.9,'#fff');
    c.strokeStyle='#75675e';c.lineWidth=.9;for(let j=0;j<3;j++){c.beginPath();c.moveTo(25,1+j);c.lineTo(37,-3+j*5+(chew?Math.sin(p*2)*.5:0));c.stroke();}
    c.fillStyle='#faf5de';c.fillRect(28,4,2,3);c.fillRect(30.5,4,2,3);if(g('coat')===1){ellipse(c,-12,-3,9,4,'#7b927830');ellipse(c,-1,6,5,3,'#7b927830');}
  }
  drawFieldPose(c,e,phase,moving,growth,z,selected){
    const low=this.options.quality==='low';
    // Use hysteresis so a creature crossing the camera edge cannot
    // invalidate the entire sprite budget on alternate frames.
    const busy=low||this.liveObjects.length>=(this.poseTile===96?23:32);
    const feeding=e.drinkTime>0||e.eatTime>0||['drinking','eating','grazing','feeding','eating soil invertebrates'].includes(e.action);
    const interaction=!!e.pregnancy||e.attack>0||e.defendTime>0||e.flashTime>0||
      e.action==='courting'||e.action==='considering'||e.action==='warning'||
      e.action==='hunting'&&(e.type==='frog'||e.type==='glowtoad');
    if(selected||interaction||z>(busy?1.8:1.1)||this.liveObjects.length<(busy?6:16)){
      this.species(c,e,phase,moving);
      return;
    }
    const crowded=busy&&this.liveObjects.length>=30;
    const frames=crowded?(moving?4:2):busy?(moving?6:3):(moving?8:5);
    const frame=Math.round(phase*frames/TAU)%frames;
    const pose=feeding?'feed':e.action==='fleeing'?'flee':e.action==='swooping'||e.action==='flying'||e.action==='gliding'?'fly':'idle';
    const record=this.positionsMap.get(e.id);
    // The same frame is often shown three times as the simulation advances.
    // Reuse a key for immutable phenotypes, while respecting seasonal colors.
    const ageStep=Math.floor(growth.ageFraction*12);
    const variant=frame+frames*10+(moving?100:0);
    let key;
    if(record&&record.lastVariant===variant&&record.lastPose===pose&&record.lastAge===ageStep&&
       record.lastForm===growth.development&&record.lastStage===growth.stage&&record.lastDNA===e.bodyDNA&&
       record.lastGenes===e.genes&&record.lastSex===e.sex&&record.lastPigments===e.pigments&&
       !e.chameleonTime&&!record.adapting){
      key=record.lastKey;
    }else{
      key=poseKey(e,growth,moving,frame,this.simState)+'/'+frames+'/'+pose;
      if(record){
       record.lastKey=key;record.lastPose=pose;record.lastVariant=variant;record.lastAge=ageStep;
       record.lastForm=growth.development;record.lastStage=growth.stage;record.lastSex=e.sex;
       record.lastGenes=e.genes;record.lastDNA=e.bodyDNA;record.lastPigments=e.pigments;
       record.adapting=e.chameleonTime>0;
      }
    }
    // Reserve the full dorsal outline for antlers and long crests even
    // when a busy map uses smaller bitmaps.
    const tile=busy?96:144;
    if(!this.poseTile||this.poseTile!==tile){
      this.poseSlots.clear();this.poseTile=tile;
      this.poseLimit=Math.floor(POSE_BYTES/(tile*tile*4));
    }
    const density=tile/144*(e.type==='nimble'?(morphology(e).neck>88?1.13:1.25):e.type==='croc'?.94:e.type==='deer'?1.04:1.12);
    let sprite=this.poseSlots.get(key);
    if(!sprite){
      // Each small bitmap is updated independently so a cache miss never
      // forces a large shared canvas to be copied while it is being sampled.
      if(this.poseSlots.size>=this.poseLimit){
        const expired=this.poseSlots.keys().next().value;
        sprite=this.poseSlots.get(expired);
        this.poseSlots.delete(expired);
      }else{
        sprite=document.createElement('canvas');
        sprite.width=sprite.height=tile;
      }
      const ctx=sprite.getContext('2d');
      ctx.clearRect(0,0,tile,tile);
      ctx.save();ctx.translate(tile/2,tile/2);
      ctx.scale(density,density);
      ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=1.5;
      this.species(ctx,e,(frame+(frames===2?.25:0))*TAU/frames,moving);
      ctx.restore();
      this.poseSlots.set(key,sprite);
    }else if(this.poseSlots.size===this.poseLimit){
      this.poseSlots.delete(key);this.poseSlots.set(key,sprite);
    }
    const side=tile/density;
    c.drawImage(sprite,-side/2,-side/2,side,side);
  }
  hawk(c,e,p,growth){
    const feathering=growth.ageFraction,baby=growth.stage==='newborn',dark='#56473d';
    const coat=['#946e4c','#9c825a','#bdc2b5'][trait(e,'coat')];
    const tail=14+(14+trait(e,'tail')*3)*feathering;
    path(c,[[-9,-4],[-tail,-9],[-tail-2,-3],[-tail+1,4],[-tail,8],[-9,4]],baby?'#b2a88e':'#b66c4f',dark);
    c.beginPath();c.moveTo(-tail+4,-6);c.lineTo(-tail+4,5);c.lineWidth=2.4;c.strokeStyle=dark;c.stroke();
    if(baby){
      ellipse(c,0,1,13,9,'#cbbca2',dark);
      ellipse(c,-1,-2,10,4.8,'#a79b82',dark);
      for(const side of [-1,1])path(c,[[0,side*7],[0,side*13],[5,side*11],[8,side*12]],null,'#b88235',false);
      path(c,[[6,-9],[4,-14],[10,-10],[9,-14],[15,-9]],'#d6c7a9');
    }else{
      const span=(32+trait(e,'legs')*2)*(.56+.44*feathering);
      const lift=Math.sin(p*.7)*4;
      for(const side of [-1,1]){
        c.save();c.scale(1,side);
        c.beginPath();c.moveTo(8,3);c.quadraticCurveTo(12,15,4,span-1+lift);
        c.lineTo(-2,span+7+lift);c.lineTo(-2,span+2+lift);
        c.lineTo(-8,span+9+lift);c.lineTo(-7,span+3+lift);
        c.lineTo(-15,span+8+lift);c.lineTo(-12,span+1+lift);
        c.lineTo(-20,span+5+lift);c.quadraticCurveTo(-15,span*.52,-12,9);
        c.lineTo(-6,3);c.closePath();c.fillStyle=coat;c.fill();c.lineWidth=1.7;c.strokeStyle=dark;c.stroke();
        path(c,[[1,9],[6,15],[0,span-4+lift],[-10,span-2+lift],[-5,span*.55]],'#d5b995');
        path(c,[[-11,span*.56],[-11,span*.8],[-17,span+2+lift],[-10,span-4+lift],[-3,span-4+lift],[-1,span*.7]],'#624d43');
        c.restore();
      }
      ellipse(c,0,0,16,7.5,coat,dark);
      path(c,[[-11,-3],[3,-4],[7,-2],[-6,1]],'#cfa783');
    }
    ellipse(c,12,-1,baby?8:7.8,baby?7:6.5,baby?'#e8d9bb':'#d3b58b',dark);
    c.beginPath();c.moveTo(18,-3.5);c.quadraticCurveTo(29,-3,25,5);
    c.lineTo(22,2);c.lineTo(17,1);c.closePath();c.fillStyle='#d6a44f';c.fill();c.strokeStyle=dark;c.lineWidth=1;c.stroke();
    ellipse(c,15,-3,2.2,2,'#3e3431');path(c,[[11,-6],[18,-5]],null,dark,false);
  }
  snake(c,e,p){
    const coat=['#9c8c5c','#85945e','#b1bbab'][trait(e,'coat')],ink='#4b5847';
    const tail=-38-trait(e,'tail')*4,thick=4.6+trait(e,'fat')*.7;
    const bends=Math.sin(p*.7),crest=7+bends*2,neckY=-5+bends*3;
    // A closed tapered contour stays joined to the head as the wave travels down the spine.
    c.beginPath();c.moveTo(tail,-4+bends*3);
    c.bezierCurveTo(-26,-16-crest,-21,15+crest,-10,7);
    c.bezierCurveTo(0,0,4,neckY-thick-5,19,neckY-thick*.65);
    c.lineTo(19,neckY+thick*.7);
    c.bezierCurveTo(6,neckY+thick,4,5,-7,11+thick);
    c.bezierCurveTo(-25,23+crest*.5,-24,-14,tail,-4+bends*3);
    c.closePath();c.fillStyle=coat;c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
    for(const [x,y] of [[-18,9+crest*.20],[-9,11.5],[0,4],[9,neckY+1]]){
      path(c,[[x-2.8,y],[x,y-2.1],[x+3,y],[x,y+2.1]],'#645f49');
    }
    c.save();c.translate(20,neckY);
    c.beginPath();c.moveTo(-5,-3);c.quadraticCurveTo(-3,-9,5,-6);
    c.lineTo(13,-2);c.quadraticCurveTo(16,0,12,3);c.lineTo(4,6);
    c.quadraticCurveTo(-3,8,-5,3);c.closePath();c.fillStyle=coat;c.fill();c.strokeStyle=ink;c.stroke();
    for(const side of [-1,1]){ellipse(c,5,side*4,2,1.6,'#e5cb78');ellipse(c,5.4,side*4,.65,1.3,'#37453b');}
    const tip=17+(Math.sin(p*1.5)+1)*2.5;
    c.lineWidth=1.3;c.strokeStyle='#ad535b';c.beginPath();c.moveTo(12.5,0);c.lineTo(tip,0);
    c.lineTo(tip+3,-2);c.moveTo(tip,0);c.lineTo(tip+3,2);c.stroke();c.restore();
  }
  croc(c,e,p){
    const coat=['#808b5e','#718f72','#a2b0a4'][trait(e,'coat')],ink='#465a48',light='#b5b785';
    const sweep=Math.sin(p*.65)*6,tip=-58-trait(e,'tail')*4;
    for(const s of [-1,1])for(const x of [-18,11]){
      c.save();c.scale(1,s);
      const reach=15+trait(e,'legs')*1.5,pace=Math.sin(p*.65+s+x*.15)*2;
      path(c,[[x-5,7],[x-10+pace,reach],[x-4+pace,reach+2],[x+1+pace,reach-2],[x+5,8]],coat,ink);
      for(let k=0;k<3;k++)path(c,[[x-5+k*1.4+pace,reach+1],[x-8+k*3+pace,reach+5+trait(e,'claws')]],null,ink,false);
      c.restore();
    }
    c.lineWidth=1.6;c.beginPath();c.moveTo(-23,-8);
    c.bezierCurveTo(-37,-8,-44,sweep-3,tip,sweep+1);c.quadraticCurveTo(-42,sweep+6,-30,8);
    c.bezierCurveTo(-16,17,1,15+trait(e,'fat'),16,9);
    c.quadraticCurveTo(25,10,31,5.4);c.lineTo(43,4.5);c.quadraticCurveTo(50,5,49,0);
    c.quadraticCurveTo(50,-5.2,43,-4.7);c.lineTo(32,-5.8);c.quadraticCurveTo(24,-11,15,-9);
    c.bezierCurveTo(4,-16,-14,-17,-23,-8);c.closePath();c.fillStyle=coat;c.fill();c.strokeStyle=ink;c.stroke();
    for(const s of [-1,1]){
      for(let j=0;j<6;j++){
        const x=-31+j*7.4,y=s*(3.2+Math.min(j,3)*.65);
        path(c,[[x-3,y],[x,y-2.4-trait(e,'armor')*.4],[x+4,y],[x+.7,y+2.4]],'#627557');
      }
      ellipse(c,20,s*7.4,4.6,2.8,light,ink);ellipse(c,21,s*7.5,1.1,1.8,'#35483d');
      ellipse(c,44,s*2.1,1.3,1,'#405446');
      for(const x of [28,34,40])path(c,[[x,s*4.5],[x+2,s*7.5],[x+3.5,s*4.5]],'#f2e4bd');
    }
  }
  fish(c,e,p){
    const coat=['#d6a65f','#74a9ad','#b4c9cb'][trait(e,'coat')],ink='#426474',fin='#c98159';
    const beat=Math.sin(p)*2,tail=9+trait(e,'tail')*2,depth=8+trait(e,'fat')*.9;
    path(c,[[-10,0],[-18,-tail+beat],[-16,beat],[-20,tail+beat],[-8,3]],fin,ink);
    const sail=trait(e,'sail'),spines=trait(e,'spines'),dorsal=-14-sail*2.8;
    path(c,[[-8,-3],[-5,dorsal],[-1,dorsal+1],[5,-9],[8,-4]],fin,ink);
    for(let j=0;j<3;j++){
     const x=-5+j*3,y=dorsal+j*1.5;
     if(spines)path(c,[[x,-5],[x-2,y-spines*1.8],[x+2,-5]],'#ffe4ad',ink);
     else path(c,[[x+1,-5],[x,y+1]],null,'#ffd797',false);
    }
    path(c,[[-5,4],[-4,12],[2,8],[6,5]],fin,ink);
    c.lineWidth=1.25;c.beginPath();c.moveTo(-11,0);c.quadraticCurveTo(0,-depth*1.9,14,-3);
    c.lineTo(18,0);c.quadraticCurveTo(6,depth*1.8,-11,1.7);c.closePath();c.fillStyle=coat;c.fill();c.strokeStyle=ink;c.stroke();
    c.beginPath();c.moveTo(-7,3);c.quadraticCurveTo(4,5,14,1.4);c.quadraticCurveTo(4,12,-7,3);c.fillStyle='#e2d5b5';c.fill();
    c.beginPath();c.moveTo(6,-5);c.quadraticCurveTo(3,0,7,4);c.lineWidth=1.2;c.strokeStyle=ink;c.stroke();
    path(c,[[5,1],[-1,6],[1,1]],fin,ink);
    ellipse(c,11,-2,2.5,2.6,'#f8eac7');ellipse(c,11.6,-2.3,1.45,1.6,'#26445c');
    const shape=morphology(e);
    if(shape.pattern)for(const x of [-5,-1,3]){
      if(shape.pattern%2)ellipse(c,x,-1,1.3,1.2,'#765136');
      else path(c,[[x-1,-5],[x+1,-4],[x,1]],'#7b644b');
    }
    if(trait(e,'armor'))for(const x of [-5,-1,3]){c.beginPath();c.arc(x,-1.5,2,-1,1);c.strokeStyle=ink;c.stroke();}
  }
  frog(c,e,p,growth){
    const coat=['#87a754','#73a685','#b5c7ae'][trait(e,'coat')],ink='#406953';
    const push=Math.max(0,Math.sin(p))*(e.action==='fleeing'||e.action==='hunting'?6:2);
    for(const side of [-1,1]){
      c.save();c.scale(1,side);
      const knee=11+trait(e,'legs')*2,foot=-15-push,web=trait(e,'webbing');
      c.beginPath();c.moveTo(-3,4);c.quadraticCurveTo(-17,4,-16,knee);
      c.quadraticCurveTo(-14,knee+5,-8,knee+1);c.lineTo(-4,knee-2);
      c.lineTo(foot,knee+6);c.lineTo(foot-3,knee+4);c.lineTo(-11,knee-1);c.lineTo(-6,6);
      c.closePath();c.fillStyle=coat;c.fill();c.strokeStyle=ink;c.lineWidth=1.45;c.stroke();
      path(c,[[7,5],[8,11],[15,14],[13,10],[11,7]],'#a4b573',ink);
      for(const x of [13,15,17])path(c,[[13,12],[x+web*.4,15+(x%3)]],null,ink,false);
      path(c,[[foot+1,knee+4],[foot-6-web,knee+4],[foot-3,knee+6],[foot-5,knee+8],[foot+1,knee+6]],'#a5b979',ink);
      c.restore();
    }
    ellipse(c,-1,0,12+trait(e,'fat'),9,coat,ink);
    c.beginPath();c.moveTo(3,-6.7);c.quadraticCurveTo(7,-13,13,-8);
    c.quadraticCurveTo(22,-6,20,0);c.quadraticCurveTo(21,6,12,8);
    c.quadraticCurveTo(6,12,3,6);c.closePath();c.fillStyle=coat;c.fill();c.strokeStyle=ink;c.stroke();
    for(const side of [-1,1]){
      path(c,[[-10,side*2],[1,side*5],[7,side*6]],null,'#c5c67a',false);
      ellipse(c,10,side*7.1,4.6,3.8,'#cec064',ink);
      ellipse(c,11,side*7.1,2.2,1.05,'#233d38');
      ellipse(c,17,side*2,.65,.65,ink);
    }
    ellipse(c,-6,-1,2.8,1.9,'#5e8551');ellipse(c,-4,3,1.6,1.1,'#5e8551');
  }
  bug(c,e,p,growth){
    if(e.type==='beetle'&&(growth.development==='larva'||growth.development==='pupa')){
      this.beetleYoung(c,e,p,growth.development);return;
    }
    const beetle=e.type==='beetle',genes=key=>trait(e,key);
    const ink=beetle?'#364e54':'#4f653d',coat=beetle?['#747d4f','#477f79','#9dacad'][genes('coat')]:['#91a94f','#789d55','#adbca1'][genes('coat')];
    const leg=genes('legs'),stride=Math.sin(p)*1.4;
    if(beetle){
      c.lineWidth=1.55;
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const x=-6+i*5,knee=s*(7+leg);
        path(c,[[x,s*3],[x-2,knee],[x-4+stride,s*(10+leg)]],null,ink,false);
      }
      ellipse(c,0,0,10,7.5,coat,ink);
      path(c,[[-9,0],[5,0]],null,'#304c4d',false);
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(-6,s*4);c.quadraticCurveTo(-2,s*6,3,s*4.5);c.strokeStyle='#a6b581';c.lineWidth=1;c.stroke();
      }
      if(genes('armor'))for(const x of [-5,0])path(c,[[x,-5],[x+2,-3],[x+1,-1],[x-1,-3]],ink);
      ellipse(c,6.5,0,3.7,6.4,'#547266',ink);ellipse(c,10.3,0,4.2,4.5,'#425d56',ink);
      for(const s of [-1,1]){path(c,[[11,s*2],[14,s*4.8],[18,s*5.8]],null,ink,false);ellipse(c,18,s*5.8,1.3,1.05,ink);}
      return;
    }
    // In profile the enlarged rear femur and folded shin identify a grasshopper
    // even before its wings develop.
    const young=growth.development==='nymph',jump=Math.max(0,Math.sin(p));
    const foot=-18-leg*2-jump*3;
    for(const x of [3,8])path(c,[[x,2],[x+2,8],[x+6,8]],null,ink,false);
    path(c,[[-15,1],[-12,-3],[4,-6],[11,-2],[10,3],[-8,5]],coat,ink);
    ellipse(c,9,-4,5.6,5.4,coat,ink);ellipse(c,11,-6,2.3,2.2,'#e6c975');ellipse(c,11.5,-6.1,1.15,1.4,'#354038');
    if(!young)path(c,[[6,-4],[-3,-6],[-17,-1],[-15,1],[3,-1]],'#a8b675',ink);
    path(c,[[5,2],[-7,-7-leg],[-11,-7-leg],[-8,-3],[2,5]],'#acbc68',ink);
    path(c,[[-9,-6-leg],[foot,9+jump],[foot+6,10+jump]],null,ink,false);
    path(c,[[11,-8],[14,-13],[18,-15]],null,ink,false);path(c,[[13,-7],[19,-11],[21,-11]],null,ink,false);
  }
  worldWeather(c,s,options){
    const type=s.weather?.type;
    if(this.zoom>.5&&options.quality!=='low'&&!options.reducedMotion&&type==='clear'){
      const night=s.level===8||s.level===11,autumn=s.season?.index===2;
      if(night||autumn||s.season?.index===0){
        // A fixed, world-anchored lattice keeps the motion stable while panning.
        const firstX=Math.max(0,Math.floor(this.left/215)),firstY=Math.max(0,Math.floor(this.top/172));
        for(let i=firstX;i*215<Math.min(this.right,s.world.w);i++){
          for(let j=firstY;j*172<Math.min(this.bottom,s.world.h);j++){
            const phase=i*13.7+j*8.13;
            const drift=phase+this.t*.86;
            const x=i*215+106+Math.cos(phase*11)*70+Math.sin(drift)*16;
            const y=j*172+86+Math.sin(phase*5)*62+Math.sin(drift*1.17)*13;
            if(!this.inSight(s,x,y))continue;
            c.globalAlpha=(.5+.45*Math.sin(drift))*(night?.8:.55);
            if(night)ellipse(c,x,y,4.6,4.6,'#fcfb8375');
            ellipse(c,x,y,autumn?3.4:1.55,autumn?1.9:1.45,night?'#fffec4':autumn?'#ffcf63':'#fff7c9');
          }
        }
        c.globalAlpha=1;
      }
    }
    if(type==='rain'||type==='storm'){for(const p of s.world.ponds||[]){if(!this.visible(p.x,p.y,p.rx)||!this.explored(s,p.x,p.y))continue;for(let j=0;j<4;j++){const phase=(this.t*.7+j*.139)%1;c.globalAlpha=(1-phase)*.3;ellipse(c,p.x+Math.sin(j*88)*p.rx*.8,p.y+Math.cos(j*24)*p.ry*.8,phase*15+1,phase*5+1,null,'#d6f0dd');}c.globalAlpha=1;}}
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
