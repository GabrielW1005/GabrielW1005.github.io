const DNA_PAIR={A:'T',T:'A',C:'G',G:'C'};
const RNA_PAIR={A:'U',T:'A',C:'G',G:'C'};
const CODE={UUU:'Phe',UUC:'Phe',UUA:'Leu',UUG:'Leu',UCU:'Ser',UCC:'Ser',UCA:'Ser',UCG:'Ser',UAU:'Tyr',UAC:'Tyr',UAA:'Stop',UAG:'Stop',UGU:'Cys',UGC:'Cys',UGA:'Stop',UGG:'Trp',CUU:'Leu',CUC:'Leu',CUA:'Leu',CUG:'Leu',CCU:'Pro',CCC:'Pro',CCA:'Pro',CCG:'Pro',CAU:'His',CAC:'His',CAA:'Gln',CAG:'Gln',CGU:'Arg',CGC:'Arg',CGA:'Arg',CGG:'Arg',AUU:'Ile',AUC:'Ile',AUA:'Ile',AUG:'Met',ACU:'Thr',ACC:'Thr',ACA:'Thr',ACG:'Thr',AAU:'Asn',AAC:'Asn',AAA:'Lys',AAG:'Lys',AGU:'Ser',AGC:'Ser',AGA:'Arg',AGG:'Arg',GUU:'Val',GUC:'Val',GUA:'Val',GUG:'Val',GCU:'Ala',GCC:'Ala',GCA:'Ala',GCG:'Ala',GAU:'Asp',GAC:'Asp',GAA:'Glu',GAG:'Glu',GGU:'Gly',GGC:'Gly',GGA:'Gly',GGG:'Gly'};
const clean=s=>String(s).toUpperCase().replace(/\s/g,'');
export function complementDNA(sequence){const s=clean(sequence);if(/[^ATCG]/.test(s))throw Error('Use DNA bases A, T, C and G.');return [...s].map(x=>DNA_PAIR[x]).join('');}
export function transcribeTemplate(sequence){const s=clean(sequence);if(/[^ATCG]/.test(s))throw Error('Use DNA template bases A, T, C and G.');return [...s].map(x=>RNA_PAIR[x]).join('');}
export function translateRNA(sequence){const s=clean(sequence);if(/[^AUCG]/.test(s))throw Error('Use RNA bases A, U, C and G.');const result=[];for(let i=0;i+2<s.length;i+=3){const codon=s.slice(i,i+3),aa=CODE[codon];result.push(aa);if(aa==='Stop')break;}return result;}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const group=s=>(s.match(/.{1,3}/g)||[]).join(' ');
const colors={A:'#edbd54',T:'#b495da',C:'#6bc6b0',G:'#78add9',U:'#e79dbd'};
const b=(text,id,primary=false)=>'<button class="btn '+(primary?'primary':'')+'" data-d3="'+id+'">'+text+'</button>';
function bind(root,id,fn){root.querySelector('[data-d3="'+id+'"]')?.addEventListener('click',fn);}
function svg(body,label){return '<svg class="d3-svg" viewBox="0 0 650 360" role="img" aria-label="'+esc(label)+'">'+body+'</svg>';}
const txt=(x,y,text,size=22,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+extra+'>'+text+'</text>';
const rect=(x,y,w,h,fill,rx=12)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const arrow=(x,y,x2,y2,color='#188d87')=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" stroke="'+color+'" stroke-width="4" fill="none"/><path d="M'+(x2-10)+' '+(y2-7)+' L'+x2+' '+y2+' L'+(x2-10)+' '+(y2+7)+'" stroke="'+color+'" stroke-width="4" fill="none"/>';
function shell(root,visual,lead,facts,controls,caption='',variant=''){root.innerHTML='<div class="slide-grid d3-grid '+variant+'"><section class="visual d3-visual">'+visual+(caption?'<p class="d3-caption">'+caption+'</p>':'')+'</section><section class="explain d3-explain"><p class="d3-lead">'+lead+'</p><div class="d3-facts">'+facts.map(([a,c])=>'<div class="fact d3-fact"><b>'+a+'</b><span>'+c+'</span></div>').join('')+'</div><div class="control-row d3-controls">'+controls+'</div></section></div>';}
function strand(seq,x,y,w,color,label=''){const step=w/seq.length;return '<g>'+rect(x-4,y-5,w+8,49,color,8)+[...seq].map((base,i)=>rect(x+i*step+3,y+2,step-6,34,'white',5)+txt(x+(i+.5)*step,y+27,base,22,'text-anchor="middle"')).join('')+(label?txt(x,y+69,label,18):'')+'</g>';}
function helix(x,y,w,h=110,old='#3998bb',second='#72b6ab'){let a='',z='',r='';for(let i=0;i<=48;i++){const xx=x+w*i/48,d=Math.sin(i/48*Math.PI*4)*h/2;a+=(i?' L':'M')+xx+' '+(y+d);z+=(i?' L':'M')+xx+' '+(y-d);if(i%3===0)r+='<path d="M'+xx+' '+(y-d)+' V'+(y+d)+'" stroke="'+['#edbd54','#b495da','#6bc6b0'][i%3]+'" stroke-width="5"/>';}return '<g>'+r+'<path d="'+a+'" stroke="'+old+'" stroke-width="10" fill="none" stroke-linecap="round"/><path d="'+z+'" stroke="'+second+'" stroke-width="10" fill="none" stroke-linecap="round"/></g>';}
const meta=(id,title,subtitle,pages,review,terms,notes,render)=>({id,lesson:3,section:'DNA and Genetics',title,subtitle,pages,review,terms,notes,render});

const slides=[];

slides.push(meta('dna-location','Where is the genetic information?','Chromosomes, DNA, and genes','p. 170','Lesson 3 #2',['chromosome','DNA','gene'],'A chromosome contains DNA packaged with proteins. A gene is a segment of DNA; many genes provide information for making proteins, and some genes make functional RNA. An X shape represents a chromosome that has already been copied.',(root,api)=>{
 let level=0;
 function show(){
  const pictures=[
   svg('<ellipse cx="325" cy="180" rx="270" ry="145" fill="#edf6f0" stroke="#85bda4" stroke-width="4"/><circle cx="325" cy="180" r="100" fill="#e9e0f3" stroke="#ab92c5" stroke-width="4"/><path d="M290 125Q320 165 360 230M360 125Q320 175 290 230" stroke="#8b6ab5" stroke-width="23" stroke-linecap="round" fill="none"/>'+txt(78,66,'Cell',24)+txt(302,303,'Nucleus',22,'text-anchor="middle"')+txt(325,91,'Chromosome',24,'text-anchor="middle"'),'Cell with nucleus and a copied chromosome'),
   svg(helix(70,180,510,95)+txt(325,58,'DNA',32,'text-anchor="middle"')+rect(270,100,130,160,'#f2c76755',8)+txt(335,310,'A gene is a segment of DNA.',24,'text-anchor="middle"'),'A DNA double helix with one gene segment highlighted'),
   svg(rect(40,115,570,105,'#e6eef7',18)+[0,1,2,3,4,5,6,7].map((_,i)=>rect(60+i*70,135,50,65,i>=2&&i<=4?'#efc65b':'#7db6cf',8)).join('')+txt(325,74,'A gene carries information.',28,'text-anchor="middle"')+txt(325,274,'DNA base sequence',24,'text-anchor="middle"'),'DNA sequence with a gene segment highlighted')
  ];
  shell(root,pictures[level],'DNA is an organism’s genetic material. A gene is a segment of DNA on a chromosome.',[['Chromosome','A long DNA molecule packaged with proteins.'],['Gene','A segment containing information used by the cell.']],b('Cell','cell',level===0)+b('DNA','dna',level===1)+b('Gene','gene',level===2));
  ['cell','dna','gene'].forEach((id,i)=>bind(root,id,()=>{level=i;show();}));
 }
 show();
}));

slides.push(meta('dna-nucleotide','Build the structure of DNA','Nucleotides, backbones, and paired bases','pp. 170–171','Lesson 3 #2, #6',['DNA','nucleotide','nitrogen base','double helix'],'Each nucleotide contains a sugar, phosphate group and nitrogen base. Alternating deoxyribose sugars and phosphate groups form the two backbones; complementary bases form the rungs. A double helix consists of two strands.',(root,api)=>{
 let labels=false;
 function show(){
  const body='<path d="M116 160H520" stroke="#9ab0bc" stroke-width="10"/><circle cx="116" cy="160" r="43" fill="#edbd54"/><polygon points="270,110 322,145 302,204 240,204 220,145" fill="#6bc6b0"/>'+rect(430,124,150,74,'#b495da',13)+txt(116,169,'P',29,'text-anchor="middle"')+txt(270,170,'S',29,'text-anchor="middle"')+txt(505,170,'A',29,'text-anchor="middle"')+(labels?txt(116,250,'Phosphate',23,'text-anchor="middle"')+txt(270,250,'Sugar',23,'text-anchor="middle"')+txt(505,250,'Nitrogen base',23,'text-anchor="middle"'):'')+txt(325,70,'One DNA nucleotide',29,'text-anchor="middle"');
  shell(root,svg(body,'One nucleotide: phosphate joined to deoxyribose sugar joined to a nitrogen base'),'A nucleotide has three parts: a sugar, a phosphate group, and a nitrogen base.',[['DNA sides','Alternating sugar and phosphate groups.'],['DNA rungs','Paired nitrogen bases between the strands.']],b(labels?'Hide labels':'Reveal the parts','labels',true));
  bind(root,'labels',()=>{labels=!labels;show();});
 }
 show();
}));

slides.push(meta('dna-base-pairs','Which bases pair together?','Complementary nitrogen bases','p. 171','Lesson 3 #6',['adenine','thymine','cytosine','guanine'],'DNA pairs A with T and C with G. The letters name the nitrogen bases. Select a blank position, then a base; using a different base does not change the fixed template. The strands run in opposite directions.',(root,api)=>{
 const seq='ATGCCA';let fill=Array(6).fill(''),active=0;
 function show(){
  let body=txt(55,70,'5′',23)+txt(595,70,'3′',23)+txt(55,282,'3′',23)+txt(595,282,'5′',23);
  for(let i=0;i<6;i++){let x=87+i*82;body+=rect(x,93,63,58,colors[seq[i]],9)+txt(x+31,132,seq[i],30,'text-anchor="middle"')+'<path d="M'+(x+31)+' 156 V201" stroke="#a7bac3" stroke-width="3" stroke-dasharray="4 6"/>'+rect(x,210,63,58,fill[i]?colors[fill[i]]:'#e6edf2',9)+txt(x+31,248,fill[i]||'?',30,'text-anchor="middle"');if(i===active)body+='<rect x="'+(x-5)+'" y="205" width="73" height="68" rx="12" fill="none" stroke="#0e8387" stroke-width="4"/>';}
  const positions='<div class="d3-position-row">'+[...seq].map((_,i)=>b(String(i+1),'pos'+i,active===i)).join('')+'</div>';
  shell(root,svg(body,'DNA base-pair model with six complementary positions'),'DNA pairs adenine (A) with thymine (T), and cytosine (C) with guanine (G).',[['Choose a space','Use the numbered position buttons.'],['Then choose a base','Each strand determines its complementary sequence.']],positions+['A','T','C','G'].map(x=>b(x,'base'+x)).join('')+b('Reveal all','reveal',true),'DNA has two complementary strands that run in opposite directions.','d3-base-grid');
  for(let i=0;i<6;i++)bind(root,'pos'+i,()=>{active=i;show();});
  for(const x of ['A','T','C','G'])bind(root,'base'+x,()=>{if(x!==DNA_PAIR[seq[active]]){api.toast?.(seq[active]+' pairs with '+DNA_PAIR[seq[active]]+' in DNA.');return;}fill[active]=x;active=Math.min(5,active+1);show();});
  bind(root,'reveal',()=>{fill=[...complementDNA(seq)];show();});
 }
 show();
}));

slides.push(meta('dna-replication','How does DNA copy itself?','Replication before cell division','p. 172','Lesson 3 #7, #10',['replication','template','complementary'],'Replication is copying DNA. Original strands separate and each guides a new complementary strand. Each resulting DNA molecule contains one original strand and one new strand. Accurate copying preserves genetic information; an uncorrected mistake may become a mutation.',(root,api)=>{
 let step=0;
 const captions=['Start with one double-stranded DNA molecule.','The strands separate; each is a template.','Two DNA molecules form: one original strand plus one new strand in each.'];
 function show(){
  let body='';
  if(step===0)body=helix(80,180,490,100,'#3c91b6','#3c91b6')+txt(325,68,'Original DNA',30,'text-anchor="middle"');
  if(step===1)body=strand('ATGCCA',70,70,510,'#3c91b6','Original strand')+strand('TACGGT',70,220,510,'#3c91b6','Original strand');
  if(step===2)body=txt(170,53,'DNA molecule 1',24,'text-anchor="middle"')+txt(480,53,'DNA molecule 2',24,'text-anchor="middle"')+strand('ATGCCA',34,85,274,'#3c91b6')+strand('TACGGT',34,151,274,'#e9b64b')+strand('ATGCCA',342,85,274,'#e9b64b')+strand('TACGGT',342,151,274,'#3c91b6')+rect(92,259,28,17,'#3c91b6',4)+txt(133,275,'Original',22)+rect(345,259,28,17,'#e9b64b',4)+txt(386,275,'New',22);
  shell(root,svg(body,'DNA replication, stage '+(step+1)),captions[step],[['Replication','The process of copying DNA.'],['Finished molecules','Each has one original strand and one newly made strand.']],b('Previous step','prev')+b(step<2?'Next step':'Replay copying','next',true));
  bind(root,'prev',()=>{step=Math.max(0,step-1);show();});bind(root,'next',()=>{step=(step+1)%3;show();});
 }
 show();
}));

slides.push(meta('dna-rna','DNA and RNA: similar building blocks','Different sugars, bases, and usual shapes','p. 173','Lesson 3 #1, #2',['DNA','RNA','deoxyribose','ribose','uracil'],'Both DNA and RNA are nucleotide chains. DNA uses deoxyribose and thymine and is usually double-stranded; RNA uses ribose and uracil and is often single-stranded. RNA has several roles beyond carrying messages.',(root,api)=>{
 let visible=false;
 function show(){
  const body=rect(35,42,270,270,'#e7f2f7',20)+rect(345,42,270,270,'#edf6ed',20)+txt(170,85,'DNA',32,'text-anchor="middle"')+txt(480,85,'RNA',32,'text-anchor="middle"')+helix(63,162,215,55)+strand('AUCGA',370,145,220,'#75b999')+(visible?txt(170,240,'Deoxyribose sugar',21,'text-anchor="middle"')+txt(170,278,'A · T · C · G',23,'text-anchor="middle"')+txt(480,240,'Ribose sugar',21,'text-anchor="middle"')+txt(480,278,'A · U · C · G',23,'text-anchor="middle"'):'');
  shell(root,svg(body,'DNA double helix beside a single RNA strand'),'DNA and RNA are made of nucleotides. RNA uses uracil (U) instead of thymine (T).',[['DNA','Usually two strands; deoxyribose sugar.'],['RNA','Often one strand; ribose sugar.']],b(visible?'Hide comparison labels':'Reveal the differences','reveal',true));
  bind(root,'reveal',()=>{visible=!visible;show();});
 }
 show();
}));

slides.push(meta('dna-transcription','Transcription: copy the message','DNA template to messenger RNA','p. 173','Lesson 3 #1, #4, #8, #9',['transcription','mRNA','DNA template'],'In this eukaryotic-cell model, transcription occurs in the nucleus. The template is read 3′ to 5′, producing complementary mRNA 5′ to 3′. Template DNA 3′-TAC GAA CCT ACT-5′ produces mRNA 5′-AUG CUU GGA UGA-3′. mRNA can move into the cytoplasm.',(root,api)=>{
 let step=0;const template=['TAC','GAA','CCT','ACT'],message=['AUG','CUU','GGA','UGA'];
 function show(){
  let body=rect(24,30,602,296,'#f2eef8',24)+txt(325,68,step===5?'mRNA reaches the cytoplasm':'In the nucleus',27,'text-anchor="middle"')+txt(55,111,'DNA template',22)+txt(40,158,'3′',23)+txt(603,158,'5′',23);
  template.forEach((x,i)=>{body+=rect(88+i*123,124,106,50,'#d6c9e8',9)+txt(141+i*123,158,x,26,'text-anchor="middle"');});
  body+=txt(55,213,'mRNA',22)+txt(40,265,'5′',23)+txt(603,265,'3′',23);
  message.forEach((x,i)=>{body+=rect(88+i*123,231,106,50,i<step?'#9bd3c1':'#e0e5ec',9)+txt(141+i*123,265,i<step?x:'???',26,'text-anchor="middle"');});
  if(step===5)body=rect(20,28,610,300,'#edf7f0',28)+'<circle cx="184" cy="183" r="116" fill="#e6ddf2" stroke="#ad95c8" stroke-width="4"/>'+txt(184,71,'Nucleus',27,'text-anchor="middle"')+txt(184,163,'DNA stays here',22,'text-anchor="middle"')+txt(184,205,'TAC GAA CCT ACT',19,'text-anchor="middle"')+arrow(304,186,377,186)+txt(486,71,'Cytoplasm',27,'text-anchor="middle"')+txt(486,155,'mRNA',25,'text-anchor="middle"')+rect(378,179,228,65,'#a8d7c8',12)+txt(492,218,'AUG CUU GGA UGA',22,'text-anchor="middle"');
  shell(root,svg(body,'DNA template and complementary mRNA with strand directions'),'Transcription makes RNA using a DNA template. The completed mRNA can carry protein-making instructions to the cytoplasm.',[['DNA template','Read from 3′ to 5′.'],['mRNA message','Built from 5′ to 3′; U replaces T in RNA.']],b(step<4?'Copy next codon':step===4?'Send the mRNA':'Replay transcription','next',true)+b('Reset message','reset'),'Template A pairs with RNA U; T with A; C with G; G with C.');
  bind(root,'next',()=>{step=(step+1)%6;show();});bind(root,'reset',()=>{step=0;show();});
 }
 show();
}));

slides.push(meta('dna-translation','Translation: build an amino-acid chain','mRNA codons, tRNA, and the ribosome','p. 174','Lesson 3 #1, #5, #8',['translation','codon','ribosome','tRNA','amino acid'],'A ribosome reads mRNA in codons of three bases. tRNA brings corresponding amino acids and rRNA helps join them. AUG codes for Met and usually starts translation; CUU gives Leu, GGA gives Gly, and UGA is a stop signal that adds no amino acid. The short chain is a teaching model, not a complete functional protein.',(root,api)=>{
 let step=0;const codons=['AUG','CUU','GGA','UGA'],chain=['Met','Leu','Gly'];
 function show(){
  const pos=55+Math.min(step,3)*145;let body=txt(325,25,'Growing amino-acid chain',22,'text-anchor="middle"')+'<path d="M28 247H620" stroke="#78a5c3" stroke-width="8" stroke-linecap="round"/>';
  codons.forEach((x,i)=>{body+=rect(40+i*146,225,118,49,i===Math.min(step,3)?'#f0d28a':'#e6edf3',8)+txt(99+i*146,258,x,26,'text-anchor="middle"');});
  body+=txt(25,309,'5′ mRNA',22)+txt(605,309,'3′',22)+rect(Math.max(32,pos-20),143,145,78,'#9dd6cc',35)+txt(Math.max(105,pos+53),190,'Ribosome',20,'text-anchor="middle"');
  for(let i=0;i<Math.min(step,3);i++){if(i)body+='<path d="M'+(189+(i-1)*86)+' 65H'+(185+i*86)+'" stroke="#bc9851" stroke-width="5"/>';body+='<circle cx="'+(185+i*86)+'" cy="65" r="31" fill="'+['#efbf58','#a98ace','#6fc1a8'][i]+'"/>'+txt(185+i*86,73,chain[i],21,'text-anchor="middle"');}
  if(step<3)body+='<g class="d3-delivery"><path d="M'+(pos+60)+' 120v-41h-14m14 21h17" stroke="#9b7bbb" stroke-width="7" fill="none"/><circle cx="'+(pos+60)+'" cy="57" r="22" fill="#efbf58"/>'+txt(pos+60,64,chain[step],16,'text-anchor="middle"')+txt(pos+86,118,'tRNA',19)+'</g>';
  if(step===4)body+=txt(325,127,'Stop: release the chain',27,'text-anchor="middle"');
  shell(root,svg(body,'Ribosome reads mRNA and tRNA brings amino acids'),step<4?'Read one mRNA codon at a time. tRNA brings amino acids to the ribosome.':'The stop codon releases the chain; no amino acid is added for Stop.',[['AUG · CUU · GGA','Met · Leu · Gly'],['UGA','A stop signal, not an amino acid.']],b(step<4?'Read next codon':'Replay translation','next',true)+b('Reset chain','reset'),'This model shows a short amino-acid chain in the cytoplasm.');
  bind(root,'next',()=>{step=(step+1)%5;show();});bind(root,'reset',()=>{step=0;show();});
 }
 show();
}));

slides.push(meta('dna-rna-team','Three RNAs work together','Different roles in protein production','p. 174','Lesson 3 #5, #8, #9',['mRNA','tRNA','rRNA'],'mRNA carries instructions copied from DNA. tRNA transfers amino acids to the ribosome. rRNA forms part of the ribosome and helps catalyze the joining of amino acids. The word RNA does not mean that every RNA carries the same message or performs the same job.',(root,api)=>{
 let chosen=0;const names=['mRNA','tRNA','rRNA'],jobs=['Carries a message copied from DNA.','Brings amino acids to the ribosome.','Forms part of the ribosome and helps join amino acids.'];
 function show(){
  let body='';
  for(let i=0;i<3;i++)body+=rect(20+i*210,55,190,250,i===chosen?'#e5f5ec':'#f1f5f7',18)+txt(115+i*210,102,names[i],31,'text-anchor="middle"');
  body+='<path d="M50 190q20-32 40 0t40 0t40 0" stroke="#568eb4" stroke-width="10" fill="none"/><path d="M326 239v-82h-25m25 27h28" stroke="#9e7ec2" stroke-width="10" fill="none"/><circle cx="326" cy="144" r="24" fill="#edbd54"/>'+rect(456,150,135,80,'#85c7bc',39)+rect(444,205,160,24,'#69a89d',12)+txt(115,266,'Message',22,'text-anchor="middle"')+txt(325,266,'Transfer',22,'text-anchor="middle"')+txt(535,266,'Ribosome',22,'text-anchor="middle"');
  shell(root,svg(body,'Messenger, transfer, and ribosomal RNA models'),jobs[chosen],[['Selected RNA',names[chosen]],['Working together','A message, amino-acid delivery, and assembly machinery.']],names.map((n,i)=>b(n,'rna'+i,i===chosen)).join(''));
  names.forEach((_,i)=>bind(root,'rna'+i,()=>{chosen=i;show();}));
 }
 show();
}));

slides.push(meta('dna-mutations','How can a DNA sequence change?','Substitution, insertion, and deletion','p. 175','Lesson 3 #3, #10',['mutation','substitution','insertion','deletion'],'A mutation is a change in a DNA nucleotide sequence. A substitution replaces a base, an insertion adds bases, and a deletion removes bases. Adding or removing one base in this coding-region model changes downstream codon grouping; removing three bases does not shift that grouping.',(root,api)=>{
 let mode=0;const original='ATGCTTGGATGA';const cases=[['Substitution','ATGCTCGGATGA','One base is replaced; the length stays the same.'],['Insertion','ATGACTTGGATGA','One base is added; the DNA sequence is longer.'],['Deletion','ATGTTGGATGA','One base is removed; the DNA sequence is shorter.']];
 function show(){
  const [name,changed,note]=cases[mode];let body=txt(42,77,'Original coding DNA',24)+rect(35,102,580,64,'#e7eef6',12)+txt(325,144,group(original),29,'text-anchor="middle" font-family="monospace"')+txt(42,223,name,24)+rect(35,245,580,64,'#fff0d3',12)+txt(325,287,group(changed),29,'text-anchor="middle" font-family="monospace"');
  shell(root,svg(body,'Original and mutated coding DNA sequences'),note,[['Mutation','A change in DNA sequence.'],['Compare lengths',original.length+' bases before; '+changed.length+' bases after.']],cases.map(([n],i)=>b(n,'kind'+i,i===mode)).join(''),'Coding DNA is shown 5′ to 3′; its mRNA matches except U replaces T.');
  cases.forEach((_,i)=>bind(root,'kind'+i,()=>{mode=i;show();}));
 }
 show();
}));

slides.push(meta('dna-mutation-effects','Does every mutation change a trait?','Use evidence and context','pp. 175–176','Lesson 3 #3, #10',['mutation','protein','phenotype'],'A synonymous change can leave an amino acid unchanged. Other changes can alter protein function. Effects may be neutral, harmful, or beneficial depending on the sequence, cell, and environment; mutations do not occur because an organism needs a particular result.',(root,api)=>{
 let mode=0;const cases=[['No observable change','CUU changes to CUC. Both codons specify Leu.','The model amino-acid sequence stays the same.'],['Harmful effect','A changed protein can no longer do an essential job.','Cell function may be harmed.'],['Beneficial in context','A bacterial variant helps it survive an antibiotic it encounters.','The effect benefits that bacterium in that environment.']];
 function show(){
  const [name,text,note]=cases[mode];let body;
  if(mode===0)body=txt(110,77,'mRNA codon',22)+txt(430,77,'Amino acid',22)+rect(65,105,170,66,'#dce8f5')+txt(150,149,'CUU',31,'text-anchor="middle"')+arrow(255,137,372,137)+'<circle cx="463" cy="137" r="47" fill="#e9bf5b"/>'+txt(463,146,'Leu',27,'text-anchor="middle"')+rect(65,228,170,66,'#e9ddf3')+txt(150,272,'CUC',31,'text-anchor="middle"')+arrow(255,261,372,261)+'<circle cx="463" cy="261" r="47" fill="#e9bf5b"/>'+txt(463,270,'Leu',27,'text-anchor="middle"');
  else body=rect(70,100,220,135,mode===1?'#f7dfd7':'#dff0df',22)+txt(180,160,'DNA change',27,'text-anchor="middle"')+txt(180,201,'Protein effect',22,'text-anchor="middle"')+arrow(310,169,375,169)+rect(395,100,195,135,mode===1?'#edd4d8':'#cee6cd',22)+txt(492,160,mode===1?'Lost function':'Improved',25,'text-anchor="middle"')+txt(492,201,mode===1?'in this case':'survival here',22,'text-anchor="middle"');
  shell(root,svg(body,'Mutation effect: '+name),text,[['Evidence',note],['Remember','Not all mutations change proteins or visible traits.']],cases.map(([n],i)=>b(i===0?'Same amino acid':i===1?'Harmful case':'Helpful case','effect'+i,i===mode)).join(''));
  cases.forEach((_,i)=>bind(root,'effect'+i,()=>{mode=i;show();}));
 }
 show();
}));

slides.push(meta('dna-beyond-coding','DNA has more than one kind of information','Noncoding DNA and inherited changes','pp. 173, 175–176','Lesson 3 #9, #10',['noncoding DNA','mutation','inheritance'],'The older term junk DNA is not a synonym for useless DNA. Some noncoding sequences regulate genes, produce functional RNA, or contribute to chromosome structure. A variant in a reproductive-cell lineage can pass to offspring; most ordinary body-cell variants do not.',(root,api)=>{
 let mode=0;
 function show(){
  const body=mode===0?txt(325,73,'A stretch of DNA',29,'text-anchor="middle"')+'<path d="M36 182H615" stroke="#b0c3cb" stroke-width="17"/>'+rect(49,142,146,78,'#e8bd58')+rect(238,142,180,78,'#7fb4d2')+rect(463,142,137,78,'#82c2aa')+txt(122,177,'Control',23,'text-anchor="middle"')+txt(122,205,'region',23,'text-anchor="middle"')+txt(328,177,'Protein-coding',22,'text-anchor="middle"')+txt(328,205,'sequence',23,'text-anchor="middle"')+txt(531,177,'Functional',22,'text-anchor="middle"')+txt(531,205,'RNA gene',23,'text-anchor="middle"')+txt(325,285,'Noncoding does not mean useless.',26,'text-anchor="middle"'):rect(30,53,282,248,'#edf3f8',18)+rect(338,53,282,248,'#e6f2e9',18)+txt(171,104,'Body-cell variant',25,'text-anchor="middle"')+txt(479,104,'Egg/sperm lineage',24,'text-anchor="middle"')+'<circle cx="170" cy="166" r="39" fill="#94b8d3"/><circle cx="170" cy="166" r="13" fill="#d98677"/><circle cx="479" cy="166" r="39" fill="#92c6ab"/><circle cx="479" cy="166" r="13" fill="#d98677"/>'+txt(171,244,'Usually not inherited',23,'text-anchor="middle"')+txt(479,244,'Can pass to offspring',23,'text-anchor="middle"');
  shell(root,svg(body,mode===0?'Coding and noncoding DNA regions':'Body-cell and reproductive-cell variants'),mode===0?'Some noncoding DNA regulates gene activity or produces functional RNA. Scientists are still studying the functions of other regions.':'A mutation in a reproductive-cell lineage can be passed to offspring. Most mutations in ordinary body cells are not.',mode===0?[['Noncoding DNA','Does not directly encode a protein sequence.'],['Function matters','Some regions control genes, make RNA, or help chromosome structure.']]:[['Can be inherited','A variant can reach an egg or sperm.'],['Usually not inherited','A change stays in an ordinary body-cell lineage.']],b('Noncoding DNA','noncoding',mode===0)+b('Inherited changes','inherit',mode===1));
  bind(root,'noncoding',()=>{mode=0;show();});bind(root,'inherit',()=>{mode=1;show();});
 }
 show();
}));

slides.push(meta('dna-gene-functions','Genes, proteins, and genetic disorders','A changed gene can affect cell function','p. 176','Lesson 3 #9, #10',['gene','protein','genetic disorder'],'Use the chapter examples to connect genes, proteins, and cell processes. PKU involves PAH and phenylalanine processing; cystic fibrosis involves CFTR and ion transport. Williams syndrome usually involves deletion of multiple genes, including ELN. Some BRCA1 or BRCA2 variants increase cancer risk; a variant does not guarantee cancer.',(root,api)=>{
 let mode=0;const cases=[['PAH · PKU','A PAH variant can affect the enzyme that helps process phenylalanine.','Phenylalanine may build up.','Enzyme function'],['CFTR · cystic fibrosis','CFTR variants can affect ion transport across cell membranes.','Changes in salt and water movement can lead to thick mucus.','Ion transport'],['Williams syndrome','A chromosome 7 deletion usually removes multiple genes, including ELN.','ELN provides instructions for elastin, a stretchy protein.','Multiple genes'],['BRCA1 / BRCA2','Some variants affect proteins that help repair DNA.','Cancer risk can increase; cancer is not guaranteed.','DNA repair']];
 function show(){
  const [name,a,c,job]=cases[mode];let body=txt(325,59,name,28,'text-anchor="middle"')+rect(30,125,170,105,'#dcd2ec',17)+txt(115,187,'Gene',28,'text-anchor="middle"')+arrow(210,176,245,176)+rect(257,125,170,105,'#ecd08a',17)+txt(342,187,'Protein',28,'text-anchor="middle"')+arrow(439,176,474,176)+rect(486,125,140,105,'#add3c3',17)+txt(556,168,'Cell',27,'text-anchor="middle"')+txt(556,200,'function',24,'text-anchor="middle"');
  shell(root,svg(body,'Gene to protein to cell function for '+name),a,[['Cell connection',c],['Protein or gene role',job]],cases.map(([n],i)=>b(i===0?'PKU':i===1?'CFTR':i===2?'Williams':'BRCA','case'+i,i===mode)).join(''));
  cases.forEach((_,i)=>bind(root,'case'+i,()=>{mode=i;show();}));
 }
 show();
}));

slides.push(meta('dna-process-review','Three processes, three jobs','Compare replication, transcription, and translation','pp. 172–174; review p. 177','Lesson 3 #1, #7, #8',['replication','transcription','translation'],'Replication copies DNA to DNA. Transcription makes RNA using DNA as a template. Translation uses mRNA codons at a ribosome to assemble an amino-acid chain. In this eukaryotic-cell model, nuclear DNA is transcribed in the nucleus and translation occurs at ribosomes in the cytoplasm.',(root,api)=>{
 let showNames=false;
 function show(){
  let body='';
  const rows=[['DNA','DNA','Replication'],['DNA','RNA','Transcription'],['mRNA','Protein','Translation']];
  rows.forEach(([a,c,name],i)=>{const yy=36+i*107;body+=rect(32,yy,150,70,i===2?'#dcefe6':'#dce9f5',13)+txt(107,yy+44,a,28,'text-anchor="middle"')+arrow(200,yy+35,420,yy+35)+rect(441,yy,177,70,i===0?'#dce9f5':i===1?'#dcefe6':'#efd498',13)+txt(529,yy+44,c,28,'text-anchor="middle"')+txt(310,yy+25,showNames?name:'Which process?',20,'text-anchor="middle"');});
  shell(root,svg(body,'DNA to DNA, DNA to RNA, and mRNA to protein'),'Ask: What is copied or built in each process? Then reveal the process names.',[['Replication','DNA is copied before cell division.'],['Transcription → translation','DNA instructions reach mRNA, then an amino-acid chain.']],b(showNames?'Hide process names':'Reveal process names','reveal',true));
  bind(root,'reveal',()=>{showNames=!showNames;show();});
 }
 show();
}));

export {slides};
