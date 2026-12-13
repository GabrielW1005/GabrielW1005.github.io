// All landscape art is seeded. Terrain is rasterized only when the map or season changes.
const TAU = Math.PI * 2;
const color = (a, b, t) => {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  return '#' + [16,8,0].map(k => Math.round(((x >> k) & 255) * (1-t) + ((y >> k) & 255) * t).toString(16).padStart(2,'0')).join('');
};
function oval(c,x,y,w,h,fill,angle=0) {
  c.fillStyle=fill;
  c.beginPath();
  c.ellipse(x,y,w,h,angle,0,TAU);
  c.fill();
}
function polygon(c,fill,...points) {
  c.fillStyle=fill;
  c.beginPath();
  c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();
  c.fill();
}
function fade(c,x,y,r,from,to) {
  const gradient=c.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,from);
  gradient.addColorStop(1,to);
  return gradient;
}
function gradient(c,from,to,y1,y2){
  const g=c.createLinearGradient(0,y1,0,y2);
  g.addColorStop(0,from);g.addColorStop(1,to);
  return g;
}
function surface(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(w);
  canvas.height=Math.ceil(h);
  return canvas;
}

// Layer a few low-frequency contours into each patch, with a seeded phase.
function contour(c,random,x,y,rx,ry,fill,roughness=.1) {
  c.fillStyle=fill;
  c.beginPath();
  const phase=random()*TAU;
  for(let k=0;k<=42;k++){
    const a=k*TAU/42,r=1+roughness*(Math.sin(3*a+phase)+.43*Math.cos(7*a-phase)+.23*Math.cos(10*a));
    c.lineTo(x+rx*r*Math.cos(a),y+ry*r*Math.sin(a));
  }
  c.closePath();
  c.fill();
}

