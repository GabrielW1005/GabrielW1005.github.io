const TAU=Math.PI*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const capacities={berry:9,blueberry:9,grass:12,apple:12,banana:12,mushroom:8,flower:7,succulent:8};
function oval(c,x,y,rx,ry,color,stroke){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);if(color){c.fillStyle=color;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function line(c,points,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function shape(c,points,color,stroke){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(color){c.fillStyle=color;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function leaf(c,x,y,rx,ry,angle,color){c.save();c.translate(x,y);c.rotate(angle);oval(c,0,0,rx,ry,color);line(c,[[-rx*.6,0],[rx*.65,0]],'#e1e7a638',1);c.restore();}
function apple(c,x,y,size=4){oval(c,x-size*.35,y,size*.78,size,'#d65e4f','#934e3c');oval(c,x+size*.35,y,size*.78,size,'#dc6550');oval(c,x-size*.35,y-size*.32,size*.24,size*.35,'#ffd69b');line(c,[[x,y-size*.7],[x+1,y-size*1.45]],'#71613c',1.3);leaf(c,x+size*.6,y-size*1.2,size*.65,size*.27,-.5,'#7da05b');}
function banana(c,x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);c.beginPath();c.moveTo(-6,-4);c.quadraticCurveTo(3,5,9,-5);c.quadraticCurveTo(6,9,-3,7);c.quadraticCurveTo(-8,5,-6,-4);c.fillStyle='#efd264';c.fill();c.strokeStyle='#b49341';c.lineWidth=1;c.stroke();line(c,[[-6,-4],[-7,-6]],'#6a6d43',2);c.restore();}
function palette(options,kind){const winter=options.season===3&&!options.desert;return{winter,leaf:kind==='frost'?'#b4cec2':options.season===2?'#a88648':winter?'#aab7a0':'#6d925b',light:options.season===2?'#d7af62':winter?'#e4e9d8':'#9bb273',trunk:'#897154',dark:'#526c50'};}

/** Local-origin vector vegetation. Decorative fruit trees are fruit-free; edible
 * resources explicitly pass edible:true, so fruit always represents real stock. */
export function drawTree(c,source={},options={}){
 const kind=source.kind||'oak',r=clamp(Number(source.r)||36,12,80),p=palette(options,kind),t=options.reducedMotion?0:Number(options.time)||0,sway=Math.sin(t*1.25+(source.x||0)*.01)*(options.storm?2.8:.65),scale=r/36;
 c.save();c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';c.lineWidth=1.4;
 oval(c,10,12,33,11,'#23483b25');
 if(kind==='pine'||kind==='frost'){
  const snowy=p.winter||kind==='frost';
  line(c,[[0,12],[0,-71]],'#604339',10);line(c,[[-2,10],[-2,-70]],'#ac7845',3);
  shape(c,[[-12,12],[-3,2],[3,3],[10,13],[1,10],[-2,13],[-5,11]],'#72412c');
  for(let j=0;j<4;j++){
    const y=-1-j*17,w=38-j*7;
    c.save();c.translate(sway*(.3+j*.25),y);c.scale(w/36,1);
    shape(c,[[-36,0],[-24,-8],[-29,-7],[-15,-19],[-19,-18],[0,-39],[20,-16],[14,-17],[31,-5],[25,-6],[36,0],[12,-1],[19,4],[-4,1],[-15,5],[-12,0]],snowy?'#32617a':'#174d40');
    shape(c,[[-31,-3],[-20,-11],[-25,-10],[-9,-24],[0,-39],[17,-18],[11,-20],[25,-9],[17,-10],[29,-3],[3,-6],[-8,-1],[-7,-6]],snowy?'#6fabb7':j%2?'#47934c':'#30784b');
    shape(c,[[-23,-10],[-9,-25],[0,-39],[14,-20],[9,-21],[23,-10],[11,-13],[13,-9],[-1,-15],[-7,-8],[-7,-13]],snowy?'#d7f3f5':'#78bb4f');
    shape(c,[[-14,-16],[0,-39],[4,-30],[-2,-24],[-1,-20],[-5,-17],[-5,-21]],snowy?'#ffffff':'#b6db5f');
    c.restore();
  }
 }else if(kind==='palm'||kind==='banana'){
  c.strokeStyle='#713c2d';c.lineWidth=11;c.beginPath();c.moveTo(-3,13);c.quadraticCurveTo(6,-18,0,-58);c.stroke();
  c.strokeStyle='#b26d36';c.lineWidth=6;c.stroke();
  for(let j=0;j<6;j++)line(c,[[-5+Math.sin(j*.61)*3,7-j*10],[4+Math.sin(j*.61)*3,4-j*10]],'#efbb68',1.6);
  for(let j=0;j<7;j++){
    const side=j%2?-1:1,a=j===6?-1.45:Math.floor(j/2)*.46-.56;
    c.save();c.translate(0,-57);c.rotate(sway*.025);c.scale(side,1);c.rotate(a);if(j===6)c.scale(.68,.85);
    const leafColor=j<2?'#6ebe47':j<4?'#369953':'#29754f';
    shape(c,[[0,0],[12,-11],[27,-13],[35,-10],[32,-8],[38,-9],[48,-3],[54,8],[44,3],[38,4],[31,-1],[34,5],[23,4],[16,2],[12,4]],leafColor,'#22553f');
    shape(c,[[0,-1],[15,-10],[27,-12],[34,-9],[26,-10],[31,-6],[23,-8],[14,-6],[7,-2]],j<2?'#d8ed67':'#95ce4d');
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(26,-9,49,3);c.lineWidth=1.15;c.strokeStyle='#e4eb87';c.stroke();
    c.restore();
  }
  if(kind==='banana'&&source.edible){const count=Math.min(6,Math.ceil(Math.max(0,source.food||0)/2));for(let j=0;j<count;j++)banana(c,-6+(j%3)*8,-38+Math.floor(j/3)*8,.68);}
 }else if(kind==='acacia'){
  line(c,[[0,13],[-2,-31],[-23,-56]],p.trunk,8);line(c,[[-2,-31],[25,-60]],p.trunk,6);line(c,[[-5,-37],[-42,-49]],p.trunk,4);
  for(const [x,y,rx] of [[-27,-57,31],[19,-63,34],[-48,-50,18]]){oval(c,x+sway,y,rx,11,'#4d632c','#384d2a');oval(c,x+sway-3,y-4,rx*.95,9,'#8fa231');
    for(let j=-2;j<=2;j++){
      const v=x+sway+j*rx*.36,u=y-8-(j%2)*2;
      oval(c,v,u,rx*.32,6,'#b7c23b');oval(c,v-1,u-3,rx*.21,3,'#e7dc66');
    }}
 }else if(kind==='lantern'){
  line(c,[[0,13],[1,-55]],'#7d7588',8);line(c,[[0,-26],[-24,-48]],'#7d7588',5);line(c,[[0,-39],[24,-59]],'#7d7588',5);
  for(const [x,y] of [[-24,-49],[0,-65],[25,-61]]){leaf(c,x+sway,y,20,11,-.15,'#7c91ae');line(c,[[x,y+2],[x,y+14]],'#7d7588',1.3);oval(c,x,y+20,7,10,'#edda83','#adac74');oval(c,x-2,y+18,2,5,'#fff1b6');if(options.quality!=='low'){c.save();c.globalAlpha=.09+(options.reducedMotion?0:(1+Math.sin(t*2+x))*.035);oval(c,x,y+20,17,20,'#ffdc7d');c.restore();}}
 }else{
  line(c,[[0,13],[-1,-50]],p.trunk,9);line(c,[[0,-22],[-25,-42]],p.trunk,5);line(c,[[-1,-29],[23,-50]],p.trunk,5);
  if(p.winter){for(const side of [-1,1]){line(c,[[side*9,-31],[side*26,-63]],'#8e8873',3);line(c,[[side*18,-47],[side*36,-49]],'#8e8873',2);}line(c,[[-27,-42],[-10,-34]],'#e3eadc',3);line(c,[[10,-43],[28,-52]],'#e3eadc',3);}
  else{const crown=kind==='apple'?26:31;for(const [x,y] of [[-22,-42],[20,-45],[0,-64],[0,-35]]){oval(c,x+sway,y,crown,crown*.7,p.leaf,p.dark);oval(c,x-5+sway,y-6,crown*.65,crown*.3,p.light);}}
  if(kind==='apple'&&source.edible){const count=Math.min(8,Math.ceil(Math.max(0,source.food||0)*.67));for(let j=0;j<count;j++){const x=Math.sin(j*4.1)*29+sway,y=-44+Math.cos(j*3.2)*16;apple(c,x,y,4.7);}}
  if(options.season===0&&kind!=='apple')for(let j=0;j<3;j++){const x=-20+j*20,y=-47+(j%2)*9;oval(c,x,y,3,2.5,'#efd4bd');oval(c,x,y,1,1,'#e3b36b');}
 }
 c.restore();
}

/** Finite edible resources, drawn at local ground origin. Food depletion affects
 * fruit/cap counts or blade length, rather than leaving unlimited-looking meals. */
export function drawPlant(c,source={},options={}){
 const kind=source.kind||'berry',food=Math.max(0,Number(source.food)||0),capacity=Math.max(1,Number(source.capacity)||capacities[kind]||9),full=clamp(food/capacity,0,1),count=Math.min(8,Math.ceil(full*8)),t=options.reducedMotion?0:Number(options.time)||0,sway=Math.sin(t*1.9+(source.x||0)*.01)*.8,p=palette(options,kind);
 if(kind==='apple'||kind==='banana'){drawTree(c,{...source,kind,r:kind==='banana'?29:30,edible:true},options);return;}
 c.save();c.lineCap='round';c.lineJoin='round';c.lineWidth=1.3;
 oval(c,2,6,kind==='grass'?27:23,8,'#294b3924');
 if(kind==='grass'){
  const blades=options.quality==='low'?7:12;
  for(let j=0;j<blades;j++){const x=-22+j*44/(blades-1),h=5+full*(15+(j%3)*5),bend=Math.sin(j*2)*7+sway;c.strokeStyle=full>.1?(options.season===2?'#a3793b':j%2?'#448941':'#296640'):'#8e8d66';c.lineWidth=2.5;c.beginPath();c.moveTo(x,7);c.quadraticCurveTo(x+bend*.2,7-h*.6,x+bend,7-h);c.stroke();if(full>.5&&j%3===0){oval(c,x+bend,7-h,2.5,4.8,'#c19431','#857131');oval(c,x+bend-.7,6-h,1.4,3.4,'#ffe477');}}
 }else if(kind==='mushroom'){
  const mushrooms=food>0?Math.min(5,Math.max(1,Math.ceil(full*5))):0;
  for(let j=0;j<5;j++){const x=-18+(j%3)*16,y=3-Math.floor(j/3)*12,r=6+(j%2)*3;line(c,[[x,y+4],[x,y-8]],'#d4c8ac',3);if(j<mushrooms){c.beginPath();c.moveTo(x-r,y-5);c.bezierCurveTo(x-r,y-20,x+r,y-20,x+r,y-5);c.closePath();c.fillStyle=j%2?'#a56ce2':'#ed6c45';c.fill();c.strokeStyle='#543a59';c.lineWidth=1.3;c.stroke();oval(c,x-1,y-14,r*.49,1.75,j%2?'#e8c1ff':'#ffbd75');oval(c,x-2,y-12,1.4,1.1,'#f3e8bf');oval(c,x+3,y-8,1.1,1,'#f3e8bf');line(c,[[x-r*.65,y-5],[x+r*.65,y-5]],'#e9d9b5',1);}}
 }else if(kind==='flower'){
  for(let j=0;j<5;j++){const x=-19+j*9,y=-12-(j%3)*9;line(c,[[x,7],[x+sway,y]],'#5e8c57',2);leaf(c,x+3,0,7,2.5,-.5,'#83a564');if(j<Math.ceil(full*5)){for(let k=0;k<5;k++)oval(c,x+sway+Math.cos(k*TAU/5)*4,y+Math.sin(k*TAU/5)*4,3.2,2.8,j%2?'#ffadbf':'#ffe484');oval(c,x+sway,y,2.5,2.5,'#c86729');}}
  if(food>0&&options.quality!=='low'){c.save();c.globalAlpha=.45;for(let j=0;j<2;j++){const f=options.reducedMotion?.5:(t*.22+j*.5)%1;oval(c,-10+j*19+sway,-19-f*14,1.2,1.2,'#f5dc7e');}c.restore();}
 }else if(kind==='succulent'){
  for(let j=0;j<7;j++){const a=-Math.PI+j*Math.PI/6,x=Math.cos(a)*15,y=Math.sin(a)*14;leaf(c,x,y,13,5,a,'#79a28a');}leaf(c,1,-11,16,6,-Math.PI/2,'#87b29a');
  const fruits=Math.min(4,Math.ceil(full*4));for(let j=0;j<fruits;j++)oval(c,-12+j*8,-14-(j%2)*8,3.8,5,'#d99575','#b27965');
 }else{
  const blue=kind==='blueberry',winter=p.winter;
  for(let j=0;j<4;j++){const x=Math.cos(j*2.4)*11+sway,y=Math.sin(j*2.4)*6-4;oval(c,x,y,11,8,winter?'#a1b09b':j%2?p.leaf:'#547c4e','#496a4c');oval(c,x-3,y-3,5,3,'#cad59d30');}
  for(let j=0;j<count;j++){const x=Math.sin(j*2.5+1)*15+sway,y=-5+Math.cos(j*4.1)*9;oval(c,x,y,blue?3.8:3.4,blue?3.5:3.4,blue?'#687da8':'#d26457',blue?'#4f6389':'#a95443');oval(c,x-1,y-1.3,.9,.8,blue?'#c3d4eb':'#f8d5a5');if(blue)line(c,[[x-1,y+.7],[x,y-.3],[x+1,y+.7]],'#c4d2da',.65);}
  if(winter){line(c,[[-14,-10],[-4,-14],[10,-9]],'#e2e9d9',3);}
 }
 c.restore();
}
