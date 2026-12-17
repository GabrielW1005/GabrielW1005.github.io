import {morphology} from './morphology.js?v=20261217anatomy';
import {coatAppearance,displayStrength} from './appearance-genetics.js?v=20261217anatomy';

const TAU = Math.PI * 2;
const level = (e, key) => (e.genes?.[key]?.[0] || 0) + (e.genes?.[key]?.[1] || 0);
const cream = '#fff2d8', ink = '#253344', gold = '#ffe3a3';

function fill(c, color, edge, width = 1.25) {
  c.fillStyle = color;
  c.fill();
  if (edge) stroke(c, edge, width);
}

function stroke(c, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function oval(c, x, y, rx, ry, color, edge, width) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  fill(c, color, edge, width);
}

function coatLight(c, palette, top, bottom) {
  const gradient = c.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, palette.muzzle);
  gradient.addColorStop(.35, palette.coat);
  gradient.addColorStop(.78, palette.coat);
  gradient.addColorStop(1, palette.dark);
  return gradient;
}

// One copy of L adds nearly a whole lower leg. Raise the torso and lower the
// paw line on either side of the entity's center, keeping the hit target near
// the middle of the animal. These distances are scaled by growth and size.
export const LEG_EXTENSION = 8;
export const TORSO_RISE = 5;
export const PAW_DROP = LEG_EXTENSION - TORSO_RISE;
export const strideReach = tier => 5.4 + tier*1.9;

// The upper leg bends into a wrist (front) or hock (rear). Animate the ankle
// rather than rotating the entire leg so a planted paw stays flat on the ground.
function leg(c, e, palette, far, front, tier, x, h, lift, crouch) {
  const {dark, coat, muzzle} = palette;
  const web = level(e, 'webbing'), claws = level(e, 'claws');
  const bend = 1 + tier*.8 + lift*.5 + crouch*.65;
  const jointX = x*.58 + (front ? bend*.53 : -bend);
  const jointY = h*(front ? .56 : .61);
  const shoulder = front ? 3.9 : 4.8;
  const ankle = 2.6 - tier*.18;
  c.beginPath();
  c.moveTo(-shoulder+.8, far?-4:-1.7);
  c.bezierCurveTo(-shoulder-1, jointY*.48, jointX-3.5, jointY-1.9, jointX-3, jointY+.3);
  c.quadraticCurveTo((jointX+x)*.5-2.5, (jointY+h)*.5, x-ankle, h);
  c.lineTo(x+ankle, h);
  c.quadraticCurveTo((jointX+x)*.5+2.2, (jointY+h)*.5, jointX+2.9, jointY);
  c.bezierCurveTo(jointX+3.6, jointY-2, shoulder+.8, jointY*.56, shoulder-.4, far?-3:-1.2);
  if(far)c.quadraticCurveTo(0,-7,-shoulder+.8,-4);
  fill(c, far ? dark : coat, dark, 1.35);
  if (!far && tier) {
    c.beginPath();
    c.moveTo(jointX-1.2, jointY+1.4);
    c.lineTo(x-1.05, h-2);
    stroke(c, muzzle, 1.15);
  }
  c.translate(x,h);
  if (lift) c.rotate(lift*.038);
  const reach = 5.5 + web * 2.2;
  c.beginPath();
  c.moveTo(-3, -1);
  c.quadraticCurveTo(-2, -3.7, 2.5, -2.4);
  if (web === 2) {
    c.lineTo(reach-1, -3);
    c.quadraticCurveTo(reach-3, -1.5, reach, .5);
    c.quadraticCurveTo(reach-3, .8, reach-2, 3);
    c.lineTo(0, 2.7);
  } else {
    c.bezierCurveTo(reach, -2.2, reach+1, 2.5, reach-1, 2.6);
    c.lineTo(0, 2.5);
  }
  c.quadraticCurveTo(-4, 2.6, -3, -1);
  fill(c, far ? coat : muzzle, dark, 1);
  if (!far) {
    c.beginPath();
    c.moveTo(2, 2.2);
    c.lineTo(2.6, .25);
    c.moveTo(web === 2 ? reach-3 : .1, 2.2);
    c.lineTo(web === 2 ? 4 : .6, .5);
    stroke(c, dark+'ac', .73);
  }
  if (claws) {
    const len = claws === 2 ? 5.5 : 3.1;
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const dx = reach-2.3-i*1.35, dy = -.55 + i*1.13;
      c.moveTo(dx, dy-1);
      c.quadraticCurveTo(dx+len*.75, dy-.8, dx+len+.6, dy+1.1);
      c.lineTo(dx-.4, dy+.8);
      c.closePath();
    }
    fill(c, cream, '#675140', .65);
  }
}