export function paintGround(world,palette,level,random) {
  const {w,h}=world;
  const scale=Math.min(.38,1216/Math.max(w,h));
  const canvas=surface(w*scale,h*scale),c=canvas.getContext('2d');
  c.scale(canvas.width/w,canvas.height/h);
  const snowy=palette.snow||palette.season===3&&!palette.desert;
  const cavern=level===11,dry=palette.desert,shade=palette.ground;
  const dusk=level===8||cavern;
  const ground=snowy?color(shade,'#e7f3f8',.45):dusk?color(shade,cavern?'#5b67a0':'#285965',.48):shade;
  const dark=color(ground,dry?'#97563b':snowy?'#6391ad':dusk?'#143563':'#2f754b',.5);
  const light=color(ground,dry?'#ffdf87':snowy?'#fffff1':cavern?'#91bde9':dusk?'#70ada3':'#e4ed85',.58);
  c.fillStyle=ground;c.fillRect(0,0,w,h);
  // Overlapping pools of sunlight and shade form large, continuous color masses.
  const lightPools=[dark,light].map(ink=>{
    const stamp=surface(128,128),stampContext=stamp.getContext('2d');
    stampContext.fillStyle=fade(stampContext,64,64,64,ink+'a0',ink+'00');
    stampContext.fillRect(0,0,128,128);
    return stamp;
  });
  for(let i=0;i<90;i++){
    const x=random()*w,y=random()*h,r=175+random()*450;
    c.drawImage(lightPools[i%3===0?0:1],x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<275;i++){
    const x=random()*w,y=random()*h,r=45+random()*205;
    contour(c,random,x,y,r,r*(.22+random()*.6),i%2?dark+'30':light+'3d',.16);
  }
  for(const tree of world.trees||[]){
    const r=tree.r*2.6;
    contour(c,random,tree.x+8,tree.y,r,r*.61,dark+'59');
  }
  for(const shrub of world.bushes||[]){
    contour(c,random,shrub.x,shrub.y,35+random()*20,18+random()*9,dark+'50');
  }
  // Intermittent, worn paths give the landscape landmarks without adding obstacles.
  const track=dry?'#f8ce83':snowy?'#adc2cd':cavern?'#9ca7c5':'#f1d28e';
  c.beginPath();c.moveTo(0,h*.55);
  c.bezierCurveTo(w*.23,h*.40,w*.4,h*.8,w*.7,h*.48);
  c.bezierCurveTo(w*.86,h*.30,w*.9,h*.60,w,h*.52);
  c.lineCap='round';
  for(const [width,alpha] of [[95,'27'],[69,'32'],[49,'44']]){
    c.strokeStyle=track+alpha;c.lineWidth=width;c.stroke();
  }
  for(let i=0;i<540;i++){
    const x=random()*w,y=random()*h,r=4+random()*22;
    oval(c,x,y,r,r*.28,dark+'33',-.07);
    if(i%3===0)oval(c,x-4,y-3,r*.75,r*.18,light+'64',-.12);
  }
  // A single repeatable transparent stencil adds crisp close-up detail.
  // At map scale the separate marks would be too small to resolve.
  const texture=surface(768,672),tc=texture.getContext('2d');
  tc.scale(1.5,1.5);
  const grass=snowy?'#b0c5cc':dusk?'#294e56':palette.grass;
  const highlights=snowy?'#fdfcf4':cavern?'#c5dafd':dusk?'#b4dcb2':dry?'#f7df8e':'#ecf39f';
  for(let i=0;i<120;i++){
    const x=12+random()*486,y=12+random()*424;
    const ink=i%2?grass+'69':highlights+'77';
    if(i%4===0||snowy||cavern){
      oval(tc,x,y,2+random()*5,1.7,ink);
      oval(tc,x+8,y-3,2,1.5,ink);
    }else{
      const a=3+random()*5;
      polygon(tc,ink,x-1,y,x-a,y-a,x,y-3,x+1,y-a-2,x+2,y-3,x+7,y-a,x+3,y);
      oval(tc,x+2,y+.2,4,.65,grass+'47');
    }
  }
  if(!snowy&&((palette.season===0&&!dry)||palette.season===2)){
    for(let i=0;i<6;i++){
      const x=20+random()*455,y=16+random()*410;
      if(palette.season===2){
        oval(tc,x,y,6,2.5,i%2?'#a85337ac':'#ffe298d0',random()-.4);
      }else{
        const bloom=dusk?'#a1eff2ba':i%2?'#fff7d5d9':'#ffe0d2e0';
        for(let j=0;j<5;j++)oval(tc,x+Math.cos(TAU*j/5)*2.7,y+Math.sin(TAU*j/5)*2.7,1.95,1.85,bloom);
        oval(tc,x,y,1.9,1.9,'#e6a640');
      }
    }
  }
  return {canvas,texture};
}

// A full-size shoreline is shared by all ponds of one style. Water levels,
// ripples, feeding and weather stay live in the scene above this illustration.
export function pondArt(palette,level,random) {
  const cv=surface(458,328),c=cv.getContext('2d');
  c.translate(229,164);
  const snow=palette.snow||palette.season===3&&!palette.desert;
  const dark=level===8||level===11,dry=palette.desert;
  const soil=dry?'#d6a75f':snow?'#acc5cf':dark?'#577579':'#94a76e';
  const sand=dry?'#f7d892':snow?'#eef8f6':dark?'#8db2a6':'#e3d294';
  const rim=dry?'#c19958':snow?'#d2e4e9':dark?'#588880':'#73925b';
  contour(c,random,2,6,200,132,dark?'#2239544a':'#31593e37',.034);
  contour(c,random,0,1,196,128,rim,.025);
  contour(c,random,0,0,192,124,soil,.026);
  contour(c,random,-1,2,185,118,sand,.021);
  oval(c,0,0,176,111,snow?'#e1f2f4':dark?'#90dfd3':'#b0e2cb');
  const water=palette.water;
  const face=color(water,dark?'#44c2cd':'#3bbacd',.47);
  const deep=color(water,dark?'#193967':'#136581',.62);
  const g=c.createRadialGradient(-24,-25,1,0,0,120);
  g.addColorStop(0,deep);g.addColorStop(.78,face);g.addColorStop(1,color(face,'#b9edd7',.48));
  c.save();c.scale(1,110/175);
  oval(c,0,0,172,172,g);
  c.restore();
  c.save();
  c.beginPath();c.ellipse(0,0,174,109,0,0,TAU);c.clip();
  contour(c,random,-15,-12,119,70,'#1f587a3e',.055);
  contour(c,random,-11,-23,80,48,'#194d6a28',.066);
  if(snow){
    oval(c,3,4,174,109,'#c8e9ed9f');
    polygon(c,'#ffffff36',-175,25,-66,-89,-24,-103,-137,45);
    polygon(c,'#ffffff4a',-104,99,84,-110,138,-100,-51,99);
  }
  for(let i=0;i<54;i++){
    const x=random()*350-175,y=random()*220-110;
    const length=2+random()*13;
    oval(c,x,y,length,.55+random(),i%3?'#c6fff662':'#f2fff5c0',-.025);
    if(i%4===0)oval(c,x+8,y+3,length*.52,.6,'#defff6ae');
  }
  for(let i=0;i<8;i++){
    c.beginPath();
    c.ellipse(0,0,153+i%3*8,92+i%3*7,0,i*.83,i*.83+.18+random()*.25);
    c.strokeStyle='#eeffeda1';c.lineWidth=1.9;c.stroke();
  }
  if(!dry&&!snow){
    for(let i=0;i<3;i++){
      const a=TAU*(i+random()*.55)/3;
      for(let j=0;j<3;j++){
        const x=125*Math.cos(a)+random()*35-17,y=79*Math.sin(a)+random()*18-9;
        oval(c,x+1,y+2,8,4.3,'#23595777');
        c.fillStyle=j===0?'#66934f':'#94b65a';c.beginPath();c.moveTo(x,y);
        c.ellipse(x,y,8+j,4.8,0,-.1,5.66);c.fill();
        if(j===2&&i!==1){
          for(let k=0;k<5;k++)oval(c,x-1+Math.cos(k*TAU/5)*2.2,y-2+Math.sin(k*TAU/5)*1.7,1.7,2.6,'#ffecdc',k);
          oval(c,x-1,y-2,1.5,1.3,'#ecaa55');
        }
      }
    }
  }
  c.restore();
  for(let i=0;i<49;i++){
    const a=random()*TAU,r=1+random()*.07;
    const x=Math.cos(a)*179*r,y=Math.sin(a)*114*r;
    const size=1.2+random()*3.2;
    oval(c,x,y,size,size*.63,'#445c535d');
    oval(c,x-.6,y-.9,size*.75,size*.45,snow?'#ffffffbf':'#f8e9bcab');
  }
  for(let j=0;j<8;j++){
    const a=(j+.6*random())*TAU/8;
    const x=Math.cos(a)*185,y=Math.sin(a)*120;
    if(j%3===0||snow){
      for(let k=0;k<3;k++)paintRock(c,x-7+k*7,y+random()*5,4+random()*7,snow);
    }else{
      for(let k=0;k<11;k++){
        const dx=x+random()*22-11,dy=y+random()*8-4,bend=random()*12-6,height=10+random()*19;
        polygon(c,k%2?dark?'#245b5b':dry?'#997a39':'#416d42':dry?'#dcb458':'#729648',dx-2,dy,dx+bend,dy-height,dx+2,dy);
        if(k%5===0){
          c.lineCap='round';c.strokeStyle='#8b5634';c.lineWidth=3;
          c.beginPath();c.moveTo(dx+bend,dy-height);c.lineTo(dx+bend+1,dy-height-6);c.stroke();
        }
      }
    }
  }
  return cv;
}

export function paintRock(c,x,y,r,snow){
  c.save();c.translate(x,y);c.scale(r/20,r/20);
  oval(c,4,6,24,9,'#28475d3a');
  polygon(c,'#555f65',-20,4,-11,-10,4,-16,18,-9,21,5,10,11,-10,10);
  polygon(c,'#839088',-20,3,-11,-10,4,-16,9,-5,4,5,-9,9);
  polygon(c,'#727d78',4,-16,18,-9,21,5,7,3,9,-5);
  polygon(c,snow?'#eff6f9':'#c3c9ad',-18,-1,-11,-10,4,-16,16,-10,7,-5,-9,-3);
  polygon(c,'#e7dfbc9c',-12,-9,4,-16,9,-14,-4,-9);
  polygon(c,'#9da798',-19,3,-14,0,-7,6,-11,9);
  c.restore();
}

export function paintShelter(c,r,palette){
  c.save();c.scale(r/86,r/86);
  const snowy=palette.snow||palette.season===3&&!palette.desert;
  const moss=palette.desert?'#bc8c44':snowy?'#b4c9ce':palette.season===2?'#a97c42':'#688847';
  const light=snowy?'#f2fcff':palette.desert?'#dfb357':palette.season===2?'#e1aa53':'#95b858';
  oval(c,6,9,87,34,'#3547314a');
  oval(c,0,11,73,19,'#9e8b65');
  oval(c,-3,16,55,13,'#d6b783');
  c.fillStyle=gradient(c,'#9caa92','#5f6b62',-69,12);c.beginPath();c.moveTo(-81,4);
  c.bezierCurveTo(-69,-48,-50,-69,-3,-70);c.bezierCurveTo(61,-71,79,-30,82,5);c.closePath();c.fill();
  c.fillStyle=gradient(c,'#11252b','#4e4a37',-40,15);
  c.beginPath();c.moveTo(-50,15);c.bezierCurveTo(-43,-64,43,-63,47,15);c.quadraticCurveTo(-4,23,-50,15);c.fill();
  for(const side of [-1,1]){
    paintRock(c,side*66,0,23,snowy);paintRock(c,side*55,-27,20,snowy);
    paintRock(c,side*33,-46,23,snowy);paintRock(c,side*78,9,11,snowy);
  }
  paintRock(c,-2,-54,25,snowy);
  for(let i=-4;i<=4;i++){
    const x=i*15,y=-62+i*i*1.8;
    oval(c,x,y,16,12,moss);
    oval(c,x-2,y-4,14,8,light);
    oval(c,x-5,y-8,6,2.8,'#f9ffc76e');
  }
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const x=side*(69+i*3),y=12+Math.sin(i*3)*3;
    polygon(c,i%2?light:moss,x-3,y,x+Math.cos(i*2)*7,y-9-i*2,x+2,y+1);
  }
  for(let j=0;j<8;j++)oval(c,-44+j*12,19+Math.sin(j*7)*4,3+j%3,1.8,'#a28a64bb');
  c.restore();
}

