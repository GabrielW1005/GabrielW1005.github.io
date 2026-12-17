import {morphology,ACCENTS} from './morphology.js?v=20261217anatomy';
import {HABITATS,clamp} from './data.js?v=20261213orders';
import {maturityAge} from './evolution.js?v=20261217anatomy';

export const STARTING_POINTS=12;

// The shade alleles in older colonies keep their existing colors and inheritance.
// The extra pigment locus supplies three families of those three shade variants.
export const COAT_PALETTE=[
 ['Amber','#d9a466','#714e36','#f0cda0','#ea6554'],
 ['Moss','#86b487','#3f6651','#c5d5af','#efb84e'],
 ['Ice','#c4dce4','#557888','#e2ebdf','#4b91e2'],
 ['Russet','#ad7357','#653f34','#e6b991','#efa52f'],
 ['Gold','#ceb05d','#795e31','#efda9d','#d45f55'],
 ['Coral','#dd837b','#7c4849','#f4c2aa','#528bcd'],
 ['Teal','#579d9f','#335f68','#b7d8cb','#ee9153'],
 ['Cobalt','#6688bd','#384d77','#c1d0df','#f1ba4d'],
 ['Violet','#a47db8','#58446e','#dec6de','#56c5c6']
].map(([name,coat,dark,muzzle,accent],id)=>Object.freeze({id,name,coat,dark,muzzle,accent}));

const neutral=[0,0];
export function applyFounderCoat(entity,index){
 const id=clamp(Math.trunc(Number(index)||0),0,COAT_PALETTE.length-1);
 const family=Math.floor(id/3),shade=id%3;
 entity.genes??={};
 entity.genes.coat=[Number(shade>0),Number(shade===2)];
 entity.pigments=[family,family];
}
export function coatAppearance(entity){
 const family=entity?.pigments||neutral,shade=entity?.genes?.coat||neutral;
 return COAT_PALETTE[3*Math.max(family[0],family[1])+shade[0]+shade[1]]||COAT_PALETTE[0];
}
export function inheritPigments(parentA,parentB,mode='sexual',mutation=false,random=Math.random,mutationLog){
 const a=parentA.pigments||neutral,b=parentB?.pigments||neutral;
 const pair=mode==='asexual'?[...a]:[a[random()<.5?0:1],b[random()<.5?0:1]];
 if(mutation&&random()<.008){
  const n=random()<.5?0:1;
  pair[n]=(pair[n]+1+(random()<.5?0:1))%3;
  mutationLog?.push('Random: Coat pigment');
 }
 return pair;
}

export function displayStrength(entity){
 if(entity?.type!=='nimble'||entity.sex!=='M')return 0;
 const display=entity.genes?.display||neutral;
 const development=clamp(3*(entity.age||0)/maturityAge('nimble')-2,0,1);
 const base=morphology(entity).ornament?.36:.14;
 return (base+(1-base)*.5*(display[0]+display[1]))*development*development*(3-2*development);
}

const rgb=hex=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
const coatRGB=COAT_PALETTE.map(color=>rgb(color.coat));
const spring=['#b0c684','#76b8bd'],summer=['#8eac70','#65a8b3'],autumn=['#c1ac79','#84a7ae'],winter=['#e1e6dd','#a2c6ce'];
const surfaceNames=['meadow grass','marsh reeds','pine woodland','highland grass','dry scrub','delta grass','snowfield','basin soil','jungle floor','frontier grass','orchard grass','grotto stone','savanna grass'];

// Precompute 13 habitats × 4 seasons. During a chase only the few pond ellipses
// and a lookup are needed; neither map pixels nor the full list of trees is read.
const hex=rgb=>'#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
let nextSurface=COAT_PALETTE.length;
function backdrop(name,base,tint,amount){
 const a=rgb(base),b=rgb(tint),ground=a.map((value,i)=>value+(b[i]-value)*amount);
 const match=coatRGB.map(color=>{
  const r=color[0]-ground[0],g=color[1]-ground[1],b=color[2]-ground[2];
  return clamp(1-Math.sqrt(.29*r*r+.48*g*g+.23*b*b)/95,0,1);
 });
 // Chameleon changes the expressed surface color. Reuse one palette per
 // ground/water and season, without changing either inherited pigment allele.
 const adapted=Object.freeze({
  id:nextSurface++,name:'Chameleon',coat:hex(ground),
  dark:hex(ground.map(v=>v*.57)),muzzle:hex(ground.map(v=>v*.62+96)),
  accent:hex(ground.map(v=>v*.42+142))
 });
 return {name,match,adapted};
}
const backgrounds=HABITATS.map((habitat,i)=>[spring,summer,autumn,winter].map(([ground,water],season)=>{
 const hot=habitat.temp>=31,snow=habitat.temp<0||(season===3&&!hot);
 const name=snow?'snowy ground':season===2&&!hot?'autumn '+surfaceNames[i]:surfaceNames[i];
 const amount=season===3&&!hot?.72:hot?.16:habitat.temp<0?.25:.46;
 return {land:backdrop(name,habitat.ground,ground,amount),
         pond:backdrop(snow?'icy pond':'pond water',habitat.water,water,.5)};
}));
function localBackground(entity,state){
 const map=backgrounds[state?.level]||backgrounds[0];
 const phase=map[state?.season?.index]||map[0],ponds=state?.world?.ponds;
 if(ponds&&entity){
  for(const pond of ponds){
   const dx=entity.x-pond.x,dy=entity.y-pond.y;
   if(Math.abs(dx)<=pond.rx&&Math.abs(dy)<=pond.ry&&(dx/pond.rx)**2+(dy/pond.ry)**2<=1)return phase.pond;
  }
 }
 return phase.land;
}
export function coatMatch(entity,state){
 if(entity?.chameleonTime>0&&entity.type==='nimble')return 1;
 return localBackground(entity,state).match[coatAppearance(entity).id];
}
export const backgroundName=(entity,state)=>localBackground(entity,state).name;

// A contrasting coat helps the signal stand out. Even on matching ground the
// contrasting ornament itself remains visible as it grows in.
// Calculate accent contrast once per coat and color. A visible ornament
// helps attract mates but can also draw attention from predators.
const accentContrast=coatRGB.map(coat=>ACCENTS.map(({hex})=>{
 if(!hex)return 0;
 const [r,g,b]=rgb(hex);
 const contrast=Math.hypot(coat[0]-r,coat[1]-g,coat[2]-b);
 return clamp((contrast-135)/1000,-.10,.10);
}));
export function displaySignal(entity,match){
 const intensity=displayStrength(entity);
 if(!intensity)return 0;
 const contrast=accentContrast[coatAppearance(entity).id][morphology(entity).color];
 return intensity*clamp(.5+.5*(1-match)+contrast,.4,1);
}

export const backgroundColor=(entity,state)=>localBackground(entity,state).adapted.coat;
export const visibleCoat=(entity,state)=>entity?.chameleonTime>0&&entity.type==='nimble'?localBackground(entity,state).adapted:coatAppearance(entity);