// The dorsal midline is shared by the haunches, spines, sail and shoulder.
// Its quadratic has a linear x coordinate, so we can sample it directly.
function ridge(x,r) {
  const t=(x+19)/21, u=1-t;
  return -r*(.67*u*u + 2*1.38*u*t + .89*t*t);
}
function dorsal(c,e,palette,r) {
  const sail=level(e,'sail'), spines=level(e,'spines');
  if (!sail && !spines) return;
  const raised=e.defendTime>0?1:0;
  const rays=spines?3+spines:3+sail;
  const web=sail===2?14:sail?8:0;
  const spacing=22/(rays+1);
  // When both traits are expressed the quills support the membrane.
  // Only the tips extend beyond it. Bases disappear into the back.
  for(let i=0;i<=rays;i++){
    const x=-20+i*spacing, next=x+spacing;
    const t=i/(rays+1), t2=(i+1)/(rays+1);
    const a=Math.sin(t*Math.PI),b=Math.sin(t2*Math.PI);
    const y=ridge(x,r), y2=ridge(next,r);
    const ribY=y-web*a, tipY=y2-web*b;
    const ribX=x-a*(7-6*t),tipX=next-b*(7-6*t2);
    if(sail){
      c.beginPath();
      c.moveTo(x-.3,y+4); c.lineTo(ribX-.25,ribY);
      c.quadraticCurveTo((ribX+tipX)*.5,(ribY+tipY)*.5+.95,tipX+.25,tipY);
      c.lineTo(next+.3,y2+4);
      fill(c,i===0||i===rays?'#d16b49':sail===2?'#e87551':'#ef985a');
      c.beginPath();c.moveTo(ribX,ribY);
      c.quadraticCurveTo((ribX+tipX)*.5,(ribY+tipY)*.5+.95,tipX,tipY);
      stroke(c,'#884630',1.3);
      if(!spines && i){
        c.beginPath();c.moveTo(x,y+2);c.quadraticCurveTo(x-1,(ribY+y)*.5,ribX,ribY+.25);
        stroke(c,'#ffd49b',1.15);
      }
    }
    if(!i||!spines) continue;
    const lift=(sail?1.8+spines:4+3.4*spines)*(.52+.48*a)+raised*3;
    const px=ribX-(sail?1:4-2*t)+raised, py=ribY-lift;
    const half=sail?1.65:spacing*.63;
    c.beginPath();c.moveTo(x-half,y+4);
    c.quadraticCurveTo(x-half-1,(y+py)*.5,px,py);
    c.quadraticCurveTo(x+half-1,(y+py)*.5,x+half,y+4);
    c.closePath();fill(c,gold,'#734f38',1);
    c.beginPath();c.moveTo(x-.7,y+.3);c.lineTo(px+.35,py+2.4);stroke(c,'#fffcdf',.85);
  }
}

