import {drawNimble,LEG_EXTENSION,nimbleMouth} from './nimble-art.js?v=20261217anatomy';
import {growthProfile,maturityAge} from './evolution.js?v=20261217anatomy';
import {morphology} from './morphology.js?v=20261217anatomy';
import {heart,star,developmentBadge} from './life-art.js?v=20261217anatomy';
const GOLD = '#ffd35d', CYAN = '#78c9ff', WHITE = '#f4f3ed';
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const smooth = n => { n = clamp(n); return n*n*(3-2*n); };
const lerp = (a,b,t) => a + (b-a)*t;
const traitValue = (e,k) => (e?.genes?.[k] || [0,0]).reduce((a,b)=>a+b,0);
const COMPARISON_TRAITS = [{key:'horns',letter:'H'}, {key:'claws',letter:'K'}, {key:'size',letter:'Z'}];
const gene = (entity,key) => {
  const letter = COMPARISON_TRAITS.find(trait=>trait.key===key)?.letter || key[0].toUpperCase();
  return (entity?.genes?.[key] || [0,0]).map(value=>value ? letter : letter.toLowerCase());
};
const snapshotGenes = genes => genes && Object.fromEntries(Object.entries(genes).map(([key,pair])=>[key,[...pair]]));

/** A magnified teaching model. Nimbles are fictional dual-mode organisms. */
export class ReproductionView {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.elapsed = 0;
    this.duration = 10;
    this._active = false;
    this.done = false;
    this.mode = 'sexual';
    this.stage = '';
  }
  get active() { return this._active; }
  start(mode, parentA, parentB, child, onComplete, onStage) {
    this.mode = mode === 'asexual' ? 'asexual' : 'sexual';
    this.parentA = parentA; this.parentB = parentB; this.child = child;
    const sexual=this.mode==='sexual',adult=maturityAge('nimble');
    this.mother=this.portraitAnimal(parentA,sexual?'F':parentA.sex,adult);
    this.father=sexual?this.portraitAnimal(parentB,'M',adult):null;
    this.baby=this.portraitAnimal(child,child.sex,0);
    this.gestation={mode:'sexual',remaining:10};
    this.quiet=!!this.reducedMotion||!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.duration=sexual?14.5:10.6;
    this.hasMutation = Array.isArray(child?.mutations) && child.mutations.length > 0;
    this.hasDirectedMutation = this.hasMutation && child.mutations.some(name=>!/^Random:/i.test(String(name)));
    // Directed mutations happen after the gamete mix. Never color a new allele as parental DNA.
    this.inheritedGenes = snapshotGenes(child?.inheritedGenes || child?.inheritance?.genes || (!this.hasMutation ? child?.genes : null));
    this.onComplete = typeof onComplete === 'function' ? onComplete : ()=>{};
    this.traitChanged = COMPARISON_TRAITS.some(({key}) => this.inheritedGenes?.[key] &&
      traitValue({genes:this.inheritedGenes}, key) !== traitValue(this.child, key));
    this.onStage = onStage;
    this.stage = '';
    this.elapsed = 0; this.done = false; this._active = true;
    this.draw();
  }
  update(dt) {
    if (!this._active) return;
    this.elapsed = Math.min(this.duration, this.elapsed + Math.max(0, Number(dt)||0));
    if (this.elapsed >= this.duration) this.finish();
  }
  finish() {
    if (this.done) return;
    this.elapsed = this.duration; this.done = true; this._active = false;
    const callback = this.onComplete; this.onComplete = null;
    this.draw();
    callback?.(this.child);
  }
  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    const w = bounds.width || 480, h = bounds.height || 300;
    const dpr = Math.min(1.5, globalThis.devicePixelRatio || 1);
    if (this.canvas.width !== Math.round(w*dpr) || this.canvas.height !== Math.round(h*dpr)) {
      this.canvas.width = Math.round(w*dpr); this.canvas.height = Math.round(h*dpr);
    }
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
    this.w = w; this.h = h;
  }
  text(text,x,y,size=16,color=WHITE,align='center',weight=400) {
    const c=this.ctx; c.font=`${weight} ${size}px system-ui, sans-serif`;
    c.textAlign=align; c.textBaseline='middle'; c.fillStyle=color; c.fillText(text,x,y);
  }
  chromosome(x,y,size,color,angle=0) {
    const c=this.ctx;c.save();c.translate(x,y);c.rotate(angle);c.strokeStyle=color;c.lineWidth=size*.26;c.lineCap='round';c.beginPath();c.moveTo(-size*.35,-size*.5);c.lineTo(size*.35,size*.5);c.moveTo(size*.35,-size*.5);c.lineTo(-size*.35,size*.5);c.stroke();c.restore();
  }
  nucleus(x,y,r,color,alpha=1) {
    const c=this.ctx;c.save();c.globalAlpha=alpha;const grad=c.createRadialGradient(x-r*.2,y-r*.2,0,x,y,r);grad.addColorStop(0,color+'77');grad.addColorStop(1,color+'15');c.fillStyle=grad;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.strokeStyle=color;c.lineWidth=1.5;c.stroke();c.strokeStyle=color;c.lineWidth=Math.max(2,r*.12);c.lineCap='round';c.beginPath();c.moveTo(x-r*.28,y-r*.33);c.lineTo(x-r*.12,y+r*.3);c.moveTo(x+r*.18,y-r*.25);c.lineTo(x+r*.32,y+r*.2);c.stroke();c.restore();
  }
  egg(x,y,r,stage=0) {
    const c=this.ctx,t=this.elapsed;
    c.save();
    const halo=c.createRadialGradient(x,y,r*.7,x,y,r*1.28);halo.addColorStop(0,'#ffcba822');halo.addColorStop(.72,'#ffcba814');halo.addColorStop(1,'#ffcba800');c.fillStyle=halo;c.beginPath();c.arc(x,y,r*1.28,0,Math.PI*2);c.fill();
    c.strokeStyle=stage>1?'#8cebe0':'#ffe0b8';c.lineWidth=4;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.strokeStyle='#d6a7ac88';c.lineWidth=6;c.beginPath();c.arc(x,y,r*.91,0,Math.PI*2);c.stroke();
    const body=c.createRadialGradient(x-r*.32,y-r*.3,r*.05,x,y,r*.9);body.addColorStop(0,'#eeb99e');body.addColorStop(.55,'#bb8190');body.addColorStop(1,'#775f82');c.fillStyle=body;c.beginPath();c.arc(x,y,r*.86,0,Math.PI*2);c.fill();
    for(let i=0;i<26;i++){const a=i*2.399+Math.sin(t*.3+i)*.05,d=(.28+((i*17)%57)/100)*r;c.fillStyle=i%3?'#ffdeb044':'#80669666';c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,2+(i%3),0,Math.PI*2);c.fill();}
    for(let i=0;i<44;i++){const a=i*Math.PI*2/44;c.fillStyle='#ffe7c366';c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,1.5,0,Math.PI*2);c.fill();}
    c.restore();
  }
  sperm(x,y,angle,scale,phase,alpha=1) {
    const c=this.ctx;c.save();c.globalAlpha=alpha;c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    c.strokeStyle=CYAN;c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(-8,0);for(let q=0;q<=46;q+=2){c.lineTo(-8-q,Math.sin(q*.22-phase*8)*Math.min(7,q*.22));}c.stroke();
    c.strokeStyle='#d5fbff';c.lineWidth=3;c.beginPath();c.moveTo(-8,0);c.lineTo(-16,0);c.stroke();
    c.fillStyle='#abeaf5';c.beginPath();c.ellipse(0,0,9,5.4,0,0,Math.PI*2);c.fill();c.fillStyle='#4e9eb9';c.beginPath();c.ellipse(-2,0,4,3.3,0,0,Math.PI*2);c.fill();c.fillStyle='#e5fdff';c.beginPath();c.ellipse(4,-1,3.5,2.2,0,0,Math.PI*2);c.fill();c.restore();
  }
  cells(x,y,r,phase) {
    const c=this.ctx;
    const split=smooth((phase-.05)/.95), four=smooth((phase-1.12)/.85);
    c.strokeStyle='#ffdba9aa';c.lineWidth=3;c.beginPath();c.arc(x,y,r*1.1,0,Math.PI*2);c.stroke();
    const spots=four>0 ? [[-1,-1],[1,-1],[-1,1],[1,1]] : [[-1,0],[1,0]];
    const rad=four>0?lerp(r*.65,r*.46,four):lerp(r*.91,r*.61,split);
    for(let i=0;i<spots.length;i++){
      const [dx,dy]=spots[i],cx=x+dx*r*.48*split,cy=y+dy*r*.48*four;
      const g=c.createRadialGradient(cx-rad*.25,cy-rad*.25,0,cx,cy,rad);g.addColorStop(0,'#e6bda6');g.addColorStop(1,'#977b9c');c.fillStyle=g;c.strokeStyle='#f7d8be';c.lineWidth=2;c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.fill();c.stroke();
      this.nucleus(cx,cy,rad*.32,'#a2eeea',.9);
    }
  }
  // Use the same anatomy as the habitat. These copies show a complete life
  // sequence even when the player pauses or finishes this replay early.
  portraitAnimal(source,sex,age) {
    const actor={...source,sex,type:'nimble',age,hp:100,action:'resting',attack:0,
      eatTime:0,drinkTime:0,defendTime:0,courtTime:0,pregnancy:null};
    const growth=growthProfile(actor);
    const headroom=41+17*(morphology(actor).neckFactor-1);
    const size=growth.frameLengthCm/35;
    const foot=20+LEG_EXTENSION*traitValue(actor,'legs');
    return {actor,growth,size,nose:nimbleMouth(actor).x+9.6,foot,height:size*(headroom+foot)};
  }
  stand(model,x,floor,unit,facing,walking=false,tilt=0) {
    const c=this.ctx,{actor,growth,foot}=model,scale=unit*model.size;
    const p=this.quiet?0:this.elapsed*(walking?10:2.3);
    c.save();c.translate(x,floor);c.scale(scale*facing,scale);
    c.lineCap='round';c.lineJoin='round';c.lineWidth=1.35;
    c.fillStyle='#0a162599';c.beginPath();c.ellipse(-4,0,29,3.8,0,0,Math.PI*2);c.fill();
    c.rotate(tilt);
    c.translate(0,-foot);
    drawNimble(c,actor,p,walking,growth,this.quiet);
    c.restore();
  }
  familyScene(stage,t) {
    const c=this.ctx,{w,h,mother,father,baby,quiet}=this;
    const courting=stage==='court',pregnant=stage==='gestation';
    const max=Math.max(mother.size,courting?father.size:0,baby.size*1.3);
    const highest=Math.max(mother.height,courting?father.height:baby.height*1.31);
    const unit=Math.min(w/(courting?213:174)/max,h*(courting?.45:.62)/highest);
    const floor=h*.71;
    const labelY=Math.min(h-17,floor+Math.max(14,h*.085));
    const showLabel=h>=120;
    c.save();
    const ground=c.createLinearGradient(0,floor-22,0,h);
    ground.addColorStop(0,'#3e6a94');ground.addColorStop(1,'#183149');
    c.fillStyle=ground;c.beginPath();c.ellipse(w*.5,floor+h*.15,w*.69,h*.23,0,0,Math.PI*2);c.fill();
    if(courting){
      const approach=quiet?1:smooth(t/.85),bond=quiet?1:smooth((t-.85)/.68);
      const space=(2+12*(1-approach))*unit*max;
      const center=w*.5;
      const maleX=center-space-unit*father.size*father.nose;
      const femaleX=center+space+unit*mother.size*mother.nose;
      father.actor.action='courting';mother.actor.action='considering';
      father.actor.courtTime=t;mother.actor.courtTime=Math.max(0,t-.38);
      this.stand(father,maleX,floor,unit,1,approach<1);
      this.stand(mother,femaleX,floor,unit,-1,approach<1);
      const x=w*.5,y=h*.14,sz=Math.min(w*.044,h*.088);
      if(bond<1){
        for(const side of [-1,1])heart(c,x+side*w*.17*(1-bond),y+8*(1-bond),sz*.65);
      }else{
        const pulse=quiet?0:Math.sin((t-1.53)*5);
        heart(c,x,y,sz*(1+pulse*.09));
        star(c,x-sz*1.25,y-sz*.2,sz*.24);star(c,x+sz*1.19,y+sz*.3,sz*.18);
      }
      if(showLabel){
        this.text('Sperm parent',w*.26,labelY,14,CYAN,'center',700);
        this.text('Egg parent',w*.74,labelY,14,GOLD,'center',700);
      }
    }else{
      const f=quiet?1:smooth(t/1.9),up=quiet?1:smooth(t/1.04);
      const parentX=w*.34;
      mother.actor.action='resting';
      mother.actor.pregnancy=pregnant?this.gestation:null;
      this.gestation.remaining=10*(1-f);
      const tilt=quiet||pregnant?0:.075*Math.sin(up*Math.PI);
      this.stand(mother,parentX,floor,unit,1,false,tilt);
      if(pregnant){
        const x=w*.74,y=h*.45,sz=Math.min(w*.0048,h*.01);
        c.strokeStyle='#96c8e7';c.lineWidth=1.6;c.beginPath();c.moveTo(parentX+unit*mother.size*22,floor-unit*mother.size*9);
        c.quadraticCurveTo(w*.57,floor+h*.04,x,y+12*sz);c.stroke();
        developmentBadge(c,mother.actor,x,y,sz,f,quiet);
      }else{
        const x=lerp(w*.54,w*.73,up),lift=quiet?0:Math.sin(Math.PI*up)*h*.038;
        const childUnit=unit*(.8+.51*up);
        this.stand(baby,x,floor-lift,childUnit,-1,false,quiet?0:(1-up)*.18);
        const y=floor-childUnit*baby.height;
        const crown=Math.min(w*.034,h*.06);
        heart(c,x,y-crown*2,crown);
        for(const side of [-1,1])star(c,x+side*crown*(1.1+f*.72),y-crown*1.2,crown*.32);
      }
      if(showLabel){
        this.text(this.mode==='sexual'?'Mother':'Parent',parentX,labelY,14,GOLD,'center',700);
        this.text(pregnant?'Developing young':'Newborn',w*.74,labelY,14,CYAN,'center',700);
      }
    }
    c.restore();
  }
  traitRows(final) {
    const sexual = this.mode === 'sexual';
    const values = entity => COMPARISON_TRAITS.map(trait => traitValue(entity, trait.key));
    if (final) {
      const a = values(this.parentA), b = values(this.parentB);
      const rows = sexual
        ? [['Egg + sperm', a.map((value, i) => `${value} + ${b[i]}`)], ['Parental mean', a.map((value, i) => (value + b[i]) / 2)]]
        : [['Parent', a]];
      const offspring = values(this.child);
      if (this.traitChanged) {
        COMPARISON_TRAITS.forEach(({key}, i) => {
          if (!this.inheritedGenes[key]) return;
          const before = traitValue({genes:this.inheritedGenes}, key);
          if (offspring[i] !== before) offspring[i] = `${before} → ${offspring[i]}`;
        });
      }
      return [...rows, ['Offspring', offspring]];
    }
    if (!sexual) return [['Parent DNA', COMPARISON_TRAITS.map(trait => gene(this.parentA, trait.key).join(''))]];
    // Older saved offspring can lack a snapshot from before mutation.
    const inherited = {genes:this.inheritedGenes};
    const passed = index => COMPARISON_TRAITS.map(trait => this.inheritedGenes?.[trait.key] ? gene(inherited, trait.key)[index] : '—');
    return [['Egg allele', passed(0)], ['Sperm allele', passed(1)]];
  }
  draw() {
    this.resize();const c=this.ctx,{w,h}=this,sexual=this.mode==='sexual';
    const t=this.elapsed-(sexual?2:0),birthAt=sexual?10.6:8.7;
    c.clearRect(0,0,w,h);const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0b1727');bg.addColorStop(1,'#142b3e');c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let i=0;i<35;i++){const x=(i*97.9+Math.sin(t*.1+i)*8)%w,y=(i*63.3+t*(i%3+1))%h;c.fillStyle=i%3?'#89d8e414':'#ffd68b18';c.beginPath();c.arc(x,y,1+i%2,0,Math.PI*2);c.fill();}
    const final=t>=birthAt;
    const mutatedFinal=final && this.hasMutation;
    let title,detail;
    if(sexual){
      if(t<0){title='Courtship and mating';detail='A bow and a return nod signal that both Nimbles chose to mate.';}
      else if(t<2.7){title='Gametes meet';detail='A small sperm swims toward one large egg.';}
      else if(t<4.2){title='Fertilization';detail='One sperm fuses with the egg. Other sperm cannot enter.';}
      else if(t<5.9){title='A new allele combination';detail='The zygote receives one allele per modeled gene from each parent.';}
      else if(t<8.7){title='One embryo grows by mitosis';detail='One fertilized egg divides into two cells, then four, within one embryo.';}
      else if(t<birthAt){title='Pregnancy';detail='During gestation, the young Nimble grows inside its mother.';}
      else {title='Birth of a Nimble';detail=mutatedFinal?(this.hasDirectedMutation?'Chosen mutation applied after inheritance.':'Random mutation appeared after inheritance.'):'One allele per gene came from each parent.';}
    }else{
      if(t<2.5){title='Asexual reproduction';detail='One parent copies its DNA before a bud develops.';}
      else if(t<5.4){title='Mitosis separates DNA copies';detail='Each new nucleus receives a matching set of DNA.';}
      else if(t<8.7){title='The offspring separates';detail='Fictional budding copies the parent’s DNA and sex.';}
      else {title=mutatedFinal?'Copied, then changed':'A clonal offspring';detail=mutatedFinal?(this.hasDirectedMutation?'Chosen mutation applied after inheritance.':'Random mutation appeared after inheritance.'):'The offspring copies the parent’s allele pairs and sex.';}
    }
    if (this.stage !== title) {
      const rows = (!this.stage || final) ? this.traitRows(final) : null;
      this.stage = title;
      this.onStage?.({title, detail, rows, final, sexual, hasInheritedGenes: COMPARISON_TRAITS.every(({key}) => this.inheritedGenes?.[key]), traitChanged: this.traitChanged});
    }
    const cy=h/2-2, radius=Math.max(3,Math.min(w*.19,(final ? h*.40 : (h-48)*.40),98)), cx=sexual?w*.62:w*.5;
    if(sexual){
      if(t<0)this.familyScene('court',this.elapsed);
      else if(t<5.9){
        this.egg(cx,cy,radius,t>4.2?2:0);
        const approach=smooth(t/3.15),join=smooth((t-3.15)/.95);
        for(let i=0;i<7;i++){
          const a= Math.PI+(i-3)*.27,startX=cx+Math.cos(a)*(radius+Math.min(140,w*.22)+i*3),startY=cy+Math.sin(a)*(radius+Math.min(90,h*.25));
          const endX=cx+Math.cos(a)*(radius+16),endY=cy+Math.sin(a)*(radius+16);
          const x=lerp(startX,endX,approach),y=lerp(startY,endY,approach)+Math.sin(t*3+i)*4*(1-approach);
          if(i===3){if(t<4.2)this.sperm(lerp(x,cx-radius*.48,join),y,0,.8,t,1-join*.9);}else if(t<4.7)this.sperm(x,y,Math.atan2(cy-y,cx-x),.64,t+i,t>3.3?.30: .7);
        }
        if(t<3.6){this.text('Sperm',Math.max(48,cx-radius-105),cy+radius*.8,16,CYAN);this.text('Egg',cx,cy-radius-17,16,GOLD);}
        const combine=smooth((t-4.2)/1.5);
        this.nucleus(cx+lerp(radius*.25,0,combine),cy, radius*.25,GOLD,1-combine*.4);
        if(t>3.8)this.nucleus(cx+lerp(-radius*.46,0,combine),cy,radius*.21,CYAN,smooth((t-3.8)/.5));
        if(t>4.2){c.strokeStyle='#9ce8e4';c.lineWidth=2;c.beginPath();c.arc(cx,cy,radius+8,0,Math.PI*2*smooth((t-4.2)/.5));c.stroke();}
      }else if(t<8.7){this.cells(cx,cy,radius,(t-5.9)/1.22);this.text(t<7.15?'1 → 2 cells':'2 → 4 cells',cx,cy+radius+22,16,'#b9ece7');}
      else if(!final)this.familyScene('gestation',t-8.7);
      else this.familyScene('arrival',t-birthAt);
    }else{
      const separation=smooth((t-2.4)/3),bud=smooth((t-5.4)/2.7);
      if(t<8.7){
        const bodyRadius=radius*.98;this.egg(cx-radius*.15,cy,bodyRadius,0);
        if(t<2.5){this.nucleus(cx-radius*.15,cy,radius*.35,GOLD);for(let i=0;i<3;i++){this.chromosome(cx+(i-1)*radius*.2,cy+radius*.18,radius*.15,GOLD,t*.1);}}
        else{
          this.nucleus(cx-radius*.15-separation*radius*.30,cy,radius*.23,GOLD);
          this.nucleus(cx-radius*.15+separation*radius*.65,cy,radius*.23,GOLD);
          c.strokeStyle='#98d5d4';c.lineWidth=1;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(cx-radius*.65,cy+i*7);c.quadraticCurveTo(cx,cy+i*15,cx+radius*.6,cy+i*7);c.stroke();}
          if(bud>0){c.fillStyle='#a790a4';c.strokeStyle='#ffdbaf';c.lineWidth=3;c.beginPath();c.ellipse(cx+radius*.65+bud*radius*.45,cy,radius*(.25+bud*.26),radius*(.3+bud*.23),0,0,Math.PI*2);c.fill();c.stroke();this.nucleus(cx+radius*.65+bud*radius*.45,cy,radius*.17,GOLD);}
        }
        this.text(t<2.5?'DNA is copied':'Matching DNA copies separate',w/2,cy+radius+22,16,GOLD);
      }else this.familyScene('arrival',t-birthAt);
    }
    c.fillStyle='#284358';c.fillRect(0,h-5,w,5);c.fillStyle=sexual?CYAN:GOLD;c.fillRect(0,h-5,w*clamp(this.elapsed/this.duration),5);
  }
}