// The same few tiny edge stamps serve every visibility update. Rasterizing a
// new blurred outline for each tree and every moving animal is unnecessary.
const mistStamps=[];
function mistStamp(vertical,seed){
  const variant=seed%4,key=variant+(vertical?4:0);
  if(mistStamps[key])return mistStamps[key];
  const patch=surface(vertical?16:40,vertical?40:16),c=patch.getContext('2d');
  for(let i=0;i<5;i++){
    const size=3.3+1.9*Math.sin(i*11+variant)**2;
    const advance=(i+.5)*24/5,x=8+(vertical?0:advance),y=8+(vertical?advance:0);
    oval(c,x,y,size+2.6,size+2.6,'#2b4b6635');
    oval(c,x,y,size+1.4,size+1.4,'#213d5c7a');
    oval(c,x,y,size,size,'#244364');
    oval(c,x,y,size-.2,size-.2,'#769bb81a');
  }
  mistStamps[key]=patch;
  return patch;
}

// Render the edge of the unknown as banks of blue mist. The silhouette extends
// onto known ground, so smoothing the small mask cannot disclose hidden ponds.
export function updateMist(previous,fog){
  const side=24,w=fog.cols*side,h=fog.rows*side;
  const layer=previous?.width===w&&previous.height===h?previous:surface(w,h);
  const c=layer.getContext('2d');
  c.clearRect(0,0,w,h);
  const dark='#162c49',light='#274866';
  const known=(x,y)=>x>=0&&y>=0&&x<fog.cols&&y<fog.rows&&fog.cells[y*fog.cols+x]===1;
  const cap=gradient(c,light,dark,0,h);
  let complete=true;
  c.fillStyle=cap;c.fillRect(0,0,w,h);
  // Clear runs of fully explored or currently visible cells in one operation.
  for(let y=0;y<fog.rows;y++){
    let x=0;
    while(x<fog.cols){
      const start=x,index=y*fog.cols+x;
      if(!fog.cells[index]){complete=false;x++;continue;}
      const visible=fog.visible?.[index];
      x++;
      while(x<fog.cols&&fog.cells[y*fog.cols+x]&&fog.visible?.[y*fog.cols+x]===visible)x++;
      c.clearRect(start*side,y*side,(x-start)*side,side);
      if(!visible){
        complete=false;c.fillStyle='#10244272';
        c.fillRect(start*side,y*side,(x-start)*side,side);
      }
    }
  }
  if(complete)return null;
  const edge=(x,y,vertical,seed)=>c.drawImage(mistStamp(vertical,seed),x-8,y-8);
  for(let row=0;row<fog.rows;row++){
    for(let col=0;col<fog.cols;col++){
      if(known(col,row))continue;
      const x=col*side,y=row*side;
      if(known(col-1,row))edge(x,y,true,col+row);
      if(known(col+1,row))edge(x+side,y,true,col*2+row);
      if(known(col,row+1))edge(x,y+side,false,col+row*4);
      if(known(col,row-1))edge(x,y,false,col+row*2);
      if((col*5+row*7)%17===2){
        const tx=x+side*(.52+Math.sin(row+col*15)*.29),ty=y+side*(.5+.37*Math.cos(row*7+col));
        oval(c,tx,ty,6,1,'#90bdd014',-.11);
        oval(c,tx+2,ty+2.2,3,.75,'#8ab6cd14',-.11);
      }
    }
  }
  return layer;
}