function markings(c,e,palette,pattern,r,accent) {
  const {muzzle,dark}=palette;
  const camo=level(e,'camo');
  if (camo) {
    c.beginPath();
    c.moveTo(-21, -3);
    c.bezierCurveTo(-16, -13, -8, -10, -11, -7);
    c.bezierCurveTo(-15, -5, -14, 2, -21, -3);
    c.moveTo(-6, -4);
    c.bezierCurveTo(-4, -7, 5, -4, 2, 1);
    c.bezierCurveTo(-1, 5, -10, 5, -6, -4);
    if (camo === 2) {
      c.moveTo(-20, 4); c.bezierCurveTo(-18, 1, -9, -1, -10, 5);
      c.bezierCurveTo(-10, 10, -17, 8, -20, 4);
      c.moveTo(-8, -12); c.bezierCurveTo(0, -13, 2, -9, -2, -8);
      c.quadraticCurveTo(-7, -7, -8, -12);
    }
    fill(c,dark+(pattern?'55':'ae'));
  }
  if(pattern===1||pattern===4){
    const rosette=pattern===4;
    for(let i=0;i<6;i++){
      const j=i%3, x=-16+j*7.1+(i<3?0:2.8);
      const y=i<3?-5.2-(j===1?2:0):1.2+(j===1?1.2:0);
      const v=(j===1?2.55:2.05)*(i===5?.71:1);
      oval(c,x,y,v,v*.88,rosette?accent:muzzle,rosette?dark:null,1.32);
      if(rosette)oval(c,x-.4,y+.2,.7,.57,muzzle);
    }
  }else if(pattern===2){
    c.beginPath();
    for(let i=0;i<4;i++){
      const x=-18+i*5.7,y=ridge(x,r),end=i%2===1?5:1;
      c.moveTo(x,y-3);c.quadraticCurveTo(x-1,end-4,x+3.1,end);
      c.quadraticCurveTo(x+1.9,end-5,x+3.6,y-3);c.closePath();
    }
    fill(c,dark+'cd');
  }else if(pattern===3){
    c.beginPath();c.moveTo(-19,-r-4);
    c.bezierCurveTo(-18,4,-9,7,-5,0);
    c.quadraticCurveTo(-1,-6,4,-5);c.lineTo(8,-r-5);c.closePath();
    fill(c,dark+'c8',muzzle,1.4);
    c.beginPath();c.moveTo(-14,-6);c.quadraticCurveTo(-11,-2,-8,-5);stroke(c,accent,1.65);
  }else if(!camo){
    oval(c,-14,-4,2.1,1.6,muzzle);oval(c,-8.6,-6.5,1.55,1.25,muzzle);oval(c,-9.6,-1.3,1.05,.92,muzzle);
  }
}

function trunk(c,hx,hy,low,belly,r,x,fur) {
  c.beginPath();c.moveTo(-19,-.67*r);
  c.quadraticCurveTo(-8.5,-1.38*r,2,-.89*r);
  // A single outline joins neck to withers. Lift the jaw when looking
  // around and extend the throat forward while feeding or drinking.
  c.bezierCurveTo(6,-r*.79,hx-8,hy-4,hx,hy-5);
  c.lineTo(hx+4,hy+1);
  c.bezierCurveTo(hx+1,hy+6,low?16:14,low?2:-1,13,6);
  c.bezierCurveTo(10,belly+1.6,-6,belly+2.5,-15,belly-1);
  if(fur){
    const tuft=1.6+fur*1.35;
    c.lineTo(-18,belly+1.6); c.lineTo(-18,10);
    c.lineTo(x,10.5); c.lineTo(x+1,5.5);
    c.lineTo(x-tuft,5); c.lineTo(x+.3,-.8);
    c.lineTo(x-tuft,-2); c.lineTo(x+1,-5);
    c.lineTo(x-tuft,-8); c.closePath();
  }else c.bezierCurveTo(x-.8,7,x-2,-2,-19,-.67*r);
  c.closePath();
}

