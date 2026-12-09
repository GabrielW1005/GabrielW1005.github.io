/* Worksheet illustrations for the first five machine identifications. */
(() => {
  'use strict';

  const ink = '#182f50', darkBlue = '#264887', blue = '#315fba', lightBlue = '#b8d5fd';
  const gold = '#f4c864', orange = '#b64027', wood = '#e4ab68', bark = '#996440';
  const line = (d, color = ink, width = 2, extra = '') =>
    '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>';
  const shape = (d, fill, width = 2.5, edge = ink) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + edge + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const circle = (x, y, r, fill, width = 2) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + ink + '" stroke-width="' + width + '"/>';
  const ellipse = (x, y, rx, ry, fill, edge = 'none', width = 2) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke="' + edge + '" stroke-width="' + width + '"/>';
  const label = (x, y, s, anchor = 'middle') =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" fill="' + ink + '" font-size="18" font-family="Arial,sans-serif" font-weight="bold">' + s + '</text>';
  const arrow = (x1, y1, x2, y2) => {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    return line('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, orange, 3.6)
      + shape([[x2,y2],[x2 - 12*Math.cos(angle-.48), y2 - 12*Math.sin(angle-.48)],
          [x2 - 12*Math.cos(angle+.48), y2 - 12*Math.sin(angle+.48)]].map((p,i)=>(i?'L':'M')+p.join(' ')).join('')+'Z',orange,1,orange);
  };
  const motion = (on, name, content) => '<g' + (on ? ' class="hma-' + name + '"' : '') + '>' + content + '</g>';
  const style = '<style>@media(prefers-reduced-motion:no-preference){' +
    '.hma-flag{animation:hma-flag 3.3s ease-in-out infinite alternate}.hma-wleft{animation:hma-wleft 2.6s ease-in-out infinite alternate}.hma-wright{animation:hma-wright 2.6s ease-in-out infinite alternate}.hma-wedge{animation:hma-wedge 2.6s ease-in-out infinite alternate}.hma-wheel{animation:hma-wheel 3s linear infinite;transform-box:fill-box;transform-origin:center}.hma-bar{animation:hma-bar 3s ease-in-out infinite alternate;transform-origin:320px 154px}.hma-crate{animation:hma-crate 3s ease-in-out infinite alternate;transform-origin:453px 148px}.hma-lid{animation:hma-lid 3.2s ease-in-out infinite alternate}' +
    '@keyframes hma-flag{0%,12%{transform:translateY(10px)}88%,100%{transform:translateY(-3px)}}@keyframes hma-wleft{0%,16%{transform:translateX(0)}82%,100%{transform:translateX(-6px)}}@keyframes hma-wright{0%,16%{transform:translateX(0)}82%,100%{transform:translateX(6px)}}@keyframes hma-wedge{0%,16%{transform:translateY(-6px)}82%,100%{transform:translateY(7px)}}@keyframes hma-wheel{to{transform:rotate(360deg)}}@keyframes hma-bar{0%,18%{transform:rotate(0)}86%,100%{transform:rotate(-3deg)}}@keyframes hma-crate{0%,18%{transform:rotate(0)}86%,100%{transform:rotate(2.8deg)}}@keyframes hma-lid{0%,12%{transform:translateY(-2px)}85%,100%{transform:translateY(7px)}}}</style>';

  function flagpole(show) {
    const flag = shape('M246 74C212 73 207 53 169 59Q156 62 141 61L149 85L136 103Q160 108 175 100C201 93 217 120 246 111Z', blue)
      + shape('M246 74Q238 76 230 72L230 107Q238 113 246 111Z', lightBlue,1)
      + line('M151 67Q177 61 195 69', '#d3e2ff', 2)
      + line('M246 73V112', ink, 3);
    return ellipse(270,213,67,7,'#d9e5f4')
      + shape('M260 207L265 43L272 43L277 207Z','#b7cae1')
      + shape('M251 203L284 203L289 211H245Z',darkBlue)
      + shape('M265 38L249 43L247 35L265 30Z','#7897bb')
      + circle(269,24,9,gold)
      + circle(267,50,18,'#7c98ba') + circle(267,50,12,lightBlue) + circle(267,50,3,ink,1)
      + line('M246 162V51C246 22 288 22 288 51V163',ink,3.5)
      + shape('M286 158L290 158L292 176L286 178Z',gold,1.5)
      + motion(show,'flag',flag)
      + (show ? label(380,37,'Fixed pulley')+ line('M332 41L303 41L284 47',ink,1.7)
        + arrow(118,120,118,78)+label(103,151,'Flag rises')+arrow(317,108,317,153)+label(374,148,'Pull down') : '');
  }

  function wedge(show) {
    const left = shape('M165 123Q191 107 238 111L265 120L279 140L269 161L280 173L274 205Q220 220 167 200Z',wood)
      + shape('M165 123Q180 106 230 106Q255 108 265 120L278 140Q212 152 165 132Z','#f5d397')
      + line('M179 124Q206 113 242 119M197 129Q222 123 253 128',bark,2)
      + line('M180 145l1 41m6 -29l1 22m19 -29l3 47m22 -44l2 28m17 -29l3 39',bark,2);
    const right = shape('M286 122Q338 103 394 125L394 201Q339 218 282 205L289 176L278 160L286 144Z',wood)
      + shape('M286 122Q319 103 358 109Q387 113 394 125Q374 146 286 144L278 137Z','#f5d397')
      + line('M302 123Q338 111 377 123M308 130Q343 121 365 128',bark,2)
      + line('M307 154l-2 43m14 -47l-1 26m18 -27l-1 44m20 -45l-2 29m17 -30l-2 46',bark,2);
    const steel = shape('M256 63L295 58L313 67L279 162Z',lightBlue)
      + shape('M295 58L313 67L279 162L285 81Z','#7297c4')
      + shape('M256 63L293 55L313 64L280 74Z','#e1edfc')
      + line('M267 79l11 45','#f0f6ff',2);
    return ellipse(284,212,141,9,'#dfe8f2')+motion(show,'wleft',left)+motion(show,'wright',right)+motion(show,'wedge',steel)
      + (show ? arrow(283,18,283,47)+label(334,28,'Drive down','start')
        + arrow(163,167,111,167)+label(94,195,'Wood moves')
        + arrow(399,167,451,167)+label(468,195,'Wood moves') : '');
  }

  function skateWheel(x,y,show) {
    return '<g transform="translate('+x+' '+y+')">'+circle(0,0,22,'#1c3a61',2.5)
      + circle(0,0,15,gold,2)+motion(show,'wheel',line('M-13 0H13M0 -13V13M-9 -9L9 9M-9 9L9 -9','#946327',1.8))
      + circle(0,0,5,'#dce9fb',1.7)+'</g>';
  }

  function rollerSkate(show) {
    const boot = shape('M209 143C206 129 198 101 193 69Q193 64 200 61L236 55Q247 56 250 68L260 106Q271 118 304 123Q344 124 352 144Q355 154 339 157L226 161Q213 160 209 153Z',blue,3)
      + shape('M193 72Q218 74 246 62L250 77Q218 89 196 86Z',lightBlue)
      + shape('M200 91L213 89L224 122Q229 133 250 139L247 149L217 147Z','#24467e',1.8)
      + shape('M251 104Q276 122 306 124L319 130L310 137L271 132Q253 129 245 117Z',lightBlue,1.8)
      + shape('M208 145Q235 157 291 148L351 141Q358 149 346 155Q307 165 223 165Q207 163 208 145Z','#f8edd0')
      + line('M241 86l14 -3m-11 11l15 -3m-12 10l15 -3m-11 10l15 -3','#f6d375',3.5)
      + line('M202 87l4 5',ink,2);
    const skate = shape('M223 165L337 158L337 166L225 176Z','#8aa4be')+
      shape('M229 168L239 184H250L254 167ZM302 164L309 181H322L327 162Z','#718dac')+
      skateWheel(245,185,show)+skateWheel(317,181,show)+boot;
    return ellipse(282,211,109,8,'#dce7f5')+skate
      + (show ? line('M170 139L189 139L233 172',ink,1.8)+label(164,144,'Wheel','end')
        + line('M317 181L374 182L394 162',ink,1.8)+label(398,162,'Axle','start')
        + line('M329 205Q345 197 343 184',orange,3)+shape('M338 188L344 179L349 189Z',orange,1,orange)
        : '');
  }

  function crowbar(show) {
    const bar = shape('M100 81Q97 79 95 84L92 91Q93 94 99 96L314 158Q341 169 357 168Q369 166 381 156L402 146L399 141L380 145Q366 153 357 156Q349 157 323 147Z','#7491b1',3)
      + line('M104 86L318 150Q347 161 359 159L376 151','#d8e9fa',2.8);
    const load=shape('M383 82L446 82L455 89V147L384 147Z',wood,2.6)
      + shape('M383 82L392 75H447L455 83L446 89Z','#f6d39b')
      + shape('M446 89L455 83V146L446 147Z',bark,1.6)
      + shape('M390 92H438V138H390Z','#d2965b',1.4)
      + line('M392 135L436 96M393 96L435 135','#f1c892',5.5);
    return ellipse(288,209,206,6,'#dce7f2')
      + shape('M310 161Q317 151 322 153L357 203H282Z','#a7b8cb',2.8)
      + shape('M319 158l26 43h-12Z','#8299b4',1.2)
      + shape('M443 150H466V204H443Z','#e5d3ae',2)
      + motion(show,'crate',load)+motion(show,'bar',bar)
      + (show ? arrow(129,36,129,80)+label(75,48,'Push down')
        + arrow(477,131,477,91)+label(482,60,'Load rises')
        + line('M277 213L298 189L317 160',ink,1.7)+label(272,218,'Fulcrum','end') : '');
  }

  function jarLid(show) {
    const jar = shape('M235 91Q235 86 243 86H318Q328 86 328 94V121Q328 126 340 132Q350 136 350 151V192Q350 204 338 209Q285 219 226 210Q213 207 213 196V151Q213 139 223 132Q236 125 236 119Z','#d8e7ed',3)
      + shape('M221 157Q275 168 343 155V194Q342 201 335 202Q286 213 230 204Q221 202 221 195Z','#e2a45f',1.2)
      + ellipse(281,90,46,8,'#90a8b8',ink,2.5)+ellipse(281,90,38,4,'#d9e5e4',ink,1)
      + line('M235 98Q259 106 326 94M235 106Q262 115 327 102M235 114Q265 122 327 110','#587797',3)
      + line('M224 144Q220 149 221 160M340 162v27','#fff',3.5)
      + shape('M247 153Q279 157 316 153L317 186Q282 192 246 186Z','#fff3cc',1.5)
      + shape('M276 173Q278 163 283 166Q292 162 293 173Q292 181 284 183Q276 181 276 173Z','#d6754f',1.4)
      + line('M283 167q0 -4 4 -7','#6e7544',2);
    let rib='';
    for(let x=238;x<=323;x+=7){const curve=5*(1-Math.pow((x-280)/47,2));rib+=line('M'+x+' '+(60+curve)+'v9','#5d421f',1.6);}
    const lid=shape('M231 56Q230 49 281 48Q325 48 333 54V67Q330 76 279 77Q239 76 231 69Z',gold,2.6)
      + ellipse(282,55,51,9,'#ffe3a0',ink,2.2)+rib;
    return ellipse(283,214,92,7,'#dce7f2')+jar+motion(show,'lid',lid)
      + (show ? line('M250 32C253 20 309 16 325 30',orange,3.5)+shape('M325 23L328 35L316 30Z',orange,1,orange)+label(208,33,'Turn lid','end')
        + arrow(361,54,361,82)+label(375,76,'Lid lowers','start')
        + line('M324 105L362 117H387',ink,1.8)+label(393,122,'Threads','start') : '');
  }

  const scenes = [null,flagpole,wedge,rollerSkate,crowbar,jarLid];
  window.hwMachineA = (number, revealed = false) => scenes[number] ? style + scenes[number](revealed) : '';
})();
