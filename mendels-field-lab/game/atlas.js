// Illustrated phenotype atlas. Codes 0 and 1 express the dominant phenotype
// under this activity's complete-dominance model, while code 2 expresses recessive.
(() => {
  'use strict';
  const ink = '#302d40';
  const p = (d, color, extra='') => `<path d="${d}" fill="${color}" ${extra}/>`;
  const ln = (d, color=ink, width=1.7, extra='') =>
    p(d,'none',`stroke="${color}" stroke-width="${width}" ${extra}`);
  const fill = id => `url(#${id})`;
  const g = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="${a}"/><stop offset=".52" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const eye = (x,y,size,iris) => `<g transform="translate(${x} ${y}) scale(${size})">
    ${p('M-8 -1 Q-4 -8 4 -6 Q10 -4 8 2 Q2 8 -5 4Z','#fff2c5','stroke-width="1.7"')}
    <ellipse cx=".5" cy="-.7" rx="4.6" ry="5.3" fill="${iris}" stroke-width="1.3"/>
    <ellipse cx="0" cy="-1" rx="2.3" ry="3.7" fill="#242536" stroke="none"/>
    <circle cx="-1.35" cy="-2.7" r="1.5" fill="#fffcf3" stroke="none"/></g>`;
  const trait = (name, letter, dominant, recessive) => ({name, letter, dominant: dominant.toLowerCase(), recessive: recessive.toLowerCase()});
  const species = {
    drake: {name:'Sunscale Drake', traits:[
      trait('Scale color','G','Golden scales','Silver scales'),
      trait('Wing type','W','Membranous wings','Feathered wings'),
      trait('Tail tip','T','Spade-tipped tail','Pointed tail')]},
    jackalope: {name:'Bramble Jackalope', traits:[
      trait('Antler shape','B','Branched antlers','Smooth antlers'),
      trait('Ear carriage','E','Upright ears','Lop ears'),
      trait('Coat color','F','Russet fur','White fur')]},
    griffin: {name:'Cloudspire Griffin', traits:[
      trait('Crown shape','C','Crested crown','Smooth crown'),
      trait('Wing color','W','Teal wings','Amber wings'),
      trait('Tail pattern','T','Ringed tail','Plain tail')]},
    phoenix: {name:'Solstice Phoenix', traits:[
      trait('Plumage color','F','Scarlet plumage','Violet plumage'),
      trait('Crown','C','Tall crest','Smooth crown'),
      trait('Tail shape','T','Forked tail','Fan tail')]},
    kelpie: {name:'Tidepool Kelpie', traits:[
      trait('Mane','M','Kelp mane','Silky mane'),
      trait('Forehead','H','Horned forehead','Plain forehead'),
      trait('Coat color','F','Teal coat','Slate coat')]},
    kitsune: {name:'Lantern Kitsune', traits:[
      trait('Tail number','T','Three tails','One tail'),
      trait('Coat color','F','Russet coat','Indigo coat'),
      trait('Tail markings','S','Striped tails','Plain tails')]},
    owlbear: {name:'Tundra Owlbear', traits:[
      trait('Coat color','F','Amber coat','Blue coat'),
      trait('Ear shape','E','Tufted ears','Rounded ears'),
      trait('Wing markings','W','Spotted wings','Plain wings')]},
    moonmoth: {name:'Crescent Moon Moth', traits:[
      trait('Wing color','W','Mint wings','Rose wings'),
      trait('Wing markings','S','Eyespots','Plain wings'),
      trait('Hindwings','T','Tailed hindwings','Rounded hindwings')]}
  };

  function drake(id, traits) {
    const [gold, membrane, spade] = traits;
    const skin = fill(id+'hide'), horn = fill(id+'bone'), wing = fill(id+'wing');
    const skinColors = gold ? ['#fff0a3','#efb943','#b87935'] : ['#f2fafc','#c0d3e2','#7c91ab'];
    const belly = gold ? '#ffecb3' : '#edf4f6';
    const shade = gold ? '#a56a37' : '#687e99';
    const defs = g(id+'hide',...skinColors) + g(id+'bone','#fff4c7','#e7d2a8','#b99580') +
      g(id+'wing','#d0a9cb','#997eae','#655d89') +
      `<pattern id="${id}scales" width="17" height="13" patternUnits="userSpaceOnUse"><path d="M-3 1 q3 6 7 1 m1 0 q4 5 8 -1 M4 8 q4 5 8 0" fill="none" stroke="${shade}" stroke-width="1.05" opacity=".65"/></pattern>`;
    const body = 'M86 89 Q99 65 119 92 Q128 107 137 122 Q151 129 166 123 Q189 117 208 127 Q229 135 238 148 Q257 155 270 136 Q283 118 282 93 L285 70 Q297 97 291 123 Q288 149 270 163 Q251 178 222 166 Q214 180 200 185 Q177 192 149 186 Q126 184 116 172 Q101 162 100 143 Q97 131 82 124Z';
    let art = `<defs>${defs}</defs>`;
    art += p('M141 145 Q136 110 151 86 Q173 64 186 39 Q194 53 218 59 Q201 66 201 77 Q187 76 183 88 Q171 86 163 102Z','#87779d') +
      p('M128 159 Q141 148 148 158 L144 182 L141 193 Q151 194 153 201 Q147 205 131 202 L124 196 L126 184Z',shade) +
      p('M192 160 Q213 149 223 161 Q229 170 223 181 L230 195 Q240 193 245 199 Q241 205 223 204 L208 186 L203 172Z',shade) +
      p('M99 91 L110 69 L112 91 L126 83 L124 103 L136 97 L136 117 L150 109 L152 126 L169 114 L172 127 L187 117 L190 129 L204 122 L205 136 L219 131 L220 144 L231 141 L228 154Z','#b58a90','stroke-width="2"') +
      p(body,skin) + p(body,fill(id+'scales'),'stroke="none"') +
      p('M80 119 Q103 120 112 143 Q122 169 148 177 Q167 185 192 177 Q181 190 151 185 Q119 182 107 162 Q101 149 98 138 Q95 131 81 125Z',belly,'stroke="none"') +
      ln('M100 135 l11 -5 m-7 12 l11 -6 m-8 12 l12 -5 m-9 12 l13 -6 m-8 12 l11 -4',shade,1.6) +
      ln('M244 162 Q264 166 280 146',belly,2.6) +
      p('M193 156 Q206 147 217 156 Q226 168 214 181 L205 190 L206 197 Q220 197 223 204 Q218 209 197 205 Q188 199 191 187 Q179 184 179 173',skin) +
      p('M125 150 Q137 152 133 166 L124 178 L120 196 Q132 197 134 203 Q130 208 111 206 Q105 205 107 198 L112 175 Q107 169 109 161',skin) +
      ln('M115 205 l3 -6 m5 6 l3 -5 m77 5 l3 -5 m5 5 l3 -4',ink,1.5) +
      p('M88 85 Q90 64 79 46 Q96 50 104 79Z',horn) +
      p('M91 81 Q78 72 65 83 Q59 88 52 99 L34 102 Q24 105 28 114 Q33 123 54 125 Q75 135 88 123 L105 103Z',skin) +
      p('M31 115 Q53 122 67 115 Q76 112 81 109 Q76 125 62 127 Q43 123 34 119Z',belly,'stroke="none"') +
      p('M86 90 Q91 75 107 65 Q122 57 128 47 Q129 62 110 82 L99 95Z',horn) +
      ln('M110 68 l8 3 m-13 2 l7 3 m-12 1 l6 3',shade,1.2) +
      p('M94 96 Q110 84 122 88 L113 94 L121 97 L108 101 L114 104 L98 107Z','#bbaac2','stroke-width="1.65"') +
      eye(73,98,1.0,'#62b1a4') +
      p('M62 95 Q67 82 82 86 L85 89 Q72 88 66 95Z',skin,'stroke-width="1.6"') +
      p('M36 107 q5 -4 10 -1 q-2 5 -8 5Z',ink,'stroke="none"') +
      ln('M29 117 Q49 124 68 115',ink,1.7) + p('M53 120 l4 7 l4 -8Z','#fff6df','stroke-width="1.3"') +
      ln('M83 106 l5 -3 m-2 8 l6 -4 m-3 8 l5 -3 m62 40 q4 6 8 0 m4 6 q5 6 9 0 m49 -13 q4 4 8 1',shade,1.5);
    if (membrane) {
      art += p('M132 149 Q143 120 146 91 Q146 67 159 27 Q177 42 203 45 Q230 49 254 65 Q232 65 223 83 Q206 78 194 98 Q177 93 164 113 Q147 113 137 146Z',wing) +
        ln('M136 145 Q152 103 158 31 M159 29 Q166 68 193 96 M159 29 Q182 58 223 82 M159 29 Q209 52 252 64',ink,2.4) +
        ln('M155 50 l-5 26 m24 -16 q6 13 11 18 m10 -14 l12 8','#e7cadc',1.65);
    } else {
      art += p('M132 149 Q137 113 160 88 Q180 67 212 47 Q234 32 252 29 Q246 45 228 59 Q248 46 263 42 Q258 60 234 77 Q247 72 254 73 Q248 87 221 102 Q234 98 242 98 Q232 112 206 125 L213 124 Q197 142 174 149 Q157 156 138 151Z',wing) +
        ln('M140 146 Q170 109 205 86 Q224 72 239 57 M151 145 Q180 123 204 111 Q217 104 230 92 M171 143 Q200 132 214 117',ink,2.05) +
        p('M134 145 Q143 116 162 100 Q184 82 206 75 Q202 90 186 99 L194 96 Q186 109 166 119 L174 117 Q160 131 143 143Z','#b79bc7','stroke-width="1.9"') +
        ln('M147 132 Q166 109 183 101','#e6cddf',1.9);
    }
    if (spade) art += p('M282 100 Q278 88 267 82 Q280 77 285 54 Q289 72 302 80 Q292 86 287 101Z',skin,'stroke-width="3"') +
      ln('M285 65 L284 90',belly,2.2);
    return art;
  }

  function jackalope(id, traits) {
    const [dom, upright, russet] = traits;
    const coat = russet ? ["#f2bd77","#ce804b","#98604d"] : ["#ffffff","#edeef1","#b1b1bd"];
    const backLeg = russet ? "#a36c56" : "#a4a3b4";
    const fur = `url(#${id}fur)`, belly = `url(#${id}cream)`, antler = `url(#${id}bone)`;
    const defs = g(id+"fur",...coat) + g(id+"cream","#fff6dc","#f4dbb5","#d3aa8a") +
      g(id+"bone","#ffebbc","#dfb37b","#9d725b");
    const nearHorn = dom ?
      "M102 102 Q92 87 85 75 Q77 71 67 70 Q55 68 48 61 Q62 66 79 65 Q75 61 70 53 Q57 46 52 36 Q63 44 69 45 Q64 32 69 19 Q69 34 78 48 Q86 56 90 65 Q89 51 96 38 Q95 52 97 64 Q95 75 96 78 Q100 87 109 97Z" :
      "M102 102 Q83 77 74 56 Q65 34 69 19 Q72 39 84 55 Q91 64 96 77 Q100 88 109 97Z";
    const farHorn = dom ?
      "M118 100 Q123 82 128 68 Q132 57 131 48 Q125 42 122 31 Q128 38 134 41 Q140 30 139 16 Q147 29 139 48 L135 61 Q147 54 155 44 Q153 56 143 63 Q135 68 133 73 L125 100Z" :
      "M118 100 Q123 81 131 59 Q140 37 139 16 Q148 32 140 57 Q133 75 125 100Z";
    const graphic =
      // Tall rear ear, then the antler on the other side of the head.
      (upright ? p("M121 106 Q126 82 141 58 Q153 42 166 36 Q169 53 154 74 Q141 96 129 109Z",(russet ? "#ba7958" : "#c4bfc7")) +
      p("M128 101 Q141 67 159 48 Q155 67 142 83 Q136 94 130 103Z","#de9b86",'stroke="none"') : p("M118 102 Q140 82 162 90 Q174 97 179 114 Q178 123 170 124 Q151 121 144 108 Q130 108 123 116Z",fur) +
      p("M145 94 Q158 93 171 113 Q158 111 153 104Z","#e3a099",'stroke="none"')) +
      p(farHorn,antler,'stroke-width="2.35"') +
      p("M188 186 Q206 193 216 183 Q223 177 232 179 Q243 185 250 192 Q254 196 247 198 L222 198 Q209 203 192 198Z",backLeg) +
      // Tail and weight-bearing paws.
      p("M211 154 Q222 141 239 141 L236 145 Q248 141 254 145 Q263 150 260 158 L263 158 Q260 165 252 168 L255 169 Q243 180 229 175 Q221 172 216 170Z",belly) +
      ln("M240 152 l6 -3 m-4 9 l9 -4 m-16 8 l10 -4","#c39373",1.25) +
      p("M128 158 Q141 160 142 170 L139 189 L144 192 Q149 192 151 196 L148 199 L122 199 Q117 197 121 190 L124 182Z",backLeg) +
      // Compact rounded body and haunch, open white chest ruff.
      p("M105 104 Q128 105 141 118 Q153 123 168 121 Q191 118 210 129 Q232 143 237 161 Q243 186 226 197 Q216 204 193 201 L156 199 Q137 194 128 186 Q111 178 104 163 Q94 151 91 135Z",fur) +
      p("M99 121 Q99 138 112 145 L109 138 Q117 147 124 145 Q121 154 131 161 L127 160 Q132 172 144 175 L139 175 Q146 186 158 191 Q141 194 129 185 Q114 180 108 164 Q98 156 94 143Z", belly, 'stroke="none"') +
      p("M188 143 Q211 136 224 153 Q237 170 224 185 Q218 192 205 193 Q186 193 170 191 Q158 190 150 194 Q143 197 144 201 Q146 205 154 205 L204 205 Q224 205 234 196",fur) +
      ln("M192 149 Q202 146 211 150 M221 164 l4 6 m-7 -6 l3 6 M166 204 q0 -4 4 -6 m-13 6 q0 -4 4 -6","#976050",1.45) +
      p("M113 155 Q126 157 127 168 Q126 177 119 189 L118 195 Q127 194 133 200 Q137 206 130 208 L102 208 Q97 206 101 199 L105 186 Q100 173 102 165",fur) +
      p("M101 199 Q109 195 119 198 Q125 197 131 201 Q135 205 129 207 L104 207 Q99 207 101 199Z",belly,'stroke="none"') +
      ln("M110 207 Q110 203 113 201 M119 207 Q119 203 122 202",ink,1.2) +
      // Head, face marking, chin and velvety cheek.
      p("M108 93 Q100 89 89 94 Q77 96 71 104 Q65 111 58 116 Q51 121 55 128 Q58 134 70 136 Q76 144 90 145 Q100 146 109 141 L107 146 Q120 141 126 134 L124 139 Q137 131 136 120 Q133 109 120 103Z",fur) +
      p("M56 121 Q68 117 76 120 Q82 125 90 126 Q80 130 80 136 Q91 141 101 138 Q94 147 82 143 Q74 142 70 136 Q58 133 55 129Z",belly,'stroke="none"') +
      p("M79 109 Q83 98 97 99 Q101 98 105 100 Q95 99 89 104 L86 110Z",(russet ? "#eac393" : "#f9f5eb"),'stroke="none"') +
      p("M52 121 Q59 118 64 121 Q64 124 57 128 Q51 126 52 121Z","#5f4047",'stroke-width="1.3"') +
      eye(85,114,.90,"#75513f") +
      ln("M57 129 Q60 133 69 131 Q74 133 79 131 M96 107 l7 -3 m-6 8 l9 -3 m-5 8 l7 -4","#805348",1.3) +
      // Near upright ear with long subtly serrated margin.
      (upright ? p("M107 107 Q104 83 110 63 Q116 38 127 27 Q134 42 129 63 Q125 88 118 107Z",fur) +
      p("M110 99 Q110 74 117 54 Q121 42 126 37 Q127 55 123 68 Q118 90 113 99Z","#d68379",'stroke-width="1.4"') +
      p("M116 83 Q118 67 123 55 Q120 74 116 87Z","#f3b5a1",'stroke="none"') +
      ln("M107 85 l-1 8 m23 -50 l1 7 m-7 -13 l-3 6", "#8b5e53",1.2)  :
      p("M115 95 Q134 87 146 101 Q158 116 154 140 Q153 152 145 156 Q132 153 130 141 Q126 131 130 114 Q120 108 113 109Z",fur) +
      p("M134 103 Q148 110 148 138 Q147 146 144 148 Q136 139 138 125 Q138 112 133 109Z","#e0a09b",'stroke-width="1.5"')) +
      p(nearHorn,antler,'stroke-width="2.45"') +
      ln("M73 43 Q79 58 85 63 M88 72 Q93 87 103 97","#fff2c6",1.55,'opacity=".88"') +
      p("M98 99 Q101 95 106 95 L108 99 L111 101 L108 104Z",fur,'stroke-width="1.1"') +
      // Whiskers and loose directional hatch marks.
      ln("M69 125 Q50 119 39 120 M70 128 Q50 126 37 132 M69 131 Q53 134 44 141",ink,1.05,'opacity=".75"') +
      ln("M73 124 l1 0 m2 2 l1 0 m-5 1 l1 0 m67 6 l6 2 m-3 -5 l7 2 m2 -2 l7 2 m-4 3 l6 1 m8 -3 l6 0 m3 3 l6 0 m-43 19 l6 5 m-7 -1 l5 5 m47 -23 l7 1","#90634f",1.25,'opacity=".85"');
    return `<defs>${defs}</defs>` + graphic;
  }

  function griffin(id, traits) {
    const [dom, teal, ringed] = traits;
    const wingColors = teal ? ["#87c9c2","#508991","#46597b"] : ["#ffe094","#e6a840","#a76931"];
    const tail = "M201 151 Q225 166 240 148 Q252 135 254 120 Q256 106 270 100 Q275 94 282 93 L285 103 Q270 109 268 126 Q264 152 246 168 Q227 184 207 165Z";
    const bronze = `url(#${id}lion)`, feather = `url(#${id}feather)`, white = `url(#${id}white)`, bill = `url(#${id}bill)`;
    const defs = g(id+"lion","#ffdb88","#de9c58","#a16e53") + g(id+"feather",...wingColors) +
      g(id+"white","#fff8e1","#efdec4","#c1aabb") + g(id+"bill","#ffe09a","#edb44c","#ba793e") +
      g(id+"crest","#f4a87c","#b96768","#79506c") +
      `<clipPath id="${id}tail-clip"><path d="${tail}"/></clipPath>`;
    const graphic =
      // Far wing, lion tail and legs.
      p("M140 138 Q144 107 162 76 Q178 53 208 46 Q202 54 197 61 Q215 55 231 56 Q216 71 200 80 Q205 80 215 76 Q209 88 191 97 Q199 94 202 95 Q196 105 180 111 Q186 111 191 109 Q179 122 166 128 L153 143Z",(teal ? "#6b7889" : "#ae8053")) +
      ln("M157 117 Q184 83 208 66 M165 118 Q190 93 206 83",(teal ? "#b5c8c5" : "#f9dc9a"),1.45) +
      p(tail,bronze) +
      (ringed ? `<g clip-path="url(#${id}tail-clip)">` +
        ln("M222 152 l5 27 m9 -38 l13 19 m2 -35 l17 8 m-6 -25 l15 10","#5e4a5d",6.2) + "</g>" : "") +
      p("M268 113 Q263 102 270 95 L270 99 Q275 83 286 82 Q282 88 284 94 Q286 101 291 102 Q286 104 282 103 Q279 109 272 112 L273 116Z","#866979",'stroke-width="2"') +
      ln("M270 110 Q272 100 279 93","#ead6a9",1.3) +
      p("M187 161 Q203 154 213 164 Q222 170 220 180 L230 191 Q238 191 240 196 Q241 199 235 200 L219 199 L203 184 Q199 181 201 177 L191 176Z","#b98563") +
      p("M132 151 Q140 150 146 159 L141 184 L146 193 L155 194 L155 198 L141 199 L134 197 L127 200 L124 197 L130 190 L130 178Z","#c39961") +
      // Golden cat hindquarters.
      p("M105 112 Q122 107 138 120 Q151 130 175 126 Q199 122 214 135 Q231 148 226 163 Q223 174 206 180 Q188 184 176 180 Q168 190 151 189 Q126 191 108 175 Q95 161 94 143Z",bronze) +
      p("M181 162 Q198 148 209 152 Q224 158 217 172 Q213 178 200 183 L197 193 L207 200 Q211 202 217 201 Q224 202 224 207 Q223 210 215 210 L199 210 Q195 210 191 206 L179 196 Q176 193 177 188 L181 178 Q174 173 175 167",bronze) +
      ln("M201 158 Q207 157 212 161 M180 190 l3 5 m21 15 q0 -4 3 -6 m5 6 q0 -3 3 -5","#97664e",1.4) +
      // Contrasting turquoise flight feathers with dark trailing tips.
      p("M137 146 Q136 120 150 99 Q160 79 173 71 Q202 50 222 35 Q246 17 261 15 Q245 33 224 51 Q254 34 275 32 Q267 46 235 65 Q253 56 268 55 Q258 68 237 80 Q252 75 258 76 Q247 89 225 99 Q234 97 239 98 Q232 108 210 117 L218 117 Q207 129 186 135 L192 135 Q172 151 154 153Z",feather) +
      p("M155 124 Q164 102 185 88 Q217 65 246 34 Q227 48 213 54 Q194 66 179 79 Q163 93 155 111Z",(teal ? "#a5d3c0" : "#ffe49c"),'stroke="none"') +
      ln("M150 139 Q169 110 186 98 Q212 76 235 64 M159 142 Q176 121 201 110 Q223 98 236 81 M168 143 Q187 131 207 119 M178 92 Q204 66 224 52 M183 102 Q204 80 231 66 M195 109 Q220 94 237 80",(teal ? "#354c65" : "#805331"),1.9) +
      ln("M221 54 Q239 41 249 33 M239 58 Q258 45 266 40 M231 81 Q249 68 255 62",(teal ? "#cbe2c6" : "#fff1ad"),1.15,'opacity=".92"') +
      p("M138 142 Q138 126 146 112 Q157 89 177 81 Q194 71 209 69 Q206 79 191 89 L196 88 Q190 97 177 103 L181 103 Q184 100 188 99 Q180 113 163 120 L169 119 Q160 132 145 140Z",(teal ? "#73aba8" : "#efbd58"),'stroke-width="1.9"') +
      ln("M151 122 Q161 104 175 97 M158 115 Q177 99 187 93 M168 99 Q181 87 193 83 M148 125 l5 -2",(teal ? "#cbddc2" : "#ffe69c"),1.6) +
      p("M136 146 Q132 129 139 118 Q147 103 163 99 Q166 106 160 113 L165 112 Q161 121 152 126 L157 126 Q155 133 145 138 L149 138 Q144 145 136 149Z",(teal ? "#6a989f" : "#c98d43"),'stroke-width="1.6"') +
      // Tawny eagle foreleg, articulated toes and hooked claws.
      p("M109 153 Q122 151 127 163 Q129 175 117 182 L116 192 L126 198 Q131 199 131 202 Q131 205 127 205 L113 202 L104 206 L98 206 L100 201 L107 194 L108 175Z",bill) +
      ln("M108 180 l9 2 m-10 3 l9 2 m-9 3 l8 2 m-11 7 l3 3 m7 -5 l1 5","#9e744f",1.65) +
      p("M99 202 Q94 204 94 210 Q98 207 102 206Z M106 204 Q103 206 104 211 Q108 208 110 204Z M128 200 Q133 200 135 207 L128 204Z","#514a54",'stroke-width="1.2"') +
      // White eagle head and ruff, beak kept distinct at thumbnail sizes.
      p("M62 96 Q66 80 78 73 Q88 67 101 71 Q117 74 122 90 Q125 103 124 111 Q124 126 137 134 L130 133 Q135 146 145 151 Q134 154 126 150 Q129 157 137 160 Q124 164 118 160 Q120 166 123 169 Q113 168 107 163 L107 169 Q97 164 95 157 L94 161 Q86 152 86 143 Q77 142 71 136 L75 135 Q62 131 60 121Z",white) +
      p("M67 116 Q79 111 94 115 Q87 126 80 128 Q92 132 100 126 Q101 137 109 142 Q103 140 100 138 Q102 148 108 153 Q95 148 89 138 Q71 136 63 126Z","#cfbbc0",'stroke="none"') +
      (dom ? p("M82 77 Q78 64 84 48 Q85 61 94 66 Q98 50 111 39 Q107 53 106 61 Q117 48 135 47 Q123 55 117 67 Q129 59 142 64 Q127 67 120 78 Q129 77 132 80 Q123 81 115 89 Q104 75 95 76Z",`url(#${id}crest)`,'stroke-width="2.4"') +
             ln("M95 70 Q99 58 105 51 M106 72 Q115 61 124 56 M113 74 L132 65","#f7bd91",1.5) : "") +
      p("M77 92 Q81 86 90 85 Q97 86 101 90 Q91 88 86 93Z","#ba9da3",'stroke="none"') +
      eye(77,98,.98,"#d49b47") +
      p("M63 96 Q67 85 79 84 Q85 82 89 83 Q85 88 77 89 Q71 91 68 97Z",white,'stroke-width="1.6"') +
      p("M64 98 Q53 96 44 103 Q35 109 38 123 Q41 129 45 130 Q44 121 50 117 Q56 113 67 114 Q71 111 68 105Z",bill) +
      p("M43 117 Q45 112 53 110 Q60 107 67 108 M40 116 Q39 119 41 123", "none", 'stroke="#aa753e" stroke-width="1.4"') +
      p("M51 104 Q55 101 59 103 Q58 106 54 107Z",ink,'stroke="none"') +
      ln("M89 103 l7 -2 m-6 5 l7 -2 m-3 10 q7 -2 10 -7 m0 15 q6 -3 8 -8 m0 13 l5 -6 m-12 15 l4 -5 m-14 -10 l4 -3","#a18e9c",1.35) +
      ln("M186 140 l6 -1 m-1 4 l7 -1 m14 4 l5 3 m-9 -1 l4 3","#956d54",1.2);
    return `<defs>${defs}</defs>` + graphic;
  }


  function owlbear(id, traits) {
    const [amber, tufted, spotted] = traits;
    const coat = amber ? ['#f4c87e','#cb8b46','#946246'] : ['#a3c5d7','#6b94ad','#4e6e87'];
    const accent = amber ? '#a56b44' : '#58798d';
    const fur = fill(id+'fur'), wing = fill(id+'wing');
    const defs = g(id+'fur',...coat) + g(id+'wing','#ccac94','#9e756a','#735c65') +
      g(id+'ruff','#fff6d4','#e9d4aa','#c5b08f') + g(id+'beak','#ffe08d','#df9c47','#a26d43');
    const ruff = fill(id+'ruff');
    let image = `<defs>${defs}</defs>`;
    // Large forequarters and four plantigrade paws give the hybrid a bear gait.
    image += p('M214 131 Q233 110 249 122 Q261 132 256 146 Q249 158 232 160Z',fur) +
      p('M110 158 Q128 144 143 151 Q151 161 146 178 L149 191 Q155 192 159 198 L156 204 L130 203 Q123 201 122 192 L116 178Z',accent) +
      p('M203 146 Q217 137 230 151 Q239 161 233 179 L236 189 Q250 189 250 199 L247 203 L224 203 Q216 201 212 192 L201 177Z',accent) +
      p('M89 101 Q97 78 119 70 Q148 57 168 75 Q192 79 211 92 Q235 107 241 128 Q248 153 231 171 Q216 188 197 187 Q172 202 142 192 Q113 187 100 169 Q86 152 84 130Z',fur) +
      p('M91 127 Q102 120 114 131 Q127 142 139 162 Q151 178 167 183 Q146 187 132 177 Q103 163 91 141Z',ruff,'stroke="none"') +
      p('M199 155 Q217 145 228 159 Q236 173 222 184 L219 194 Q227 198 229 205 Q224 211 198 208 Q189 208 187 201 L190 184 Q178 177 182 168',fur) +
      p('M103 153 Q118 147 130 159 Q137 169 127 181 L124 195 Q135 198 135 204 Q131 211 105 209 Q94 209 94 202 L97 184 Q88 177 91 166',fur) +
      ln('M102 206 q-1 -5 3 -8 m6 9 q-1 -6 3 -8 m7 8 q-1 -5 2 -7 m72 7 q0 -6 4 -8 m6 8 q0 -5 4 -7 m5 7 q0 -4 3 -6',accent,1.9) +
      p('M99 206 l-2 6 q5 -1 7 -5 M109 208 l-1 5 q5 -1 6 -6 M120 206 l-1 5 q5 -1 6 -5 M194 205 l-1 7 q5 -2 7 -7 M206 207 l-1 6 q5 -1 6 -6 M216 206 l-1 5 q5 -2 7 -6','#e8dab9','stroke-width="1.4"') +
      p('M147 114 Q165 94 188 95 Q210 96 229 110 L223 111 Q241 122 247 143 Q236 140 227 136 Q238 147 241 157 Q228 155 213 148 Q222 158 222 167 Q208 163 193 154 Q198 163 199 169 Q183 165 169 152 Q151 140 147 125Z',wing) +
      p('M149 116 Q161 99 184 99 Q206 99 222 111 Q206 109 204 114 Q218 118 224 130 Q209 128 200 124 Q206 130 210 137 Q191 134 179 129 L184 135 Q165 132 151 124Z','#c0a08c','stroke-width="1.9"') +
      ln('M177 135 Q189 148 206 153 M195 134 Q210 146 225 149 M210 128 Q226 137 235 141','#785b60',1.7);
    if (spotted) {
      image += '<g fill="#fff1c6" stroke="#634f56" stroke-width="2.1">' +
        '<ellipse cx="166" cy="113" rx="6.8" ry="5" transform="rotate(-18 166 113)"/>' +
        '<ellipse cx="185" cy="111" rx="7.5" ry="5.2" transform="rotate(12 185 111)"/>' +
        '<ellipse cx="200" cy="123" rx="6.4" ry="4.6" transform="rotate(22 200 123)"/>' +
        '<ellipse cx="175" cy="128" rx="6" ry="4.6" transform="rotate(21 175 128)"/>' +
        '<ellipse cx="193" cy="141" rx="6.1" ry="4.3" transform="rotate(31 193 141)"/>' +
        '<ellipse cx="215" cy="139" rx="5.4" ry="3.8" transform="rotate(26 215 139)"/></g>';
    }
    if (tufted) {
      image += p('M70 97 Q60 77 53 46 Q68 51 78 58 L71 40 Q94 54 104 76Z',fur) +
        p('M114 74 Q126 47 153 32 Q151 49 147 57 L160 49 Q151 76 138 91Z',fur) +
        ln('M64 59 l15 23 m-1 -28 l10 19 m44 -4 l14 -21','#eee0bc',2.1);
    } else {
      image += p('M65 93 Q54 84 57 72 Q60 58 74 58 Q91 58 99 78 L88 91Z',fur) +
        p('M121 78 Q125 57 140 52 Q155 50 162 63 Q170 78 146 91Z',fur) +
        p('M64 74 Q68 64 77 67 Q86 70 88 80 L76 84Z','#c79b83','stroke-width="1.6"') +
        p('M132 74 Q140 58 150 61 Q159 66 151 78 L138 82Z','#c79b83','stroke-width="1.6"');
    }
    // Frontal owl mask and asymmetrical feather edges create its identifying face.
    image += p('M58 99 Q62 77 84 72 Q103 66 123 72 Q143 75 149 94 Q156 106 150 122 L156 124 Q153 134 142 137 L145 140 Q135 149 119 149 L119 154 L108 151 L102 157 Q96 155 92 150 Q72 150 63 140 L66 139 Q54 134 51 124 L56 124 Q50 113 58 99Z',fur) +
      p('M62 99 Q72 81 86 84 Q99 88 105 98 Q114 85 129 84 Q143 89 144 102 Q145 117 131 128 Q120 136 108 139 Q95 138 85 132 Q67 127 59 113Z',ruff,'stroke-width="1.9"') +
      p('M67 103 Q73 87 87 90 Q96 92 101 104 Q96 118 85 117 Q72 119 67 108Z','#8e766a','stroke="none"') +
      p('M108 105 Q112 89 127 89 Q140 90 139 104 Q137 118 121 119 Q111 118 108 110Z','#8e766a','stroke="none"') +
      eye(84,104,1.42,'#e3a948') + eye(123,103,1.55,'#e3a948') +
      p('M97 111 Q103 106 112 110 Q116 116 106 129 Q103 122 99 119Z',fill(id+'beak'),'stroke-width="2.2"') +
      ln('M63 96 Q74 84 87 86 M112 90 Q128 78 139 91',accent,1.9) +
      ln('M75 126 l8 3 m-1 3 l6 2 m31 -1 l6 -3 m5 -2 l6 -4 m-39 21 l4 3 m4 -3 l4 2',accent,1.4);
    return '<g transform="translate(-15.5 -12) scale(1.1)">' + image + '</g>';
  }

  function phoenix(id, d) {
    const [scarlet, crested, forked] = d;
    const colors = scarlet
      ? { light: "#ffbc73", mid: "#ef6950", dark: "#a94057", edge: "#79384c" }
      : { light: "#dbb9fb", mid: "#a27ae1", dark: "#6747a0", edge: "#453768" };
    const body = fill(id + "plume");
    const deep = fill(id + "quill");
    const beak = fill(id + "sun");
    const blazingTip = "#ffcd73";
    const feather = crested
      ? p("M83 85 Q78 70 81 48 Q88 57 94 67 Q94 44 107 24 Q111 41 103 61 Q115 45 134 39 Q128 58 112 72 Q122 66 136 67 Q127 78 110 84 L99 93Z", deep) +
        ln("M87 61 Q87 72 92 78 M106 37 Q105 56 98 70 M124 47 Q117 59 104 69", colors.light, 2)
      : "";
    const tail = forked
      ? p("M165 141 Q199 139 221 149 Q245 160 257 154 Q275 145 283 119 Q290 153 266 171 Q251 182 226 172 Q196 158 173 160Z", deep) +
        p("M170 150 Q197 152 211 166 Q227 185 245 193 Q268 203 288 177 Q277 213 251 214 Q223 214 198 188 Q180 170 164 169Z", body) +
        p("M259 158 Q277 149 283 119 Q291 146 273 164Z", blazingTip, 'stroke-width="1.6"') +
        p("M254 198 Q275 198 288 177 Q283 202 261 211Z", blazingTip, 'stroke-width="1.6"') +
        ln("M188 152 Q211 149 234 161 M187 169 Q208 176 222 192", colors.light, 2.8)
      : p("M169 142 Q192 126 225 123 Q247 120 267 126 Q262 131 257 134 Q273 131 285 135 L275 145 Q287 144 294 151 Q289 157 280 163 Q290 165 292 170 Q283 177 274 180 Q282 185 280 189 Q266 194 257 192 Q259 199 254 202 Q224 204 202 182 Q185 167 168 161Z", body) +
        ln("M177 149 Q222 132 259 132 M178 153 Q229 142 277 144 M180 156 Q235 153 282 155 M180 159 Q237 166 277 170 M189 165 Q224 183 265 182 M194 170 Q218 191 247 195", colors.edge, 2) +
        ln("M228 140 L253 134 M235 153 L272 152 M227 170 L255 178", blazingTip, 2.2);
    return '<defs>' + g(id+"plume", colors.light, colors.mid, colors.dark) +
      g(id+"quill", colors.mid, colors.dark, colors.edge) +
      g(id+"sun","#ffe9a1","#f4b952","#b47943") + '</defs>' +
      tail +
      p("M129 124 Q124 99 128 75 Q131 54 137 44 Q141 57 142 69 Q149 47 157 37 Q158 57 154 73 Q165 58 176 54 Q173 78 162 98 L150 125Z", deep) +
      ln("M133 105 Q139 89 139 68 M144 107 Q153 89 156 73", colors.light, 2) +
      p("M105 125 Q119 123 135 129 L143 149 Q153 161 165 169 Q174 178 165 181 Q145 183 130 171 Q110 167 104 152Z", deep) +
      p("M121 161 L126 183 L120 193 L109 196 Q104 197 104 200 Q108 202 118 201 L127 200 L135 203 Q139 202 137 199 L130 195 L136 184 L136 166Z", beak, 'stroke-width="2.4"') +
      p("M141 162 L144 185 L140 198 L130 203 Q126 205 127 207 L141 205 L146 201 L155 205 Q159 204 157 201 L151 198 L155 183 L153 165Z", beak, 'stroke-width="2.4"') +
      p("M77 111 Q75 92 85 82 Q94 73 105 78 Q118 80 124 94 Q128 106 141 111 Q158 115 171 128 Q180 137 187 151 Q175 153 166 152 L175 160 Q162 163 152 159 L156 165 Q138 175 120 168 Q93 164 84 146 Q77 132 77 111Z", body) +
      p("M79 112 Q84 118 94 117 L90 124 Q98 123 103 119 L99 129 Q104 133 111 131 Q113 142 125 148 Q104 149 92 138 Q82 130 79 117Z", "#ffc577", 'stroke="none"') +
      feather +
      p("M122 137 Q126 110 140 97 Q158 79 184 68 Q211 56 236 27 Q235 46 222 62 Q237 57 251 46 Q247 63 230 78 Q243 75 254 68 Q248 86 225 98 Q233 98 243 94 Q231 112 206 119 L217 120 Q209 131 181 138 L188 140 Q167 153 141 147 L146 151 Q132 150 121 143Z", deep) +
      p("M124 138 Q138 110 155 98 Q168 88 188 83 Q184 94 174 102 Q186 98 193 96 Q185 111 170 118 L176 118 Q165 132 144 138 L149 139 Q136 146 124 143Z", body, 'stroke-width="2"') +
      ln("M153 123 Q169 105 186 99 M174 118 Q209 92 230 78 M184 106 Q212 77 222 61 M174 131 Q200 121 219 109 M135 130 l8 -11", colors.light, 2) +
      p("M77 101 Q66 99 57 106 Q48 115 48 126 Q55 118 64 117 Q73 117 81 113 L84 106Z", beak) +
      ln("M53 119 Q64 111 75 111","#a77443",1.6) +
      p("M62 106 q4 -3 7 0 q-2 3 -6 2Z", ink, 'stroke="none"') +
      eye(92,101,.93,"#72b8a6") +
      ln("M82 95 Q90 88 100 91 M102 113 l8 -4 m-7 9 l8 -4",colors.edge,1.7);
  }

  function kelpie(id, d) {
    const [kelpMane, horned, teal] = d;
    const coatColors = teal ? ["#a1e5d3","#64b8ad","#488283"] : ["#dae2ed","#9aacc4","#647389"];
    const coat = fill(id+"coat"), shadow = fill(id+"shadow"), fin = fill(id+"fin");
    const hoof = "#454454", foam = "#eee4bd";
    const mane = kelpMane
      ? p("M100 82 Q108 62 123 58 Q131 56 134 47 Q136 60 128 69 Q123 73 125 78 Q139 68 149 70 Q157 70 164 61 Q166 75 154 83 Q144 88 138 96 Q152 91 166 95 Q176 97 183 91 Q181 105 166 109 Q150 111 147 119 Q164 117 173 123 Q180 128 188 123 Q182 140 162 133 Q154 130 143 137 L118 125Z", "#538e61") +
        p("M107 80 Q110 70 119 66 Q124 70 122 77 Q120 84 110 85Z M133 94 Q141 81 150 81 Q153 91 144 95Z M147 111 Q157 103 166 103 Q164 113 153 115Z", "#a8ce79", 'stroke-width="1.5"') +
        ln("M118 86 Q120 96 133 108 Q142 119 157 127","#d0e49a",2.4)
      : p("M102 80 Q108 64 123 64 Q137 65 145 56 Q146 69 134 78 Q152 74 164 80 Q176 84 183 80 Q175 94 156 95 Q170 98 179 107 Q184 113 191 112 Q182 124 165 119 Q176 129 186 132 Q167 139 151 131 L132 133 L113 110Z", "#698aa4") +
        ln("M113 78 Q129 72 137 67 M120 85 Q145 85 155 81 M125 93 Q147 91 169 89 M132 101 Q151 101 170 110 M139 111 Q154 116 167 118 M145 122 Q156 129 174 130","#bad7d3",2.1);
    return '<defs>' + g(id+"coat",...coatColors) + g(id+"shadow",coatColors[1],coatColors[2],"#575a74") +
      g(id+"fin","#b3dac9","#6facae","#7181a0") + '</defs>' +
      p("M129 144 Q145 147 149 161 L138 180 L138 193 L130 204 L122 202 L124 195 L126 176 L130 164 L124 157Z",shadow) +
      p("M122 200 L138 193 L137 202 Q131 210 120 209Z",hoof,'stroke-width="2"') +
      p("M216 161 Q240 167 254 147 Q264 134 261 118 Q252 106 251 92 Q251 83 255 76 Q259 95 271 96 Q286 88 299 90 Q292 99 282 108 Q279 113 277 122 Q284 155 255 177 Q235 194 210 187Z",fin) +
      ln("M261 105 Q256 97 255 88 M272 109 Q278 100 290 96 M266 129 Q267 144 259 153","#4e797e",1.65) +
      p("M76 112 Q82 91 97 82 Q107 78 116 89 Q124 98 127 113 Q132 128 150 129 Q169 125 188 128 Q207 129 217 140 Q226 151 238 147 Q251 144 259 134 Q254 162 239 174 Q224 188 201 190 Q184 191 166 183 L154 178 Q138 182 122 176 Q107 170 100 154 L90 130Z",coat) +
      p("M153 172 Q176 179 193 179 Q224 183 245 160 Q233 182 208 187 Q184 193 158 179Z","#d4d9c3",'stroke="none" opacity=".73"') +
      p("M113 151 Q126 150 130 160 Q131 168 122 175 L110 186 L106 201 L99 208 L90 204 L94 197 L96 180 L108 164Z",coat) +
      p("M94 198 Q99 202 107 199 L105 207 Q98 214 87 211 L87 207Z",hoof,'stroke-width="2"') +
      mane +
      p("M95 83 Q91 73 93 55 Q104 60 108 73 L106 85Z",coat,'stroke-width="2.4"') +
      (horned ? p("M77 89 Q67 65 60 35 Q76 49 91 78 L88 90Z",foam) +
        ln("M64 49 l8 -1 m-5 7 l10 0 m-6 8 l10 -1 m-6 9 l11 -2","#b39a79",1.8) : "") +
      p("M86 78 Q85 65 76 52 Q75 66 77 78 Q66 81 62 93 Q59 106 48 116 Q39 124 43 135 Q47 144 59 142 Q69 142 72 133 Q86 127 90 120 Q104 121 112 111 Q118 101 109 91 Q99 81 86 78Z",coat) +
      p("M47 122 Q51 117 58 115 Q62 118 65 117 Q65 126 71 131 Q67 141 56 142 Q44 144 42 134Z",coatColors[0], 'stroke="none"') +
      p("M49 127 q5 -4 8 -1 q-1 5 -7 6Z",ink,'stroke="none"') +
      ln("M45 136 Q55 142 63 135 M73 57 l7 13","#716778",1.6) +
      eye(82,103,.98,"#ce9658") +
      ln("M73 95 Q80 89 89 92 M91 114 l7 -3 m-5 8 l6 -3","#526670",1.55) +
      ln("M156 141 q5 7 10 0 m3 4 q4 7 9 1 m3 3 q4 7 9 1 m2 4 q4 7 9 0 m-33 1 q5 6 9 0 m3 4 q4 6 9 0 m5 4 q5 6 9 0",coatColors[2],1.7);
  }

  function kitsune(id, d) {
    const [three, russet, striped] = d;
    const palette = russet ? ["#ffc88b","#e79258","#a75847"] : ["#c1b8ed","#8982c9","#595987"];
    const coat = fill(id+"fox"), ivory = "#ffeed3";
    const stripes = russet ? "#7c4b49" : "#4b4169";
    const tails = [
      {shape:"M193 161 Q202 141 214 118 Q222 102 221 76 Q219 53 229 32 Q246 53 251 72 Q263 109 239 140 Q223 165 200 177Z",tip:"M214 63 L224 41 L239 27 L251 63 L244 61 L240 69 L234 60 L227 69 L222 62Z",bands:"M213 82 Q235 72 257 80 M212 106 Q236 97 259 105"},
      {shape:"M189 158 Q190 140 184 121 Q178 102 166 87 Q149 66 153 44 Q176 50 192 65 Q219 91 218 119 Q217 143 205 165Z",tip:"M145 35 L176 36 L185 62 L177 61 L178 69 L169 65 L163 70 L149 62Z",bands:"M158 82 Q176 67 200 65 M170 104 Q189 84 212 84"},
      {shape:"M191 174 Q197 148 217 136 Q236 124 251 111 Q268 96 271 72 Q290 82 290 107 Q291 128 278 145 Q260 173 222 182 Q206 186 194 182Z",tip:"M266 66 L287 63 L301 92 L290 102 L284 97 L279 104 L277 96 L268 99 L264 93Z",bands:"M247 106 Q272 105 290 122 M230 122 Q254 122 279 143"}
    ];
    // The fan remains centered in the one-tail form.
    function drawTail(tail,index) {
      const clip = id+"tail"+index;
      return '<defs><clipPath id="'+clip+'">'+p(tail.shape,"#fff",'stroke="none"')+'</clipPath></defs>' +
        p(tail.shape,coat) + '<g clip-path="url(#'+clip+')">' +
        (striped ? ln(tail.bands,stripes,7.9) : "") +
        p(tail.tip,ivory,'stroke="none"') + '</g>' + ln(tail.shape,ink,2.65);
    }
    const tailsArt = three ? drawTail(tails[0],0)+drawTail(tails[1],1)+drawTail(tails[2],2) : drawTail(tails[0],0);
    return '<defs>'+g(id+"fox",...palette)+'</defs>' + tailsArt +
      p("M147 140 Q171 125 196 138 Q218 149 217 177 Q216 192 202 200 Q180 212 151 198 L127 181Z",coat) +
      p("M120 166 Q128 166 137 171 L137 189 Q139 194 148 196 Q151 199 149 203 L127 203 Q123 202 124 197 L120 182Z",palette[2]) +
      p("M101 119 Q115 111 133 122 Q150 127 164 129 Q180 135 182 152 Q181 170 167 183 Q150 196 132 189 Q115 185 105 173 Q96 163 93 145Z",coat) +
      p("M188 161 Q207 157 211 174 Q215 187 203 195 Q189 204 167 202 Q152 203 145 201 Q144 196 151 193 L175 188 Q168 179 173 171",coat) +
      p("M102 156 Q113 155 119 166 Q122 176 116 185 L113 195 Q122 194 127 200 Q131 204 124 207 L98 207 Q92 206 97 198 L100 187 Q95 180 94 173Z",coat) +
      p("M98 196 Q106 198 114 194 L116 197 Q124 196 129 202 Q130 207 123 207 L98 207 Q93 205 98 196Z",palette[2],'stroke="none"') +
      ln("M106 205 l2 -5 m7 5 l2 -4 m42 0 l4 -4 m6 3 l4 -4",ink,1.35) +
      p("M78 121 Q92 119 103 122 Q117 121 130 116 Q133 129 146 132 L142 137 L152 139 Q146 145 135 144 L143 149 Q137 153 127 151 Q126 158 120 163 L116 157 L108 171 Q104 162 97 157 L94 160 Q90 151 87 146 Q78 144 74 139 L78 136 L68 134Z",ivory) +
      p("M65 101 Q59 84 59 63 Q73 64 91 81 Q102 76 112 80 Q130 65 146 61 Q148 83 136 105 Q138 115 132 127 Q120 141 100 143 Q84 143 71 134 Q55 131 46 120 Q55 117 60 108Z",coat) +
      p("M64 69 Q78 76 83 88 L68 96 Q66 81 64 69Z M123 86 Q132 74 142 68 Q140 84 132 95Z",stripes,'stroke-width="1.55"') +
      p("M47 119 Q63 118 74 122 Q88 127 96 121 Q104 132 121 126 Q116 137 99 141 Q78 143 68 132 Q54 131 47 122Z",ivory,'stroke="none"') +
      p("M45 118 Q50 115 56 117 Q55 123 50 125Z",ink,'stroke="none"') +
      eye(84,107,1.01,"#8ba277") +
      ln("M73 101 Q81 95 90 100 M54 128 Q65 132 74 128 M99 113 l8 -3 m-7 8 l9 -3 m-5 7 l8 -3",stripes,1.55);
  }

  function moonmoth(id, d) {
    const [mint, spots, tailed] = d;
    const palette = mint ? ["#ccebb6","#8ad0b4","#61aab1"] : ["#f8daca","#eda7b8","#c57f9f"];
    const edge = mint ? "#508e96" : "#aa6a87";
    const wing = fill(id+"silk"), lower = fill(id+"lower");
    const hind = tailed
      ? "M154 109 Q126 105 99 119 Q66 136 61 156 Q57 176 72 186 Q87 197 106 184 Q102 196 91 206 Q80 215 62 213 Q79 227 99 217 Q122 203 135 177 Q149 155 156 130Z"
      : "M154 109 Q126 105 99 119 Q66 136 61 156 Q57 176 72 186 Q88 198 107 188 Q126 180 141 156 Q153 139 156 129Z";
    const top = "M155 125 Q145 95 125 73 Q100 44 67 32 Q43 22 23 28 Q29 37 36 50 Q46 77 61 93 Q91 126 126 132 Q143 135 155 132Z";
    const pattern = spots
      ? '<ellipse cx="78" cy="76" rx="18" ry="13" transform="rotate(38 78 76)" fill="#efddb0" stroke-width="2.6"/>' +
        '<ellipse cx="78" cy="76" rx="10.6" ry="8" transform="rotate(38 78 76)" fill="#56516a" stroke="none"/>' +
        '<ellipse cx="75.5" cy="73.5" rx="3.9" ry="2.7" transform="rotate(38 75.5 73.5)" fill="#ffedc2" stroke="none"/>' +
        '<ellipse cx="99" cy="154" rx="15" ry="12" transform="rotate(-30 99 154)" fill="#efddb0" stroke-width="2.5"/>' +
        '<ellipse cx="99" cy="154" rx="8.5" ry="7" fill="#56516a" stroke="none"/>' +
        '<circle cx="97" cy="152" r="2.7" fill="#fff2cc" stroke="none"/>'
      : "";
    const halfWing = p(hind,lower) +
      ln("M150 122 Q120 122 86 139 M147 129 Q122 142 108 166 M139 146 Q124 166 117 174",edge,1.8) +
      p(top,wing) +
      p("M27 29 Q49 32 72 44 Q99 59 116 82 Q93 63 74 56 Q50 47 39 48Z",palette[0],'stroke="none" opacity=".85"') +
      ln("M151 121 Q112 93 86 83 Q61 73 42 55 M144 123 Q109 111 83 97 M144 119 Q117 79 78 50 M140 128 Q111 125 87 116",edge,1.8) +
      ln("M30 32 Q48 37 63 45 M76 179 q-6 -4 -7 -11",palette[0],2.4) + pattern;
    return '<defs>'+g(id+"silk",...palette)+g(id+"lower",palette[0],palette[1],edge)+'</defs>' +
      halfWing + '<g transform="translate(320 0) scale(-1 1)">'+halfWing+'</g>' +
      p("M155 98 Q150 79 140 68 Q131 61 119 56 Q133 53 144 60 Q155 68 158 93Z","#b8ae81", 'stroke-width="2"') +
      p("M165 98 Q170 79 180 68 Q190 61 201 56 Q187 53 176 60 Q165 68 162 93Z","#b8ae81", 'stroke-width="2"') +
      ln("M154 86 l-10 -5 m8 0 l-12 -5 m9 0 l-13 -4 m9 0 l-12 -4 m34 18 l10 -5 m-8 0 l12 -5 m-9 0 l13 -4 m-9 0 l12 -4","#82765c",1.6) +
      p("M155 119 Q160 116 166 120 Q170 141 167 159 Q165 173 160 180 Q153 173 151 155 Q149 136 155 119Z","#c2aa82") +
      ln("M152 138 Q160 142 168 138 M152 147 Q160 151 167 147 M154 157 Q160 160 166 157","#806e65",1.7) +
      p("M151 104 Q151 97 159 95 Q168 95 169 104 Q175 112 169 116 L173 124 L168 122 L167 130 Q160 125 155 130 L153 125 L148 127 L150 120 L146 120 Q145 115 151 104Z","#eddfb9") +
      p("M152 102 Q150 94 157 90 Q162 86 168 93 Q172 99 166 104 Q161 109 156 105Z","#d9c7a9") +
      '<circle cx="153" cy="98" r="3.7" fill="'+ink+'" stroke-width="1"/><circle cx="167" cy="98" r="3.7" fill="'+ink+'" stroke-width="1"/>' +
      '<path d="M152 96.8 h.8 M166 96.8 h.8" stroke="#fff5db" stroke-width="1.2"/>';
  }

  const render = {drake, jackalope, griffin, phoenix, kelpie, kitsune, owlbear, moonmoth};
  for (const collection of [window.MythicFlowers, window.MythicPlants]) {
    if (!collection) continue;
    Object.assign(species, collection.species);
    Object.assign(render, collection.drawings);
  }
  function appendSpeciesOptions(select) {
    for (const [kind, label] of [['animal', 'Fantasy animals'], ['plant', 'Fantasy plants & flowers']]) {
      const group = document.createElement('optgroup');
      group.label = label;
      for (const [key, item] of Object.entries(species)) {
        if ((item.kind || 'animal') === kind) group.append(new Option(item.name, key));
      }
      if (group.children.length) select.append(group);
    }
  }
  let counter = 0;
  function portrait(speciesId, genotypeCodes, uid = '') {
    if (!Object.hasOwn(species, speciesId)) throw new TypeError('Unknown atlas species.');
    if (!Array.isArray(genotypeCodes) || genotypeCodes.length !== 3 ||
        ![0,1,2].every(i => [0,1,2].includes(genotypeCodes[i]))) {
      throw new TypeError('An atlas portrait needs three genotype codes in the range 0–2.');
    }
    const type = species[speciesId];
    const expression = genotypeCodes.map(code => code !== 2);
    const label = [type.name, ...type.traits.map((t,i) => expression[i] ? t.dominant : t.recessive)].join(', ');
    const id = 'atlas-' + String(uid).replace(/[^A-Za-z0-9_-]/g,'').slice(0,48) + '-' + (++counter) + '-';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid meet" class="atlas-portrait" role="img" aria-label="${label}"><g stroke="${ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${render[speciesId](id,expression)}</g></svg>`;
  }
  window.MythicAtlas = {species, portrait, appendSpeciesOptions};
})();