function back(c,e,palette,form,head,accent) {
  const {dark, muzzle}=palette, reserve=level(e,'fat'), fur=level(e,'fur');
  const r=12.5+reserve*1.45, x=-23-reserve*.8;
  const expect=e.pregnancy?.mode==='sexual'?Math.max(0,Math.min(1,1-e.pregnancy.remaining/10)):0;
  // Keep a little clearance under the abdomen even on short legs.
  const belly=Math.min((16.9+expect*1.4+level(e,'legs')*2.6)/form.depthFactor,
                         12.4+reserve*.94+expect*(5.5+level(e,'legs')));
  const hx=head.x/form.lengthFactor,hy=head.y/form.depthFactor;
  const low=hy>-5;
  dorsal(c,e,palette,r);
  trunk(c,hx,hy,low,belly,r,x,fur);c.save();
  c.fillStyle=coatLight(c,palette,Math.min(-r-1.5,hy-2),belly+3);c.fill();c.clip();
  c.beginPath();
  c.moveTo(-14,5.5);c.quadraticCurveTo(-5,9-expect*8,4,4);
  c.quadraticCurveTo(9,2,hx+1,hy);c.lineTo(hx+12,hy);
  c.lineTo(26,belly+6);c.lineTo(-12,belly+6);c.closePath();
  fill(c,muzzle);
  markings(c,e,palette,form.pattern,r,accent);
  if(expect){
    c.beginPath();c.moveTo(-8,belly-2.8);
    c.quadraticCurveTo(-3,belly-.1,3,belly-3.7);
    stroke(c,'#fff8d9b5',1.7*expect);
  }
  c.beginPath();c.moveTo(-18,-6);
  c.quadraticCurveTo(-11,-r-3,1,-r+3.5);
  c.quadraticCurveTo(-9,-r+.6,-18,-6);
  fill(c,'#fff6d580');
  if(fur){
    c.beginPath();
    for(let i=0;i<fur+2;i++){
      const dx=-19+i*4.5;
      c.moveTo(dx,2);c.quadraticCurveTo(dx+1,4.3,dx+3.4,2.3);
    }
    stroke(c,cream+'aa',1);
  }
  c.restore();
  // Retrace only the outer contour after clipping the coat markings, so
  // stripes and the lighter belly meet the outline without crossing it.
  trunk(c,hx,hy,low,belly,r,x,fur);stroke(c,dark,1.55);
  const plates=level(e,'armor');
  if(plates){
    const count=plates===1?3:5,length=plates===1?4.5:6.2;
    for(let i=0;i<count;i++){
      const dx=-20+i*(plates===1?6.7:4.3),dy=ridge(dx+3,r)+2.25;
      c.beginPath();c.moveTo(dx,dy);
      c.quadraticCurveTo(dx+2,dy-3,dx+7,dy-1);
      c.lineTo(dx+6,dy+length);c.lineTo(dx+2,dy+length+2);
      c.lineTo(dx-.6,dy+length-1);c.closePath();
      fill(c,plates===1?'#97afb4':'#688597','#3c576b',1);
      c.beginPath();c.moveTo(dx+1.1,dy+.35);c.lineTo(dx+4,dy-.5);stroke(c,'#dfebde',.95);
    }
  }
}

function ear(c, palette, length, far) {
  const {coat, dark, muzzle} = palette;
  const reach = 11+length*4.2;
  const tip = 10+length*3.2;
  c.beginPath();
  c.moveTo(-5, 2);
  c.bezierCurveTo(-5, -6, tip-5, -reach-2, tip, -reach);
  c.bezierCurveTo(tip+1.5, -reach+3, tip-1, 0, 0, 3);
  c.closePath();
  fill(c, far ? coat : muzzle, dark, 1.5);
  c.beginPath();
  c.moveTo(-2.8, 1);
  c.quadraticCurveTo(-2.5, -4, tip-2, -reach+2);
  c.quadraticCurveTo(tip-2.4, -5, 2, 1);
  fill(c, far ? '#b96759' : '#e88d79');
  c.beginPath();
  c.moveTo(.5, .3); c.quadraticCurveTo(2, -4, tip-4, -reach+5);
  stroke(c, '#ffdac2', 1);
}

function horn(c, horns, young) {
  const height = (horns === 1 ? 8 : 14) * (1-young*.7);
  const radius = (horns===1?3.2:3.85)*(1-young*.58);
  c.beginPath();
  c.moveTo(-radius, .5);
  c.bezierCurveTo(-radius-1, -height*.42, -1, -height*.78, 2, -height);
  c.quadraticCurveTo(1, -height*.48, radius, .2);
  c.quadraticCurveTo(-.6, 2.5, -radius, .5);
  fill(c, gold, '#67483a', 1.15);
  c.beginPath(); c.moveTo(-radius+1, 0); c.quadraticCurveTo(-radius+1, -height*.55, 1, -height+1.6);
  stroke(c, '#fff9df', 1.25);
  c.beginPath(); c.moveTo(-radius+.5, -2); c.quadraticCurveTo(0, -.6, radius-1, -2.6);
  stroke(c, '#b38155', .8);
}

function eye(c, x, y, width, height) {
  oval(c, x, y, width, height, ink, '#272331', .7);
  c.beginPath();
  c.moveTo(x-width*.76, y+height*.26);
  c.quadraticCurveTo(x, y+height,.95*width+x, y+height*.04);
  c.bezierCurveTo(x+width*.49, y+height*1.1, x-width*.44, y+height*1.1, x-width*.76, y+height*.26);
  fill(c, '#6da5aa');
  oval(c, x-width*.29, y-height*.41, width*.36, height*.31, '#fffef5');
  oval(c, x+width*.32, y+.27*height, width*.15, height*.13, '#e3faf6');
}

