import {coatAppearance,displayStrength} from './appearance-genetics.js?v=20261213valley';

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

// The two back legs recede into shadow. Each paw has its own articulated stride.
function leg(c, e, palette, far) {
  const {dark, coat, muzzle} = palette;
  const h = 11 + level(e, 'legs') * 3.1;
  const web = level(e, 'webbing'), claws = level(e, 'claws');
  c.beginPath();
  c.moveTo(-4, -1.5);
  c.bezierCurveTo(-5, 3, -2.7, h - 3.5, -2.8, h);
  c.lineTo(3, h);
  c.quadraticCurveTo(2.2, h - 4, 4, -.8);
  fill(c, far ? dark : coat, dark);
  const reach = 5.5 + web * 2.2;
  c.beginPath();
  c.moveTo(-3, h-1);
  c.quadraticCurveTo(-2, h-3.7, 2.5, h-2.4);
  if (web === 2) {
    c.lineTo(reach-1, h-3);
    c.quadraticCurveTo(reach-3, h-1.5, reach, h+.5);
    c.quadraticCurveTo(reach-3, h+.8, reach-2, h+3);
    c.lineTo(0, h+2.7);
  } else {
    c.bezierCurveTo(reach, h-2.2, reach+1, h+2.5, reach-1, h+2.6);
    c.lineTo(0, h+2.5);
  }
  c.quadraticCurveTo(-4, h+2.6, -3, h-1);
  fill(c, far ? dark : muzzle, dark, 1);
  if (!far) {
    c.beginPath();
    c.moveTo(2, h+2.2);
    c.lineTo(2.6, h+.25);
    c.moveTo(web === 2 ? reach-3 : .1, h+2.2);
    c.lineTo(web === 2 ? 4 : .6, h+.5);
    stroke(c, dark+'ac', .73);
  }
  if (claws) {
    const len = claws === 2 ? 5.5 : 3.1;
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const x = reach-1-i*1.5, y = h-.7 + i*1.2;
      c.moveTo(x, y-1);
      c.quadraticCurveTo(x+len*.75, y-.8, x+len, y+1.2);
      c.lineTo(x-.4, y+.8);
      c.closePath();
    }
    fill(c, cream, '#675140', .65);
  }
}

