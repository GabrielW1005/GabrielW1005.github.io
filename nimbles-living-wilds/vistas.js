// Small illustrated habitat windows. All sketch coordinates share a 180 x 132 canvas.
const scenes=[
 // Sky, horizon, mountain haze, distant land, midground, near bank, foliage, water, sun.
 ['#48baf5','#ffefad','#a4d8c4','#62af84','#bbde62','#73b748','#22634f','#57cfd6',112,34],
 ['#6cb7cc','#fff1ae','#96c5ad','#589885','#7db263','#437961','#17484a','#62bcb1',85,35],
 ['#498fb1','#ffe6a0','#80adb1','#4d9197','#286c6b','#245857','#123a40','#59abc1',117,44],
 ['#509eda','#fcf0bf','#80a7c2','#517c9b','#77b89c','#849f53','#345950','#7ab3cf',42,28],
 ['#ef7958','#ffdd83','#d78456','#af5142','#e0944e','#bd663d','#56343b','#68bfc1',106,37],
 ['#41b7db','#fff9bc','#81c9c0','#499c7e','#90c55e','#409060','#175148','#49b8d1',117,32],
 ['#6194d8','#ffece0','#a5c0de','#759bcf','#effaff','#bddef3','#284972','#8bcfef',65,28],
 ['#b3434a','#ffbc52','#d75f38','#8e3537','#6a3541','#47283b','#2c2135','#ff9237',125,50],
 ['#141c49','#447b93','#29567b','#24627d','#175869','#103e4d','#082839','#31a4ac',95,31],
 ['#6ba3c0','#ffe9a6','#a2b1ab','#588283','#abbd6e','#518972','#1d5254','#52b7be',100,23],
 ['#47c8e8','#fff4a9','#9bd2aa','#5caa66','#bfda50','#63a241','#255635','#7bc7c8',82,35],
 ['#142042','#5086ae','#31618e','#344f80','#2b3c65','#203054','#111b3a','#57c7e5',94,45],
 ['#ed7754','#ffde73','#da8547','#af5734','#e2ab3d','#b56c2d','#502d2c','#e89439',113,56]
];
const path=(fill,d,extra='')=>'<path fill="'+fill+'" d="'+d+'" '+extra+'/>';
const line=(fill,width,d)=>path('none',d,'stroke="'+fill+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"');
const dot=(fill,x,y,r,w=r)=>'<ellipse fill="'+fill+'" cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+w+'"/>';
const group=(x,y,k,body)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+body+'</g>';
const many=(n,build)=>Array.from({length:n},(_,i)=>build(i)).join('');
const fade=(id,a,b)=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
const cloud=path('#fffdeaac','M-30 0 Q-27 -6 -19 -5 Q-12 -16 -3 -9 Q4 -21 15 -8 Q19 -9 22 -4 Q29 -4 32 0 Z');
const birds=line('#224159',2,'M0 0 Q5 0 7 4 Q9 -1 14 -1 M16 -6 Q19 -6 21 -4 Q23 -7 26 -7');
function fir(x,y,k,col,top,snow=false){
  return group(x,y,k,path(col,'M-2 0 L-2 -12 L-16 -10 L-9 -23 L-14 -21 L-6 -36 L-10 -34 L0 -57 L10 -33 L6 -35 L14 -21 L9 -23 L17 -10 L2 -12 L2 0Z')+
    path(top,'M0 -57 L-10 -34 L-3 -37 L1 -34 L-3 -25 L-9 -29 L-14 -21 L-5 -24 L-6 -19 L-10 -20 L-16 -10 L-1 -16Z')+
    (snow?path('#f4ffff','M0 -58 L-8 -40 L-3 -44 L1 -41 L6 -42Z M-8 -32 L-13 -23 L-4 -28 L3 -25 L11 -26 L8 -32 L3 -30 L0 -33Z M-11 -20 L-16 -12 L-5 -16 L2 -13 L13 -15 L10 -19 L2 -17 L-5 -20Z'):''));
}
function tree(x,y,k,a,b,fruit=false,flat=false){
  return group(x,y,k,path('#573429','M-6 1 Q0 -13 -7 -36 L-21 -50 L-5 -42 L-2 -51 L4 -29 L17 -44 L7 -25 L5 0Z')+
    '<g transform="translate(0 -48) scale('+(flat?'1.45 .39':'1 1')+')">'+
    dot(a,-15,0,21,17)+dot(a,15,1,20,18)+dot(a,1,-8,25,30)+
    dot(b,-15,-9,20,15)+dot(b,12,-12,15,14)+dot(b,0,-22,18,16)+
    path('#ffffaa66','M-31 -11 Q-30 -23 -17 -24 Q-11 -38 4 -37 Q-11 -29 -9 -22 L-18 -17 Q-23 -19 -31 -11')+
    (fruit?many(8,i=>{
      const [x,y]=[[-20,-8],[-5,-13],[11,-22],[-7,-28],[20,-5],[6,5],[-13,8],[29,4]][i];
      return dot('#9d3525',x,y+1,4.2)+dot('#fc5131',x,y,3.7)+dot('#fff299',x-1,y-1,1.2);
    }):'')+'</g>');
}
function palms(x,y,k,col,tip){
 return group(x,y,k,path('#614039','M-6 1 Q-4 -40 9 -56 Q1 -30 3 0 Z')+
 many(6,i=>'<g transform="translate(8 -54) rotate('+[-72,-46,0,50,90,134][i]+')">'+
 path(i%2?tip:col,'M0 0 Q10 -30 36 -15 Q25 -17 21 -9 L20 -12 L16 -7 L14 -9 Q8 -9 0 0')+'</g>'));
}
function crystal(x,y,k,col,rotation){
 return group(x,y,k,'<g transform="rotate('+rotation+')">'+path(col,'M-7 0 L-8 -32 L-1 -47 L8 -32 L6 0Z')+
 path('#d6ffff86','M-1 -47 L1 -30 L-7 -32Z M1 -30 L1 0 L7 -1 L8 -32Z')+path('#fff','M-1 -47 L-6 -32 L-4 -31Z')+'</g>');
}
function leaves(x,y,k,col,light){
 return group(x,y,k,path(col,'M0 2 Q-19 0 -29 -26 Q-12 -23 -4 -10 Q-12 -30 1 -43 Q10 -27 5 -8 Q16 -25 29 -27 Q20 -4 0 2')+
  path(light,'M0 0 L-24 -23 Q-9 -18 0 0 L1 -40 Q9 -23 0 0 L26 -25 Q24 -14 0 0'));
}
let serial=0;
export function vista(level=0){
 const i=scenes[level]?Number(level):0;
 const [sky,horizon,haze,far,grass,bank,ink,water,sx,sy]=scenes[i];
 const id='nimble-vista-'+(++serial)+'-',fill=k=>'url(#'+id+k+')';
 const night=i===8||i===11,hot=i===4||i===7||i===12;
 let picture='<defs>'+fade(id+'s',sky,horizon)+fade(id+'w','#bff9ea',water)+fade(id+'g',grass,bank)+'</defs>'+
 path(fill('s'),'M0 0H180V132H0Z');
 if(night)picture+=many(18,j=>dot('#effffcbf',j*71%180,j*33%62,j%2?.8:1.15));
 if(i!==11)picture+=dot('#fff09b33',sx,sy,hot?33:25)+dot(night?'#eaffef':hot?'#fff5a9':'#fffde0',sx,sy,hot?20:14);
 if(!night)picture+=group(sx>90?29:136,25,.74,cloud)+group(sx>90?158:21,47,.52,cloud);
 picture+=path(haze,'M0 53 L20 43 L29 51 L61 34 L69 44 L79 42 L104 62 L135 43 L157 50 L180 29 V132H0Z');
 if([2,3,6,9].includes(i)){
   picture+=path(far,'M0 75 L24 47 L36 56 L67 24 L79 37 L90 42 L102 55 L128 21 L159 61 L165 56 L180 79V132H0Z')+
    path('#fffef2','M49 43 L67 24 L87 42 L73 37 L72 45 L64 38 L60 45 L57 41 Z M109 46 L128 21 L147 46 L133 38 L133 43 L126 34 L122 45 L119 39Z')+
    path('#203c6b40','M67 24 L102 55 L128 21 L98 80 L73 56 L62 59 L75 46 Z M128 21 L160 61 L140 56 Z');
 }else if(i===4){
   picture+=path(far,'M0 56 L19 50 L25 27 L51 27 L55 50 L71 66 L119 68 L133 49 L142 46 L147 28 L167 28 L170 62 L180 63V132H0Z')+
    path('#df6d34','M28 28H48L49 32H37L33 53L21 57Z M147 29H166L154 32L152 48L143 49Z');
 }else if(i===7){
   picture+=path(far,'M0 60 L26 52 L52 26 L75 26 L113 65 L144 70 L180 42V132H0Z')+
    path('#ff9b31','M35 44 L52 26 L75 26 L100 52 L72 34 L78 57 L62 34 L56 53 L54 32Z')+
    dot('#77374799',53,16,16,8)+dot('#78334488',36,7,22,9);
 }else picture+=path(far,'M0 47 Q31 45 61 66 Q77 70 95 67 Q132 46 180 57V132H0Z');
 if(!night&&i!==7)picture+=group(sx>90?59:i===1?112:98,i===3?17:28,.84,birds);
 const conifer=[2,6,9].includes(i);
 if(conifer)picture+=many(16,j=>fir(j*13-4,86,.42+(j*7%11)/35,bank,far,i===6));
 picture+=path(fill('g'),'M0 72 Q32 59 74 76 Q100 81 138 68 Q162 63 180 68V132H0Z');
 if(i===1||i===5||i===11){
   picture+=path(fill('w'),'M0 78 Q41 72 87 77 Q149 72 180 78V132H0Z');
   picture+=many(15,n=>dot('#feffdda5',n*43%180,80+n*13%39,3+n%5,.8));
 }else if(i===7){
   picture+=path('#ff6022','M84 77 Q50 84 102 96 L66 119 L88 121 L118 94 Q58 83 84 77');
   picture+=line('#ffe928',3,'M77 83 Q78 88 109 95 L87 111');
 }else if(!hot){
   picture+=path(i===6?'#86bee9':fill('w'),'M93 77 Q129 79 95 86 Q48 94 113 101 L146 120 L109 133 L0 132 L86 116 Q114 108 59 102 Q21 91 84 85 Q120 79 93 77');
   picture+=path('#faffeaac','M56 93 L79 90 L68 94 L85 96 L64 96 Z M89 109 L114 111 L90 116 L100 112 Z');
 }
 picture+=path(bank,'M0 82 Q43 86 54 107 L94 132H0Z M180 80 Q148 78 122 108 L96 132H180Z');
 if(i===0||i===10){
   picture+=tree(32,98,i===10?1.32:1,'#287143','#62ab32',i===10)+tree(159,85,i===10?1.02:.63,'#387b3e','#8abf2f',i===10);
   if(i===10)picture+=tree(130,83,.66,'#377238','#65ad41',true);
 }
 if(i===1||i===5||i===8){
   if(i!==1)picture+=palms(15,91,1.36,ink,bank)+palms(140,78,.79,ink,far);
   picture+=many(8,j=>{
     const x=j<4?6+j*10:142+(j-4)*11,y=107+j*3%13;
     return group(x,y,.48+j*7%9*.075,line(ink,2,'M0 0 Q-6 -25 -3 -48')+line('#914c32',5,'M-3 -48 L-3 -58')+path(ink,'M-3 1 L-16 -40 L-3 -15 L7 -43 L3 0'));
   });
   if(i===1)picture+=many(3,j=>dot('#2e7964',59+j*24,99+j*17%22,13,3)+dot('#ffaab3',59+j*24,96+j*17%22,4,2.8));
   if(i===5)picture+=path('#97c653','M40 87 Q57 76 82 83 L99 86Z')+palms(66,84,.55,ink,bank);
 }
 if(conifer)picture+=fir(14,111,i===2?1.95:1.46,ink,bank,i===6)+fir(43,97,1.17,ink,i===6?far:'#398366',i===6)+fir(161,114,i===9?.85:1.54,ink,i===6?far:'#377a66',i===6);
 if(i===9)picture+=tree(130,98,.8,'#b14529','#ff9e26');
 if(i===3)picture+=path('#52717b','M0 80L11 65L47 71L52 92L68 112L0 119Z')+path('#8fa779','M0 80L11 65L47 71L32 77L15 76Z')+line('#fffcefdb',2.5,'M65 61 Q78 59 96 59 Q106 54 99 52 M83 66 H118 M31 49 H64');
 if(i===4)picture+=many(2,j=>group(j?149:28,j?100:107,j?.63:1,line('#426442',10,'M0 0V-59 M0 -31 Q-15 -29 -15 -39 V-44 M0 -20 Q17 -19 17 -31 V-38')+line('#9db150',2,'M-2 -4V-59 M4 -17 Q19 -18 19 -33')+dot('#ed5263',-1,-64,5,3)));
 if(i===7||i===3)picture+=path(ink,'M181 66 L150 74 L144 92 L117 98 L98 132 L180 132Z')+path(bank,'M149 76 L165 87 L155 107 L142 85Z M120 97 L147 95 L128 111Z');
 if(i===11){
    picture+=path(ink,'M0 0H180V87L165 60L158 81L139 30L133 48L124 20L109 23L98 7L79 14L66 38L57 23L38 62L32 43L0 97Z')+
    crystal(38,113,1.25,'#2198d1',-18)+crystal(38,111,.89,'#30ddc9',23)+crystal(154,98,1.26,'#47d6eb',13)+crystal(140,103,.7,'#787cff',-13);
 }
 if(i===12)picture+=tree(41,100,1.14,ink,'#72532c',false,true)+tree(152,88,.61,ink,'#88672e',false,true);
 picture+=path(ink,'M0 106 Q30 99 67 132H0Z M180 89 Q171 109 124 132H180Z');
 if(i===8||i===10||i===11||i===5)picture+=leaves(22,133,1.2,ink,bank)+leaves(162,134,1.2,ink,bank);
 if(i===8)picture+=path(ink,'M0 0H180V73L149 33L153 48L122 14L78 6L26 23L0 73Z')+many(14,j=>dot('#d9ff8d',j*37%164+4,26+j*11%84,1.6));
 if(i===0||i===10||i===3)picture+=many(14,j=>{
   const x=j<7?6+8*j:124+8*(j-7),y=106+j*13%23;
   return line('#416b3e',2,'M'+x+' '+(y+14)+'v-15')+dot(j%3===0?'#ffd13f':j%3===1?'#ff7d58':'#fffcd9',x,y,3.6)+dot('#ffad23',x,y,1.6);
 });
 if(i===11)picture+=many(4,j=>group(j<2?21+j*19:103+j*15,130-j%2*7,.66+j%2*.28,line('#86e8ff',4,'M0 0 L0 -13')+path(j%2?'#ffc055':'#7af8ed','M-11 -11 Q0 -31 11 -11 Q1 -7 -11 -11')));
 if(i===6)picture+=path('#faffff','M0 102 Q35 99 88 132H0Z M111 132Q157 96 180 104V132Z')+many(24,j=>dot('#faffff',j*47%180,j*17%120,1.4));
 if(hot||i===2||i===9)picture+=leaves(18,138,.9,ink,hot?'#d78a2c':bank)+leaves(160,142,.72,ink,hot?'#e19a36':bank);
 return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="0 0 180 132" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">'+picture+'</svg>';
}