function face(c, e, palette, young) {
  const {dark, muzzle} = palette;
  const ears = level(e, 'ears'), horns = level(e, 'horns');
  for(const sign of [-1,1]){
    c.save(); c.translate(9*sign,-7.7);c.transform(sign,0,0,1,0,0);
    c.rotate(horns?.22:.055);
    ear(c,palette,ears,sign===1);c.restore();
  }
  // Broad cheeks, a raised forehead and a little tuft read even at world scale.
  c.beginPath();
  c.moveTo(-14, -.5);
  c.bezierCurveTo(-15, -7, -11, -12, -5, -13);
  c.quadraticCurveTo(-7, -15.5, -8, -16.2);
  c.quadraticCurveTo(-3, -16.2, -.8, -14);
  c.lineTo(-1, -16);
  c.quadraticCurveTo(3, -15.8, 4.5, -13);
  c.bezierCurveTo(11, -12.6, 14, -6.9, 14, -.1);
  c.lineTo(16, 1.4); c.lineTo(14.4, 2.4); c.lineTo(16, 4);
  c.bezierCurveTo(12.6, 11.6, -4, 13, -12, 8);
  c.lineTo(-15.8, 8); c.lineTo(-14.4, 5.8);
  c.lineTo(-18, 4); c.lineTo(-14.7, 1.6);
  c.lineTo(-17, .1); c.closePath();
  fill(c, coatLight(c, palette, -15, 13), dark, 1.6);
  c.beginPath();
  c.moveTo(-15.2, 2);
  c.quadraticCurveTo(-8, 4.2, -5.7, 1.9);
  c.quadraticCurveTo(-2.2, 5.6, 3, 1.7);
  c.quadraticCurveTo(5, -.1, 7.2, 1.5);
  c.quadraticCurveTo(11, 4.5, 14.7, 3.7);
  c.bezierCurveTo(11.2, 10.6, -2, 12, -11, 7.1);
  c.lineTo(-14.7, 7.2); c.lineTo(-12.5, 5.5);
  c.lineTo(-16.2, 4); c.closePath();
  fill(c, cream);
  c.beginPath();
  c.moveTo(-8.2, -10.1);
  c.quadraticCurveTo(-4, -13, 2, -11.8);
  c.quadraticCurveTo(-3, -11.3, -8.2, -10.1);
  fill(c, '#fffbe3a8');
  oval(c, -6.7, 2.5, 2.2, 1.1, '#ef9c85');
  oval(c, 12.9, 2.2, 1.4, .9, '#ef9c85');
  // Both roots sit on the same brow arc. Mirror the entire projection,
  // including the tilt, around the midline of the cranial vault.
  if(horns)for(const sign of [-1,1]){
    c.save();c.translate(.6+sign*6.25,-10.8);c.transform(sign,0,0,1,0,0);
    c.rotate(.13);horn(c,horns,young);c.restore();
  }
  const big = 1 + young*.28;
  eye(c, -1.25, -1.45, 3.1*big, 3.75*big);
  eye(c, 10.2, -1.6, 2.4*big, 3.18*big);
  c.beginPath();
  c.moveTo(-4.8, -6.5); c.quadraticCurveTo(-3.8, -7.9, -1.5, -7.5);
  c.moveTo(9.3, -6.8); c.quadraticCurveTo(10.8, -7.3, 11.8, -6.5);
  stroke(c, muzzle, 1.15);
  c.beginPath();
  c.moveTo(3.2, 2.1); c.quadraticCurveTo(5.6, .8, 8.1, 2.2);
  c.quadraticCurveTo(7.8, 4, 5.7, 4.4);
  c.quadraticCurveTo(3.6, 3.6, 3.2, 2.1);
  fill(c, ink);
  c.beginPath(); c.moveTo(4.5, 2.35); c.lineTo(5.7, 2.17); stroke(c, '#b4cace', .6);
  c.beginPath(); c.moveTo(2.4, 4.9);
  c.quadraticCurveTo(4.3, 6.7, 5.7, 4.2); c.quadraticCurveTo(7.3, 6.6, 9, 4.9);
  stroke(c, ink, .89);
  if (e.diet === 'herbivore') {
    c.fillStyle = '#fff'; c.fillRect(4.3, 5.3, 2.9, 1.8);
    c.beginPath(); c.moveTo(5.7, 5.2); c.lineTo(5.7, 7.2); stroke(c, '#a17b58', .4);
  } else if (e.diet === 'carnivore') {
    c.beginPath();
    for (const x of [3.3, 7.7]) {
      c.moveTo(x-1, 5.4); c.lineTo(x, 8.1); c.lineTo(x+.6, 5.5);
    }
    fill(c, '#fff9dd', '#9f7457', .55);
  }
}

