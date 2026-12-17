// A teaching model. Each row is an independent pair of alleles. The first
// five represent additive contributions to continuous traits. The final
// three use simple dominance hierarchies. Both sexes pass on every row.
export const ORNAMENTS=['Natural','Mane','Crest','Fan','Ruff'];
export const PATTERNS=['Natural','Spots','Stripes','Saddle','Rosettes'];
export const ACCENTS=[
 ['Coat accent',null],['Scarlet','#ee4a3f'],['Gold','#ffc639'],['Azure','#398bfa'],
 ['Turquoise','#1ccebe'],['Copper','#dd7035'],['Rose','#fa6e9b'],['Ivory','#fff1ce'],
 ['Midnight','#253451']
].map(([name,hex])=>({name,hex}));
export const DEFAULT_BODY=Object.freeze({neck:50,length:50,weight:50,maleSize:50,femaleSize:50,ornament:0,pattern:0,color:0});
export const BODY_KEYS=Object.keys(DEFAULT_BODY);
const names=['Neck length','Body length','Weight','Male size','Female size','Male ornament','Coat pattern','Display color'];
const limits=[100,100,100,100,100,ORNAMENTS.length-1,PATTERNS.length-1,ACCENTS.length-1];
const within=(v,i)=>Math.max(0,Math.min(limits[i],Math.round(v)));
const neutral=BODY_KEYS.map(key=>[DEFAULT_BODY[key],DEFAULT_BODY[key]]);
const shortNecked=new Set(['fish','frog','glowtoad','butterfly','grasshopper','bee','beetle','snake']);

// Bound variation to each species' body plan. These rules affect new
// alleles only. Loading an older save never rewrites an animal's genes.
const mammals=new Set(['fox','wolf','tiger','rabbit','deer','monkey','boar','gloamhound']);
const appendages={
 fur:mammals,ears:mammals,
 horns:new Set(['beetle','thornback']),
 claws:new Set(['fox','wolf','tiger','rabbit','hawk','owl','songbird','parrot','croc','gloamhound','thornback']),
 webbing:new Set(['croc','frog','glowtoad']),
 armor:new Set(['beetle','croc','fish','thornback']),
 tail:new Set([...mammals,'hawk','owl','songbird','parrot','fish','croc','snake','thornback']),
 sail:new Set(['fish','croc','thornback','glowtoad']),
 spines:new Set(['thornback','glowtoad','croc','fish','beetle','gloamhound']),
 venom:new Set(['snake','bee','glowtoad','gloamhound'])
};
export function allowsWildTrait(type,key){
 if(type==='nimble')return true;
 if(key==='display')return false;
 if(key==='legs')return type!=='fish'&&type!=='snake';
 return Object.hasOwn(appendages,key)?appendages[key].has(type):true;
}

// Keep the founder exactly as previewed while allowing siblings to differ.
// Only interior quantitative values have room for a balanced allele pair.
export function applyBody(entity,body={},random=null){
 entity.bodyDNA=BODY_KEYS.map((key,i)=>{
  const v=Number.isFinite(body?.[key])?within(body[key],i):DEFAULT_BODY[key];
  const spread=i<5&&random?Math.min(v,100-v,3+Math.floor(random()*7)):0;
  return [v-spread,v+spread];
 });
 return entity;
}

// Wildlife varies around each species' own baseline. A broad distribution
// of close relatives gives selection something to act on from the start.
export function wildlifeDNA(type,random=Math.random){
 return BODY_KEYS.map((_,i)=>{
  const allele=()=>{
   if(i===0&&shortNecked.has(type))return 50;
   if(i<5)return Math.round(50+(random()+random()-1)*(i===2?38:30));
   if(i===5)return 0; // No Nimble-specific ornament on a wild species.
   return random()<.5?0:1+Math.floor(random()*limits[i]);
  };
  return [allele(),allele()];
 });
}

export function inheritBody(a,b,mode='sexual',mutation=false,random=Math.random,log){
 const left=a.bodyDNA||neutral,right=b?.bodyDNA||left;
 const wild=a.type!=='nimble';
 return left.map((p,i)=>{
  const pair=mode==='asexual'?[...p]:[p[random()<.5?0:1],right[i][random()<.5?0:1]];
  if(mutation&&!(wild&&(i===5||i===0&&shortNecked.has(a.type)))&&random()<(wild?.018:.008)){
   const j=random()<.5?0:1,initial=pair[j];
   if(i<5){
    const shift=(random()<.5?-1:1)*(2+Math.floor(random()*7));
    pair[j]=within(initial+shift,i);
    if(pair[j]===initial)pair[j]=within(initial-shift,i);
   }else pair[j]=(initial+1+Math.floor(random()*limits[i]))%(limits[i]+1);
   log?.push('Random: '+names[i]);
  }
  return pair;
 });
}