function back(c, e, palette) {
  const {dark, coat, muzzle} = palette;
  const reserve = level(e, 'fat'), fur = level(e, 'fur'), camo = level(e, 'camo');
  const r = 12.5 + reserve*1.6, x = -23 - reserve*.8;
  c.beginPath();
  c.moveTo(9, -8);
  c.bezierCurveTo(0, -r-3, -14, -r-2, x+4, -r*.66);
  if (fur) {
    const tuft = 1.3+fur*1.5;
    c.lineTo(x-tuft, -8); c.lineTo(x+1, -5);
    c.lineTo(x-tuft, -2); c.lineTo(x+.3, -.8);
    c.lineTo(x-tuft, 5); c.lineTo(x+1, 5);
    c.quadraticCurveTo(x+2, 8, -19, 10);
    c.lineTo(-21, 11+tuft); c.lineTo(-16, 11);
    c.lineTo(-14, 12+tuft); c.lineTo(-12, 11);
  } else {
    c.bezierCurveTo(x-2, -2, x-.8, 7, -15, r-1);
  }
  c.bezierCurveTo(-6, r+4, 10, r+1, 13, 6);
  c.quadraticCurveTo(17, 0, 9, -8);
  c.closePath();
  fill(c, coatLight(c, palette, -r-1.5, r+3), dark, 1.6);
  c.beginPath();
  c.moveTo(-19, -6);
  c.quadraticCurveTo(-11, -r-3, 1, -r+3.5);
  c.quadraticCurveTo(-9, -r+.6, -19, -6);
  fill(c, '#fff6d580');
  c.beginPath();
  c.moveTo(-13, 6);
  c.quadraticCurveTo(-2, 10, 5, 4);
  c.lineTo(14, 3);
  c.quadraticCurveTo(9, r+3, -8, r);
  c.quadraticCurveTo(-12, r-1.2, -13, 6);
  fill(c, muzzle);
  if (camo) {
    c.beginPath();
    c.moveTo(-21, -3);
    c.bezierCurveTo(-16, -13, -8, -10, -11, -7);
    c.bezierCurveTo(-15, -5, -14, 2, -21, -3);
    c.moveTo(-6, -4);
    c.bezierCurveTo(-4, -7, 5, -4, 2, 1);
    c.bezierCurveTo(-1, 5, -10, 5, -6, -4);
    if (camo === 2) {
      c.moveTo(-20, 4);
      c.bezierCurveTo(-18, 1, -9, -1, -10, 5);
      c.bezierCurveTo(-10, 10, -17, 8, -20, 4);
      c.moveTo(-8, -12);
      c.bezierCurveTo(0, -13, 2, -9, -2, -8);
      c.quadraticCurveTo(-7, -7, -8, -12);
    }
    fill(c, dark+'ae');
  } else {
    oval(c, -14, -4, 2.1, 1.6, muzzle);
    oval(c, -8.6, -6.5, 1.55, 1.25, muzzle);
    oval(c, -9.6, -1.3, 1.05, .92, muzzle);
  }
  if (fur) {
    c.beginPath();
    for (let i=0; i<fur+2; i++) {
      const dx = -19+i*4.5;
      c.moveTo(dx, 2); c.quadraticCurveTo(dx+1, 4.3, dx+3.4, 2.3);
    }
    stroke(c, cream+'aa', 1);
  }
  const plates = level(e, 'armor');
  if (plates) {
    const count = plates === 1 ? 3 : 5;
    const length = plates === 1 ? 5 : 8;
    for (let i=0; i<count; i++) {
      const dx = -20+i*(plates === 1 ? 6.6 : 4.25);
      const dy = -r+2.5+(i===0 ? 3 : 0);
      c.beginPath();
      c.moveTo(dx, dy); c.quadraticCurveTo(dx+2, dy-4, dx+7, dy-1);
      c.lineTo(dx+6, dy+length); c.lineTo(dx+1.5, dy+length+2);
      c.lineTo(dx-1, dy+length-1); c.closePath();
      fill(c, plates === 1 ? '#97afb4' : '#688597', '#3c576b', 1);
      c.beginPath(); c.moveTo(dx+.8, dy+.5); c.lineTo(dx+4, dy-.5);
      stroke(c, '#dfebde', .95);
    }
  }
  const sail = level(e, 'sail');
  if (sail) {
    const peak = sail === 1 ? 19 : 27;
    c.beginPath();
    c.moveTo(-21, -7); c.quadraticCurveTo(-19, -peak, -10, -peak);
    c.quadraticCurveTo(-5, -peak+1, 3, -10);
    c.quadraticCurveTo(-9, -6, -21, -7);
    fill(c, sail === 1 ? '#ed995b' : '#df6953', '#844639');
    c.beginPath();
    for (let i=0; i<2+sail; i++) {
      const dx = -18+i*(16/(sail+1));
      c.moveTo(dx, -8.5);
      c.lineTo(dx+1, -10-(peak-11)*Math.sin(Math.PI*(i+.5)/(2+sail)));
    }
    stroke(c, gold, 1.15);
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
  const radius = horns === 1 ? 3.3 : 4.4;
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
  c.save(); c.translate(8, -8.5); ear(c, palette, ears, true); c.restore();
  if (horns) {
    c.save(); c.translate(8.8, -10.6); horn(c, horns, young); c.restore();
  }
  c.save(); c.translate(-8, -7.5); c.transform(-1,0,0,1,0,0); ear(c, palette, ears, false); c.restore();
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
  if (horns) {
    c.save(); c.translate(-5.3, -10.8); c.rotate(-.33); horn(c, horns, young); c.restore();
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
  c.save(); c.translate(-17, 2); c.rotate(Math.sin(p)*.145);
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

// The fan opens above the balancing tail. Females and young carry the genes
// but only males express them as they approach adulthood.
function display(c, e, p, palette, strength) {
  const tier = level(e, 'display'), courting = e.action === 'courting';
  const length = 8 + strength*21 + 1.5*level(e, 'tail');
  const width = .6 + strength*4.25;
  const spread = .25+strength*.28+(courting ? .47+Math.sin(2*p)*.065 : 0);
  c.save(); c.translate(-18, -1);
  c.rotate(.55 + Math.sin(p)*(courting ? .105 : .045));
  for (let i = -tier; i <= tier; i++) {
    const pos = tier ? i/tier : 0;
    const len = length*(1-.09*Math.abs(pos));
    c.save(); c.rotate(pos*spread);
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(-len*.42, -.6, -len*.75, -width);
    c.bezierCurveTo(-len*1.15, -width*1.7, -len*1.15, width*1.6, -len*.72, width);
    c.lineTo(0, 0); fill(c, palette.accent, palette.dark, .85);
    if (tier) {
      oval(c, -len*.82, 0, width*.92, width*.75, gold);
      oval(c, -len*.83, 0, width*.55, width*.48, palette.dark);
      c.beginPath(); c.moveTo(-len*.14, 0); c.lineTo(-len*.63, 0); stroke(c, cream, .75);
    }
    c.restore();
  }
  c.restore();
}

function quills(c, e) {
  const tier = level(e, 'spines');
  if (!tier) return;
  const raised = e.defendTime > 0 ? 4 : 0;
  const count = tier === 1 ? 4 : 6;
  c.beginPath();
  for (let i = 0; i<count; i++) {
    const x = -20+3.75*i;
    const height = 16 + 3*tier + raised + (i%2)*3;
    c.moveTo(x-1, -8); c.quadraticCurveTo(x-2, -13, x-6, -height);
    c.quadraticCurveTo(x+1, -16, x+4, -9); c.closePath();
  }
  fill(c, '#ffe4ae', '#815740', 1);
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

// Local origin is the body's center. Legs swing in diagonal pairs, the chest
// rises on contact, and the head tilts separately during foraging and display.
export function drawNimble(c, e, p, moving, growth, quiet) {
  const palette = coatAppearance(e), strength = displayStrength(e);
  const young = 1-growth.scale;
  const feeding = e.eatTime>0 || e.drinkTime>0 || e.action==='drinking' || e.action==='eating soil invertebrates';
  const guarding = e.defendTime>0;
  const courting = e.action==='courting';
  const stride = moving&&!quiet ? Math.sin(p) : 0;
  const bob = quiet?0:moving?-Math.abs(Math.cos(p))*1.65:Math.sin(p)*.53;
  c.save(); c.translate(0, bob+(guarding?1.6:0));
  tail(c, e, palette, p);
  if (strength) display(c, e, p, palette, strength);
  for (let side=0; side<2; side++) {
    const far = side===0;
    for (let j=0; j<2; j++) {
      const front = j===1;
      const swing = far===front ? stride : -stride;
      const lift = !moving||quiet ? 0 : Math.max(0, (far===front?1:-1)*Math.cos(p))*2.8;
      c.save(); c.translate((front?7.5:-13.5)+(far?4:0), (far?3.2:6)-lift-bob*.6);
      c.rotate(swing*.4+(guarding?(front?-.2:.23):0));
      leg(c, e, palette, far); c.restore();
    }
    if (far) {
      back(c, e, palette);
      quills(c,e);
      if (strength) {
        const radius = 1.2+strength*2.8;
        oval(c, -4.6, -2.2, radius, radius*.83, palette.accent, palette.dark, .8);
        oval(c, -4.7, -2.5, radius*.44, radius*.37, gold);
      }
    }
  }
  const nod = feeding?.35:guarding?.18:courting?-.15:0;
  c.translate(14, -4.2+nod*12 + (quiet ? 0 : Math.sin(2*p)*(feeding?1.4:.55)));
  c.rotate(nod + (quiet ? 0 : Math.sin(p)*(courting?.095:.032)));
  c.transform(1+young*.18,0,0,1+young*.18,0,0);
  face(c, e, palette, young);
  liveFace(c, e, palette, p, moving, quiet);
  c.restore();
}