function tail(c, e, palette, p) {
  const {coat, dark} = palette, tier = level(e, 'tail');
  const tipX = -12-7.5*tier, tipY = -10-3*tier;
  c.save(); c.rotate(Math.sin(p)*.145);
  c.beginPath();
  c.moveTo(1, -3.5);
  c.bezierCurveTo(-7, -1, -6, tipY-5, tipX, tipY);
  c.bezierCurveTo(tipX-1, 3+tier*2, -9, 11, 2, 3);
  c.closePath();
  fill(c, coat, dark, 1.5);
  c.beginPath();
  c.moveTo(tipX+.6, tipY+.4);
  c.quadraticCurveTo(tipX+4, tipY-2, tipX*.56, tipY*.7);
  c.lineTo(tipX*.76, tipY*.58);
  c.lineTo(tipX*.61, tipY*.4);
  c.lineTo(tipX+.75, tipY*.37);
  c.closePath(); fill(c, cream);
  if (tier === 2) {
    c.beginPath(); c.moveTo(-18, -10); c.quadraticCurveTo(-16, 1, -22, 2);
    stroke(c, dark+'a4', 2.6);
  }
  c.restore();
}

// Feather tracts, a throat ruff or a long mane reach full colour only as
// the adult male matures. Display alleles determine the size and spread.
function display(c,e,p,palette,strength,fan,accent) {
  const tier=level(e,'display'), courting=e.action==='courting';
  const opening=Math.min(1,strength/.14);
  const size=.48*opening+.52*strength;
  const count=fan?2+tier:1+Math.min(1,tier);
  const length=(fan?23:18)*size+strength*5+level(e,'tail')*.75;
  const width=(fan?4.3:3.85)*size;
  const spread=.23+(fan?.36:.21)*size+(courting?.19+Math.sin(2*p)*.045:0);
  c.save();
  c.rotate(.58+Math.sin(p)*(courting?.07:.03));
  for(let i=-count;i<=count;i++){
    const pos=i/count,len=length*(1-.19*pos*pos);
    c.save();c.rotate(pos*spread);
    c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(-len*.45,-.6,-len*.75,-width);
    c.bezierCurveTo(-len*1.14,-width*1.6,-len*1.14,width*1.6,-len*.72,width);
    c.lineTo(0,0);fill(c,accent,palette.dark,.87);
    if(tier||fan){
      oval(c,-len*.81,0,width*.91,width*.75,gold);
      oval(c,-len*.82,0,width*.5,width*.43,palette.dark);
      c.beginPath();c.moveTo(-len*.1,0);c.lineTo(-len*.64,0);stroke(c,cream,.68);
    }
    c.restore();
  }
  c.restore();
}