export function readBodyDNA(dna,fail){
 // Missing rows in pre-update saves carry no change to mass or appearance.
 if(dna===undefined)return neutral.map(pair=>[...pair]);
 if(!Array.isArray(dna)||dna.length!==limits.length)fail();
 return limits.map((limit,i)=>{
  const p=dna[i];
  if(!Array.isArray(p)||p.length!==2)fail();
  for(const v of p)if(!Number.isInteger(v)||v<0||v>limit)fail();
  return [p[0],p[1]];
 });
}

// Genotypes never change in place. Keep expressed values out of save files
// and avoid recomputing powers or allocating objects during AI queries.
const phenotypes=new WeakMap();
export function morphology(entity){
 const dna=entity?.bodyDNA||neutral;
 let forms=phenotypes.get(dna);
 if(!forms){forms=[];phenotypes.set(dna,forms);}
 const male=entity?.sex==='M',slot=male?1:0;
 if(forms[slot])return forms[slot];
 const [neck,length,weight,maleSize,femaleSize,ornament,pattern,color]=dna.map(([a,b],i)=>i<5?(a+b)/2:Math.max(a,b));
 const n=(neck-50)/50,l=(length-50)/50,w=(weight-50)/50,s=((male?maleSize:femaleSize)-50)/50;
 const neckFactor=1+.50*n,lengthFactor=1+.20*l,depthFactor=1+.15*w,sizeFactor=1+.14*s;
 // Linear scale affects three dimensions. Changing just the trunk or neck
 // changes only part of the volume. Build changes depth and breadth.
 const massFactor=sizeFactor**3*(1+.17*l+.05*n)*(1+.26*w);
 const key=[neck,length,weight,male?maleSize:femaleSize,ornament,pattern,color].join(',');
 return forms[slot]=Object.freeze({
  neck,length,weight,maleSize,femaleSize,ornament,pattern,color,accent:ACCENTS[color].hex,key,
  neckFactor,lengthFactor,depthFactor,sizeFactor,massFactor,
  bodyLengthFactor:1+.156*l+.08*n,
  sightFactor:1+.16*n,reachFactor:1+.10*n+.08*s+.05*l,
  healthFactor:massFactor**.35,attackFactor:massFactor**.38,
  speedFactor:1-.13*w-.08*s+.045*l-.025*n,
  energyFactor:massFactor**.24,foodFactor:massFactor**.64*(1+.042*n),
  waterFactor:massFactor**.46,heat:1.5*w+1.1*s
 });
}

// Optional, one-use player instruction for a future offspring. This game
// choice is separate from the random mutations that arise during inheritance.
const choices={ornament:ORNAMENTS,pattern:PATTERNS,color:ACCENTS.map(a=>a.name)};
export const BODY_TRAITS=BODY_KEYS.map((key,i)=>({key,name:names[i],options:choices[key]}));
export function bodyChoiceValid(key,value){
 const i=BODY_KEYS.indexOf(key);
 return i>=0&&Number.isInteger(value)&&(i<5?Math.abs(value)===10:value>=0&&value<=limits[i]);
}
export function bodyChoiceName({key,value}){
 const item=BODY_TRAITS.find(t=>t.key===key);
 return item.name+' '+(item.options?item.options[value]:value>0?'+10':'−10');
}
export function changedDNA(dna,{key,value}){
 const i=BODY_KEYS.indexOf(key);
 const result=(dna||neutral).map(pair=>[...pair]);
 const pair=result[i];
 if(i<5){
  pair[0]=within(pair[0]+value,i);
  pair[1]=within(pair[1]+value,i);
 }else if(Math.max(...pair)!==value){
  // Preserve the recessive copy wherever one mutation is enough.
  const dominant=pair[0]>=pair[1]?0:1;
  pair[dominant]=value;
  if(pair[1-dominant]>value)pair[1-dominant]=value;
 }
 return result;
}
