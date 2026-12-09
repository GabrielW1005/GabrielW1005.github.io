// Flower portraits share the animal atlas's 320 × 240 coordinate system.
(() => {
  'use strict';

  const trait = (name, letter, dominant, recessive) => ({name, letter, dominant, recessive});
  const species = {
    moonbell:{name:'Moonbell Lanternflower', kind:'plant', traits:[
      trait('Bell color', 'V', 'violet bells', 'golden bells'),
      trait('Flower number', 'B', 'three bells', 'one bell'),
      trait('Leaf shape', 'H', 'heart-shaped leaves', 'ribbon leaves')
    ]},
    sunpinwheel:{name:'Sunwheel Aster', kind:'plant', traits:[
      trait('Petal shape', 'R', 'curved ray petals', 'spoon-tipped petals'),
      trait('Center color', 'C', 'gold center', 'plum center'),
      trait('Leaf markings', 'S', 'striped leaves', 'plain leaves')
    ]},
    glassorchid:{name:'Prismglass Orchid', kind:'plant', traits:[
      trait('Petal color', 'P', 'rose petals', 'aqua petals'),
      trait('Petal markings', 'D', 'spotted petals', 'unspotted petals'),
      trait('Lip shape', 'L', 'forked lip', 'rounded lip')
    ]}
  };

  const path = (d, fill) => '<path d="'+d+'" fill="'+fill+'"/>';
  const line = (d, color, width) => '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
  const group = (transform, drawing) => '<g transform="'+transform+'">'+drawing+'</g>';
  const circle = (x, y, r, fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="none"/>';
  const ref = id => 'url(#'+id+')';
  function gradient(id, light, middle, dark) {
    return '<linearGradient id="'+id+'" x1="0%" y1="0%" x2="85%" y2="100%"><stop stop-color="'+light+'"/><stop offset="52%" stop-color="'+middle+'"/><stop offset="100%" stop-color="'+dark+'"/></linearGradient>';
  }
  function stem(d) {
    return line(d, '#344b42', 7) + line(d, '#72a271', 3.4);
  }
  function ground(x, width) {
    return '<ellipse cx="'+x+'" cy="224" rx="'+width+'" ry="6" fill="#806f55" opacity=".18" stroke="none"/>';
  }

  function moonbell(id, [violet, three, heart]) {
    const petal = violet ? ['#eed5fb','#af73d7','#695496'] : ['#fff3a8','#f6bb43','#cf802e'];
    const rim = violet ? '#60427e' : '#9d5724';
    const petalFill = ref(id+'bell'), leafFill = ref(id+'leaf');
    function flower(x, y, size, tilt) {
      const body = path('M-4 2 C-18 5-25 21-25 35 Q-25 45-39 53 Q-34 61-24 60 Q-16 68-7 63 Q0 70 8 63 Q19 67 25 59 Q34 60 39 52 Q26 44 25 32 C23 13 14 4 4 2Z', petalFill);
      const folds = line('M-8 9 Q-17 23-15 38 Q-15 48-24 57 M9 9 Q17 22 16 36 Q16 46 24 56', rim, 1.8) +
        line('M-3 10 Q-9 26-7 39 M-7 45 L-9 50', petal[0], 3.2);
      const mouth = path('M-32 54 Q-16 49 0 53 Q15 48 32 53 Q25 62 12 61 Q3 66-9 61 Q-20 64-32 54Z', rim);
      const lantern = line('M0 55 L1 68', '#8b692d', 3) +
        path('M1 65 Q-3 70-3 73 Q0 79 4 75 Q8 72 1 65Z', '#ffd779');
      const calyx = path('M-12 9 Q-7 3-4 2 L-7-3 L-2-2 L1-6 L4-2 L9-3 L7 2 L13 9 Q6 8 2 5 Q-2 10-4 11 L-4 6Z', '#78a57a');
      return group('translate('+x+' '+y+') rotate('+tilt+') scale('+size+')',
        body+folds+mouth+lantern+calyx);
    }
    function leaf(mirror, turn, size) {
      const blade = heart ?
        path('M-8 0 C6-18-4-33-23-32 C-45-31-65-12-88-1 C-62 10-42 30-25 30 C-3 31 6 13-8 0Z', leafFill) +
        line('M1 1 Q-33-4-80-1 M-19-1 Q-26-15-42-18 M-34-1 Q-42 11-52 12 M-43-2 L-56-10','#52857e',2) :
        path('M1-2 C-26-26-57-31-100-47 C-67-19-38 9-1 4Z',leafFill) +
        line('M-3 1 Q-52-19-88-40','#467c76',2);
      return group('translate(146 191) scale('+mirror+' 1) rotate('+turn+') scale('+size+')', blade);
    }
    let art = '<defs>'+gradient(id+'bell',...petal)+gradient(id+'leaf','#b5ddad','#69ada0','#3d7974')+'</defs>'+ground(151,61);
    art += stem('M145 220 Q149 183 143 143 C132 89 135 42 154 27 Q171 13 181 43')+
      line('M141 215 Q142 203 136 195 M148 212 Q150 200 158 190','#537d5d',2.4);
    if (three) art += stem('M140 118 Q126 69 101 56 Q82 46 75 71')+
      stem('M141 141 Q169 102 195 74 Q224 39 239 74');
    art += heart ? leaf(1,62,.80)+leaf(-1,55,.80)+leaf(1,-5,1.1)+leaf(-1,-8,1.03) :
      leaf(1,-19,.86)+leaf(-1,-15,.91)+leaf(1,17,1)+leaf(-1,24,.84);
    if (three) art += flower(76,72,.73,12)+flower(239,74,.74,-12);
    return art + flower(180,43,1.01,-7);
  }

  function sunpinwheel(id, [curved, gold, striped]) {
    const petal = ref(id+'ray'), leafFill=ref(id+'leaf');
    function leaf(x,y,flip,angle,s) {
      const edge='M0 0 Q-11-17-27-25 L-28-29 L-36-29 Q-54-38-83-34 Q-67-21-54-12 L-46-7 L-44-8 Q-23 7 0 2Z';
      const bands = striped ?
        '<g stroke="none" fill="#ffe4a2"><path d="M-69-33 Q-62-29-57-17 L-51-13 Q-53-21-58-34Z"/><path d="M-51-33 Q-40-18-40-8 L-33-4 Q-35-21-41-31Z"/><path d="M-32-27 Q-21-13-22-2 L-16 0 Q-17-13-22-21Z"/></g>' : '';
      return group('translate('+x+' '+y+') scale('+flip+' 1) rotate('+angle+') scale('+s+')',
        path(edge,leafFill)+bands+line('M-2 0 Q-41-16-73-31','#47715c',1.8));
    }
    let art = '<defs>'+gradient(id+'ray','#fff1a9','#f7bc55','#e17a4c')+
      gradient(id+'leaf','#b3c98b','#78a474','#43765b')+
      gradient(id+'disk',...(gold?['#ffe99c','#efaa35','#bd762b']:['#bf749d','#834b80','#502f5a']))+'</defs>'+ground(157,57);
    art += stem('M145 220 Q173 185 165 153 Q158 130 165 103')+
      leaf(157,196,1,4,1.04)+leaf(165,171,-1,20,1.07)+leaf(151,209,-1,-14,.71);
    const blade=curved?
      path('M-10-12 C-17-30-13-55 7-71 Q25-83 37-83 Q27-73 24-60 C16-43 14-19 6-10Z',petal)+line('M0-17 Q0-47 23-71','#d77f43',1.8):
      path('M-6-13 Q-4-31-10-49 C-23-60-20-78-4-82 C12-86 24-74 19-61 Q16-52 8-47 Q4-35 6-14Z',petal)+line('M0-16 Q0-41-2-51 Q-13-65-6-75','#df8c48',1.8);
    let bloom='';
    for(let i=0;i<9;i++) bloom+=group('rotate('+(i*40+5)+')',blade);
    bloom += '<circle r="26" fill="'+ref(id+'disk')+'"/><circle r="21.7" fill="none" stroke="'+(gold?'#986722':'#55335d')+'" stroke-width="1.4" stroke-dasharray="2 3"/>';
    const fleck=gold?'#a77035':'#cd95b5';
    for(const [x,y] of [[-10,-12],[0,-15],[11,-10],[-16,-2],[-5,-4],[7,-2],[15,5],[-9,7],[2,9],[-2,16]])
      bloom+=circle(x,y,1.7,fleck);
    return art+group('translate(163 94) rotate(-9)',bloom);
  }

  function glassorchid(id, [rose, spotted, forked]) {
    const colors=rose?['#ffe3ed','#ed9bbf','#bb649d']:['#d7fff8','#78d9dd','#3f9da9'];
    const vein=rose?'#b86e9a':'#4898a7';
    const speck=rose?'#783563':'#285d80';
    const petals=ref(id+'petals'), leaves=ref(id+'leaves');
    const wing=path('M-1-2 C-12-30-44-56-65-43 Q-84-33-85-13 Q-91 9-69 21 Q-52 32-29 19 Q-13 13 0 4Z',petals)+
      line('M-5 3 L-30-9 L-62-34 M-30-9 L-50 11 L-70 17 M-30-9 L-65-4','#fff7ed',2.3)+
      line('M-5 1 L-30-9 L-53-11 M-30-9 L-45-33',vein,1.25)+
      (spotted?group('rotate(12 -49 -12)',[[-60,-23,4.8],[-66,-10,4],[-49,-22,3.3],[-55,-9,5],[-66,2,3.6],[-43,-7,3.4],[-52,3,4.2]].map(([x,y,r])=>circle(x,y,r,speck)).join('')):'');
    const rear = path('M0 3 Q-26-19-16-42 Q-10-60 4-66 Q18-49 17-29 Q16-15 7 1Z',petals)+
      line('M4-57 L1-23 L4-7',colors[0],2);
    const lip = forked?
      path('M-14 4 Q-27 14-29 33 Q-30 44-37 50 Q-13 48-4 32 L0 23 L5 32 Q15 48 37 50 Q31 44 29 33 Q26 12 14 4Z','#dd914c')+
      line('M-8 14 Q-15 24-22 38 M8 14 Q15 25 22 38','#ffdc85',3.2):
      path('M-13 4 Q-27 15-25 34 Q-23 52-5 55 Q13 59 22 43 Q29 26 17 10 L12 4Z','#dd914c')+
      line('M-12 17 Q-18 36-8 43 M-6 46 Q-1 49 7 45','#ffdc85',3.2);
    function bloom(x,y,s,tilt){
      return group('translate('+x+' '+y+') rotate('+tilt+') scale('+s+')',
        rear+group('rotate(-120) scale(.78 .86)',rear)+group('rotate(120) scale(.78 .86)',rear)+
        wing+group('scale(-1 1)',wing)+lip+
        path('M-10-7 Q-10-18-1-18 Q10-19 12-7 L16 4 Q12 14 0 17 Q-12 13-16 4Z','#f3c369')+
        line('M-6-5 Q-1-11 5-5 M-7 4 L-3 7 M7 3 L3 7','#9d6942',2));
    }
    const leaf=path('M0 2 Q-30 8-61-20 Q-76-35-96-50 Q-56-56-26-37 Q-8-21 0 2Z',leaves)+
      line('M-3 0 Q-43-32-85-46','#78a49d',2.6);
    let art='<defs>'+gradient(id+'petals',...colors)+gradient(id+'leaves','#a2c4ae','#699c94','#426c77')+'</defs>'+ground(150,61);
    art+=stem('M134 217 Q150 169 174 134 C196 107 214 77 207 66')+
      stem('M155 169 Q128 152 103 118')+
      group('translate(141 205) rotate(6)',leaf)+
      group('translate(141 209) scale(-1 1) rotate(-15)',leaf)+
      group('translate(140 210) scale(.66 .7) rotate(23)',leaf);
    return art+bloom(104,119,.60,-17)+bloom(203,81,1.02,10);
  }

  window.MythicFlowers = {species, drawings:{moonbell, sunpinwheel, glassorchid}};
})();