function headDisplay(c,e,p,palette,strength,style,accent) {
  const opening=Math.min(1,strength/.14);
  const size=.51*opening+.49*strength;
  const wave=e.action==='courting'?Math.sin(p*2)*.055:Math.sin(p)*.018;
  const dark=palette.dark;
  c.save();
  if(style===2){
    // Slim swept plumes grow between the ears, leaving space for horns.
    c.translate(1,-11);
    for(let i=-1;i<=1;i++){
      c.save();c.rotate(i*.27+wave);
      const reach=(19-4*Math.abs(i))*size;
      c.beginPath();c.moveTo(-2,1);
      c.bezierCurveTo(-4,-reach*.52,-6,-reach,-1,-reach);
      c.bezierCurveTo(3,-reach,3,-reach*.5,1.6,0);
      c.closePath();fill(c,accent,dark,1.1);
      oval(c,-1.4,-reach*.8,1.2*size,1.7*size,gold);
      c.restore();
    }
  }else{
    // A full mane surrounds the cheeks. A ruff is shorter on the sides
    // and grows in a distinct V under the jaw.
    const mane=style===1;
    c.rotate(wave);
    c.translate(-1,mane?-1:1);
    const half=14+(mane?10.5:4.3)*size, depth=9+(mane?10:9.5)*size;
    c.transform(half/20,0,0,depth/18,0,0);
    c.beginPath();c.moveTo(-14,mane?-12:-2);
    if(mane){
      c.quadraticCurveTo(-3,-20,9,-14);
      c.quadraticCurveTo(18,-11,19,-3);
      c.lineTo(16,-4);
    }else c.quadraticCurveTo(0,4,14,-2);
    c.quadraticCurveTo(20,-1,20,5);c.lineTo(17,4.6);
    c.quadraticCurveTo(19,9,18,10);c.lineTo(14,9);
    c.quadraticCurveTo(13,13,10,15);c.lineTo(8,12);
    c.quadraticCurveTo(6,17,2,18);c.lineTo(1,15);
    c.quadraticCurveTo(-1,18,-5,19);c.lineTo(-5,15);
    c.quadraticCurveTo(-7,17,-11,17);c.lineTo(-10,14);
    c.quadraticCurveTo(-15,14,-18,10);c.lineTo(-14,9);
    c.quadraticCurveTo(-19,8,-21,3);c.lineTo(-17,3);
    if(mane){
      c.quadraticCurveTo(-21,-1,-21,-6);c.lineTo(-18,-5);
      c.quadraticCurveTo(-19,-10,-16,-14);c.lineTo(-14,-12);
    }
    c.closePath();fill(c,accent,dark,1.28);
    c.beginPath();c.moveTo(-16,5);c.quadraticCurveTo(-11,10,-7,10);
    c.lineTo(-8,12);c.quadraticCurveTo(-3,12,-2,14);
    c.quadraticCurveTo(3,13,5,11);c.lineTo(6,12);
    c.quadraticCurveTo(11,11,13,8);stroke(c,mane?'#fff8d9a8':cream,mane?1:2.2);
  }
  c.restore();
}

function liveFace(c, e, palette, p, moving, quiet) {
  const feeding = e.eatTime>0 || e.drinkTime>0 || e.action==='drinking' || e.action==='eating soil invertebrates';
  const striking = e.attack>0;
  const blink = !quiet && !moving && p>0 && (p%TAU)>.99*TAU-.22;
  if (blink || e.hp<=0) {
    for (const x of [-1.25,10.2]) {
      oval(c, x, -1.5, x<0?4.2:3.2, 4.6, palette.coat);
      c.beginPath(); c.moveTo(x-2.6, -.5); c.quadraticCurveTo(x, 1.25, x+2.35, -.7);
      stroke(c, ink, 1.15);
    }
  }
  if (striking || e.defendTime>0 || e.action==='fleeing') {
    c.beginPath();
    c.moveTo(-4.8, -6.9); c.lineTo(1.1, -5.3);
    c.moveTo(8.3, -5.3); c.lineTo(12, -6.9); stroke(c, palette.dark, 1.4);
  }
  if (feeding || striking || e.action==='courting') {
    const opening = striking ? 2.4 : 1.25+Math.sin(5*p)*.45;
    oval(c, 5.9, 5.9, striking?3.6:2.4, opening, '#622e37');
    oval(c, 6.2, 6.2+.4*opening, 1.7, opening*.5, '#f39a88');
  }
  const venom = level(e,'venom');
  if (venom) {
    for (const x of [2.2,9.3]) {
      c.beginPath();
      c.moveTo(x-1.3, 5.5); c.quadraticCurveTo(x-2, 9, x+1.6, 8+venom*2.3);
      c.quadraticCurveTo(x+.5, 8.3, x+1.6, 5.4); c.closePath();
      fill(c, '#e7f5a7', '#48694e', .75);
      oval(c, x, 5.4, 1.65, 1.3, '#83c885', '#48694e', .6);
    }
  }
}

