// Nimble portraits and map sprites use the same layered, articulated artwork.
// The body is 53 model units nose to rump. The balancing plume is extra.
import {COAT_PALETTE,coatAppearance,displayStrength} from './appearance-genetics.js?v=20261209plumage';
import {growthProfile} from './evolution.js?v=20261209plumage';

const TAU=Math.PI*2;
const mix=(a,b,f)=>{
  const v=parseInt(a.slice(1),16),w=parseInt(b.slice(1),16);
  return '#'+[16,8,0].map(k=>Math.round((v>>k&255)*(1-f)+(w>>k&255)*f).toString(16).padStart(2,'0')).join('');
};
const palettes=COAT_PALETTE.map((p,i)=>{
  const mid=['#ef923b','#71b681','#b3ddee','#be6541','#e3aa35','#eb7870','#3caeb0','#5389d0','#a376cf'][i];
  return {...p,mid,light:mix(p.coat,'#fff4bd',.50),shade:mix(p.dark,mid,.50),
    ink:mix(p.dark,'#172131',.56),cream:mix(p.muzzle,'#fffbea',.76),tawny:mix(p.muzzle,mid,.2)};
});
const paths=new Map();
function paint(c,d,col,ink,width=1.1){
  let shape=paths.get(d);
  if(!shape){shape=new Path2D(d);if(paths.size<160)paths.set(d,shape);}
  if(col){c.fillStyle=col;c.fill(shape);}
  if(ink){c.lineWidth=width;c.strokeStyle=ink;c.stroke(shape);}
}
function oval(c,x,y,w,h,color,rot=0){
  c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=color;c.fill();
}
function wash(c,x,y,w,h,...colors){
  const g=c.createLinearGradient(x,y,w,h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
// The sprites hold only invariant local layers. Locomotion, breathing, gaze,
// eyelids, and courtship are animated independently. Limit memory across saves.
const cache=new Map(),density=2.5;
const headBox=[-23,-32,44,49],tailBox=[-36,-29,40,41],bodyBox=[-32,-34,54,54],pawBox=[-10,-19,26,25];
function layer(c,key,box,draw,g){
  if(g.vector){draw(c,g);return;}
  let sheet=cache.get(key);
  const [x,y,w,h]=box;
  if(!sheet){
    if(cache.size>=144)cache.delete(cache.keys().next().value);
    sheet=document.createElement('canvas');
    sheet.width=Math.ceil(w*density);sheet.height=Math.ceil(h*density);
    const q=sheet.getContext('2d');
    q.setTransform(density,0,0,density,-x*density,-y*density);
    q.lineJoin=q.lineCap='round';
    draw(q,g);
    cache.set(key,sheet);
  }
  c.drawImage(sheet,x,y,sheet.width/density,sheet.height/density);
}
function plume(c,g){
  const {ink,cream,light,mid,shade,dark,tawny}=g.p;
  c.save();
  const t=g.tail;
  c.scale(.64+t*.185,.68+t*.16);
  paint(c,'M2 -3 C-10 -8 -9 -25 -22 -24 L-20 -22 Q-26 -25 -32 -21 Q-29 -20 -28 -18 Q-33 -15 -34 -9 L-31 -11 C-32 -1 -22 7 -12 6 L-15 8 Q-2 9 2 3Z',
    wash(c,-20,-24,-24,7,light,mid,shade,dark),ink,1.5);
  paint(c,'M-1 3 Q-17 7 -24 -6 Q-15 2 -8 0 L-11 -2 Q-4 -2 -1 3',mid);
  paint(c,'M-28 -17.6 Q-29 -20 -31 -21 Q-26 -23.8 -19 -21.2 L-21 -23.2 Q-15 -23 -12 -16 Q-17 -14 -16 -11 L-19 -13 Q-19 -9 -14 -6 Q-21 -7 -24 -11 L-23 -7 Q-28 -8 -29 -13 L-33 -10 Q-31 -15 -28 -17.6',
    wash(c,-20,-22,-24,-7,cream,cream,tawny));
  paint(c,'M-27 -20 Q-21 -21 -18 -17 L-21 -18 Q-17 -15 -20 -15 Q-23 -18 -27 -20','#ffffffb5');
  paint(c,'M-25 -4 Q-22 0 -16 1 M-14 -10 Q-11 -7 -9 -7',null,'#fffcdc70',1.15);
  c.restore();
}
function fan(c,g,strength,phase,courting){
  if(!strength)return;
  const {ink,accent}=g.p,t=g.display;
  const spread=.29+(courting?.53+Math.sin(phase*1.6)*.05:0);
  c.save();c.translate(-17,2);
  c.rotate(.14+Math.sin(phase*.68)*.06);
  for(let i=-t;i<=t;i++){
    const f=i/(t||1),l=(10+g.tail*2+19*strength)*(1-.09*Math.abs(f));
    c.save();c.rotate(f*spread+(courting?.25:0));c.scale(l/28,.43+.67*strength);
    paint(c,'M0 0 Q-12 -1 -19 -4 C-31 -9 -32 5 -21 4 Q-10 3 0 0',accent,ink,.95);
    paint(c,'M-2 0 Q-10 1 -23 -.5',null,'#ffd276',.85);
    oval(c,-22.5,-.6,4,2.95,'#ffe89b');oval(c,-23,-.55,2.3,1.95,'#183958');
    oval(c,-23.4,-1,1,.8,'#5eddea');c.restore();
  }
  c.restore();
}
function paw(c,g,far){
  const {ink,dark,mid,shade,cream,tawny}=g.p;
  const w=g.webbing,a=g.claws;
  c.save();c.scale(1,(10.2+3*g.legs)/10);
  paint(c,'M-3 -10 C-4 -6 -2 -3 -2 0 Q-1 2 2 0 L3 -10Z',far?dark:wash(c,0,-9,0,1,mid,shade,dark),ink,1.1);
  c.restore();
  c.save();c.scale(1+.24*w,1+.13*w);
  if(w===2){
    paint(c,'M-2 -2 Q2 -5 6 -2 Q4 -1 7 0 Q5 0 6 2 Q-3 3 -2 -2Z',far?dark:tawny,ink,.95);
    paint(c,'M1 -1 L4 -1 M1 0 L4 1',null,shade,.72);
  }else{
    paint(c,'M-2 -2.1 Q1 -3 3 -2 Q6 -1 5 1 Q3 2 -1 1.5 Q-3 1 -2 -2.1',far?shade:tawny,ink,1);
    if(!far)paint(c,'M-1 -1.5 Q2 -2.4 4 -.6 Q2 -1 -1 0',cream);
    paint(c,'M2.2 1 Q2 .1 1.65 -.25',null,ink,.6);
  }
  c.restore();
  if(a){
    c.save();c.translate(w===2?6:3+w,0);
    c.scale(a===2?1.14:.74,1);
    paint(c,'M0 -1.3 Q4 -2 5 .8 Q3 -.1 .2 .6 Z M-1 -.1 Q2 -.4 3.4 2 Q1 .9 -1 1.4 Z','#ffefcb',ink,.72);
    c.restore();
  }
}
const nearPaw=(c,g)=>paw(c,g,false),farPaw=(c,g)=>paw(c,g,true);
function torso(c,g){
  const {ink,mid,light,cream,dark,shade,tawny}=g.p;
  const {fur,fat,armor,spines,sail,camo}=g;
  if(sail){
    c.save();c.translate(-8,-7);c.scale(.84+sail*.09,.58+sail*.21);
    paint(c,'M-14 4 C-9 -2 -10 -16 -4 -19 Q6 -18 13 2Z',wash(c,0,-18,0,3,'#ffce4a','#ef6c3d','#b93543'),ink,1.1);
    paint(c,'M-9 1 L-5 -15 M-4 1 L-2 -15 M1 2 L2 -12 M6 3 L6 -7',null,'#ffe991',1.2);
    c.restore();
  }
  if(spines){
    const count=spines*2+2;
    for(let i=0;i<count;i++){
      c.save();c.translate(-18+22*i/count,-4-2*Math.sin(i/count*Math.PI));
      c.rotate(-.7+i*.08-(g.defense?-.24:0));c.scale(1,.68+spines*.29+(i%2)*.12+(g.defense?.21:0));
      paint(c,'M-3 1 Q-3 -5 0 -14 Q3 -8 3 2Z','#ffe7ac',ink,.95);
      paint(c,'M-2 -5 L0 -10 L1.5 -4',dark);
      c.restore();
    }
  }
  c.save();
  c.scale(1+.045*fat,1+.115*fat);
  paint(c,'M14 -6 Q5 -13 -10 -10 C-19 -10 -23 -5 -22 2 C-21 10 -12 11 -3 10 Q9 13 15 6Z',
    wash(c,-9,-11,-10,11,light,mid,mid,shade),ink,1.45);
  paint(c,'M-14 6 Q-6 8 -1 4 Q4 1 12 5 Q8 12 -3 9 Q-12 10 -14 6',wash(c,-9,5,-9,10,cream,tawny));
  paint(c,'M-19 -4 Q-15 -10 -5 -9 Q-10 -8 -11 -6 L-11 -7 Q-16 -6 -19 -4','#fffbcc87');
  paint(c,'M-18 5 Q-13 2 -15 -2 Q-8 0 -12 6',null,shade,1);
  if(fur){
    paint(c,'M-20 .5 Q-24 -4 -24 -8 L-21 -6 L-20 -12 L-15 -9 Q-10 -13 -6 -13 L-8 -10 L-3 -11 L-4 -9',
          wash(c,0,-13,0,0,light,mid,mid),ink,1.2);
    paint(c,'M-21 -6 L-19 -6 L-19 -9 L-15 -7 Q-19 -6 -18 -3','#fff9c988');
    if(fur===2){
      paint(c,'M-21 -3 Q-24 4 -25 4 L-22 5 Q-23 8 -21 9 L-19 7 L-17 11 L-14 8',
            wash(c,0,0,0,9,mid,shade),ink,1.1);
      paint(c,'M-12 7 Q-10 10 -8 11 L-7 10 L-4 12 L-2 10 Q1 13 5 11 L7 8',tawny,ink,1.05);
    }
  }
  if(camo){
    paint(c,'M-17 -5 Q-16 -9 -10 -8 Q-13 -5 -11 -3 Q-13 -1 -17 -5 M-9 3 Q-9 -2 -4 0 Q-1 1 -3 5 Q-6 7 -9 3',dark+'b0');
    if(camo===2)paint(c,'M-20 2 Q-16 -3 -13 1 Q-12 5 -17 6Z M-9 -8 Q-4 -10 1 -8 Q-2 -3 -6 -3Z',dark+'bb');
  }
  if(armor){
    const n=armor===2?5:3;
    for(let i=0;i<n;i++){
      c.save();c.translate(-20+22*i/n,-7-2*Math.sin(i/n*Math.PI));
      c.scale(armor===2?.9:1.02,armor===2?1.2:.82);
      paint(c,'M0 -1 Q4 -4 8 -2 L8 5 L3 8 L-.5 6Z',wash(c,0,-3,1,8,'#c4e0d8','#738fa1','#36516a'),ink,1);
      paint(c,'M1 0 L4 -1 L6 0',null,'#fffad2',.75);c.restore();
    }
  }
  c.restore();
  c.save();c.translate(6,2);c.scale(.89+.11*fur,.82+.12*fur);
  paint(c,'M-6 -9 Q-6 -3 -10 0 L-7 0 Q-8 6 -4 8 L-4 5 Q-1 10 4 12 L4 9 Q9 11 13 5 L15 6 Q17 -1 14 -5Z',
    wash(c,0,-4,0,12,tawny,cream,cream,tawny),ink,1.18);
  paint(c,'M-4 0 Q1 5 10 2 Q7 6 2 6 L4 8 Q-2 6 -4 0','#ffffffaa');c.restore();
}

function ear(c,g,far){
  const {ink,mid,light,shade,dark,cream}=g.p;
  c.save();c.translate(far?8:-6,-6);
  // Ears sweep back on a sprint and angle upward while listening.
  const fold=g.tone==='bolt'?-.47:g.tone==='rest'?-.39:g.tone==='alert'?.29:g.tone==='forage'?-.15:0;
  c.rotate((far?-1:1)*fold);c.scale((far?-.83:1)*(.9+.15*g.ears),.92+.28*g.ears);
  paint(c,'M-5 2 C-8 -1 -10 -10 -9 -14 Q-8 -16 -5.8 -14 Q1 -11 5 -4 L5 1Z',
    wash(c,-7,-14,-5,0,dark,far?shade:mid,far?mid:light),ink,1.25);
  paint(c,'M-7 -11 C-3 -9 0 -6 2 -2 L-4 1 Q-7 -4 -7 -11',wash(c,-5,-10,-5,-1,'#793f4a','#e58475','#ffa696'),ink,.8);
  paint(c,'M-4 .4 L-6 -4 L-3 -3 L-4 -6 Q.5 -4 2 -2 L0 0',cream);
  paint(c,'M-7 -13 Q-5 -12 -3 -10 L-5 -11','#fff6c9a8');
  c.restore();
}
function eye(c,g,far){
  c.save();c.translate(far?9.1:-2.45,far?-.75:-.33);
  c.scale(far?.78:1,far?.9:1);
  if(g.tone==='alert'||g.tone==='bolt')c.scale(1.04,1.12);
  if(g.tone==='court')paint(c,'M-3.3 .6 Q-.4 -3.8 3 .3',null,'#1b2130',1.34);
  else if(g.blink){
    paint(c,'M-3 0 Q0 2.6 3 -.5',null,'#1b2130',1.22);
  }else{
    oval(c,0,0,3.7,4.32,'#fff5d7');
    oval(c,.25,-.25,3.3,4.03,'#192339');
    oval(c,.45,-.06,2.84,3.54,wash(c,0,-2,0,3.5,'#15253e','#1f3d4f','#36aaa4','#a4f6da'));
    if(g.tone==='bolt')c.translate(-1,.3);
    if(g.tone==='forage')c.translate(.23,.93);
    if(g.tone==='alert')c.translate(.24,-.45);
    oval(c,.7,-.6,g.tone==='bolt'?1.79:2.17,2.91,'#111625');
    oval(c,-.45,-1.89,1.22,1.17,'#fff');
    oval(c,1.92,.9,.5,.56,'#e6fffa');
    paint(c,'M-4 -1.7 L-3.15 -1.55 Q-1.3 -5.4 1.6 -4 Q-2.2 -5.8 -4 -1.7','#242031');
  }
  c.restore();
}
function face(c,g){
  const {ink,mid,shade,light,cream,tawny,dark}=g.p;
  ear(c,g,true);ear(c,g,false);
  paint(c,'M-11 -2 Q-11 -10 -2 -11.3 Q5 -13.8 11 -8.5 Q13.5 -6 13.2 -2 L15 -.2 L13.2 .7 L15.3 2 Q14 6 10 8 C6 11 0 12 -8 8 L-7 9 Q-14 8 -16 4 L-13.5 4 L-17 1.5 Q-13.9 1.6 -11 -2Z',
    wash(c,0,-12,0,11,light,mid,mid,shade,dark),ink,1.35);
  paint(c,'M-10 -5 Q-7 -10 -1 -11 Q-6 -10 -7 -6 L-7 -7 L-10 -2',light);
  // The pale blaze and cheek ruff frame both eyes even at map scale.
  paint(c,'M-15.6 2.2 Q-10 3 -7 .6 L-8 2.7 C-4 1 0 5 2 2 Q4 .5 4 -4 L4.9 -2 L5.8 -3.7 C6 1 6.6 2.2 8 2.4 Q11.2 3.5 14.35 2 Q12.6 8.5 5 9.8 Q-.8 11 -9 6.7 L-8.3 8 Q-12 7 -14.6 4.7 L-11.8 4.4Z',
    wash(c,0,0,0,10,cream,cream,cream,tawny));
  paint(c,'M-10 3.6 Q-8.4 4.5 -6.8 4.4 L-8 5.1 Q-5 5.8 -3.2 5.5 Q-6.4 7 -10 3.6','#ffffffcc');
  // Forelock.
  paint(c,'M-8 -7 C-5.5 -12 -1.9 -12.3 2.1 -14 Q2.2 -13 1.2 -11.7 L5 -13 Q5 -11.1 2.4 -9.7 L4.3 -9.6 Q2.6 -7 0 -6.5 L.5 -8 Q-2 -6.2 -4 -6.8 L-3 -8.2',
    wash(c,0,-14,0,-6,light,mid),ink,.85);
  paint(c,'M-5.7 -9 Q-3.5 -11 .55 -12 L-1.5 -10.6 L1 -11 Q-.7 -9.8 -3.2 -9.3','#fff4c5ac');
  if(g.horns){
    for(let i=0;i<2;i++){
      c.save();c.translate(i?8:-4,-8.2);c.scale((i?-1:1)*(.64+.21*g.horns)*g.hornAge,(.43+.29*g.horns)*g.hornAge);
      paint(c,'M-2 0 C-2 -3 2 -5 1 -10 Q5 -8 4 -1 C3 2 -.8 2 -2 0Z',wash(c,-2,-3,5,-3,'#ffd777','#fff6bc','#fff8da','#bf8141'),ink,1.2);
      paint(c,'M-.6 -3 Q1 -1.5 3.7 -2 M.45 -5 Q1 -4 3.7 -4.2',null,'#c88d51',.7);
      c.restore();
    }
  }
  const brow=g.elder?'#fff':cream;
  paint(c,'M-6 -4 Q-5 -7 -2 -5.5 Q-4 -5.5 -6 -4 M7 -5.8 Q10 -7 11 -4.75 Q9 -6 7 -5.8',brow);
  eye(c,g,false);eye(c,g,true);
  oval(c,-6.7,2.5,1.8,.95,'#ef64575c');oval(c,11.94,2,1.12,.69,'#ef645754');
  oval(c,1.1,4.35,.39,.39,dark);oval(c,.34,5.3,.33,.33,dark);oval(c,1.95,5.45,.33,.33,dark);
  oval(c,6.5,4.15,4.34,2.47,'#fffaf0');
  if(g.tone==='court'||g.tone==='bolt'||g.tone==='call'){
    paint(c,'M4 5.8 Q6.2 6.6 8.6 5.8 Q7.8 10.2 5.6 8.7 Q4.7 8.2 4 5.8','#58253a',ink,.5);
    oval(c,6.5,8,.96,.74,'#ff968c');
  }
  if(g.venom||g.diet==='carnivore'){
    c.save();c.translate(3.3,5.9);
    c.scale(1+.17*g.venom,1+g.venom*.62);
    paint(c,'M0 0 L1.5 3 L2.1 .1 M5 .2 L6.5 2 L7 -.2',g.venom?'#c7f977':'#fffbe1',g.venom?'#345845':ink,.78);
    c.restore();
    if(g.venom)oval(c,-6,4,1.8,.9,'#99cc5b');
  }else if(g.diet==='herbivore'){
    paint(c,'M5 6 L5.3 8.2 L7.5 8.1 L7.9 6 M6.5 6 L6.5 8','#fffbe1',ink,.62);
  }
  paint(c,'M3.1 5.3 Q4.5 7.5 6.3 5.6 Q8.6 6.8 9.8 5 M6.3 5.6 L6.15 4.5',null,'#342a36',.78);
  paint(c,'M3.9 3 Q5.4 1.6 8.4 2.3 Q9.1 3.5 6.3 4.9 Q4.1 4.7 3.9 3Z','#182131','#2c2331',.6);
  oval(c,5.75,2.88,.95,.38,'#bcd7db',-.12);
}
const traitKeys=['ears','legs','fur','fat','camo','webbing','claws','armor','venom','spines','sail','horns','display','tail'];
function readTraits(e,profile){
  const g={p:palettes[coatAppearance(e).id],diet:e.diet,defense:e.defendTime>0,elder:profile.stage==='elder'};
  for(const key of traitKeys){
    const a=e.genes?.[key];g[key]=a?Math.max(0,Math.min(2,Number(a[0])+Number(a[1])))||0:0;
  }
  g.hornAge=Math.round(profile.scale*6)/6;
  return g;
}
function draw(c,e,p,m,profile,g){
  c.save();c.lineCap=c.lineJoin='round';
  const id=g.p.id,young=1-profile.scale;
  const eating=(e.eatTime||0)>0||(e.drinkTime||0)>0||['drinking','eating','hunting soil invertebrates','eating soil invertebrates'].includes(e.action);
  const court=e.action==='courting',run=!!(e.dashTime>0||e.action==='fleeing'||e.action==='chasing'),signal=displayStrength(e);
  const rest=g.tone==='rest',listen=g.tone==='alert',call=g.tone==='call';
  const beat=m?p*1.36:p,bounce=rest?4+Math.sin(p)*.38:m?-Math.abs(Math.sin(beat))*(run?3.1:1.45):Math.sin(p)*.32;
  const step=m?Math.cos(beat)*(run?4.6:3.2):0;
  const t=beat*.7;
  c.save();
  c.translate(-17,2+bounce);
  c.rotate(Math.sin(t)*(court?.24:.115)+(court?.31:rest||run?-.38:listen?.14:0));
  layer(c,'t'+id+g.tail,tailBox,plume,g);
  c.restore();
  fan(c,g,signal,p,court);
  const footY=14.35+3*g.legs+.33*g.fat;
  for(let i=0;i<4;i++){
    const near=i>1,front=i%2===1,dir=(near===front?1:-1);
    const lift=m?Math.max(0,Math.sin(beat)*dir)*(run?4.25:2.8):0;
    const x=(front?10:-13)+(near?-2:4)+step*dir;
    c.save();c.translate(x,footY-(near?0:2.1)-lift);
    c.rotate((m?-.055*step*dir:0)+(front?-.12:.11));
    layer(c,(near?'n':'f')+id+g.legs+g.webbing+g.claws,pawBox,near?nearPaw:farPaw,g);
    c.restore();
  }
  c.translate(0,bounce);
  c.save();c.scale(1,1+(m?.01:.02)*Math.sin(p));
  layer(c,'b'+id+g.fur+g.fat+g.armor+g.camo+g.spines+g.sail+(g.defense&&g.spines?'d':''),bodyBox,torso,g);
  c.restore();
  if(signal){
    c.save();c.translate(3,2);c.scale(.56+.62*signal,.7+.46*signal);
    paint(c,'M5 -2 Q1 -2 -7 1 Q-4 2 -1 2 L-4 5 Q1 6 5 1Z',g.p.accent,g.p.ink,.8);
    paint(c,'M2 .5 L-1 2.3',null,'#fff7bc',1.1);c.restore();
  }
  const nod=eating?Math.abs(Math.sin(beat*1.93)):0;
  c.translate(15.2-young*1.5+(eating?3:0),-5.25+Math.sin(beat)*.4+(eating?3.1+nod:rest?2.8:listen||call?-1.65:0));
  c.rotate((eating?.19+nod*.07:call?-.32:listen?-.12:rest?.13:0)+(m?.035:.056)*Math.sin(beat*.82)+(court?.105:0));
  c.scale(1+young*.28,1+young*.28);
  layer(c,'h'+id+g.horns+(g.horns?g.hornAge:'')+'-'+g.ears+g.venom+(g.blink?'s':'o')+(g.elder?'e':'a')+g.diet+g.tone,headBox,face,g);
  if(g.venom&&e.attack>0){
    const d=(p*.65)%1;
    oval(c,11+d*2,10+6*d,1.1,1.9,'#8fcc46');
  }
  c.restore();
}

let composite;
export function drawNimble(c,e,phase=0,moving=false,profile=growthProfile(e),options={}){
  const g=readTraits(e,profile);
  const matrix=options.quality==='low'?null:c.getTransform();
  const resolution=matrix?Math.hypot(matrix.a,matrix.b):1;
  const quiet=!!options.reducedMotion, p=quiet?0:phase;
  const action=e.action||'';
  g.tone=e.hp<=0?'':e.alarmTime>0?'call':action==='courting'?'court':
    action==='fleeing'||action==='taking cover'||e.dashTime>0?'bolt':
    !moving&&['resting','sheltering'].includes(action)?'rest':
    e.eatTime>0||e.drinkTime>0||['eating','drinking','hunting soil invertebrates','eating soil invertebrates'].includes(action)?'forage':
    action.startsWith('watching')||action==='scouting together'||action.startsWith('protecting')?'alert':'';
  g.blink=e.hp<=0||g.tone==='rest'||(!quiet&&p>0&&Math.cos((p/(moving?5:1))*.87+(Number(e.id)||0)*.72)>.996);
  g.vector=resolution>2.55&&c.globalAlpha>=.999;
  if(c.globalAlpha<.999){
    // Apply camouflage to the whole silhouette once, so the face and legs
    // never show through one another when the creature is nearly hidden.
    if(!composite){
      composite=document.createElement('canvas');composite.width=300;composite.height=210;
    }
    const q=composite.getContext('2d');q.setTransform(2.5,0,0,2.5,150,120);
    q.clearRect(-60,-48,120,84);
    draw(q,e,p,moving&&!quiet,profile,g);
    c.drawImage(composite,-60,-48,120,84);
  }else draw(c,e,p,moving&&!quiet,profile,g);
}
