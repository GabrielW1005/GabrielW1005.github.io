// The three loci in each invented plant independently control visible structures in its portrait.
(() => {
  'use strict';
  const trait = (name, letter, dominant, recessive) => ({name, letter, dominant, recessive});
  const species = {
    starvine: {name:'Constellation Vine', kind:'plant', traits:[
      trait('Flower shape','S','star-shaped flowers','round-petaled flowers'),
      trait('Flower color','G','gold flowers','violet flowers'),
      trait('Leaf shape','H','heart-shaped leaves','arrowhead leaves')]},
    lanternpod: {name:'Lanternpod Shrub', kind:'plant', traits:[
      trait('Fruit shape','L','lantern-shaped pods','crescent-shaped pods'),
      trait('Pod color','A','amber pods','blue pods'),
      trait('Leaf pattern','M','cream-edged leaves','solid green leaves')]},
    frostcrown: {name:'Frostcrown Tree', kind:'plant', traits:[
      trait('Trunk form','T','twin trunks','single trunk'),
      trait('Foliage color','F','frost-blue foliage','copper foliage'),
      trait('Flower form','P','pompom flowers','star flowers')]}
  };
  const ink = '#334547';
  const grad = (id, a, b, c) => '<linearGradient id="'+id+'" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="'+a+'"/><stop offset=".54" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
  const fill = id => 'url(#'+id+')';
  const path = (d, color, width=2, edge=ink) => '<path d="'+d+'" fill="'+color+'" stroke="'+edge+'" stroke-width="'+width+'"/>';
  const line = (d, color, width=1.5) => path(d,'none',width,color);
  const group = (x,y,rotation,scale,body) => '<g transform="translate('+x+' '+y+') rotate('+rotation+') scale('+scale+')">'+body+'</g>';
  const dot = (x,y,r,color) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="none"/>';
  const ground = (x,y,rx) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="6" fill="#728477" stroke="none" opacity=".18"/>';

  function starvine(id, dominant) {
    const [pointed, golden, heart] = dominant;
    const leafPaint = fill(id+'leaf'), flowerPaint = fill(id+'bloom');
    const defs = grad(id+'leaf','#a6dfb4','#54a594','#367980') +
      (golden ? grad(id+'bloom','#fff6a8','#ffd257','#e99838') : grad(id+'bloom','#f3d7ff','#bf90e9','#8556bc'));
    function leaf(x,y,angle,size) {
      const shape = heart
        ? 'M0 0 C-12-9-6-21 7-21 21-23 36-6 52 0 33 8 22 22 7 21-7 21-12 8 0 0Z'
        : 'M0 0-9-17 13-11 54 0 13 12-9 17Z';
      return group(x,y,angle,size,path(shape,leafPaint,2.1,'#325b59')+
        line('M0 0Q22-2 46 0 M10 0 10-9 M17 0 21-9 M15 0 17 8 M23 0 29 6','#347e74',1.5));
    }
    function flower(x,y,angle,size) {
      const shape = pointed
        ? 'M-6-1 Q-9-10 0-27 2-22 6-14 9-6 5 0Z'
        : 'M-6 0 C-13-7-13-18-6-22 0-26 9-23 11-17 13-10 7-2 4 1Z';
      let body='';
      for (let i=0;i<5;i++) body+='<g transform="rotate('+i*72+')">'+path(shape,flowerPaint,1.8,golden?'#95652e':'#71468e')+
        line('M0-5Q-2-13 0-19',golden?'#fff0a2':'#e7c6ff',1.8)+'</g>';
      body+='<circle r="6.2" fill="#bf783b" stroke="#80542d" stroke-width="1.3"/>'+dot(0,0,3.9,'#ffe091')+
        dot(-2,-1,1.1,'#fff5cc')+dot(1.9,1.5,.9,'#b4793c');
      return group(x,y,angle,size,body);
    }
    const stems='M138 217C150 198 172 199 171 177S130 153 117 140C96 117 132 106 162 101S213 81 206 65C201 55 180 51 164 46 M162 101C164 83 161 71 150 59 M113 133C97 130 88 117 80 101 M171 177C195 171 209 157 223 148 M145 191C130 191 108 187 96 180 M206 65Q223 62 235 57 M170 103Q177 118 184 130';
    return '<defs>'+defs+'</defs>'+ground(142,222,40)+
      line('M169 183C197 197 227 180 227 169C227 159 215 161 217 168C218 172 223 171 222 168 M160 102C146 98 142 84 131 80C119 77 111 84 115 91C118 96 126 92 123 88 M205 73C228 91 255 91 261 80C266 70 254 65 251 71Q249 76 255 76','#538d82',2.8)+
      line(stems,'#355650',7)+line(stems,'#7eae88',3.3)+
      path('M136 214Q136 220 128 223Q143 221 151 222L143 216L148 207Z','#668b72',1.3)+
      leaf(118,143,144,.92)+leaf(141,155,-49,.72)+leaf(152,191,158,.88)+
      leaf(202,160,-29,.9)+leaf(155,86,-136,.79)+leaf(199,77,24,.82)+
      leaf(111,124,-105,.61)+leaf(98,181,-146,.58)+
      flower(151,44,-9,1.03)+flower(235,52,11,.9)+flower(77,98,-18,.87)+flower(184,130,12,.82);
  }

  function lanternpod(id, dominant) {
    const [lantern, amber, edged] = dominant;
    const podPaint=fill(id+'pod'), leafPaint=fill(id+'leaf');
    const defs=grad(id+'leaf','#b4d695','#729b60','#3f6957')+
      (amber?grad(id+'pod','#fff29b','#ffbb46','#d66630'):grad(id+'pod','#c5faff','#65bbea','#426bb4'));
    function leaf(x,y,angle,size) {
      const outer='M0 0Q6-12 17-11L18-14 23-11 27-13 30-9 35-10 37-6 47 0Q38 2 35 7L30 7 26 12 23 10 18 13 16 10Q8 11 0 0Z';
      const inner='M3 0Q12-9 19-8L21-10 26-7 29-8 33-4 39-1 34 3 29 4 25 8 23 7 17 9 15 7Q10 8 3 0Z';
      return group(x,y,angle,size,path(outer,edged?'#f7ebbe':leafPaint,1.9,'#455d47')+
        (edged?path(inner,leafPaint,0,'none'):'')+line('M2 0Q19-2 38 0 M9 0 14-6 M17 0 22 5','#557955',1.4));
    }
    function fruit(x,y,angle,size) {
      const outline=amber?'#8e572f':'#36547f', highlight=amber?'#ffe890':'#c4effb', shadow=amber?'#bb7634':'#497daa';
      let body;
      if(lantern){
        body=path('M0 0C-5 4-17 10-18 23-18 36-8 41 0 50 7 42 18 36 18 23 17 9 6 4 0 0Z',podPaint,2.4,outline)+
          line('M-1 3C-12 13-13 29-2 44 M1 2C13 15 13 29 2 44 M0 5Q-4 23 0 45',shadow,1.7)+
          line('M-7 12Q-12 19-10 25',highlight,2.7);
      }else{
        body=path('M0 0C-12 3-22 11-24 23-27 40-13 49 0 48 12 47 21 38 23 27 15 35 6 38-2 32-9 27-6 17 1 9Q4 5 0 0Z',podPaint,2.4,outline)+
          line('M-3 7C-24 20-22 40-6 43Q8 46 16 38',shadow,1.8)+
          line('M-7 12Q-15 17-16 23',highlight,2.8);
      }
      body+=path('M-1-5Q-6-8-10-6L-7-1-14 3Q-6 4-1 2L3 8 5 2 12 4 7-2 9-6 2-4Z','#779765',1.45,'#475b45');
      return group(x,y,angle,size,body);
    }
    function floret(x,y,size){
      let petals='';
      for(let i=0;i<5;i++)petals+='<ellipse transform="rotate('+i*72+')" cx="0" cy="-5" rx="3.6" ry="5.7" fill="#fff1c8" stroke="#8c8060" stroke-width="1"/>';
      return group(x,y,0,size,petals+dot(0,0,3.7,'#df9d47'));
    }
    const twigs='M151 213Q136 177 104 153T72 117Q60 109 52 113 M151 211Q152 169 138 144T113 109Q103 103 89 103 M157 204Q167 163 184 143T217 103Q221 93 220 83 M155 211Q179 183 207 171T251 128Q259 124 264 125 M150 196Q153 149 154 119Q145 91 163 68 M156 163Q180 145 204 143 M133 175Q103 167 88 162';
    const leaves=[[72,119,-145,.8],[83,133,164,.9],[99,148,-72,.85],[119,157,156,.73],[115,112,-149,.96],[130,127,-88,.84],[152,111,-155,.85],[154,108,-48,.91],[157,78,-150,.83],[163,69,-58,.72],[177,144,-93,.9],[199,127,-113,.9],[213,106,-45,.98],[216,107,-123,.73],[235,150,-32,.88],[248,132,-86,.71],[198,176,27,.81],[112,168,143,.7]];
    return '<defs>'+defs+'</defs>'+ground(151,218,62)+line(twigs,'#645a41',7)+line(twigs,'#a48c58',3.1)+
      path('M144 190Q148 206 140 215L127 220Q143 218 150 219L157 216 170 220 162 212 158 191Z','#8d7956',1.8,'#625d49')+
      leaves.map(v=>leaf(...v)).join('')+
      fruit(52,112,4,.82)+fruit(92,103,-8,.82)+fruit(166,65,-6,.83)+fruit(215,86,9,.84)+
      fruit(265,126,-5,.82)+fruit(203,144,-4,1)+fruit(88,163,-7,.85)+
      floret(129,94,.95)+floret(237,116,.88)+floret(141,141,.75);
  }

  function frostcrown(id, dominant) {
    const [twin, frost, pompoms]=dominant;
    const canopy=fill(id+'canopy'), bark=fill(id+'bark');
    const defs=grad(id+'bark','#edd7b2','#a68a74','#65596a')+
      (frost?grad(id+'canopy','#d0f3ec','#87c8cf','#609cae'):grad(id+'canopy','#f9cd95','#da945e','#af6a53'));
    const edge=frost?'#517b88':'#956248', veins=frost?'#71aab2':'#bd805d', glint=frost?'#dbf3ed':'#ffddb0';
    const cloud='M-41 7Q-55-3-48-15-43-24-33-24-34-37-22-42-12-46-5-40 3-51 15-48 26-46 27-35 42-40 48-28 52-22 47-14 62-8 57 4 53 15 42 16 38 28 23 26 11 36 0 28-10 37-23 28-36 29-41 18-46 16-41 7Z';
    function foliage(x,y,sx,sy){
      return '<g transform="translate('+x+' '+y+') scale('+sx+' '+sy+')">'+path(cloud,canopy,2.4,edge)+
        line('M-33-23Q-25-23-22-30 M-4-36Q4-42 13-37 M28-31Q35-34 39-28',glint,2.3)+
        line('M-30 6Q-27-1-19-1 M-15 19Q-6 20-1 12 M12 13Q18 5 25 8 M36 0Q43-5 46-2',veins,1.8)+'</g>';
    }
    function bloom(x,y,angle,scale){
      let flower='';
      if(pompoms){
        flower=path('M-9 4Q-15 0-11-5-12-10-6-11-3-16 2-12 8-15 10-9 16-6 12 0 15 6 8 8 7 14 1 11-5 15-8 9-14 9-9 4Z','#f09cab',1.65,'#975e71')+
          dot(-5,-5,3.2,'#ffcecb')+dot(2,-7,3,'#fcd0cb')+dot(-1,0,3.3,'#f7aec0')+dot(5,2,2.8,'#ffe1ce')+
          line('M-8 2Q-6 5-3 4 M3 7Q6 8 8 5','#c3758c',1.5);
      }else{
        flower=path('M0-15 4-5 15-5 7 2 10 13 0 7-11 13-7 2-15-5-4-5Z','#ffd3cf',1.75,'#9e607a')+
          line('M0-10 0-3 M10-3 4-1 M5 8 2 4 M-6 8-2 3 M-10-3-4-1','#e18ea5',1.4)+
          '<circle r="3" fill="#d57b5a" stroke="#aa614c" stroke-width=".8"/>';
      }
      return group(x,y,angle,scale,flower);
    }
    let trunk;
    if(twin){
      trunk=path('M125 222Q135 214 133 195L130 160Q128 139 108 126L91 114Q112 120 128 130L119 107 128 112 143 138Q149 156 148 174L150 203Q151 216 160 221L148 220 139 224Z',bark,2.7,'#68575b')+
        path('M166 222Q175 213 175 197L177 159Q178 144 190 131L209 113 217 110Q202 128 194 139 210 130 224 131 203 140 195 150 189 161 189 177L188 204Q186 216 201 223L188 220 179 224Z',bark,2.7,'#68575b')+
        line('M140 209Q144 181 137 151 M183 207Q185 182 184 166','#796973',2);
    }else{
      trunk=path('M130 223Q145 213 147 200L146 163Q146 146 127 134L104 121 102 115Q124 123 140 132L131 112 137 110Q151 137 159 139 167 140 179 123L193 112 199 112Q180 134 176 146 187 135 202 132L215 130Q190 143 178 156 173 164 173 182L174 202Q175 218 192 224L173 221 160 224 152 220Z',bark,2.7,'#68575b')+
        line('M152 208Q159 185 153 158 M161 218Q168 206 166 191 M141 139Q151 143 153 153','#7d6870',2.1);
    }
    return '<defs>'+defs+'</defs>'+ground(161,222,53)+
      foliage(95,113,.87,.73)+foliage(229,110,.82,.75)+foliage(166,75,1.1,.87)+
      trunk+foliage(118,91,.94,.78)+foliage(204,88,.94,.78)+foliage(163,64,.92,.83)+
      foliage(158,115,.83,.59)+
      [[83,103,-16,.78],[110,74,8,.84],[137,110,-13,.72],[157,47,5,.8],[187,80,17,.78],
       [221,97,-12,.85],[245,118,16,.66],[169,120,7,.73]].map(v=>bloom(...v)).join('');
  }
  window.MythicPlants = {species,drawings:{starvine,lanternpod,frostcrown}};
})();