// Origins are in the animal's local frame. The muzzle, neck and face all
// use the same pose, so food and contact effects follow long necks too.
function pose(e,form,p,quiet){
  const feeding=e.eatTime>0||e.drinkTime>0||['drinking','eating','feeding','grazing','eating soil invertebrates'].includes(e.action);
  const striking=e.attack>0;
  const guard=e.defendTime>0, court=e.action==='courting', consider=e.action==='considering';
  const bow=(court?1:consider?.48:0)*(quiet?.72:Math.sin(Math.min(1,(e.courtTime||0)/.75)*Math.PI));
  const tier=level(e,'legs'),neck=form.neckFactor-.5;
  const crouch=guard?1.9+tier:feeding?1.4+tier*1.9:striking?1.7+tier:bow*1.4;
  const x=12.5*form.lengthFactor+5.9*neck+bow*3+(feeding?5+5*neck:striking?3.7+4*neck:0);
  const y=feeding?4.1+tier*3.3:striking?-2.5+tier*1.65:-headRise(neck)+bow*(6+neck*4)+(guard?2:0);
  const nod=feeding?.39:striking?.225:guard?.18:bow*.28;
  const tilt=nod+(quiet?0:Math.sin(p)*(court?.08:.026));
  return {x,y:y+(quiet?0:Math.sin(2*p)*(feeding?1.45:.48)),tilt,crouch};
}
const headRise=neck=>3.6+13.5*neck+7.3*neck*neck;
// Reserve the standing silhouette while bowing, striking and feeding.
// Keeping labels at a stable height prevents bouncing above each bite.
export function nimbleTop(e){
  const form=morphology(e), head=headRise(form.neckFactor-.5);
  const display=e.sex==='M'?form.ornament:-1;
  const wear=Math.max(21+4.2*level(e,'ears'),level(e,'horns')===2?26:21,display===2?32:0);
  const back=(15+level(e,'fat')*1.5+7*level(e,'sail')+
             (level(e,'spines')?(level(e,'sail')?4:11):0))*form.depthFactor;
  return Math.max(head+wear+2.5,back+2,display===3?32:0);
}

export function nimbleMouth(e) {
  const head=pose(e,morphology(e),0,true);
  return {x:head.x+5.9*(Math.cos(head.tilt)-Math.sin(head.tilt)),
          y:head.crouch+head.y+5.9*(Math.cos(head.tilt)+Math.sin(head.tilt))};
}

// Legs swing in diagonal pairs. The shoulders and hips follow trunk length,
// while a deeper build adds girth without stretching the skull or paws.
export function drawNimble(c,e,p,moving,growth,quiet,surfacePalette) {
  const palette=surfacePalette||coatAppearance(e),strength=displayStrength(e);
  const form=morphology(e),head=pose(e,form,p,quiet);
  const accent=strength?(form.accent||palette.accent):palette.muzzle;
  const young=1-growth.scale;
  const guarding=e.defendTime>0, tier=level(e,'legs');
  const walking=moving&&!quiet;
  const step=walking?strideReach(tier):0;
  const sweep=walking?step*(1-2*Math.abs((p/Math.PI+.5)%2-1)):0;
  const swing=walking?step*Math.sin(p):0;
  const airborne=walking?Math.cos(p):0;
  const bob=quiet?0:walking?-airborne*airborne*1.65:Math.sin(p)*.53;
  const crouch=head.crouch;
  c.save();c.translate(0,bob+crouch);
  c.save();c.translate(-18*form.lengthFactor,1);
  tail(c,e,palette,p);
  if(strength&&(form.ornament===0||form.ornament===3))display(c,e,p,palette,strength,form.ornament===3,accent);
  c.restore();
  for(let side=0;side<2;side++){
    const far=side===0;
    for(let j=0;j<2;j++){
      const front=j===1, diagonal=far===front?1:-1;
      const lifted=Math.max(0,diagonal*airborne);
      const lift=lifted*lifted*(3.3+tier*1.35);
      const stride=lifted?swing:sweep;
      const stance=(front?1:-1)*(tier*.75+(guarding?2.5:0))+(far&&front?4.5:0);
      const reach=11+tier*LEG_EXTENSION-lift-bob-crouch;
      c.save();
      c.translate((front?7.7:-13.6)*form.lengthFactor+(far?(front?1.85:5.5):0),far?3.2:6);
      c.transform(1+.47*(form.depthFactor-1),0,0,1,0,0);
      leg(c,e,palette,far,front,tier,stance+diagonal*stride,reach,lift,crouch);
      c.restore();
    }
    if(far){
      c.save();c.transform(form.lengthFactor,0,0,form.depthFactor,0,0);
      back(c,e,palette,form,head,accent);
      c.restore();
    }
  }
  c.translate(head.x,head.y);c.rotate(head.tilt);
  c.transform(1+young*.18,0,0,1+young*.18,0,0);
  if(strength&&form.ornament!==0&&form.ornament!==3)headDisplay(c,e,p,palette,strength,form.ornament,accent);
  face(c,e,palette,young);
  liveFace(c,e,palette,p,moving,quiet);
  c.restore();
}
